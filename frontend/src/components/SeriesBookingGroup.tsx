import { useEffect, useRef, useState, type ReactNode } from "react";

import { ApiError } from "../api/client";
import {
  endBookingSeries,
  getSeriesEndPreview,
  submitSignedTransaction,
} from "../api/hooks";
import type { EndBookingSeriesResult, SeriesEndPreview, SeriesEndPreviewOccurrence } from "../api/types";
import { assertMoneyAction, signXdr, type Session } from "../wallet";
import { useAnnouncer } from "./Announcer";
import { TryAmount } from "./TryAmount";
import { formatSlotDay, formatSlotTime } from "../lib/time";
import type { SeriesGroupItem, SeriesSummary } from "../lib/bookingSeries";

export interface SeriesBookingGroupProps<T extends SeriesGroupItem & { id: string; slotStartsAt: number | null }> {
  seriesId: string;
  items: T[];
  summary: SeriesSummary;
  session: Session;
  renderOccurrence: (item: T, inSeries: boolean) => ReactNode;
  onChanged?: () => void;
  onUnauthorized?: () => void;
}

interface BulkFailure {
  bookingId: string;
  slotStartsAt: number | null;
  message: string;
}

interface BulkOutcome {
  succeeded: string[];
  failed: BulkFailure[];
  skipped: string[];
}

type Step =
  | { kind: "idle" }
  | { kind: "busy"; label: string }
  | { kind: "review"; preview: SeriesEndPreview }
  | { kind: "result"; preview: SeriesEndPreview; outcome: BulkOutcome }
  | { kind: "error"; message: string };

function occurrenceLabel(slotStartsAt: number | null): string {
  if (slotStartsAt === null) return "No appointment time";
  return `${formatSlotDay(slotStartsAt)} · ${formatSlotTime(slotStartsAt)}`;
}

const SKIP_LABELS: Record<string, string> = {
  past: "Past · untouched",
  released: "Already released · untouched",
  refunded: "Already cancelled",
  disputed: "In dispute · untouched",
  resolved: "Already resolved · untouched",
  "in-progress": "Cancellation pending",
  expired: "Hold expired",
  declined: "Declined by the shop",
  ended: "Ended",
};

function outcomeLabel(occurrence: SeriesEndPreviewOccurrence): string {
  if (!occurrence.eligible) {
    return SKIP_LABELS[occurrence.reason ?? ""] ?? "Untouched";
  }
  if (occurrence.outcome === "refund") return "Refund";
  if (occurrence.outcome === "forfeit") return "Forfeit";
  if (occurrence.outcome === "hold") return "Cancel unpaid hold (no deposit taken)";
  return "No change";
}

function describeError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "The request could not be completed.";
}

/**
 * Issue #348: the client's grouped view of one booking series, with the
 * series summary, and the "End the series" flow: preview every future
 * occurrence's outcome (refund or forfeit), confirm with one fresh passkey
 * assertion, sign and submit each returned transaction (one booking per
 * transaction), then report which succeeded and let the client retry only
 * the ones that failed. Disputed or released occurrences stay untouched.
 */
