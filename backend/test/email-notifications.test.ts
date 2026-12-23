import "./testConfigEnv.js";

import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import http from "node:http";
import net from "node:net";

import { Hono } from "hono";

import { openDatabase } from "../src/db/client.js";
import { getOutboundNotificationById } from "../src/db/notifications.js";
import { NOTIFICATION_KINDS, type NotificationKind } from "../src/db/schema.js";
import { RateLimitStore } from "../src/http/rateLimit.js";
import { buildReleaseMailto } from "../src/services/booking.js";
import {
  buildRawMimeMessage,
  CALENDAR_ATTACHMENT_KINDS,
  EmailConfirmationRateLimitError,
  EmailNotificationService,
  HttpEmailTransport,
  LogEmailTransport,
  registerNotificationRoutes,
  renderBookingNotificationEmail,
  SensitiveNotificationContentError,
  signEmailWebhookBody,
  SmtpEmailTransport,
  type BookingNotificationPayload,
  type EmailMessage,
  type NotificationTransport,
  type TransportDeliveryResult,
} from "../src/notifications/index.js";

function dynamicSigningMaterial(): string {
  return randomBytes(24).toString("hex");
}

function samplePayload(overrides: Partial<BookingNotificationPayload> = {}): BookingNotificationPayload {
  return {
    bookingId: "019600000000000000000000000000ab",
    providerProfileId: "shop-kadikoy-1",
    shopName: "Defne Terapi",
    // 2026-07-15 11:30:00 UTC -> 14:30 in Europe/Istanbul (+03:00), 07:30 in America/New_York (-04:00)
    startsAt: Date.UTC(2026, 6, 15, 11, 30, 0) / 1000,
    previousStartsAt: Date.UTC(2026, 6, 14, 10, 0, 0) / 1000,
    durationMinutes: 50,
    shopTimezone: "Europe/Istanbul",
    sessionFormat: "in-person",
    location: "Moda Cad. 18, Kadıköy",
    escrowPath: "trustless-work",
    calendarRevision: 1,
    reminderMinutesBefore: 1440,
    audience: "client",
    waitlistDate: "2026-07-15",
    holdExpiresAt: Date.UTC(2026, 6, 15, 11, 40, 0) / 1000,
    disputeOutcome: "refund-client",
    proofUrl: "https://pactly.example/proof/019600000000000000000000000000ab",
    updatedAt: Date.UTC(2026, 6, 10, 8, 0, 0) / 1000,
    ...overrides,
  };
}

class MemoryTransport implements NotificationTransport {
  readonly name = "memory";
  readonly sent: EmailMessage[] = [];
  nextResult: TransportDeliveryResult | ((msg: EmailMessage) => TransportDeliveryResult) = {
    status: "delivered",
    providerMessageId: "mem-1",
  };

  async send(message: EmailMessage): Promise<TransportDeliveryResult> {
    this.sent.push(message);
    return typeof this.nextResult === "function" ? this.nextResult(message) : this.nextResult;
  }
}

function createNotificationTestApp(options: {
  service: EmailNotificationService;
  db: ReturnType<typeof openDatabase>["db"];
  webhookSecret: string;
}) {
  const app = new Hono<{ Variables: { walletAddress: string } }>();
  registerNotificationRoutes(app, {
    db: options.db,
    service: options.service,
    webhookSecret: options.webhookSecret,
    requireAuth: async (c, next) => {
      const wallet = c.req.header("x-test-wallet");
      if (!wallet) return c.json({ code: "unauthorized", message: "Sign in required." }, 401);
      c.set("walletAddress", wallet);
      await next();
    },
  });
  return app;
}

// ---------------------------------------------------------------------------
// 1. Template rendering tests (EN & TR, timezones, attachments, headers, PII)
// ---------------------------------------------------------------------------

