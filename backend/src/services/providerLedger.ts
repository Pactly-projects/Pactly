/**
 * Issue #355: the provider earnings ledger service.
 *
 * Every money movement affecting a shop appends one row with a deterministic
 * `sourceKey`, so a replay of the same event (reconciler batch, chain event,
 * backfill) writes nothing new. Amounts are signed integer strings in the
 * smallest unit and every sum is BigInt -- never a float.
 *
 * Sign convention (relative to the shop):
 * - deposit_released / deposit_forfeited: +deposit
 * - deposit_refunded: -deposit (informational: the shop never earned it)
 * - dispute_split: +deposit when the provider wins, -deposit on refund
 * - balance_paid_platform / balance_paid_cash: +balance
 * - balance_cash_correction: new balance minus the replaced one
 * - cash_out_sent: -amount; cash_out_failed: +amount (returned)
 */
import { and, eq, gte, inArray, lte } from "drizzle-orm";

import type { Db, DbOrTx } from "../db/client.js";
import {
  appendProviderLedgerEntrySync,
  hasProviderLedgerSourceKeySync,
  listProviderLedgerEntriesSync,
  type ProviderLedgerRow,
} from "../db/providerLedger.js";
import {
  bookings,
  cashOuts,
  escrowDisputeResolutions,
  processedEvents,
  providerLedgerEntries,
  PROVIDER_LEDGER_KINDS,
  type DisputeOutcome,
  type EscrowState,
  type ProviderLedgerKind,
} from "../db/schema.js";
import { getProviderProfileByWallet } from "../db/providerProfiles.js";
import { NotAProviderError } from "./errors.js";
import type { BookingRow } from "../db/bookings.js";

export const LEDGER_ASSET = "USDC";

/** Kinds that describe money the shop never owned (kept for flows/statements,
 * excluded from earnings totals in the week-totals view). */
export const INFORMATIONAL_LEDGER_KINDS: readonly ProviderLedgerKind[] = ["deposit_refunded"];

export class InvalidLedgerQueryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidLedgerQueryError";
  }
}

function signedAmount(amount: string, negative = false): string {
  if (!/^\d+$/.test(amount)) {
    throw new TypeError(`Ledger amount must be a non-negative integer string, got "${amount}"`);
  }
  const normalized = amount.replace(/^0+(?=\d)/, "") || "0";
  if (normalized === "0") return "0";
  return negative ? `-${normalized}` : normalized;
}

function deltaAmount(next: string, previous: string): string {
  return (BigInt(next) - BigInt(previous)).toString();
}

/** Accepts either epoch seconds or epoch milliseconds (legacy booking rows
 * store `createdAt` in ms) and returns epoch seconds. */
function toSeconds(value: number): number {
  return value > 100_000_000_000 ? Math.floor(value / 1000) : value;
}

// ---------------------------------------------------------------------------
// Write helpers (all synchronous, meant to run inside the state change's tx)
// ---------------------------------------------------------------------------

export function writeDepositLedgerForChainEventSync(
  tx: DbOrTx,
  booking: Pick<BookingRow, "id" | "providerProfileId" | "depositAmount" | "escrowReleaseTxHash">,
  eventType: string,
  occurredAt: number,
): boolean {
  switch (eventType) {
    case "released":
      return appendProviderLedgerEntrySync(tx, {
        providerProfileId: booking.providerProfileId,
        bookingId: booking.id,
        kind: "deposit_released",
        amount: signedAmount(booking.depositAmount),
        txHash: booking.escrowReleaseTxHash ?? null,
        occurredAt,
        sourceKey: `booking:${booking.id}:deposit_released`,
      });
    case "forfeited":
      return appendProviderLedgerEntrySync(tx, {
        providerProfileId: booking.providerProfileId,
        bookingId: booking.id,
        kind: "deposit_forfeited",
        amount: signedAmount(booking.depositAmount),
        txHash: null,
        occurredAt,
        sourceKey: `booking:${booking.id}:deposit_forfeited`,
      });
    case "refunded":
    case "cancelled":
      return appendProviderLedgerEntrySync(tx, {
        providerProfileId: booking.providerProfileId,
        bookingId: booking.id,
        kind: "deposit_refunded",
        amount: signedAmount(booking.depositAmount, true),
        txHash: null,
        occurredAt,
        sourceKey: `booking:${booking.id}:deposit_refunded`,
      });
    default:
      return false;
  }
}

