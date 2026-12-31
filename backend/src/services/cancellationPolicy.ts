/**
 * Issue #349: the one definition of cancellation outcomes.
 *
 * A policy is an ordered list of tiers. Each tier says how many whole hours
 * before the appointment it starts and what share of the deposit (in basis
 * points, 10000 = 100%) the client gets back. Tiers are ordered from the
 * longest notice to the shortest and must be strictly descending. A tier
 * applies when the time left before the appointment is at least its
 * `hoursBefore` (the boundary belongs to the longer-notice tier). When no
 * tier matches, the refund share is zero.
 *
 * Provider cancellations and no-shows have their own fixed refund shares
 * on the policy, so the same module decides every reason.
 *
 * Amounts use integer arithmetic on the smallest unit. The client share is
 * rounded down to a whole unit; the provider receives the remainder, so
 * `clientAmount + providerAmount` always equals the deposit.
 */
import type { DisputeOutcome, DisputeReason } from "../db/schema.js";

export const CANCELLATION_BASIS_POINTS = 10000;
export const MAX_CANCELLATION_TIERS = 5;
export const MAX_CANCELLATION_TIER_HOURS = 720;

export interface CancellationTier {
  /** Whole hours before the appointment when this tier starts. */
  hoursBefore: number;
  /** Client refund share in basis points (0..10000). */
  refundBps: number;
}

export interface CancellationPolicy {
  tiers: CancellationTier[];
  /** Refund share when the provider cancels. */
  providerCancelRefundBps: number;
  /** Refund share when the client does not show up. */
  clientNoShowRefundBps: number;
  /** Refund share when the provider does not show up. */
  providerNoShowRefundBps: number;
}

export interface CancellationAmounts {
  clientAmount: string;
  providerAmount: string;
  refundBps: number;
  /** The tier that decided the outcome, or `null` when none matched. */
  tierHoursBefore: number | null;
}

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

/** The one-tier policy that matches the old single cancellation window:
 * full refund at or before `windowHours`, nothing after it. */
export function policyFromCancellationWindow(windowHours: number): CancellationPolicy {
  const hours = Number.isInteger(windowHours) && windowHours >= 0 ? windowHours : 0;
  return {
    tiers: [{ hoursBefore: hours, refundBps: CANCELLATION_BASIS_POINTS }],
    providerCancelRefundBps: CANCELLATION_BASIS_POINTS,
    clientNoShowRefundBps: 0,
    providerNoShowRefundBps: CANCELLATION_BASIS_POINTS,
  };
}

/** Returns validation errors, or an empty list for a valid policy. */
export function validateCancellationPolicy(raw: unknown): string[] {
  const errors: string[] = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return ["Cancellation policy must be an object."];
  }
  const value = raw as Record<string, unknown>;
  if (!Array.isArray(value.tiers)) {
    return ["Cancellation policy must list at least one tier."];
  }
  if (value.tiers.length < 1 || value.tiers.length > MAX_CANCELLATION_TIERS) {
    errors.push(`Cancellation policy must have between 1 and ${MAX_CANCELLATION_TIERS} tiers.`);
  }
  let previousHours: number | undefined;
  value.tiers.forEach((tier, index) => {
    if (!tier || typeof tier !== "object" || Array.isArray(tier)) {
      errors.push(`Tier ${index + 1} must be an object.`);
      return;
    }
    const entry = tier as Record<string, unknown>;
    if (!isIntegerInRange(entry.hoursBefore, 0, MAX_CANCELLATION_TIER_HOURS)) {
      errors.push(`Tier ${index + 1} hours before the appointment must be a whole number between 0 and ${MAX_CANCELLATION_TIER_HOURS}.`);
    } else {
      if (previousHours !== undefined && entry.hoursBefore >= previousHours) {
        errors.push("Tiers must be ordered from longest to shortest and must not overlap or repeat.");
      }
      previousHours = entry.hoursBefore;
    }
    if (!isIntegerInRange(entry.refundBps, 0, CANCELLATION_BASIS_POINTS)) {
      errors.push(`Tier ${index + 1} refund share must be a whole number of basis points between 0 and ${CANCELLATION_BASIS_POINTS}.`);
    }
  });
  for (const key of ["providerCancelRefundBps", "clientNoShowRefundBps", "providerNoShowRefundBps"] as const) {
    if (value[key] !== undefined && !isIntegerInRange(value[key], 0, CANCELLATION_BASIS_POINTS)) {
      errors.push(`${key} must be a whole number of basis points between 0 and ${CANCELLATION_BASIS_POINTS}.`);
    }
  }
  return errors;
}