test("templates exist in English and Turkish for every notification kind with text+HTML, shop timezone and unsubscribe header", () => {
  const unsubscribeUrl = "https://pactly.example/notifications/unsubscribe?token=abc";

  for (const kind of NOTIFICATION_KINDS) {
    for (const locale of ["en", "tr"] as const) {
      const msg = renderBookingNotificationEmail({
        to: "recipient@example.com",
        from: "Pactly <no-reply@pactly.example>",
        kind,
        locale,
        payload: samplePayload(),
        appBaseUrl: "https://pactly.example",
        unsubscribeUrl,
      });

      assert.ok(msg.subject.length > 0, `empty subject for ${kind}/${locale}`);
      assert.ok(msg.text.length > 20, `empty text for ${kind}/${locale}`);
      assert.ok(msg.html.includes(`<html lang="${locale}">`), `missing html lang for ${kind}/${locale}`);
      // Shop timezone Europe/Istanbul (+03:00): 11:30 UTC -> 14:30.
      assert.ok(msg.text.includes("14:30"), `expected 14:30 in ${kind}/${locale} text: ${msg.text}`);
      assert.ok(msg.text.includes("Europe/Istanbul"), `expected timezone in ${kind}/${locale}`);
      assert.ok(msg.html.includes("14:30"), `expected 14:30 in ${kind}/${locale} html`);
      // RFC 8058 one-click unsubscribe headers & body link.
      assert.equal(msg.headers["List-Unsubscribe"], `<${unsubscribeUrl}>`);
      assert.equal(msg.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
      assert.ok(msg.text.includes(unsubscribeUrl));
      assert.ok(msg.html.includes(unsubscribeUrl));

      if (CALENDAR_ATTACHMENT_KINDS.has(kind)) {
        assert.equal(msg.attachments.length, 1, `expected .ics attachment for ${kind}`);
        const att = msg.attachments[0]!;
        assert.equal(att.filename, "pactly-019600000000000000000000000000ab.ics");
        assert.ok(att.content.includes("BEGIN:VCALENDAR"));
        if (kind === "booking_cancelled") {
          assert.equal(att.method, "CANCEL");
          assert.ok(att.content.includes("STATUS:CANCELLED"));
        } else {
          assert.equal(att.method, "REQUEST");
          assert.ok(att.content.includes("STATUS:CONFIRMED"));
        }
      } else {
        assert.equal(msg.attachments.length, 0, `unexpected attachment for ${kind}`);
      }
    }
  }
});

test("unknown recipient language renders English with a link to switch to Turkish", () => {
  const switchUrl = "https://pactly.example/notifications/locale?token=switch-tr";
  const msg = renderBookingNotificationEmail({
    to: "client@example.com",
    from: "Pactly <no-reply@pactly.example>",
    kind: "booking_locked",
    locale: null,
    payload: samplePayload({ shopTimezone: "America/New_York" }),
    appBaseUrl: "https://pactly.example",
    unsubscribeUrl: "https://pactly.example/notifications/unsubscribe?token=u1",
    switchToTurkishUrl: switchUrl,
  });

  assert.ok(msg.html.includes('<html lang="en">'));
  // 11:30 UTC in July -> 07:30 EDT (America/New_York)
  assert.ok(msg.text.includes("07:30"));
  assert.ok(msg.text.includes("America/New_York"));
  assert.ok(msg.text.includes(switchUrl));
  assert.ok(msg.html.includes(switchUrl));
});

test("privacy guard rejects intake answers, private notes and full Stellar wallet addresses", () => {
  const fullWallet = `G${"B".repeat(55)}`;
  assert.throws(
    () =>
      renderBookingNotificationEmail({
        to: "client@example.com",
        from: "Pactly <no-reply@pactly.example>",
        kind: "booking_locked",
        locale: "en",
        payload: { ...samplePayload(), note: "private client note" } as BookingNotificationPayload,
        appBaseUrl: "https://pactly.example",
        unsubscribeUrl: "https://pactly.example/notifications/unsubscribe?token=u1",
      }),
    SensitiveNotificationContentError,
  );

  assert.throws(
    () =>
      renderBookingNotificationEmail({
        to: "client@example.com",
        from: "Pactly <no-reply@pactly.example>",
        kind: "booking_locked",
        locale: "en",
        payload: { ...samplePayload(), intakeAnswers: [{ answer: "secret" }] } as BookingNotificationPayload,
        appBaseUrl: "https://pactly.example",
        unsubscribeUrl: "https://pactly.example/notifications/unsubscribe?token=u1",
      }),
    SensitiveNotificationContentError,
  );

  assert.throws(
    () =>
      renderBookingNotificationEmail({
        to: "client@example.com",
        from: "Pactly <no-reply@pactly.example>",
        kind: "booking_locked",
        locale: "en",
        payload: samplePayload({ shopName: `Shop ${fullWallet}` }),
        appBaseUrl: "https://pactly.example",
        unsubscribeUrl: "https://pactly.example/notifications/unsubscribe?token=u1",
      }),
    SensitiveNotificationContentError,
  );
});

test("MIME builder creates multipart/mixed with alternative text+HTML, ICS attachment and List-Unsubscribe headers", () => {
  const msg = renderBookingNotificationEmail({
    to: "client@example.com",
    from: "Pactly <no-reply@pactly.example>",
    kind: "booking_locked",
    locale: "tr",
    payload: samplePayload(),
    appBaseUrl: "https://pactly.example",
    unsubscribeUrl: "https://pactly.example/notifications/unsubscribe?token=u1",
  });
  const mime = buildRawMimeMessage(msg);
  assert.ok(mime.includes("Content-Type: multipart/mixed;"));
  assert.ok(mime.includes("Content-Type: multipart/alternative;"));
  assert.ok(mime.includes("Content-Type: text/plain; charset=utf-8"));
  assert.ok(mime.includes("Content-Type: text/html; charset=utf-8"));
  assert.ok(mime.includes("Content-Type: text/calendar; charset=utf-8; method=REQUEST"));
  assert.ok(mime.includes("List-Unsubscribe: <https://pactly.example/notifications/unsubscribe?token=u1>"));
  assert.ok(mime.includes("List-Unsubscribe-Post: List-Unsubscribe=One-Click"));
});

// ---------------------------------------------------------------------------
// 2. Transport tests: log transport, fake HTTP server, fake SMTP mail catcher
// ---------------------------------------------------------------------------

test("LogEmailTransport logs metadata and delivers without network access", async () => {
  const lines: string[] = [];
  const transport = new LogEmailTransport((line) => lines.push(line));
  const msg = renderBookingNotificationEmail({
    to: "dev@example.com",
    from: "Pactly <no-reply@pactly.example>",
    kind: "appointment_reminder",
    locale: "en",
    payload: samplePayload(),
    appBaseUrl: "https://pactly.example",
    unsubscribeUrl: "https://pactly.example/notifications/unsubscribe?token=u1",
  });
  const res = await transport.send(msg);
  assert.equal(res.status, "delivered");
  assert.equal(lines.length, 1);
  assert.ok(lines[0]!.includes("dev@example.com"));
  assert.ok(lines[0]!.includes("listUnsubscribe=true"));
});

test("HttpEmailTransport handles success, temporary failure (503/429) and hard bounce against a fake HTTP server", async () => {
  let mode: "ok" | "temp" | "bounce" = "ok";
  let lastPayload: Record<string, unknown> | undefined;

  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      lastPayload = JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>;
      if (mode === "ok") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ id: "provider-msg-42" }));
      } else if (mode === "temp") {
        res.writeHead(429, { "content-type": "application/json", "retry-after": "120" });
        res.end(JSON.stringify({ error: "Rate limited upstream" }));
      } else {
        res.writeHead(422, { "content-type": "application/json" });
        res.end(JSON.stringify({ bounceType: "bounce", message: "Mailbox does not exist" }));
      }
    });
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as net.AddressInfo;
  const transport = new HttpEmailTransport({
    apiUrl: `http://127.0.0.1:${addr.port}/send`,
    apiKey: dynamicSigningMaterial(),
  });

  const msg = renderBookingNotificationEmail({
    to: "client@example.com",
    from: "Pactly <no-reply@pactly.example>",
    kind: "booking_locked",
    locale: "en",
    payload: samplePayload(),
    appBaseUrl: "https://pactly.example",
    unsubscribeUrl: "https://pactly.example/notifications/unsubscribe?token=u1",
  });

  try {
    mode = "ok";
    const okRes = await transport.send(msg);
    assert.equal(okRes.status, "delivered");
    assert.equal(okRes.providerMessageId, "provider-msg-42");
    assert.ok(lastPayload);
    const payloadObj = lastPayload as Record<string, unknown>;
    assert.equal(payloadObj.to, "client@example.com");
    assert.equal((payloadObj.attachments as unknown[]).length, 1);

    mode = "temp";
    const tempRes = await transport.send(msg);
    assert.equal(tempRes.status, "temporary_failure");
    assert.equal(tempRes.retryAfterSeconds, 120);

    mode = "bounce";
    const bounceRes = await transport.send(msg);
    assert.equal(bounceRes.status, "permanent_failure");
    assert.equal(bounceRes.bounceType, "bounce");
  } finally {
    server.close();
  }
});

