/**
 * Issue #348: grouping a bookings list by its series and summarising one.
 * Pure helpers, shared by the client's My bookings page and the shop panel.
 */
import type { Money } from "../api/types";

export interface SeriesGroupItem {
  id: string;
  seriesId?: string | null;
  slotStartsAt?: number | null;
  deposit: Money;
  escrowState: "locked" | "released" | "refunded" | null;
  lifecycle?: { action?: string; outcome?: string };
  declinedAt?: number | null;
  isExpiredHold?: boolean;
}

export interface SeriesSummary {
  total: number;
  completed: number;
  upcoming: number;
  cancelled: number;
  /** Sum of deposits still held in escrow, in USDC smallest units. */
  depositHeld: string;
}

export type BookingGroup<T extends SeriesGroupItem> =
  | { kind: "series"; seriesId: string; items: T[]; summary: SeriesSummary }
  | { kind: "single"; item: T };

function isCancelledOccurrence(item: SeriesGroupItem): boolean {
  if (item.isExpiredHold) return true;
  if (item.declinedAt != null) return true;
  if (item.escrowState === "refunded") return true;
  const lifecycle = item.lifecycle;
  if (lifecycle?.action === "refunded") return true;
  if (lifecycle?.action === "resolved" && lifecycle.outcome === "refund-client") return true;
  return false;
}

function isCompletedOccurrence(item: SeriesGroupItem): boolean {
  if (isCancelledOccurrence(item)) return false;
  if (item.escrowState === "released") return true;
  return item.lifecycle?.action === "released" || item.lifecycle?.action === "resolved";
}

export function summariseSeries(items: readonly SeriesGroupItem[]): SeriesSummary {
  let completed = 0;
  let upcoming = 0;
  let cancelled = 0;
  let depositHeld = 0n;
  for (const item of items) {
    if (isCancelledOccurrence(item)) {
      cancelled += 1;
      continue;
    }
    if (isCompletedOccurrence(item)) {
      completed += 1;
      continue;
    }
    upcoming += 1;
    if (item.escrowState === "locked") {
      depositHeld += BigInt(item.deposit.amount);
    }
  }
  return { total: items.length, completed, upcoming, cancelled, depositHeld: depositHeld.toString() };
}

/** Groups occurrences by `seriesId` where each group sits where its first
 * occurrence appeared; standalone bookings stay in place. */
export function groupBookingsBySeries<T extends SeriesGroupItem>(
  items: readonly T[],
): BookingGroup<T>[] {
  const groups: BookingGroup<T>[] = [];
  const seriesGroupByid = new Map<string, Extract<BookingGroup<T>, { kind: "series" }>>();
  for (const item of items) {
    const seriesId = item.seriesId ?? null;
    if (!seriesId) {
      groups.push({ kind: "single", item });
      continue;
    }
    let group = seriesGroupByid.get(seriesId);
    if (!group) {
      group = { kind: "series", seriesId, items: [], summary: summariseSeries([]) };
      seriesGroupByid.set(seriesId, group);
      groups.push(group);
    }
    group.items.push(item);
  }
  for (const group of seriesGroupByid.values()) {
    group.summary = summariseSeries(group.items);
  }
  return groups;
}