export function writeReconcilerLedgerEntrySync(
  tx: DbOrTx,
  booking: Pick<BookingRow, "id" | "providerProfileId" | "depositAmount" | "escrowReleaseTxHash">,
  action: string,
  outcome: DisputeOutcome | undefined,
  txHash: string | null,
  occurredAt: number,
): boolean {
  if (action === "released") {
    return appendProviderLedgerEntrySync(tx, {
      providerProfileId: booking.providerProfileId,
      bookingId: booking.id,
      kind: "deposit_released",
      amount: signedAmount(booking.depositAmount),
      txHash,
      occurredAt,
      sourceKey: `booking:${booking.id}:deposit_released`,
    });
  }
  if (action === "resolved") {
    return appendProviderLedgerEntrySync(tx, {
      providerProfileId: booking.providerProfileId,
      bookingId: booking.id,
      kind: "dispute_split",
      amount: signedAmount(booking.depositAmount, outcome === "refund-client"),
      txHash,
      occurredAt,
      sourceKey: `booking:${booking.id}:dispute_split`,
    });
  }
  return false;
}

export function writeBalancePaidPlatformSync(
  tx: DbOrTx,
  booking: Pick<BookingRow, "id" | "providerProfileId" | "balanceAmount">,
  txHash: string | null,
  occurredAt: number,
): boolean {
  if (booking.balanceAmount === "0") return false;
  return appendProviderLedgerEntrySync(tx, {
    providerProfileId: booking.providerProfileId,
    bookingId: booking.id,
    kind: "balance_paid_platform",
    amount: signedAmount(booking.balanceAmount),
    txHash,
    occurredAt,
    sourceKey: `booking:${booking.id}:balance_paid_platform`,
  });
}

export function writeBalancePaidCashSync(
  tx: DbOrTx,
  booking: Pick<BookingRow, "id" | "providerProfileId" | "balanceAmount">,
  occurredAt: number,
  source: "balance" | "in_person" = "balance",
): boolean {
  if (booking.balanceAmount === "0") return false;
  const sourceKey =
    source === "in_person" ? `booking:${booking.id}:in_person_balance` : `booking:${booking.id}:balance_paid_cash`;
  return appendProviderLedgerEntrySync(tx, {
    providerProfileId: booking.providerProfileId,
    bookingId: booking.id,
    kind: "balance_paid_cash",
    amount: signedAmount(booking.balanceAmount),
    txHash: null,
    occurredAt,
    sourceKey,
  });
}

export function writeBalanceCashCorrectionSync(
  tx: DbOrTx,
  booking: Pick<BookingRow, "id" | "providerProfileId">,
  nextAmount: string,
  previousAmount: string,
  occurredAt: number,
): boolean {
  return appendProviderLedgerEntrySync(tx, {
    providerProfileId: booking.providerProfileId,
    bookingId: booking.id,
    kind: "balance_cash_correction",
    amount: deltaAmount(nextAmount, previousAmount),
    txHash: null,
    occurredAt,
    sourceKey: `booking:${booking.id}:balance_cash_correction`,
  });
}

export function writeCashOutSentSync(
  tx: DbOrTx,
  cashOut: { id: string; providerProfileId: string; amount: string },
  txHash: string | null,
  occurredAt: number,
): boolean {
  return appendProviderLedgerEntrySync(tx, {
    providerProfileId: cashOut.providerProfileId,
    cashOutId: cashOut.id,
    kind: "cash_out_sent",
    amount: signedAmount(cashOut.amount, true),
    txHash,
    occurredAt,
    sourceKey: `cashout:${cashOut.id}:cash_out_sent`,
  });
}

/** Only appends a failure/return entry when the cash-out actually left the
 * wallet (a `cash_out_sent` entry exists) -- a failure before signing moves
 * no money and must not create a phantom credit. */
