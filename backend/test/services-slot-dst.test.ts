/**
 * Issue #333: shop-local weekly slot windows across DST clock changes.
 *
 * Uses the injected `FakeClock` from issue #329 to prove that weekly slot
 * generation, public slot windows, weekday updates, breaks, buffers and
 * booking windows preserve exact local wall-clock times across spring-forward
 * (gap), fall-back (overlap), 30-minute DST shifts, and no-DST zones.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";

import { createFakeClock } from "../src/clock.js";
import { replaceFutureSlots } from "../src/db/availabilitySlots.js";
import {
  filterSlotsOutsideAppointmentBuffer,
  generateWeeklySlots,
  isSlotInsideBreak,
  workingRangesForSlots,
  type WeeklyTimeRange,
} from "../src/services/availability.js";
import { isWithinBookingWindow } from "../src/services/bookingWindow.js";
import {
  getOwnProviderProfile,
  getPublicProviderProfile,
  setProviderBreaks,
  updateProviderAvailability,
  updateProviderRules,
  updateProviderTimezone,
} from "../src/services/profile.js";
import {
  addLocalCalendarDaysInstant,
  formatSlotInTimeZone,
  localDateToEpochSeconds,
  localDateWindowInTimeZone,
  zonedClock,
  zonedDateTime,
} from "../src/services/timezone.js";
import { closeDatabase, openTestDatabase, seedProviderProfile } from "./helpers.js";

const EVERY_DAY_9_TO_17: WeeklyTimeRange[] = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  startMinutes: 9 * 60,
  endMinutes: 17 * 60,
}));

const EXPECTED_HOURS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];

interface DstScenario {
  name: string;
  timeZone: string;
  /** Starting instant (ISO UTC) placed a few days before the clock change. */
  startIso: string;
  /** Number of local days spanning before, on, and after the clock change. */
  days: number;
  /** Change date YYYY-MM-DD and its expected duration in seconds. */
  changeDate: string;
  expectedDaySeconds: number;
}

const DST_MATRIX: DstScenario[] = [
  {
    name: "Europe/Istanbul (no DST, steady UTC+3 in spring)",
    timeZone: "Europe/Istanbul",
    startIso: "2026-03-27T00:00:00Z",
    days: 5,
    changeDate: "2026-03-29",
    expectedDaySeconds: 24 * 3600,
  },
  {
    name: "Europe/Istanbul (no DST, steady UTC+3 in autumn)",
    timeZone: "Europe/Istanbul",
    startIso: "2026-10-23T00:00:00Z",
    days: 5,
    changeDate: "2026-10-25",
    expectedDaySeconds: 24 * 3600,
  },
  {
    name: "Europe/Berlin spring-forward (CET -> CEST, 23h day)",
    timeZone: "Europe/Berlin",
    startIso: "2026-03-27T00:00:00Z",
    days: 5,
    changeDate: "2026-03-29",
    expectedDaySeconds: 23 * 3600,
  },
  {
    name: "Europe/Berlin fall-back (CEST -> CET, 25h day)",
    timeZone: "Europe/Berlin",
    startIso: "2026-10-23T00:00:00Z",
    days: 5,
    changeDate: "2026-10-25",
    expectedDaySeconds: 25 * 3600,
  },
  {
    name: "America/New_York spring-forward (EST -> EDT, 23h day)",
    timeZone: "America/New_York",
    startIso: "2026-03-06T00:00:00Z",
    days: 5,
    changeDate: "2026-03-08",
    expectedDaySeconds: 23 * 3600,
  },
  {
    name: "America/New_York fall-back (EDT -> EST, 25h day)",
    timeZone: "America/New_York",
    startIso: "2026-10-30T00:00:00Z",
    days: 5,
    changeDate: "2026-11-01",
    expectedDaySeconds: 25 * 3600,
  },
  {
    name: "Australia/Lord_Howe fall-back (30-min shift +11:00 -> +10:30, 24.5h day)",
    timeZone: "Australia/Lord_Howe",
    startIso: "2026-04-03T00:00:00Z",
    days: 5,
    changeDate: "2026-04-05",
    expectedDaySeconds: 24.5 * 3600,
  },
  {
    name: "Australia/Lord_Howe spring-forward (30-min shift +10:30 -> +11:00, 23.5h day)",
    timeZone: "Australia/Lord_Howe",
    startIso: "2026-10-02T00:00:00Z",
    days: 5,
    changeDate: "2026-10-04",
    expectedDaySeconds: 23.5 * 3600,
  },
  {
    name: "Pacific/Apia spring-forward (+13 -> +14, 23h day, 2020 transition)",
    timeZone: "Pacific/Apia",
    startIso: "2020-09-25T00:00:00Z",
    days: 5,
    changeDate: "2020-09-27",
    expectedDaySeconds: 23 * 3600,
  },
  {
    name: "Pacific/Apia fall-back (+14 -> +13, 25h day, 2021 transition)",
    timeZone: "Pacific/Apia",
    startIso: "2021-04-02T00:00:00Z",
    days: 5,
    changeDate: "2021-04-04",
    expectedDaySeconds: 25 * 3600,
  },
  {
    name: "Pacific/Apia steady +13 in 2026 (no DST)",
    timeZone: "Pacific/Apia",
    startIso: "2026-09-25T00:00:00Z",
    days: 5,
    changeDate: "2026-09-27",
    expectedDaySeconds: 24 * 3600,
  },
];

