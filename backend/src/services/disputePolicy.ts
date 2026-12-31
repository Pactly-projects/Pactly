/**
 * The suggested dispute outcome, decided by the booking's frozen
 * cancellation policy (issue #349). Provider cancellation and provider
 * no-show point at a full refund; client no-show points at the full deposit
 * for the provider; client cancellation uses the booking's tiered schedule.
 * `"disagreement"` has no policy-implied outcome at all -- `undefined`,
 * never a guessed value.
 *
 * Shared by `services/booking.ts` (which states it before a dispute) and
 * the reconciler (which records it when the chain confirms the dispute),
 * so the two can never derive different suggestions.
 */
import type { DisputeOutcome, DisputeReason } from "../db/schema.js";
import {
  appointmentForBookingPolicy,
  disputeOutcomeForRefundBps,
  refundBpsForReason,
  resolveBookingCancellationPolicy,
} from "./cancellationPolicy.js";

export function computeSuggestedOutcome(
  reason: DisputeReason,
  booking: { cancelDeadline: number; cancellationPolicy?: string | null },
  now: number,
): DisputeOutcome | undefined {
  const policy = resolveBookingCancellationPolicy(booking);
  const appointment = appointmentForBookingPolicy(booking);
  const refundBps = refundBpsForReason(policy, reason, appointment, now);
  return refundBps === undefined ? undefined : disputeOutcomeForRefundBps(refundBps);
}