export function writeCashOutFailedSync(
  tx: DbOrTx,
  cashOut: { id: string; providerProfileId: string; amount: string },
  occurredAt: number,
): boolean {
  if (!hasProviderLedgerSourceKeySync(tx, `cashout:${cashOut.id}:cash_out_sent`)) {
    return false;
  }
  return appendProviderLedgerEntrySync(tx, {
    providerProfileId: cashOut.providerProfileId,
    cashOutId: cashOut.id,
    kind: "cash_out_failed",
    amount: signedAmount(cashOut.amount),
    txHash: null,
    occurredAt,
    sourceKey: `cashout:${cashOut.id}:cash_out_failed`,
  });
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

async function requireProviderProfile(db: Db, walletAddress: string) {
  const profile = await getProviderProfileByWallet(db, walletAddress);
  if (!profile) throw new NotAProviderError();
  return profile;
}

export interface LedgerEntryView {
  id: string;
  kind: ProviderLedgerKind;
  amount: { amount: string; asset: string };
  bookingId?: string;
  cashOutId?: string;
  txHash?: string;
  occurredAt: number;
}

function toView(row: ProviderLedgerRow): LedgerEntryView {
  return {
    id: row.id,
    kind: row.kind as ProviderLedgerKind,
    amount: { amount: row.amount, asset: row.asset },
    ...(row.bookingId ? { bookingId: row.bookingId } : {}),
    ...(row.cashOutId ? { cashOutId: row.cashOutId } : {}),
    ...(row.txHash ? { txHash: row.txHash } : {}),
    occurredAt: row.occurredAt,
  };
}

export interface LedgerCursor {
  occurredAt: number;
  id: string;
}

export function encodeLedgerCursor(cursor: LedgerCursor): string {
  return Buffer.from(JSON.stringify({ t: cursor.occurredAt, id: cursor.id }), "utf8").toString("base64url");
}

export function decodeLedgerCursor(raw: string): LedgerCursor {
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as { t?: unknown; id?: unknown };
    if (
      typeof parsed.t !== "number" ||
      !Number.isInteger(parsed.t) ||
      parsed.t < 0 ||
      typeof parsed.id !== "string" ||
      parsed.id.length === 0 ||
      parsed.id.length > 100
    ) {
      throw new Error("bad cursor");
    }
    return { occurredAt: parsed.t, id: parsed.id };
  } catch {
    throw new InvalidLedgerQueryError("The paging cursor is not valid.");
  }
}

function parseOptionalEpoch(value: string | undefined, name: string): number | undefined {
  if (value === undefined || value === "") return undefined;
  if (!/^\d+$/.test(value)) throw new InvalidLedgerQueryError(`${name} must be a whole number of epoch seconds.`);
  const n = Number(value);
  if (!Number.isSafeInteger(n)) throw new InvalidLedgerQueryError(`${name} is out of range.`);
  return n;
}

export function parseLedgerListQuery(query: {
  limit?: string;
  cursor?: string;
  from?: string;
  to?: string;
}): { limit: number; before?: LedgerCursor; from?: number; to?: number } {
  let limit = 50;
  if (query.limit !== undefined && query.limit !== "") {
    if (!/^\d+$/.test(query.limit)) throw new InvalidLedgerQueryError("limit must be a whole number.");
    limit = Number(query.limit);
    if (limit < 1 || limit > 200) throw new InvalidLedgerQueryError("limit must be between 1 and 200.");
  }
  const from = parseOptionalEpoch(query.from, "from");
  const to = parseOptionalEpoch(query.to, "to");
  if (from !== undefined && to !== undefined && from > to) {
    throw new InvalidLedgerQueryError("from must not be after to.");
  }
  return {
    limit,
    before: query.cursor ? decodeLedgerCursor(query.cursor) : undefined,
    from,
    to,
  };
}

/** `GET /me/provider/ledger`: the caller's own entries, newest first, cursor
 * paged. Another shop's entries are never visible. */