test("DST matrix: weekly 09:00-17:00 slots preserve exact local wall-clock times across every zone and change date", () => {
  for (const scenario of DST_MATRIX) {
    const clock = createFakeClock(new Date(scenario.startIso));
    const window = localDateWindowInTimeZone(scenario.changeDate, scenario.timeZone);
    assert.equal(
      window.rangeEnd - window.rangeStart,
      scenario.expectedDaySeconds,
      `${scenario.name}: expected day length ${scenario.expectedDaySeconds}s`,
    );

    const slots = generateWeeklySlots({
      timeZone: scenario.timeZone,
      nowSeconds: clock.nowSeconds(),
      days: scenario.days,
      weeklyRanges: EVERY_DAY_9_TO_17,
      sessionLengthMinutes: 60,
    });

    // Group generated slots by shop-local calendar date.
    const byDate = new Map<string, string[]>();
    for (const startsAt of slots) {
      const local = zonedDateTime(startsAt, scenario.timeZone);
      const dateKey = `${local.year}-${String(local.month).padStart(2, "0")}-${String(local.day).padStart(2, "0")}`;
      const label = formatSlotInTimeZone(startsAt, scenario.timeZone);
      const list = byDate.get(dateKey) ?? [];
      list.push(label.time);
      byDate.set(dateKey, list);
    }

    assert.ok(byDate.has(scenario.changeDate), `${scenario.name}: missing slots on change date ${scenario.changeDate}`);
    for (const [dateKey, times] of byDate) {
      // Every full day (excluding the partial start date if startIso is after 09:00 local)
      // must carry the exact 09:00..16:00 wall-clock hours, never shifted by an hour.
      if (times.length === EXPECTED_HOURS.length) {
        assert.deepEqual(times, EXPECTED_HOURS, `${scenario.name} on ${dateKey}`);
      } else {
        for (const t of times) {
          assert.ok(EXPECTED_HOURS.includes(t), `${scenario.name} on ${dateKey}: unexpected time ${t}`);
        }
      }
    }
    assert.deepEqual(byDate.get(scenario.changeDate), EXPECTED_HOURS, `${scenario.name} on change date`);
  }
});