/** Turns a validated input into a complete policy, filling the fixed
 * provider-cancel/no-show terms with their defaults. */
export function normalizeCancellationPolicy(raw: unknown): CancellationPolicy | undefined {
  if (validateCancellationPolicy(raw).length > 0) {
    return undefined;
  }
  const value = raw as Record<string, unknown>;
  const tiers = (value.tiers as Array<Record<string, unknown>>).map((tier) => ({
    hoursBefore: tier.hoursBefore as number,
    refundBps: tier.refundBps as number,
  }));
  return {
    tiers,
    providerCancelRefundBps: (value.providerCancelRefundBps as number | undefined) ?? CANCELLATION_BASIS_POINTS,
    clientNoShowRefundBps: (value.clientNoShowRefundBps as number | undefined) ?? 0,
    providerNoShowRefundBps: (value.providerNoShowRefundBps as number | undefined) ?? CANCELLATION_BASIS_POINTS,
  };
}

/** Reads a stored policy. Invalid or missing JSON falls back to the
 * one-tier policy for `fallbackWindowHours`. */
export function parseCancellationPolicy(
  raw: string | null | undefined,
  fallbackWindowHours = 0,
): CancellationPolicy {
  if (typeof raw === "string" && raw.trim() !== "") {
    try {
      const parsed = normalizeCancellationPolicy(JSON.parse(raw));
      if (parsed) return parsed;
    } catch {
      // Fall through to the single-window policy.
    }
  }
  return policyFromCancellationWindow(fallbackWindowHours);
}

export function serializeCancellationPolicy(policy: CancellationPolicy): string {
  return JSON.stringify(policy);
}

/** The deadline of the first (longest-notice) tier. */
export function cancellationDeadlineForPolicy(policy: CancellationPolicy, appointmentStartsAt: number): number {
  const first = policy.tiers[0];
  return appointmentStartsAt - (first ? first.hoursBefore : 0) * 3600;
}

/** The refund share and matching tier at the moment of cancellation. */
export function refundBpsAt(
  policy: CancellationPolicy,
  appointmentStartsAt: number,
  cancelAt: number,
): { refundBps: number; tierHoursBefore: number | null } {
  const remainingSeconds = appointmentStartsAt - cancelAt;
  for (const tier of policy.tiers) {
    if (remainingSeconds >= tier.hoursBefore * 3600) {
      return { refundBps: tier.refundBps, tierHoursBefore: tier.hoursBefore };
    }
  }
  return { refundBps: 0, tierHoursBefore: null };
}

/** Exact client and provider amounts for the client cancelling at
 * `cancelAt`. The client's share is rounded down; the provider receives
 * the remainder of the basis-point split. */
export function computeCancellationAmounts(
  policy: CancellationPolicy,
  appointmentStartsAt: number,
  depositAmount: string,
  cancelAt: number,
): CancellationAmounts {
  const deposit = BigInt(depositAmount);
  if (deposit < 0n) {
    throw new RangeError(`Deposit amount must not be negative, got ${depositAmount}`);
  }
  const { refundBps, tierHoursBefore } = refundBpsAt(policy, appointmentStartsAt, cancelAt);
  const client = (deposit * BigInt(refundBps)) / BigInt(CANCELLATION_BASIS_POINTS);
  const provider = deposit - client;
  return {
    clientAmount: client.toString(),
    providerAmount: provider.toString(),
    refundBps,
    tierHoursBefore,
  };
}

export const computeCancellationOutcome = computeCancellationAmounts;