export async function listProviderLedger(
  db: Db,
  walletAddress: string,
  query: { limit?: string; cursor?: string; from?: string; to?: string } = {},
): Promise<{ entries: LedgerEntryView[]; nextCursor: string | null }> {
  const profile = await requireProviderProfile(db, walletAddress);
  const parsed = parseLedgerListQuery(query);
  const rows = listProviderLedgerEntriesSync(db, profile.id, {
    limit: parsed.limit + 1,
    before: parsed.before,
    from: parsed.from,
    to: parsed.to,
  });
  const hasMore = rows.length > parsed.limit;
  const page = hasMore ? rows.slice(0, parsed.limit) : rows;
  const last = page[page.length - 1];
  return {
    entries: page.map(toView),
    nextCursor: hasMore && last ? encodeLedgerCursor({ occurredAt: last.occurredAt, id: last.id }) : null,
  };
}

export interface ProviderLedgerBalances {
  providerProfileId: string;
  asset: string;
  from: number | null;
  to: number | null;
  balances: Record<ProviderLedgerKind, string>;
}

/** Balances per kind for any period (inclusive epoch-second bounds). All sums
 * use BigInt; every kind is present, `"0"` when there is no activity. */
export async function getProviderLedgerBalances(
  db: Db,
  walletAddress: string,
  period: { from?: number; to?: number } = {},
): Promise<ProviderLedgerBalances> {
  const profile = await requireProviderProfile(db, walletAddress);
  const conditions = [eq(providerLedgerEntries.providerProfileId, profile.id)];
  if (period.from !== undefined) conditions.push(gte(providerLedgerEntries.occurredAt, period.from));
  if (period.to !== undefined) conditions.push(lte(providerLedgerEntries.occurredAt, period.to));
  const rows = await db
    .select({ kind: providerLedgerEntries.kind, amount: providerLedgerEntries.amount })
    .from(providerLedgerEntries)
    .where(and(...conditions));
  const sums = new Map<string, bigint>();
  for (const row of rows) {
    sums.set(row.kind, (sums.get(row.kind) ?? 0n) + BigInt(row.amount));
  }
  const balances = Object.fromEntries(
    PROVIDER_LEDGER_KINDS.map((kind) => [kind, (sums.get(kind) ?? 0n).toString()]),
  ) as Record<ProviderLedgerKind, string>;
  return {
    providerProfileId: profile.id,
    asset: LEDGER_ASSET,
    from: period.from ?? null,
    to: period.to ?? null,
    balances,
  };
}

// ---------------------------------------------------------------------------
// Week totals read from the ledger
// ---------------------------------------------------------------------------

/** `returned` and `released` for a period, read from ledger entries:
 * released = positive deposit_released/deposit_forfeited/dispute_split rows;
 * returned = the absolute value of negative deposit_refunded/dispute_split
 * rows. Balances and cash-outs are not deposit totals. */
export async function getProviderDepositTotalsFromLedger(
  db: Db,
  providerProfileId: string,
  windowStart: number,
  windowEnd: number,
): Promise<{
  returned: { amount: string; asset: string };
  released: { amount: string; asset: string };
}> {
  const timed = await db
    .select({ kind: providerLedgerEntries.kind, amount: providerLedgerEntries.amount })
    .from(providerLedgerEntries)
    .where(
      and(
        eq(providerLedgerEntries.providerProfileId, providerProfileId),
        gte(providerLedgerEntries.occurredAt, windowStart),
        lte(providerLedgerEntries.occurredAt, windowEnd),
        inArray(providerLedgerEntries.kind, ["deposit_released", "deposit_forfeited", "deposit_refunded", "dispute_split"]),
      ),
    );
  let returned = 0n;
  let released = 0n;
  for (const row of timed) {
    const amount = BigInt(row.amount);
    if (row.kind === "deposit_released" || row.kind === "deposit_forfeited") {
      if (amount > 0n) released += amount;
    } else if (row.kind === "deposit_refunded") {
      returned += amount < 0n ? -amount : amount;
    } else if (row.kind === "dispute_split") {
      if (amount > 0n) released += amount;
      else returned += -amount;
    }
  }
  return {
    returned: { amount: returned.toString(), asset: LEDGER_ASSET },
    released: { amount: released.toString(), asset: LEDGER_ASSET },
  };
}

// ---------------------------------------------------------------------------
// Backfill
// ---------------------------------------------------------------------------

export interface LedgerBackfillReport {
  inserted: number;
  existing: number;
  bookingsProcessed: number;
  cashOutsProcessed: number;
  unclassifiable: Array<{ bookingId: string; reason: string }>;
}

