/** Issue #349: read-only helpers for the cancellation policy sent by the
 * server. The backend decides outcomes; the UI only renders the schedule
 * and formats shares from the payload. */
import type { CancellationPolicy, CancellationTier } from "../api/types";

export const MAX_CANCELLATION_TIERS = 5;

/** The one-tier policy that matches an old single cancellation window. */
export function policyFromWindow(windowHours: number): CancellationPolicy {
  const hours = Number.isInteger(windowHours) && windowHours >= 0 ? windowHours : 0;
  return {
    tiers: [{ hoursBefore: hours, refundBps: 10000 }],
    providerCancelRefundBps: 10000,
    clientNoShowRefundBps: 0,
    providerNoShowRefundBps: 10000,
  };
}

export function resolvePolicy(
  policy: CancellationPolicy | null | undefined,
  fallbackWindowHours: number,
): CancellationPolicy {
  return policy && Array.isArray(policy.tiers) && policy.tiers.length > 0
    ? policy
    : policyFromWindow(fallbackWindowHours);
}

/** The deadline of the first (longest-notice) tier. */
export function cancellationDeadlineForPolicy(policy: CancellationPolicy, appointmentStartsAt: number): number {
  const first = policy.tiers[0];
  return appointmentStartsAt - (first ? first.hoursBefore : 0) * 3600;
}

/** "100%" or "50%" for a basis-point share. */
export function formatRefundBps(refundBps: number): string {
  return `${Number((refundBps / 100).toFixed(2))}%`;
}

export interface TierRow {
  hoursBefore: number;
  refundBps: number;
  label: string;
}

/** Human-readable rows, longest notice first. A tier applies from its
 * `hoursBefore` down to the next tier's `hoursBefore`; the last tier comes
 * with the "after" consequence. */
export function scheduleRows(policy: CancellationPolicy): TierRow[] {
  return policy.tiers.map((tier: CancellationTier, index) => {
    const next = policy.tiers[index + 1];
    const range = next
      ? `${next.hoursBefore}-${tier.hoursBefore} hours before`
      : `${tier.hoursBefore}+ hours before`;
    const refund = formatRefundBps(tier.refundBps);
    const label =
      tier.refundBps >= 10000
        ? `${range}: full refund (${refund})`
        : tier.refundBps <= 0
          ? `${range}: no refund (${refund})`
          : `${range}: ${refund} refund`;
    return { hoursBefore: tier.hoursBefore, refundBps: tier.refundBps, label };
  });
}
