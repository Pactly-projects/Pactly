import type { AnySchemaObject } from "ajv";

type Schema = AnySchemaObject;
const text: Schema = { type: "string" };
const requiredText: Schema = { type: "string", minLength: 1 };
const integer: Schema = { type: "integer" };
const flag: Schema = { type: "boolean" };
const amount: Schema = { type: "string", pattern: "^[0-9]+$" };
const decimal: Schema = { type: "string", pattern: "^[0-9]+(\\.[0-9]+)?$" };
const depositBps: Schema = { type: "integer", minimum: 1, maximum: 10000 };
const date: Schema = { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" };
const object = (properties: Record<string, Schema>, required: string[] = Object.keys(properties)): Schema =>
  ({ type: "object", properties, required, additionalProperties: true });
const array = (items: Schema): Schema => ({ type: "array", items });
const nullable = (schema: Schema): Schema => ({ anyOf: [schema, { type: "null" }] });
const choice = (...values: string[]): Schema => ({ type: "string", enum: values });
const jsonObject: Schema = { type: "object" };
const signed = object({ signedXdr: requiredText });
const application = object({
  name: { type: "string", minLength: 2 }, title: text, categoryId: text, location: text, serviceDescription: text,
  sessionFormat: choice("in_person", "video"), sessionLengthMinutes: integer, priceAmount: amount,
  depositRateBps: depositBps, cancellationWindowHours: integer,
});
const answers: Schema = { type: "object", additionalProperties: text };
const quote = object({
  amount, quotedAt: integer, maxAgeSeconds: integer,
  fiat: object({ amount: decimal, currency: text }, ["amount"]),
}, ["amount", "quotedAt", "fiat"]);

function body(schema: Schema, code = "invalid_request", required = true) {
  return { schema, code, required };
}

export const requestSchemas: Record<string, ReturnType<typeof body>> = {
  "POST /auth/challenge": body(object({ publicKey: requiredText })),
  "POST /auth/verify": body(object({ transaction: requiredText })),
  "POST /auth/passkey/register/options": body(object({ displayName: text }, []), "invalid_request", false),
  "POST /auth/passkey/register/verify": body(object({ registrationId: requiredText, response: jsonObject })),
  "POST /auth/passkey/login/verify": body(object({ loginId: requiredText, response: jsonObject })),
  "POST /auth/passkey-kit/submit": body(object({ xdr: requiredText })),
  "POST /auth/passkey-kit/session": body(object({
    contractId: requiredText,
    credential: object({ id: text, publicKey: text, transports: array(text) }, ["id", "publicKey"]),
  }, ["contractId"])),
  "POST /auth/assertion/verify": body(object({ assertionId: requiredText, response: jsonObject })),
  "POST /me/sign": body(object({ unsignedXdr: requiredText, passkeyContractId: text }, ["unsignedXdr"])),
  "PUT /me/provider/rules": body(object({
    priceAmount: amount, depositRateBps: depositBps, cancellationWindowHours: integer,
    minimumNoticeMinutes: integer, maxBookingDaysAhead: nullable(integer),
    bufferMinutes: integer, reminderTiming: choice("same-morning", "day-before"),
  }, ["priceAmount", "depositRateBps", "cancellationWindowHours"]), "INVALID_RULES"),
  "PUT /me/provider/pause": body(object({ paused: flag }), "INVALID_PAUSE"),
  "PUT /me/provider/breaks": body(object({
    breaks: array(object({ weekday: integer, startMinute: integer, endMinute: integer })),
  }), "INVALID_BREAKS"),
  "PUT /me/provider/timezone": body(object({ timezone: requiredText }), "INVALID_TIMEZONE"),
  "PUT /me/provider/availability": body(object({ slots: array(integer) }), "INVALID_SLOTS"),
  "PUT /me/provider/profile": body(object({
    title: text, bio: text, languages: array(text), sessionLengthMinutes: integer, location: text,
  }), "INVALID_PROFILE"),
  "POST /me/provider/availability/close-date": body(object({
    date, endDate: date, tzOffsetMinutes: integer,
  }, ["date"]), "INVALID_DATE"),
  "POST /me/provider/closed-dates": body(object({ date }), "INVALID_CLOSED_DATE"),
  "POST /me/provider/application/deposit-preview": body(object({
    priceAmount: amount, depositRateBps: depositBps,
  }), "INVALID_APPLICATION"),
  "POST /me/provider/application": body(application, "INVALID_APPLICATION"),
  "PUT /me/provider/application": body(application, "INVALID_APPLICATION"),
  "POST /bookings/hold": body(object({
    providerId: requiredText, slotStartsAt: integer, tzOffsetMinutes: integer,
    clientEmail: text, renewExpired: flag, intakeAnswers: answers,
  }, ["providerId", "slotStartsAt"])),
  "POST /bookings/:id/reschedule": body(object({ slotStartsAt: integer })),
  "POST /bookings/:id/lock": body(object({
    rebuild: flag, anchorQuoteId: { type: ["string", "number"] },
  }, []), "invalid_request", false),
  "POST /bookings/:id/submit": body(signed),
  "POST /bookings/:id/silence-reminder": body(object({ silenced: flag }, []), "invalid_request", false),
  "POST /bookings/:id/anchor/verify": body(signed),
  "POST /bookings/:id/deposit/local": body(object({ quote }, []), "invalid_request", false),
  "POST /bookings/:id/deposit/local/trustline": body(object({
    signedXdr: requiredText, quote,
  }, ["signedXdr"])),
  "POST /me/provider/anchor/verify": body(signed),
  "POST /me/provider/cash-out": body(object({ amount: requiredText })),
  "POST /me/provider/cash-out/:id/submit": body(signed),
  "POST /bookings/:id/dispute": body(object({
    reason: requiredText, note: text, evidenceHash: text,
  }, ["reason"])),
  "POST /admin/bookings/:id/resolve": body(object({
    outcome: choice("refund-client", "pay-provider"), reason: text,
  }, ["outcome"])),
  "POST /admin/applications/:id/decide": body(object({
    outcome: choice("approve", "reject"), reason: text,
  }, ["outcome"])),
  "PUT /admin/applications/:id/note": body(object({ note: nullable(text) })),
  "POST /admin/providers/:id/suspend": body(object({ reason: requiredText }), "INVALID_SUSPENSION_REASON"),
  "POST /bookings/:id/balance/submit": body(signed),
  "PUT /bookings/:id/intake": body(object({ answers }), "INVALID_INTAKE_ANSWERS"),
  "POST /bookings/:id/balance/in-person/correct": body(object({ amount }), "INVALID_AMOUNT"),
  "POST /admin/categories": body(object({ name: requiredText, slug: requiredText })),
  "PATCH /admin/categories/:id/visibility": body(object({ visible: flag })),
  "POST /providers/:id/report": body(object({ reason: requiredText }), "INVALID_REASON"),
  "POST /bookings/:id/note": body(object({ note: nullable(text) }, []), "invalid_request", false),
  "POST /bookings/:id/late-note": body(object({ lateNote: nullable(text) }, []), "invalid_request", false),
  "POST /bookings/:id/review": body(object({ rating: integer, comment: text }), "INVALID_REVIEW"),
  "POST /providers/:id/waitlist": body(object({ date, note: nullable(text) }, ["date"]), "INVALID_WAITLIST_DATE"),
};