test("SmtpEmailTransport delivers a full lock, reminder and release sequence to a fake local mail catcher and classifies 451/550", async () => {
  let smtpBehavior: "accept" | "temp_451" | "bounce_550" = "accept";
  const capturedRawMessages: string[] = [];

  const smtpServer = net.createServer((socket) => {
    socket.write("220 fake-mailcatcher.local ESMTP ready\r\n");
    let inData = false;
    let dataBuffer = "";
    let lineBuffer = "";

    socket.on("data", (chunk) => {
      const text = chunk.toString("utf8");
      if (inData) {
        dataBuffer += text;
        if (dataBuffer.includes("\r\n.\r\n")) {
          const [raw] = dataBuffer.split("\r\n.\r\n");
          capturedRawMessages.push(raw ?? "");
          inData = false;
          dataBuffer = "";
          socket.write("250 2.0.0 Queued as fake-id\r\n");
        }
        return;
      }

      lineBuffer += text;
      while (lineBuffer.includes("\r\n")) {
        const idx = lineBuffer.indexOf("\r\n");
        const cmd = lineBuffer.slice(0, idx);
        lineBuffer = lineBuffer.slice(idx + 2);
        const upper = cmd.toUpperCase();
        if (upper.startsWith("EHLO")) {
          socket.write("250-fake-mailcatcher.local\r\n250 OK\r\n");
        } else if (upper.startsWith("MAIL FROM")) {
          socket.write("250 OK\r\n");
        } else if (upper.startsWith("RCPT TO")) {
          if (smtpBehavior === "temp_451") {
            socket.write("451 4.7.1 Temporary local problem\r\n");
          } else if (smtpBehavior === "bounce_550") {
            socket.write("550 5.1.1 User unknown\r\n");
          } else {
            socket.write("250 OK\r\n");
          }
        } else if (upper === "DATA") {
          inData = true;
          socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
        } else if (upper === "QUIT") {
          socket.write("221 Bye\r\n");
          socket.end();
        }
      }
    });
  });

  await new Promise<void>((resolve) => smtpServer.listen(0, "127.0.0.1", resolve));
  const addr = smtpServer.address() as net.AddressInfo;
  const transport = new SmtpEmailTransport({ host: "127.0.0.1", port: addr.port });

  try {
    // Full lock -> reminder -> release sequence.
    const sequenceKinds: NotificationKind[] = [
      "booking_locked",
      "appointment_reminder",
      "booking_released",
    ];
    for (const kind of sequenceKinds) {
      const msg = renderBookingNotificationEmail({
        to: "client@example.com",
        from: "Pactly <no-reply@pactly.example>",
        kind,
        locale: "en",
        payload: samplePayload(),
        appBaseUrl: "https://pactly.example",
        unsubscribeUrl: `https://pactly.example/notifications/unsubscribe?token=${kind}`,
      });
      const res = await transport.send(msg);
      assert.equal(res.status, "delivered");
    }

    assert.equal(capturedRawMessages.length, 3);
    assert.ok(capturedRawMessages[0]!.includes("text/calendar"));
    assert.equal(capturedRawMessages[1]!.includes("text/calendar"), false);
    assert.equal(capturedRawMessages[2]!.includes("text/calendar"), false);
    for (const raw of capturedRawMessages) {
      assert.ok(raw.includes("List-Unsubscribe:"));
      assert.ok(raw.includes("List-Unsubscribe-Post: List-Unsubscribe=One-Click"));
    }

    // Temporary 451 failure.
    smtpBehavior = "temp_451";
    const tempMsg = renderBookingNotificationEmail({
      to: "client@example.com",
      from: "Pactly <no-reply@pactly.example>",
      kind: "appointment_reminder",
      locale: "en",
      payload: samplePayload(),
      appBaseUrl: "https://pactly.example",
      unsubscribeUrl: "https://pactly.example/notifications/unsubscribe?token=t1",
    });
    const tempRes = await transport.send(tempMsg);
    assert.equal(tempRes.status, "temporary_failure");

    // Permanent 550 bounce.
    smtpBehavior = "bounce_550";
    const bounceRes = await transport.send(tempMsg);
    assert.equal(bounceRes.status, "permanent_failure");
    assert.equal(bounceRes.bounceType, "bounce");
  } finally {
    smtpServer.close();
  }
});

