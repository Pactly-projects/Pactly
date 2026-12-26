/**
 * Timezone helpers shared by the slot-label feature (issue #64), the
 * weekday-break feature (issue #65), and shop-local weekly slot windows
 * across DST clock changes (issue #333).
 *
 * A slot is stored as UTC epoch seconds end to end; a shop's calendar and
 * weekly hours live in the shop's own IANA timezone. Pure `Intl` functions,
 * so they are testable without a browser and behave identically wherever the
 * process runs.
 *
 * DST disambiguation rules ({@link localDateToEpochSeconds}):
 * - **Gap (non-existent local wall-clock time during spring-forward):**
 *   moves forward by the transition offset delta (`targetAsUtc - offsetBefore`),
 *   so e.g. `02:30` on Europe/Berlin's spring-forward Sunday resolves to
 *   `03:30 CEST` and `02:15` on Australia/Lord_Howe's +30m spring-forward
 *   resolves to `02:45 +11:00`.
 * - **Overlap (repeated local wall-clock time during fall-back):**
 *   chooses the **earlier** (first) occurrence (`targetAsUtc - offsetBefore`),
 *   so a repeated wall-clock time produces one slot, never two.
 */

/** The default a shop starts with -- the zone the demo's own hours grid
 * has always been built in. A shop can change it to any IANA zone. */
export const DEFAULT_PROVIDER_TIMEZONE = "Europe/Istanbul";

/** `true` only for an IANA zone `Intl` actually knows. */
export function isValidTimeZone(timeZone: string): boolean {
  if (typeof timeZone !== "string" || timeZone.trim() === "") {
    return false;
  }
  try {
    // Constructing the formatter is the check: an unknown zone throws a
    // RangeError, a known one never does.
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export interface SlotLabel {
  /** Short weekday in the shop's zone, e.g. `"Mon"`. */
  weekday: string;
  /** 24-hour wall-clock time in the shop's zone, e.g. `"15:00"`. */
  time: string;
  /** The IANA zone the label was rendered in, e.g. `"Europe/Istanbul"`. */
  timeZone: string;
  /** `"Mon 15:00 (Europe/Istanbul)"` -- weekday, time and zone name together. */
  label: string;
}

const WEEKDAY_FORMAT: Intl.DateTimeFormatOptions = { weekday: "short" };
const TIME_FORMAT: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hour12: false };

/** Renders one stored instant (UTC epoch seconds) as the shop's own weekday,
 * time and timezone name. */
export function formatSlotInTimeZone(startsAt: number, timeZone: string): SlotLabel {
  const date = new Date(startsAt * 1000);
  const weekday = new Intl.DateTimeFormat("en-US", { ...WEEKDAY_FORMAT, timeZone }).format(date);
  const time = new Intl.DateTimeFormat("en-GB", { ...TIME_FORMAT, timeZone }).format(date);
  return { weekday, time, timeZone, label: `${weekday} ${time} (${timeZone})` };
}

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export interface LocalDate {
  year: number;
  /** 1 = January .. 12 = December */
  month: number;
  /** 1..31 */
  day: number;
}

export interface ZonedClock {
  /** `0` = Sunday .. `6` = Saturday, in the shop's zone. */
  weekday: number;
  /** Minutes since midnight, in the shop's zone (0..1439). */
  minuteOfDay: number;
}

export interface ZonedDateTime extends LocalDate, ZonedClock {
  /** Seconds within the current minute (0..59). */
  second: number;
}

const partsFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getPartsFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = partsFormatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    partsFormatterCache.set(timeZone, formatter);
  }
  return formatter;
}

/** Reads one stored instant (UTC epoch seconds) as the shop's own calendar
 * date, weekday, minute of day and second. */
export function zonedDateTime(startsAt: number, timeZone: string): ZonedDateTime {
  const parts = getPartsFormatter(timeZone).formatToParts(new Date(startsAt * 1000));
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = WEEKDAY_NAMES.indexOf(value("weekday"));
  if (weekday === -1) {
    throw new TypeError(`Could not read a weekday in timezone "${timeZone}"`);
  }
  const rawHour = Number(value("hour"));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(value("minute"));
  const second = Number(value("second"));
  return {
    year: Number(value("year")),
    month: Number(value("month")),
    day: Number(value("day")),
    weekday,
    minuteOfDay: hour * 60 + minute,
    second,
  };
}

/** Reads one stored instant (UTC epoch seconds) as the shop's own weekday
 * and minute of day. `hourCycle: "h23"` keeps midnight `00`, never `24`. */
export function zonedClock(startsAt: number, timeZone: string): ZonedClock {
  const { weekday, minuteOfDay } = zonedDateTime(startsAt, timeZone);
  return { weekday, minuteOfDay };
}