test("gap rule (skipped hour): moves forward by the transition delta across 60m, 30m and 24h gaps", () => {
  // Europe/Berlin 2026-03-29: 02:00 -> 03:00 (+60m gap). 02:30 moves forward to 03:30 CEST (01:30Z).
  const berlinGap = localDateToEpochSeconds("Europe/Berlin", 2026, 3, 29, 2 * 60 + 30);
  assert.equal(berlinGap, Math.floor(Date.UTC(2026, 2, 29, 1, 30, 0) / 1000));
  assert.equal(formatSlotInTimeZone(berlinGap, "Europe/Berlin").time, "03:30");

  // America/New_York 2026-03-08: 02:00 -> 03:00 (+60m gap). 02:30 moves forward to 03:30 EDT (07:30Z).
  const nyGap = localDateToEpochSeconds("America/New_York", 2026, 3, 8, 2 * 60 + 30);
  assert.equal(nyGap, Math.floor(Date.UTC(2026, 2, 8, 7, 30, 0) / 1000));
  assert.equal(formatSlotInTimeZone(nyGap, "America/New_York").time, "03:30");

  // Australia/Lord_Howe 2026-10-04: 02:00 -> 02:30 (+30m gap). 02:15 moves forward 30m to 02:45 +11:00.
  const lhGap = localDateToEpochSeconds("Australia/Lord_Howe", 2026, 10, 4, 2 * 60 + 15);
  assert.equal(lhGap, Math.floor(Date.UTC(2026, 9, 3, 15, 45, 0) / 1000));
  assert.equal(formatSlotInTimeZone(lhGap, "Australia/Lord_Howe").time, "02:45");

  // Pacific/Apia 2020-09-27: 03:00 -> 04:00 (+60m gap). 03:30 moves forward to 04:30 +14:00.
  const apiaDstGap = localDateToEpochSeconds("Pacific/Apia", 2020, 9, 27, 3 * 60 + 30);
  assert.equal(formatSlotInTimeZone(apiaDstGap, "Pacific/Apia").time, "04:30");

  // Pacific/Apia 2011-12-30: skipped entire calendar day (-10 -> +14). 09:00 moves forward to 2011-12-31 09:00.
  const apiaDateLine = localDateToEpochSeconds("Pacific/Apia", 2011, 12, 30, 9 * 60);
  const apiaResolved = zonedDateTime(apiaDateLine, "Pacific/Apia");
  assert.equal(apiaResolved.year, 2011);
  assert.equal(apiaResolved.month, 12);
  assert.equal(apiaResolved.day, 31);
  assert.equal(apiaResolved.minuteOfDay, 9 * 60);

  // Weekly generation over Berlin's spring-forward window (01:00..04:00, 60m sessions)
  // never produces duplicate or overlapping instants when 02:00 shifts forward onto 03:00.
  const clock = createFakeClock(new Date("2026-03-28T20:00:00Z"));
  const slots = generateWeeklySlots({
    timeZone: "Europe/Berlin",
    nowSeconds: clock.nowSeconds(),
    days: 1,
    weeklyRanges: [{ weekday: 0, startMinutes: 60, endMinutes: 240 }], // Sun 01:00-04:00
    sessionLengthMinutes: 60,
  });
  const times = slots.map((s) => formatSlotInTimeZone(s, "Europe/Berlin").time);
  assert.deepEqual(times, ["01:00", "03:00"]);
  assert.equal(slots[1]! - slots[0]!, 3600);
});

test("overlap rule (repeated hour): generates one slot (earlier occurrence), never two", () => {
  // Europe/Berlin 2026-10-25: 02:00..03:00 happens twice (CEST 00:00Z, then CET 01:00Z).
  const berlinOverlap = localDateToEpochSeconds("Europe/Berlin", 2026, 10, 25, 2 * 60 + 30);
  assert.equal(berlinOverlap, Math.floor(Date.UTC(2026, 9, 25, 0, 30, 0) / 1000));
  assert.equal(formatSlotInTimeZone(berlinOverlap, "Europe/Berlin").time, "02:30");

  // America/New_York 2026-11-01: 01:00..02:00 repeats (EDT 05:00Z, then EST 06:00Z).
  const nyOverlap = localDateToEpochSeconds("America/New_York", 2026, 11, 1, 1 * 60 + 30);
  assert.equal(nyOverlap, Math.floor(Date.UTC(2026, 10, 1, 5, 30, 0) / 1000));
  assert.equal(formatSlotInTimeZone(nyOverlap, "America/New_York").time, "01:30");

  // Australia/Lord_Howe 2026-04-05: 01:30..02:00 repeats (30-min shift).
  const lhOverlap = localDateToEpochSeconds("Australia/Lord_Howe", 2026, 4, 5, 1 * 60 + 45);
  assert.equal(lhOverlap, Math.floor(Date.UTC(2026, 3, 4, 14, 45, 0) / 1000));
  assert.equal(formatSlotInTimeZone(lhOverlap, "Australia/Lord_Howe").time, "01:45");

  // Weekly slot generation across Berlin's repeated hour produces ONE 02:00 slot, not two.
  const clock = createFakeClock(new Date("2026-10-24T20:00:00Z"));
  const slots = generateWeeklySlots({
    timeZone: "Europe/Berlin",
    nowSeconds: clock.nowSeconds(),
    days: 1,
    weeklyRanges: [{ weekday: 0, startMinutes: 60, endMinutes: 240 }], // Sun 01:00-04:00
    sessionLengthMinutes: 60,
  });
  const times = slots.map((s) => formatSlotInTimeZone(s, "Europe/Berlin").time);
  assert.deepEqual(times, ["01:00", "02:00", "03:00"]);
  // 02:00 CEST (00:00Z) -> 03:00 CET (02:00Z) is 2 real hours apart because the repeated 02:00 CET is skipped.
  assert.equal(slots[1]!, Math.floor(Date.UTC(2026, 9, 25, 0, 0, 0) / 1000));
  assert.equal(slots[2]!, Math.floor(Date.UTC(2026, 9, 25, 2, 0, 0) / 1000));
});