export function SeriesBookingGroup<T extends SeriesGroupItem & { id: string; slotStartsAt: number | null }>({
  seriesId,
  items,
  summary,
  session,
  renderOccurrence,
  onChanged,
  onUnauthorized,
}: SeriesBookingGroupProps<T>) {
  const { announce } = useAnnouncer();
  const [step, setStep] = useState<Step>({ kind: "idle" });
  const [notice, setNotice] = useState<string | undefined>();
  const announcedKey = useRef("");

  useEffect(() => {
    const key = `${seriesId}:${summary.total}:${summary.completed}:${summary.upcoming}:${summary.cancelled}:${summary.depositHeld}`;
    if (announcedKey.current === key) return;
    announcedKey.current = key;
    announce(
      `Booking series: ${summary.total} sessions, ${summary.completed} completed, ${summary.upcoming} upcoming, ${summary.cancelled} cancelled.`,
    );
  }, [seriesId, summary, announce]);

  const nowSeconds = Math.floor(Date.now() / 1000);
  const canEnd = items.some(
    (item) =>
      (item.slotStartsAt === null || item.slotStartsAt >= nowSeconds) &&
      item.escrowState !== "released" &&
      item.escrowState !== "refunded" &&
      item.declinedAt == null &&
      !item.isExpiredHold,
  );

  async function loadPreview(): Promise<void> {
    setNotice(undefined);
    setStep({ kind: "busy", label: "Loading outcomes…" });
    try {
      const preview = await getSeriesEndPreview(seriesId, session);
      setStep({ kind: "review", preview });
      announce(
        `End series preview: ${preview.refundCount} refunded, ${preview.forfeitCount} forfeited, ${preview.eligibleCount} total to change.`,
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        onUnauthorized?.();
        return;
      }
      setStep({ kind: "error", message: describeError(error) });
    }
  }

  function slotOf(preview: SeriesEndPreview, bookingId: string): number | null {
    return preview.occurrences.find((occurrence) => occurrence.bookingId === bookingId)?.slotStartsAt ?? null;
  }

  async function runEnd(
    preview: SeriesEndPreview,
    previous: BulkOutcome | undefined,
    bookingIds?: string[],
  ): Promise<void> {
    setNotice(undefined);
    setStep({ kind: "busy", label: "Confirm with your passkey…" });
    let assertionToken: string;
    try {
      assertionToken = await assertMoneyAction(session);
    } catch {
      setStep({ kind: "review", preview });
      setNotice("You didn't sign. Nothing changed -- try again whenever you're ready.");
      return;
    }

    const only = bookingIds ? new Set(bookingIds) : undefined;
    const keep = <T,>(list: T[], idOf: (entry: T) => string): T[] =>
      only ? list.filter((entry) => !only.has(idOf(entry))) : [];
    const baseSucceeded = keep(previous?.succeeded ?? [], (id) => id);
    const baseSkipped = keep(previous?.skipped ?? [], (id) => id);
    const baseFailed = keep(previous?.failed ?? [], (entry) => entry.bookingId);

    let result: EndBookingSeriesResult;
    try {
      result = await endBookingSeries(seriesId, session, assertionToken, bookingIds);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        onUnauthorized?.();
        return;
      }
      setStep({ kind: "review", preview });
      setNotice(describeError(error));
      return;
    }

    const succeeded = [...baseSucceeded];
    const skipped = [...baseSkipped];
    const failures: BulkFailure[] = [...baseFailed];

    for (const item of result.results) {
      if (item.status === "hold-cancelled") {
        succeeded.push(item.bookingId);
        continue;
      }
      if (item.status === "skipped") {
        skipped.push(item.bookingId);
        continue;
      }
      if (item.status === "failed") {
        failures.push({
          bookingId: item.bookingId,
          slotStartsAt: item.slotStartsAt ?? slotOf(preview, item.bookingId),
          message: item.message ?? "This occurrence could not be cancelled.",
        });
        continue;
      }
      // status === "built": one unsigned transaction for exactly this booking.
      try {
        const signedXdr = await signXdr(item.unsignedXdr!, session.walletAddress);
        await submitSignedTransaction(item.bookingId, signedXdr, session);
        succeeded.push(item.bookingId);
      } catch (error) {
        failures.push({
          bookingId: item.bookingId,
          slotStartsAt: item.slotStartsAt ?? slotOf(preview, item.bookingId),
          message: describeError(error),
        });
      }
    }

    const outcome: BulkOutcome = { succeeded, failed: failures, skipped };
    setStep({ kind: "result", preview, outcome });
    if (failures.length === 0) {
      announce(`Series ended: ${succeeded.length} cancelled, ${skipped.length} untouched.`);
    } else {
      announce(
        `Series partly ended: ${succeeded.length} cancelled, ${failures.length} failed. You can retry the failed occurrences.`,
        "assertive",
      );
    }
    onChanged?.();
  }

  return (
    <section id={`series-${seriesId}`} className="booking-series" aria-labelledby={`series-heading-${seriesId}`}>
      <header className="booking-series__header">
        <h2 id={`series-heading-${seriesId}`} className="booking-series__heading">
          Booking series
        </h2>
        <p className="booking-series__summary">
          {summary.total} sessions · {summary.completed} completed · {summary.upcoming} upcoming · {summary.cancelled} cancelled ·
          {" "}Deposit still held: <TryAmount amount={summary.depositHeld} />
        </p>
        {canEnd && step.kind === "idle" && (
          <button type="button" className="button-ghost" onClick={() => void loadPreview()}>
            End the series
          </button>
        )}
      </header>

      {step.kind === "busy" && (
        <p className="booking-series__notice" role="status">
          {step.label}
        </p>
      )}

      {step.kind === "error" && (
        <p className="booking-series__notice booking-series__notice--alert" role="alert">
          {step.message}
        </p>
      )}

      {(step.kind === "review" || step.kind === "result") && (
        <div className="booking-series__panel" aria-label="End series outcomes">
          <h3 className="booking-card__panel-heading">Ending the series will:</h3>
          <ul className="booking-series__outcomes" role="list">
            {step.preview.occurrences.map((occurrence) => (
              <li key={occurrence.bookingId} data-testid={`series-end-outcome-${occurrence.bookingId}`}>
                <span className="tabular-nums">{occurrenceLabel(occurrence.slotStartsAt)}</span>
                {" · "}
                <strong>{outcomeLabel(occurrence)}</strong>
                {occurrence.eligible && occurrence.outcome !== "hold" && (
                  <>
                    {" · "}
                    <TryAmount amount={occurrence.deposit.amount} />
                  </>
                )}
              </li>
            ))}
          </ul>

          {step.kind === "review" && (
            <div className="booking-card__actions">
              <button
                type="button"
                className="button-primary"
                onClick={() => void runEnd(step.preview, undefined)}
              >
                Confirm end series
              </button>
              <button type="button" className="button-ghost" onClick={() => setStep({ kind: "idle" })}>
                Never mind
              </button>
            </div>
          )}

          {step.kind === "result" && (
            <div className="booking-series__result" role="status">
              <p>
                {step.outcome.failed.length === 0
                  ? `Series ended: ${step.outcome.succeeded.length} cancelled${step.outcome.skipped.length > 0 ? `, ${step.outcome.skipped.length} untouched` : ""}.`
                  : `Partly ended: ${step.outcome.succeeded.length} cancelled, ${step.outcome.failed.length} failed.`}
              </p>
              {step.outcome.failed.length > 0 && (
                <>
                  {step.outcome.succeeded.length > 0 && (
                    <p>
                      Succeeded:{" "}
                      {step.outcome.succeeded
                        .map((bookingId) => occurrenceLabel(slotOf(step.preview, bookingId)))
                        .join(", ")}
                    </p>
                  )}
                  <p>Failed:</p>
                  <ul role="list">
                    {step.outcome.failed.map((failure) => (
                      <li key={failure.bookingId}>
                        {occurrenceLabel(failure.slotStartsAt)} — {failure.message}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="booking-card__actions">
                {step.outcome.failed.length > 0 && (
                  <button
                    type="button"
                    className="button-ghost"
                    onClick={() =>
                      void runEnd(
                        step.preview,
                        step.outcome,
                        step.outcome.failed.map((failure) => failure.bookingId),
                      )
                    }
                  >
                    Retry failed occurrences
                  </button>
                )}
                <button type="button" className="button-ghost" onClick={() => setStep({ kind: "idle" })}>
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {notice && (
        <p className="booking-series__notice" role="status">
          {notice}
        </p>
      )}

      <div className="booking-list">
        {items.map((item) => (
          <div key={item.id}>{renderOccurrence(item, true)}</div>
        ))}
      </div>
    </section>
  );
}
