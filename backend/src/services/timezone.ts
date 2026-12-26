/**
 * Timezone helpers shared by the slot-label feature (issue #64) and the
 * weekday-break feature (issue #65).
 *
 * A slot is UTC epoch seconds end to end; a timezone only ever changes its
 * *label*, never the stored instant. Breaks are named in the shop's own
 * wall clock, so a stored instant is read back as that zone's weekday and
 * minute of day. Pure `Intl` functions, so they are testable without a
 * browser and behave identically wherever the process runs.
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

export interface ZonedClock {
  /** `0` = Sunday .. `6` = Saturday, in the shop's zone. */
  weekday: number;
  /** Minutes since midnight, in the shop's zone (0..1439). */
  minuteOfDay: number;
}

/** Reads one stored instant (UTC epoch seconds) as the shop's own weekday
 * and minute of day. `hourCycle: "h23"` keeps midnight `00`, never `24`. */
export function zonedClock(startsAt: number, timeZone: string): ZonedClock {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(startsAt * 1000));
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = WEEKDAY_NAMES.indexOf(value("weekday"));
  if (weekday === -1) {
    throw new TypeError(`Could not read a weekday in timezone "${timeZone}"`);
  }
  return { weekday, minuteOfDay: Number(value("hour")) * 60 + Number(value("minute")) };
}

export interface ZonedDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Reads an instant as the shop's own calendar date and wall-clock time. */
export function zonedDateTime(startsAt: number, timeZone: string): ZonedDateTime {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(startsAt * 1000));
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? "0");
  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    hour: value("hour"),
    minute: value("minute"),
    second: value("second"),
  };
}

/** The shop-local calendar date as `YYYY-MM-DD`. */
export function zonedDateString(startsAt: number, timeZone: string): string {
  const { year, month, day } = zonedDateTime(startsAt, timeZone);
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Offset of `timeZone` at an instant, in seconds east of UTC. */
function timeZoneOffsetSeconds(epochSeconds: number, timeZone: string): number {
  const local = zonedDateTime(epochSeconds, timeZone);
  const asUtcSeconds = Math.floor(
    Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second) / 1000,
  );
  return asUtcSeconds - epochSeconds;
}

/** Turns a wall-clock time in `timeZone` into a UTC epoch second. Runs a
 * short fixed-point pass so a DST offset change between the guess and the
 * answer is resolved against the zone's own offset at the result. */
export function zonedDateTimeToEpochSeconds(local: ZonedDateTime, timeZone: string): number {
  const localAsUtc = Math.floor(
    Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second) / 1000,
  );
  let guess = localAsUtc;
  for (let pass = 0; pass < 4; pass += 1) {
    const next = localAsUtc - timeZoneOffsetSeconds(guess, timeZone);
    if (next === guess) break;
    guess = next;
  }
  return guess;
}

function addCalendarDays(local: ZonedDateTime, days: number): ZonedDateTime {
  const date = new Date(Date.UTC(local.year, local.month - 1, local.day + days));
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: local.hour,
    minute: local.minute,
    second: local.second,
  };
}

/** Weekly occurrence instants that keep the same local wall-clock start
 * time in `timeZone`. Across a DST change the UTC gap is therefore not a
 * fixed 604800 seconds -- the local hour stays put. */
export function weeklyOccurrenceStarts(
  firstStartsAt: number,
  occurrenceCount: number,
  timeZone: string,
  intervalWeeks = 1,
): number[] {
  if (!Number.isInteger(occurrenceCount) || occurrenceCount < 0) {
    throw new RangeError("occurrenceCount must be a non-negative integer");
  }
  if (!Number.isInteger(intervalWeeks) || intervalWeeks < 1) {
    throw new RangeError("intervalWeeks must be a positive integer");
  }
  if (occurrenceCount === 0) return [];
  const zone = isValidTimeZone(timeZone) ? timeZone : DEFAULT_PROVIDER_TIMEZONE;
  const firstLocal = zonedDateTime(firstStartsAt, zone);
  const starts = [firstStartsAt];
  for (let index = 1; index < occurrenceCount; index += 1) {
    const local = addCalendarDays(firstLocal, index * intervalWeeks * 7);
    starts.push(zonedDateTimeToEpochSeconds(local, zone));
  }
  return starts;
}