function validAmount(value: string): boolean {
  return /^\d+$/.test(value);
}

/** Builds ledger entries for existing bookings and cash-outs, using the same
 * deterministic source keys as the live write paths so replaying the backfill
 * writes nothing twice. Bookings whose history cannot be classified are
 * reported instead of guessed. */
export async function backfillProviderLedger(db: Db): Promise<LedgerBackfillReport> {
  const report: LedgerBackfillReport = {
    inserted: 0,
    existing: 0,
    bookingsProcessed: 0,
    cashOutsProcessed: 0,
    unclassifiable: [],
  };
  const append = (input: Parameters<typeof appendProviderLedgerEntrySync>[1]) => {
    if (appendProviderLedgerEntrySync(db, input)) report.inserted += 1;
    else report.existing += 1;
  };

  const bookingRows = await db.select().from(bookings).all();
  for (const booking of bookingRows) {
    report.bookingsProcessed += 1;
    if (!validAmount(booking.depositAmount)) {
      if (booking.escrowState !== null || booking.balanceState !== "unpaid") {
        report.unclassifiable.push({ bookingId: booking.id, reason: "deposit amount is not an integer string" });
      }
      continue;
    }
    const events = await db
      .select({ eventType: processedEvents.eventType, processedAt: processedEvents.processedAt })
      .from(processedEvents)
      .where(eq(processedEvents.bookingId, booking.id))
      .all();
    const eventTypes = new Set(events.map((e) => e.eventType));
    const terminalEvents = events.filter((e) =>
      ["released", "forfeited", "refunded", "cancelled"].includes(e.eventType),
    );
    const resolution = (
      await db
        .select()
        .from(escrowDisputeResolutions)
        .where(eq(escrowDisputeResolutions.bookingId, booking.id))
        .limit(1)
        .all()
    )[0];
    const escrowState = booking.escrowState as EscrowState | null;

    if (escrowState === "released" || escrowState === "refunded") {
      // A terminal chain event should agree with the stored escrow state;
      // `released` state with a refund event (or the reverse) cannot be
      // classified safely, and neither can both a release and a forfeiture.
      const chainRelease = eventTypes.has("released") || eventTypes.has("forfeited");
      const chainRefund = eventTypes.has("refunded") || eventTypes.has("cancelled");
      const bothReleaseKinds = eventTypes.has("released") && eventTypes.has("forfeited");
      if (
        bothReleaseKinds ||
        (escrowState === "released" && chainRefund) ||
        (escrowState === "refunded" && chainRelease)
      ) {
        report.unclassifiable.push({
          bookingId: booking.id,
          reason: `escrow state "${escrowState}" conflicts with recorded chain events`,
        });
        continue;
      }
      if (resolution) {
        const occurredAt = resolution.decidedAt;
        append({
          providerProfileId: booking.providerProfileId,
          bookingId: booking.id,
          kind: "dispute_split",
          amount: signedAmount(booking.depositAmount, resolution.outcome === "refund-client"),
          txHash: resolution.txHash,
          occurredAt,
          sourceKey: `booking:${booking.id}:dispute_split`,
        });
      } else if (escrowState === "released") {
        const forfeited = eventTypes.has("forfeited") && !eventTypes.has("released");
        const occurredAt = terminalEvents[0]
          ? Math.floor(terminalEvents[0].processedAt / 1000)
          : toSeconds(booking.escrowReconciledAt ?? booking.createdAt);
        append({
          providerProfileId: booking.providerProfileId,
          bookingId: booking.id,
          kind: forfeited ? "deposit_forfeited" : "deposit_released",
          amount: signedAmount(booking.depositAmount),
          txHash: forfeited ? null : (booking.escrowReleaseTxHash ?? null),
          occurredAt,
          sourceKey: `booking:${booking.id}:${forfeited ? "deposit_forfeited" : "deposit_released"}`,
        });
      } else {
        const occurredAt = terminalEvents[0]
          ? Math.floor(terminalEvents[0].processedAt / 1000)
          : toSeconds(booking.escrowReconciledAt ?? booking.createdAt);
        append({
          providerProfileId: booking.providerProfileId,
          bookingId: booking.id,
          kind: "deposit_refunded",
          amount: signedAmount(booking.depositAmount, true),
          txHash: null,
          occurredAt,
          sourceKey: `booking:${booking.id}:deposit_refunded`,
        });
      }
    } else if (escrowState !== null && escrowState !== "locked") {
      report.unclassifiable.push({
        bookingId: booking.id,
        reason: `unknown escrow state "${String(booking.escrowState)}"`,
      });
    }

    if (validAmount(booking.balanceAmount) && booking.balanceAmount !== "0") {
      const occurredAt = toSeconds(booking.escrowReconciledAt ?? booking.createdAt);
      if (booking.balanceState === "paid_platform") {
        append({
          providerProfileId: booking.providerProfileId,
          bookingId: booking.id,
          kind: "balance_paid_platform",
          amount: signedAmount(booking.balanceAmount),
          txHash: booking.balancePaymentTxHash ?? null,
          occurredAt,
          sourceKey: `booking:${booking.id}:balance_paid_platform`,
        });
      } else if (booking.balanceState === "paid_cash") {
        append({
          providerProfileId: booking.providerProfileId,
          bookingId: booking.id,
          kind: "balance_paid_cash",
          amount: signedAmount(booking.balanceAmount),
          txHash: null,
          occurredAt,
          sourceKey: `booking:${booking.id}:balance_paid_cash`,
        });
      }
    }

    if (
      booking.inPersonBalanceAmount !== null &&
      validAmount(booking.inPersonBalanceAmount) &&
      booking.inPersonBalanceAmount !== "0"
    ) {
      append({
        providerProfileId: booking.providerProfileId,
        bookingId: booking.id,
        kind: "balance_paid_cash",
        amount: signedAmount(booking.inPersonBalanceAmount),
        txHash: null,
        occurredAt: booking.inPersonBalanceCorrectedAt ?? toSeconds(booking.escrowReconciledAt ?? booking.createdAt),
        sourceKey: `booking:${booking.id}:in_person_balance`,
      });
      if (
        booking.inPersonBalanceCorrectedAt !== null &&
        booking.inPersonBalancePreviousAmount !== null &&
        validAmount(booking.inPersonBalancePreviousAmount)
      ) {
        append({
          providerProfileId: booking.providerProfileId,
          bookingId: booking.id,
          kind: "balance_cash_correction",
          amount: deltaAmount(booking.inPersonBalanceAmount, booking.inPersonBalancePreviousAmount),
          txHash: null,
          occurredAt: booking.inPersonBalanceCorrectedAt,
          sourceKey: `booking:${booking.id}:balance_cash_correction`,
        });
      }
    }
  }

  const cashOutRows = await db.select().from(cashOuts).all();
  for (const row of cashOutRows) {
    report.cashOutsProcessed += 1;
    const owner = await getProviderProfileByWallet(db, row.providerWalletAddress);
    if (!owner) {
      report.unclassifiable.push({
        bookingId: `cashout:${row.id}`,
        reason: "cash-out has no matching provider profile",
      });
      continue;
    }
    if (row.status === "sent" || row.status === "paid_out") {
      append({
        providerProfileId: owner.id,
        cashOutId: row.id,
        kind: "cash_out_sent",
        amount: signedAmount(row.amount, true),
        txHash: row.paymentTxHash ?? null,
        occurredAt: row.sentAt ?? row.updatedAt,
        sourceKey: `cashout:${row.id}:cash_out_sent`,
      });
    } else if (row.status === "failed" && (row.sentAt !== null || row.paymentTxHash !== null)) {
      append({
        providerProfileId: owner.id,
        cashOutId: row.id,
        kind: "cash_out_sent",
        amount: signedAmount(row.amount, true),
        txHash: row.paymentTxHash ?? null,
        occurredAt: row.sentAt ?? row.updatedAt,
        sourceKey: `cashout:${row.id}:cash_out_sent`,
      });
      append({
        providerProfileId: owner.id,
        cashOutId: row.id,
        kind: "cash_out_failed",
        amount: signedAmount(row.amount),
        txHash: null,
        occurredAt: row.updatedAt,
        sourceKey: `cashout:${row.id}:cash_out_failed`,
      });
    }
  }
  return report;
}