// ---------------------------------------------------------------------------
// 3. End-to-end verification, address change, rate limit, unsubscribe, webhook
// ---------------------------------------------------------------------------

test("unconfirmed addresses receive only confirmation; changing address cancels old pending confirmation; single-use enforced", async () => {
  const { db, sqlite } = openDatabase(":memory:");
  const transport = new MemoryTransport();
  let now = 1_750_000_000;
  const signingSecret = dynamicSigningMaterial();
  const webhookSecret = dynamicSigningMaterial();

  const service = new EmailNotificationService({
    transport,
    from: "Pactly <no-reply@pactly.example>",
    appBaseUrl: "https://pactly.example",
    signingSecret,
    confirmRateLimitStore: new RateLimitStore(),
    now: () => now,
  });

  const clientWallet = "GCLIENTTESTWALLET000000000000000000000000000000000000001";
  const shopWallet = "GSHOPTESTWALLET00000000000000000000000000000000000000002";

  try {
    // Client adds first email -> confirmation sent, still unverified.
    const first = await service.setEmail(db, clientWallet, "first@example.com", { locale: null });
    assert.equal(first.confirmationSent, true);
    assert.equal(first.status.verified, false);
    assert.equal(transport.sent.length, 1);
    assert.equal(transport.sent[0]!.headers["X-Pactly-Notification-Kind"], "email_confirmation");

    // Enqueue a booking notification while still unconfirmed -> MUST be skipped, never emailed.
    const q1 = service.enqueueBookingNotification(db, {
      idempotencyKey: "lock:b1:unconfirmed",
      recipientWallet: clientWallet,
      kind: "booking_locked",
      payload: samplePayload(),
    });
    const d1 = await service.deliverDueNotifications(db);
    assert.equal(d1.skipped, 1);
    assert.equal(d1.delivered, 0);
    assert.equal(transport.sent.length, 1); // still only confirmation
    const row1 = await getOutboundNotificationById(db, q1.id);
    assert.equal(row1?.state, "skipped");
    assert.equal(row1?.lastError, "email_unconfirmed");

    // Changing email cancels pending confirmation for the old address!
    const second = await service.setEmail(db, clientWallet, "second@example.com", { locale: "tr" });
    assert.equal(second.cancelledPreviousTokens, 1);
    assert.equal(transport.sent.length, 2);

    // Clicking the old token MUST fail as cancelled.
    const oldAttempt = service.confirmEmail(db, first.confirmationToken!);
    assert.equal(oldAttempt.status, "cancelled");

    // Clicking the new token succeeds once, and replay fails as already_used.
    const confirmed = service.confirmEmail(db, second.confirmationToken!);
    assert.equal(confirmed.status, "confirmed");
    assert.equal(confirmed.email, "second@example.com");

    const replay = service.confirmEmail(db, second.confirmationToken!);
    assert.equal(replay.status, "already_used");

    // Now a booking notification IS delivered in Turkish with .ics attached!
    service.enqueueBookingNotification(db, {
      idempotencyKey: "lock:b1:confirmed",
      recipientWallet: clientWallet,
      kind: "booking_locked",
      payload: samplePayload(),
    });
    const d2 = await service.deliverDueNotifications(db);
    assert.equal(d2.delivered, 1);
    const lockEmail = transport.sent[2]!;
    assert.equal(lockEmail.to, "second@example.com");
    assert.ok(lockEmail.html.includes('<html lang="tr">'));
    assert.equal(lockEmail.attachments.length, 1);

    // Shop wallet can also add & verify an email and receive provider notifications.
    const shopAdded = await service.setEmail(db, shopWallet, "shop@example.com", { locale: "en" });
    assert.equal(service.confirmEmail(db, shopAdded.confirmationToken!).status, "confirmed");
    service.enqueueBookingNotification(db, {
      idempotencyKey: "lock:b1:shop",
      recipientWallet: shopWallet,
      kind: "booking_locked",
      payload: samplePayload({ audience: "provider", counterpartyLabel: "GCLI…0001" }),
    });
    const d3 = await service.deliverDueNotifications(db);
    assert.equal(d3.delivered, 1);
    assert.equal(transport.sent[3]!.to, "shop@example.com");

    // Keep webhookSecret referenced to avoid unused warnings.
    assert.ok(webhookSecret.length > 0);
  } finally {
    sqlite.close();
  }
});

