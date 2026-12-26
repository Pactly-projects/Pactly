/**
 * Test-and-seed helper: writes a plain booking hold row without any of the
 * booking service's checks. Kept out of `services/booking.ts` (and out of
 * every route) so a test or seed script shortcut can never become part of
 * a production path. See issue #334.
 */
import type { Db } from "../db/client.js";
import { insertBooking } from "../db/bookings.js";
import { generateBookingId } from "../services/booking.js";

export interface CreateBookingHoldInput {
  providerProfileId: string;
  clientWalletAddress: string;
  tokenAddress: string;
  /** Integer string, smallest unit (AD-7). */
  depositAmount: string;
  /** Integer string, smallest unit (AD-7); defaults to `"0"`. */
  balanceAmount?: string;
  /** UTC epoch seconds. */
  cancelDeadline: number;
  /** Supply only for tests that need a deterministic id. */
  bookingId?: string;
  /** Story 3.4: the slot this hold occupies, and the hold's own expiry. */
  slotId?: string;
  holdExpiresAt?: number;
}

/** Plain, unconditional hold insert for tests and seed data. The real
 * entry point for a client-facing hold is `holdSlot` in
 * `services/booking.ts`. */
export async function createBookingHold(db: Db, input: CreateBookingHoldInput): Promise<string> {
  const bookingId = input.bookingId ?? generateBookingId();
  await insertBooking(db, {
    id: bookingId,
    providerProfileId: input.providerProfileId,
    clientWalletAddress: input.clientWalletAddress,
    tokenAddress: input.tokenAddress,
    depositAmount: input.depositAmount,
    balanceAmount: input.balanceAmount,
    cancelDeadline: input.cancelDeadline,
    slotId: input.slotId,
    holdExpiresAt: input.holdExpiresAt,
    createdAt: Date.now(),
  });
  return bookingId;
}