/** Pure Gregorian calendar addition (DST-free). */
export function addLocalDays(date: LocalDate, days: number): LocalDate {
  const d = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

/** Calendar weekday (`0` = Sunday .. `6` = Saturday) of a Gregorian local date. */
export function localDateWeekday(date: LocalDate): number {
  return new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
}

/** Offset in seconds east of UTC at `epochSeconds` (`localAsUtc - epochSeconds`). */
function timeZoneOffsetSeconds(epochSeconds: number, timeZone: string): number {
  const p = zonedDateTime(epochSeconds, timeZone);
  const hour = Math.floor(p.minuteOfDay / 60);
  const minute = p.minuteOfDay % 60;
  const asUtc = Math.floor(Date.UTC(p.year, p.month - 1, p.day, hour, minute, p.second) / 1000);
  return asUtc - epochSeconds;
}

function matchesLocalWallClock(
  epochSeconds: number,
  timeZone: string,
  year: number,
  month: number,
  day: number,
  minuteOfDay: number,
): boolean {
  const p = zonedDateTime(epochSeconds, timeZone);
  return p.year === year && p.month === month && p.day === day && p.minuteOfDay === minuteOfDay;
}

const TRANSITION_BRACKET_SECONDS = 36 * 60 * 60;
const MINUTES_PER_DAY = 24 * 60;

/**
 * Converts a shop-local date and minute-of-day `(timeZone, year, month, day,
 * minuteOfDay)` to a UTC epoch-second instant.
 *
 * - Validates `timeZone`, the Gregorian calendar date (`month` 1..12, valid
 *   `day`), and `minuteOfDay` (whole integer >= 0; values >= 1440 roll over
 *   into subsequent calendar days, e.g. `1440` is midnight at the end of the
 *   day).
 * - **Gap (skipped wall-clock time during spring-forward):** moves forward by
 *   the offset shift (`targetAsUtc - offsetBefore`), landing on the first
 *   valid local instant after the gap shifted by the skipped duration.
 * - **Overlap (repeated wall-clock time during fall-back):** returns the
 *   earlier (first) occurrence (`targetAsUtc - offsetBefore`), so a repeated
 *   hour produces one slot, never two.
 */
export function localDateToEpochSeconds(
  timeZone: string,
  year: number,
  month: number,
  day: number,
  minuteOfDay: number,
): number {
  if (!isValidTimeZone(timeZone)) {
    throw new RangeError(`Unknown IANA timezone "${timeZone}"`);
  }
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new RangeError(`Invalid local date (${year}-${month}-${day})`);
  }
  if (!Number.isInteger(minuteOfDay) || minuteOfDay < 0) {
    throw new RangeError(`minuteOfDay must be a non-negative integer, got ${minuteOfDay}`);
  }
  // Reject impossible calendar dates such as Feb 30.
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    throw new RangeError(`Calendar date does not exist: ${year}-${month}-${day}`);
  }

  const dayRollover = Math.floor(minuteOfDay / MINUTES_PER_DAY);
  const minute = minuteOfDay % MINUTES_PER_DAY;
  const resolvedDate = dayRollover === 0 ? { year, month, day } : addLocalDays({ year, month, day }, dayRollover);
  const hour = Math.floor(minute / 60);
  const min = minute % 60;
  const targetAsUtc = Math.floor(
    Date.UTC(resolvedDate.year, resolvedDate.month - 1, resolvedDate.day, hour, min, 0) / 1000,
  );

  const offsetBefore = timeZoneOffsetSeconds(targetAsUtc - TRANSITION_BRACKET_SECONDS, timeZone);
  const offsetAfter = timeZoneOffsetSeconds(targetAsUtc + TRANSITION_BRACKET_SECONDS, timeZone);

  if (offsetBefore === offsetAfter) {
    return targetAsUtc - offsetBefore;
  }

  const candBefore = targetAsUtc - offsetBefore;
  const candAfter = targetAsUtc - offsetAfter;
  const beforeMatches = matchesLocalWallClock(
    candBefore,
    timeZone,
    resolvedDate.year,
    resolvedDate.month,
    resolvedDate.day,
    minute,
  );
  const afterMatches = matchesLocalWallClock(
    candAfter,
    timeZone,
    resolvedDate.year,
    resolvedDate.month,
    resolvedDate.day,
    minute,
  );

  // Overlap (both offsets match): choose the earlier occurrence (`candBefore`
  // because `offsetBefore > offsetAfter` on fall-back).
  if (beforeMatches && afterMatches) {
    return Math.min(candBefore, candAfter);
  }
  if (beforeMatches) return candBefore;
  if (afterMatches) return candAfter;

  // Gap (neither offset matches, spring-forward where `offsetBefore < offsetAfter`):
  // move forward by the transition delta (`targetAsUtc - offsetBefore`).
  return candBefore;
}

/**
 * Advances `nowSeconds` by `days` calendar days in `timeZone`, preserving the
 * same local wall-clock time (and second). In zones with no clock changes
 * (such as `Europe/Istanbul`), this equals `nowSeconds + days * 86_400`
 * exactly; across a spring-forward or fall-back boundary, it adjusts by the
 * offset change instead of assuming every day has 86,400 seconds.
 */
export function addLocalCalendarDaysInstant(
  nowSeconds: number,
  days: number,
  timeZone: string,
): number {
  const local = zonedDateTime(nowSeconds, timeZone);
  const targetDate = addLocalDays(local, days);
  return (
    localDateToEpochSeconds(timeZone, targetDate.year, targetDate.month, targetDate.day, local.minuteOfDay) +
    local.second
  );
}

/**
 * Half-open UTC epoch-second window `[rangeStart, rangeEnd)` covering `days`
 * consecutive local calendar days starting at `date` (`YYYY-MM-DD`) in
 * `timeZone`. Uses local-midnight conversions rather than 86,400-second steps
 * so 23-hour, 23.5-hour, 24.5-hour and 25-hour DST days cover the exact local
 * calendar day(s).
 */
export function localDateWindowInTimeZone(
  date: string,
  timeZone: string,
  days = 1,
): { rangeStart: number; rangeEnd: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) {
    throw new RangeError(`Invalid calendar date "${date}": expected YYYY-MM-DD`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const start = localDateToEpochSeconds(timeZone, year, month, day, 0);
  const endDate = addLocalDays({ year, month, day }, days);
  const end = localDateToEpochSeconds(timeZone, endDate.year, endDate.month, endDate.day, 0);
  return { rangeStart: start, rangeEnd: end };
}