test("HTTP routes enforce confirmation rate limit, one-click unsubscribe, language switch, and signed bounce/complaint webhook notice", async () => {
  const { db, sqlite } = openDatabase(":memory:");
  const transport = new MemoryTransport();
  let now = 1_750_000_000;
  const signingSecret = dynamicSigningMaterial();
  const webhookSecret = dynamicSigningMaterial();

  const service = new EmailNotificationService({
    transport,
    from: "Pactly <no-reply@pactly.example>",
    appBaseUrl: "https://pactly.example",
    signingSecret,
    confirmRateLimitMax: 2,
    confirmRateLimitWindowSeconds: 3600,
    confirmRateLimitStore: new RateLimitStore(),
    now: () => now,
  });

  const app = createNotificationTestApp({ service, db, webhookSecret });
  const wallet = "GCLIENTROUTE00000000000000000000000000000000000000000001";

  try {
    // 1. Add email via PUT /me/notifications/email (unknown locale -> English with switch link).
    const r1 = await app.request("/me/notifications/email", {
      method: "PUT",
      headers: { "content-type": "application/json", "x-test-wallet": wallet },
      body: JSON.stringify({ email: "user@example.com" }),
    });
    assert.equal(r1.status, 200);
    const body1 = (await r1.json()) as { verified: boolean; confirmationSent: boolean; notice: string | null };
    assert.equal(body1.verified, false);
    assert.equal(body1.confirmationSent, true);
    assert.ok(body1.notice);

    // Extract single-use confirm token & switch-to-Turkish token from confirmation email.
    const confirmEmail = transport.sent[0]!;
    const confirmMatch = confirmEmail.text.match(/\/notifications\/email\/confirm\?token=([^\s]+)/);
    const switchMatch = confirmEmail.text.match(/\/notifications\/locale\?token=([^\s]+)/);
    assert.ok(confirmMatch?.[1], "missing confirm link");
    assert.ok(switchMatch?.[1], "missing language switch link");

    // 2. Resend once (2nd request allowed), 3rd request hits rate limit (429 + Retry-After).
    const r2 = await app.request("/me/notifications/email/resend", {
      method: "POST",
      headers: { "x-test-wallet": wallet },
    });
    assert.equal(r2.status, 200);
    const r3 = await app.request("/me/notifications/email/resend", {
      method: "POST",
      headers: { "x-test-wallet": wallet },
    });
    assert.equal(r3.status, 429);
    assert.ok(Number(r3.headers.get("retry-after")) >= 1);

    // Confirm with the latest token sent on resend.
    const latestConfirmMatch = transport.sent[1]!.text.match(
      /\/notifications\/email\/confirm\?token=([^\s]+)/,
    );
    assert.ok(latestConfirmMatch?.[1]);
    const confirmRes = await app.request(
      `/notifications/email/confirm?token=${encodeURIComponent(latestConfirmMatch[1])}`,
    );
    assert.equal(confirmRes.status, 200);

    // 3. Click signed language-switch link -> switches locale to Turkish.
    const switchRes = await app.request(
      `/notifications/locale?token=${encodeURIComponent(switchMatch[1])}`,
    );
    assert.equal(switchRes.status, 200);
    const switched = (await switchRes.json()) as { locale: string };
    assert.equal(switched.locale, "tr");

    // 4. Deliver an appointment_reminder, extract its List-Unsubscribe URL and POST one-click unsubscribe.
    service.enqueueBookingNotification(db, {
      idempotencyKey: "rem:1",
      recipientWallet: wallet,
      kind: "appointment_reminder",
      payload: samplePayload(),
    });
    await service.deliverDueNotifications(db);
    const remEmail = transport.sent.at(-1)!;
    const unsubHeader = remEmail.headers["List-Unsubscribe"]!;
    const unsubUrl = unsubHeader.slice(1, -1); // strip < >
    const unsubPath = new URL(unsubUrl).pathname + new URL(unsubUrl).search;

    const unsubRes = await app.request(unsubPath, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=One-Click",
    });
    assert.equal(unsubRes.status, 200);
    const unsubBody = (await unsubRes.json()) as { unsubscribed: boolean; kind: string };
    assert.equal(unsubBody.unsubscribed, true);
    assert.equal(unsubBody.kind, "appointment_reminder");

    // A second appointment_reminder is now skipped, while booking_released still delivers.
    service.enqueueBookingNotification(db, {
      idempotencyKey: "rem:2",
      recipientWallet: wallet,
      kind: "appointment_reminder",
      payload: samplePayload(),
    });
    service.enqueueBookingNotification(db, {
      idempotencyKey: "rel:1",
      recipientWallet: wallet,
      kind: "booking_released",
      payload: samplePayload(),
    });
    const afterUnsub = await service.deliverDueNotifications(db);
    assert.equal(afterUnsub.skipped, 1);
    assert.equal(afterUnsub.delivered, 1);

    // 5. Provider webhook: invalid signature -> 401; soft_bounce -> ignored; bounce -> disables address & shows notice.
    const rawSoft = JSON.stringify({ event: "soft_bounce", email: "user@example.com", reason: "Mailbox full" });
    const badSigRes = await app.request("/webhooks/email", {
      method: "POST",
      headers: { "content-type": "application/json", "x-pactly-email-signature": "sha256=deadbeef" },
      body: rawSoft,
    });
    assert.equal(badSigRes.status, 401);

    const softRes = await app.request("/webhooks/email", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-pactly-email-signature": `sha256=${signEmailWebhookBody(rawSoft, webhookSecret)}`,
      },
      body: rawSoft,
    });
    assert.equal(softRes.status, 200);
    assert.equal(((await softRes.json()) as { ignored: boolean }).ignored, true);

    const rawComplaint = JSON.stringify({
      event: "complaint",
      email: "user@example.com",
      reason: "User marked as spam",
    });
    const complaintRes = await app.request("/webhooks/email", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-pactly-email-signature": `sha256=${signEmailWebhookBody(rawComplaint, webhookSecret)}`,
      },
      body: rawComplaint,
    });
    assert.equal(complaintRes.status, 200);
    assert.equal(((await complaintRes.json()) as { disabledCount: number }).disabledCount, 1);

    // In-app status now reports disabled + visible notice.
    const statusRes = await app.request("/me/notifications/email", {
      headers: { "x-test-wallet": wallet },
    });
    assert.equal(statusRes.status, 200);
    const statusBody = (await statusRes.json()) as {
      disabled: boolean;
      disabledReason: string;
      verified: boolean;
      notice: string | null;
    };
    assert.equal(statusBody.disabled, true);
    assert.equal(statusBody.disabledReason, "complaint");
    assert.equal(statusBody.verified, false);
    assert.ok(statusBody.notice && statusBody.notice.toLowerCase().includes("complaint"));

    // Further notifications to disabled address are skipped.
    service.enqueueBookingNotification(db, {
      idempotencyKey: "rel:2",
      recipientWallet: wallet,
      kind: "booking_released",
      payload: samplePayload(),
    });
    const afterDisable = await service.deliverDueNotifications(db);
    assert.equal(afterDisable.skipped, 1);
    assert.equal(afterDisable.delivered, 0);
  } finally {
    sqlite.close();
  }
});