test("breaks, buffers, and booking window respect the shop's local calendar across DST transitions", async () => {
  const result = openTestDatabase();
  try {
    const wallet = Keypair.random().publicKey();
    const providerId = await seedProviderProfile(result, {
      walletAddress: wallet,
      isApproved: true,
      sessionLengthMinutes: 60,
    });
    // Berlin shop, 10-day booking horizon, 30-min post-appointment buffer.
    const clock = createFakeClock(new Date("2026-03-25T09:00:00+01:00")); // 4 days before Berlin spring-forward
    await updateProviderTimezone(result.db, wallet, "Europe/Berlin", clock.nowSeconds());
    await updateProviderRules(result.db, wallet, {
      priceAmount: "50000000",
      depositRateBps: 2000,
      cancellationWindowHours: 24,
      maxBookingDaysAhead: 10,
      bufferMinutes: 30,
    });

    // Generate 15 days of 09:00-17:00 slots (spanning spring-forward on 2026-03-29).
    const allSlots = generateWeeklySlots({
      timeZone: "Europe/Berlin",
      nowSeconds: clock.nowSeconds(),
      days: 15,
      weeklyRanges: EVERY_DAY_9_TO_17,
      sessionLengthMinutes: 60,
    });
    await updateProviderAvailability(result.db, wallet, { slots: allSlots }, clock.nowSeconds());

    // Set a Sunday lunch break 12:00-14:00 Berlin local time.
    await setProviderBreaks(
      result.db,
      wallet,
      [{ weekday: 0, startMinute: 12 * 60, endMinute: 14 * 60 }],
      clock.nowSeconds(),
    );

    const publicView = await getPublicProviderProfile(result.db, providerId, clock.nowSeconds());
    // 1) Break: Sunday 2026-03-29 (spring-forward day) omits 12:00 and 13:00 Berlin time, keeps 11:00 and 14:00.
    const sunSlots = publicView.slots.filter((s) => {
      const d = zonedDateTime(s, "Europe/Berlin");
      return d.year === 2026 && d.month === 3 && d.day === 29;
    });
    assert.deepEqual(
      sunSlots.map((s) => formatSlotInTimeZone(s, "Europe/Berlin").time),
      ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
    );
    assert.equal(
      isSlotInsideBreak(localDateToEpochSeconds("Europe/Berlin", 2026, 3, 29, 12 * 60), "Europe/Berlin", [
        { weekday: 0, startMinute: 12 * 60, endMinute: 14 * 60 },
      ]),
      true,
    );
    const ranges = workingRangesForSlots(sunSlots, 60, "Europe/Berlin");
    assert.deepEqual(ranges.get(0), { startMinute: 9 * 60, endMinute: 17 * 60 });

    // 2) Booking window: 10 calendar days from 2026-03-25 09:00 CET is 2026-04-04 09:00 CEST
    // (10 * 86,400 - 3,600 seconds because of spring-forward).
    const exactHorizon = localDateToEpochSeconds("Europe/Berlin", 2026, 4, 4, 9 * 60);
    const pastHorizon = localDateToEpochSeconds("Europe/Berlin", 2026, 4, 4, 10 * 60);
    assert.equal(exactHorizon - clock.nowSeconds(), 10 * 86_400 - 3600);
    assert.equal(isWithinBookingWindow(exactHorizon, clock.nowSeconds(), 10, "Europe/Berlin"), true);
    assert.equal(isWithinBookingWindow(pastHorizon, clock.nowSeconds(), 10, "Europe/Berlin"), false);
    assert.ok(publicView.slots.includes(exactHorizon));
    assert.ok(!publicView.slots.includes(pastHorizon));

    // 3) Appointment buffer across spring-forward: a 60m session at 01:00 CET (00:00Z)
    // ends at 03:00 CEST (01:00Z); a 30m buffer blocks 03:15 CEST and allows 03:30 CEST.
    const lockedAt0100 = localDateToEpochSeconds("Europe/Berlin", 2026, 3, 29, 60);
    const at0315 = localDateToEpochSeconds("Europe/Berlin", 2026, 3, 29, 3 * 60 + 15);
    const at0330 = localDateToEpochSeconds("Europe/Berlin", 2026, 3, 29, 3 * 60 + 30);
    assert.deepEqual(filterSlotsOutsideAppointmentBuffer([at0315, at0330], [lockedAt0100], 60, 30), [at0330]);
  } finally {
    closeDatabase(result);
  }
});