/** The refund share for any dispute reason. `undefined` for
 * `"disagreement"` -- no policy-implied outcome. */
export function refundBpsForReason(
  policy: CancellationPolicy,
  reason: DisputeReason,
  appointmentStartsAt: number,
  cancelAt: number,
): number | undefined {
  switch (reason) {
    case "provider-cancel":
      return policy.providerCancelRefundBps;
    case "provider-no-show":
      return policy.providerNoShowRefundBps;
    case "client-no-show":
      return policy.clientNoShowRefundBps;
    case "client-cancel":
      return refundBpsAt(policy, appointmentStartsAt, cancelAt).refundBps;
    case "disagreement":
      return undefined;
  }
}

export function disputeOutcomeForRefundBps(refundBps: number): DisputeOutcome {
  if (refundBps >= CANCELLATION_BASIS_POINTS) return "refund-client";
  if (refundBps <= 0) return "pay-provider";
  return "split";
}

/** Exact amounts for a dispute reason. `undefined` for `"disagreement"`. */
export function computeReasonAmounts(
  policy: CancellationPolicy,
  reason: DisputeReason,
  appointmentStartsAt: number,
  depositAmount: string,
  cancelAt: number,
): CancellationAmounts | undefined {
  const refundBps = refundBpsForReason(policy, reason, appointmentStartsAt, cancelAt);
  if (refundBps === undefined) return undefined;
  const deposit = BigInt(depositAmount);
  const client = (deposit * BigInt(refundBps)) / BigInt(CANCELLATION_BASIS_POINTS);
  const tier =
    reason === "client-cancel"
      ? refundBpsAt(policy, appointmentStartsAt, cancelAt).tierHoursBefore
      : null;
  return {
    clientAmount: client.toString(),
    providerAmount: (deposit - client).toString(),
    refundBps,
    tierHoursBefore: tier,
  };
}

/** Reads a profile's stored policy, falling back to its old single window. */
export function resolveProviderCancellationPolicy(profile: {
  cancellationPolicy?: string | null;
  cancellationWindowHours: number;
}): CancellationPolicy {
  return parseCancellationPolicy(profile.cancellationPolicy, profile.cancellationWindowHours);
}

/** Reads a booking's frozen policy. Pre-change rows have no stored policy:
 * derive the single window from the stored deadline and appointment start.
 * Without an appointment start, use a zero-hour tier measured at the stored
 * deadline, which produces the same before/after outcome as the old rule. */
export function resolveBookingCancellationPolicy(
  booking: { cancellationPolicy?: string | null; cancelDeadline: number },
  appointmentStartsAt?: number | null,
): CancellationPolicy {
  if (typeof booking.cancellationPolicy === "string" && booking.cancellationPolicy.trim() !== "") {
    try {
      const parsed = normalizeCancellationPolicy(JSON.parse(booking.cancellationPolicy));
      if (parsed) return parsed;
    } catch {
      // Fall through to the derived single-window policy.
    }
  }
  if (appointmentStartsAt !== undefined && appointmentStartsAt !== null) {
    const hours = Math.max(0, Math.round((appointmentStartsAt - booking.cancelDeadline) / 3600));
    return policyFromCancellationWindow(hours);
  }
  return policyFromCancellationWindow(0);
}

/** Appointment time a booking's frozen policy measures from. Stored
 * bookings always keep `cancelDeadline = appointment - firstTierHours`, so
 * the appointment can be reconstructed without a slot lookup. */
export function appointmentForBookingPolicy(
  booking: { cancellationPolicy?: string | null; cancelDeadline: number },
): number {
  const policy = resolveBookingCancellationPolicy(booking);
  if (typeof booking.cancellationPolicy === "string" && booking.cancellationPolicy.trim() !== "") {
    try {
      const parsed = normalizeCancellationPolicy(JSON.parse(booking.cancellationPolicy));
      if (parsed) {
        return booking.cancelDeadline + parsed.tiers[0]!.hoursBefore * 3600;
      }
    } catch {
      // Fall through.
    }
  }
  return booking.cancelDeadline;
}