test("temporary failures retry with backoff until abandoned, and transport bounce disables address", async () => {
  const { db, sqlite } = openDatabase(":memory:");
  const transport = new MemoryTransport();
  let now = 1_750_000_000;
  const service = new EmailNotificationService({
    transport,
    from: "Pactly <no-reply@pactly.example>",
    appBaseUrl: "https://pactly.example",
    signingSecret: dynamicSigningMaterial(),
    maxDeliveryAttempts: 3,
    baseBackoffSeconds: 30,
    now: () => now,
  });

  const walletA = "GRETRYWALLET00000000000000000000000000000000000000000001";
  const walletB = "GBOUNCEWALLET0000000000000000000000000000000000000000002";

  try {
    const a = await service.setEmail(db, walletA, "retry@example.com", { locale: "en" });
    service.confirmEmail(db, a.confirmationToken!);
    const b = await service.setEmail(db, walletB, "bounce@example.com", { locale: "en" });
    service.confirmEmail(db, b.confirmationToken!);

    // Temporary failure retries with exponential backoff (30s, 60s) then abandons on attempt 3.
    transport.nextResult = { status: "temporary_failure", error: "451 Try again" };
    const queued = service.enqueueBookingNotification(db, {
      idempotencyKey: "retry-test-1",
      recipientWallet: walletA,
      kind: "approval_needed",
      payload: samplePayload(),
    });

    const r1 = await service.deliverDueNotifications(db);
    assert.equal(r1.retried, 1);
    let row = await getOutboundNotificationById(db, queued.id);
    assert.equal(row?.state, "pending");
    assert.equal(row?.attemptCount, 1);
    assert.equal(row?.nextAttemptAt, now + 30);

    // Not due yet before backoff elapses.
    now += 15;
    assert.equal((await service.deliverDueNotifications(db)).retried, 0);

    now += 15;
    const r2 = await service.deliverDueNotifications(db);
    assert.equal(r2.retried, 1);
    row = await getOutboundNotificationById(db, queued.id);
    assert.equal(row?.attemptCount, 2);
    assert.equal(row?.nextAttemptAt, now + 60);

    now += 60;
    const r3 = await service.deliverDueNotifications(db);
    assert.equal(r3.abandoned, 1);
    row = await getOutboundNotificationById(db, queued.id);
    assert.equal(row?.state, "abandoned");

    // Permanent bounce during transport send disables the address automatically.
    transport.nextResult = {
      status: "permanent_failure",
      bounceType: "bounce",
      error: "550 User unknown",
    };
    service.enqueueBookingNotification(db, {
      idempotencyKey: "bounce-test-1",
      recipientWallet: walletB,
      kind: "booking_released",
      payload: samplePayload(),
    });
    const rb = await service.deliverDueNotifications(db);
    assert.equal(rb.failed, 1);
    const statusB = await service.getStatus(db, walletB);
    assert.equal(statusB.disabled, true);
    assert.equal(statusB.disabledReason, "bounce");
    assert.ok(statusB.notice?.toLowerCase().includes("bounced"));
  } finally {
    sqlite.close();
  }
});

test("release mailto flow continues working unchanged for shops that prefer manual mailto", () => {
  const href = buildReleaseMailto({
    escrowState: "released",
    clientEmail: "client@example.com",
    shopName: "Defne Terapi",
    slotStartsAt: Date.UTC(2026, 6, 15, 11, 30, 0) / 1000,
    proofUrl: "https://pactly.example/proof/booking-1",
  });
  assert.ok(href?.startsWith("mailto:client@example.com?subject="));
  assert.ok(href?.includes("Defne%20Terapi"));
});