test("public 30-day window and weekday update use shop-local calendar across fall-back", async () => {
  const result = openTestDatabase();
  try {
    const wallet = Keypair.random().publicKey();
    const providerId = await seedProviderProfile(result, {
      walletAddress: wallet,
      isApproved: true,
      sessionLengthMinutes: 60,
    });
    // Start 2026-10-10 10:00 EDT in America/New_York; 30 local calendar days later is
    // 2026-11-09 10:00 EST (which is 30 * 86,400 + 3,600 seconds away across fall-back).
    const clock = createFakeClock(new Date("2026-10-10T14:00:00Z")); // 10:00 EDT
    await updateProviderTimezone(result.db, wallet, "America/New_York", clock.nowSeconds());

    const day30Local = localDateToEpochSeconds("America/New_York", 2026, 11, 9, 10 * 60);
    const day30Plus1h = localDateToEpochSeconds("America/New_York", 2026, 11, 9, 11 * 60);
    assert.equal(day30Local - clock.nowSeconds(), 30 * 86_400 + 3600);
    assert.equal(addLocalCalendarDaysInstant(clock.nowSeconds(), 30, "America/New_York"), day30Local);

    // Save slots including day30Local (which UTC 30*86400 would have mistakenly dropped!) and day30Plus1h.
    await updateProviderAvailability(result.db, wallet, { slots: [day30Local, day30Plus1h] }, clock.nowSeconds());
    const pub = await getPublicProviderProfile(result.db, providerId, clock.nowSeconds());
    assert.ok(pub.slots.includes(day30Local), "30th local calendar day slot must be inside public 30-day window");
    assert.ok(!pub.slots.includes(day30Plus1h), "slot 1h past 30 local calendar days must be outside public window");

    // Weekday update on Monday (weekday 1) in America/New_York: 2026-11-02 20:00 EST is
    // 2026-11-03T01:00:00Z (Tuesday in UTC!), but Monday in New York.
    const monEveningNy = localDateToEpochSeconds("America/New_York", 2026, 11, 2, 20 * 60);
    assert.equal(new Date(monEveningNy * 1000).getUTCDay(), 2); // Tuesday in UTC
    assert.equal(zonedClock(monEveningNy, "America/New_York").weekday, 1); // Monday in NY

    const tueMorningNy = localDateToEpochSeconds("America/New_York", 2026, 11, 3, 9 * 60);
    await replaceFutureSlots(result.db, providerId, [tueMorningNy], clock.nowSeconds(), null, clock);

    // Updating weekday=1 (Monday) saves monEveningNy and preserves Tuesday's slot.
    const updated = await updateProviderAvailability(
      result.db,
      wallet,
      { weekday: 1, slots: [monEveningNy] },
      clock.nowSeconds(),
    );
    assert.deepEqual(updated.slots, [monEveningNy, tueMorningNy]);

    // Changing timezone while future slots exist leaves existing instants untouched;
    // subsequently replacing future slots uses the new timezone.
    const afterTzChange = await updateProviderTimezone(result.db, wallet, "Europe/Berlin", clock.nowSeconds());
    assert.deepEqual(afterTzChange.slots, [monEveningNy, tueMorningNy]);
    const own = await getOwnProviderProfile(result.db, wallet, clock.nowSeconds());
    assert.equal(own.timezone, "Europe/Berlin");
  } finally {
    closeDatabase(result);
  }
});
