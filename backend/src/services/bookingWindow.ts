import { addLocalCalendarDaysInstant } from "./timezone.js";

const DAY_SECONDS = 24 * 60 * 60;

/**
 * Checks whether `startsAt` falls inside the shop's booking horizon
 * (`maxBookingDaysAhead` calendar days from `now`). When `timeZone` is given,
 * calendar days are measured in that shop's own calendar (so 23-hour and
 * 25-hour DST days do not shift the cutoff by an hour); without a timezone,
 * falls back to `now + maxBookingDaysAhead * 86_400`.
 */
export function isWithinBookingWindow(
  startsAt: number,
  now: number,
  maxBookingDaysAhead?: number | null,
  timeZone?: string,
): boolean {
  if (maxBookingDaysAhead == null) return true;
  if (timeZone) {
    return startsAt <= addLocalCalendarDaysInstant(now, maxBookingDaysAhead, timeZone);
  }
  return startsAt <= now + maxBookingDaysAhead * DAY_SECONDS;
}
