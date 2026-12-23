/**
 * Hono route registration for email verification, per-kind notification
 * preferences, RFC 8058 one-click unsubscribe, language switching, and
 * provider bounce/complaint webhooks (Issue #364).
 *
 * Kept modular so routes are mounted cleanly by `app.ts` AND can be tested
 * directly against a fresh Hono instance without unrelated boot dependencies.
 */
import type { Context, Hono, MiddlewareHandler } from "hono";

import type { Db } from "../db/client.js";
import { NOTIFICATION_KINDS, type NotificationKind, type NotificationLocale } from "../db/schema.js";
import { clientIp } from "../http/rateLimit.js";
import {
  EmailConfirmationRateLimitError,
  EmailNotificationService,
  InvalidNotificationEmailError,
  InvalidNotificationLocaleError,
  NoNotificationEmailError,
} from "./emailService.js";
import { verifyEmailWebhookSignature } from "./tokens.js";

export interface NotificationRouteVariables {
  walletAddress: string;
}

export interface RegisterNotificationRoutesOptions {
  db: Db;
  service: EmailNotificationService;
  requireAuth: MiddlewareHandler<{ Variables: NotificationRouteVariables }>;
  webhookSecret: string;
  trustProxy?: boolean;
}

function wantsHtml(c: Context): boolean {
  const accept = c.req.header("accept") ?? "";
  return accept.includes("text/html") && !accept.includes("application/json");
}

function htmlPage(title: string, body: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title></head><body style="font-family:system-ui,sans-serif;max-width:520px;margin:48px auto;padding:0 16px;color:#111;"><h1>${title}</h1><p>${body}</p></body></html>`;
}

export function registerNotificationRoutes(
  app: Hono<{ Variables: NotificationRouteVariables }>,
  options: RegisterNotificationRoutesOptions,
): void {
  const { db, service, requireAuth, webhookSecret, trustProxy = false } = options;

  /** Current verified email status, bounce/complaint notice, locale & preferences. */
  app.get("/me/notifications/email", requireAuth, async (c) => {
    const status = await service.getStatus(db, c.get("walletAddress"));
    return c.json(status);
  });

  /** Add or change email address (cancels pending confirmations for old address, sends single-use link). */
  app.put("/me/notifications/email", requireAuth, async (c) => {
    const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body.email !== "string") {
      return c.json({ code: "INVALID_EMAIL", message: "An email address is required." }, 400);
    }
    const locale =
      body.locale === undefined
        ? undefined
        : body.locale === null
          ? null
          : typeof body.locale === "string"
            ? (body.locale as NotificationLocale)
            : ("__invalid__" as NotificationLocale);

    try {
      const result = await service.setEmail(db, c.get("walletAddress"), body.email, {
        locale,
        clientIp: clientIp(c, trustProxy),
      });
      return c.json({
        ...result.status,
        confirmationSent: result.confirmationSent,
        cancelledPreviousTokens: result.cancelledPreviousTokens,
      });
    } catch (error) {
      if (error instanceof InvalidNotificationEmailError) {
        return c.json({ code: "INVALID_EMAIL", message: error.message }, 400);
      }
      if (error instanceof InvalidNotificationLocaleError) {
        return c.json({ code: "INVALID_LOCALE", message: error.message }, 400);
      }
      if (error instanceof EmailConfirmationRateLimitError) {
        c.header("Retry-After", String(error.retryAfterSeconds));
        return c.json({ code: "RATE_LIMITED", message: error.message }, 429);
      }
      throw error;
    }
  });

  /** Re-send confirmation link for an unconfirmed email address (rate-limited). */
  app.post("/me/notifications/email/resend", requireAuth, async (c) => {
    try {
      const result = await service.resendConfirmation(db, c.get("walletAddress"), {
        clientIp: clientIp(c, trustProxy),
      });
      return c.json({
        ...result.status,
        confirmationSent: result.confirmationSent,
      });
    } catch (error) {
      if (error instanceof NoNotificationEmailError) {
        return c.json({ code: "NO_EMAIL", message: error.message }, 404);
      }
      if (error instanceof EmailConfirmationRateLimitError) {
        c.header("Retry-After", String(error.retryAfterSeconds));
        return c.json({ code: "RATE_LIMITED", message: error.message }, 429);
      }
      throw error;
    }
  });

  /** Read per-kind preferences and preferred language. */
  app.get("/me/notifications/preferences", requireAuth, async (c) => {
    const status = await service.getStatus(db, c.get("walletAddress"));
    return c.json({ locale: status.locale, preferences: status.preferences });
  });

  /** Update per-kind preferences and/or language. */
  app.put("/me/notifications/preferences", requireAuth, async (c) => {
    const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return c.json({ code: "invalid_request", message: "Request body must be a JSON object." }, 400);
    }

    const preferences: Partial<Record<NotificationKind, boolean>> = {};
    if (body.preferences && typeof body.preferences === "object") {
      const rawPrefs = body.preferences as Record<string, unknown>;
      for (const kind of NOTIFICATION_KINDS) {
        if (kind in rawPrefs) {
          if (typeof rawPrefs[kind] !== "boolean") {
            return c.json(
              { code: "INVALID_PREFERENCE", message: `Preference "${kind}" must be a boolean.` },
              400,
            );
          }
          preferences[kind] = rawPrefs[kind];
        }
      }
    }

    const locale =
      body.locale !== undefined ? (body.locale as NotificationLocale) : undefined;

    try {
      const status = await service.updatePreferences(db, c.get("walletAddress"), {
        preferences,
        locale,
      });
      return c.json({ locale: status.locale, preferences: status.preferences });
    } catch (error) {
      if (error instanceof InvalidNotificationLocaleError) {
        return c.json({ code: "INVALID_LOCALE", message: error.message }, 400);
      }
      throw error;
    }
  });

  /** Single-use email confirmation link (GET from email client or POST from frontend). */
  const handleConfirm = async (c: Context) => {
    let token = c.req.query("token") ?? "";
    if (!token && c.req.method === "POST") {
      const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
      if (body && typeof body.token === "string") token = body.token;
    }
    const result = service.confirmEmail(db, token);
    if (result.status === "confirmed") {
      if (wantsHtml(c)) {
        return c.html(
          htmlPage(
            "Email confirmed",
            "Your email address is now verified for Pactly booking notifications.",
          ),
        );
      }
      return c.json({ confirmed: true, email: result.email, locale: result.locale });
    }

    const statusMap: Record<Exclude<typeof result.status, "confirmed">, { status: 400 | 410; message: string }> = {
      not_found: { status: 400, message: "This confirmation link is invalid." },
      already_used: { status: 410, message: "This confirmation link has already been used." },
      cancelled: { status: 410, message: "This confirmation link was cancelled because the email address changed." },
      expired: { status: 410, message: "This confirmation link has expired. Request a new one from Pactly." },
      address_changed: { status: 410, message: "This confirmation link no longer matches your current email address." },
    };
    const info = statusMap[result.status];
    if (wantsHtml(c)) {
      return c.html(htmlPage("Confirmation link unavailable", info.message), info.status);
    }
    return c.json({ code: `CONFIRMATION_${result.status.toUpperCase()}`, message: info.message }, info.status);
  };

  app.get("/notifications/email/confirm", handleConfirm);
  app.post("/notifications/email/confirm", handleConfirm);

  /** RFC 8058 one-click unsubscribe (GET link in email body or POST from mail clients). */
  const handleUnsubscribe = async (c: Context) => {
    let token = c.req.query("token") ?? "";
    if (!token && c.req.method === "POST") {
      const contentType = c.req.header("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
        if (body && typeof body.token === "string") token = body.token;
      } else {
        const formText = await c.req.text().catch(() => "");
        const params = new URLSearchParams(formText);
        token = params.get("token") ?? "";
      }
    }

    const result = await service.unsubscribeByToken(db, token);
    if (!result.ok) {
      if (wantsHtml(c)) {
        return c.html(htmlPage("Invalid unsubscribe link", "This unsubscribe link is invalid or tampered."), 400);
      }
      return c.json({ code: "INVALID_UNSUBSCRIBE_TOKEN", message: "Invalid unsubscribe link." }, 400);
    }
    if (wantsHtml(c)) {
      return c.html(
        htmlPage(
          "Unsubscribed",
          `You have been unsubscribed from ${result.kind.replace(/_/g, " ")} notifications.`,
        ),
      );
    }
    return c.json({ unsubscribed: true, kind: result.kind });
  };

  app.get("/notifications/unsubscribe", handleUnsubscribe);
  app.post("/notifications/unsubscribe", handleUnsubscribe);

  /** Signed language-switch link included in English emails when recipient language is unknown. */
  app.get("/notifications/locale", async (c) => {
    const token = c.req.query("token") ?? "";
    const result = await service.switchLocaleByToken(db, token);
    if (!result.ok) {
      if (wantsHtml(c)) {
        return c.html(htmlPage("Invalid link", "This language switch link is invalid."), 400);
      }
      return c.json({ code: "INVALID_LOCALE_TOKEN", message: "Invalid language switch link." }, 400);
    }
    if (wantsHtml(c)) {
      const message =
        result.locale === "tr"
          ? "E-posta dili Türkçe olarak güncellendi."
          : "Email language updated to English.";
      return c.html(htmlPage("Language updated", message));
    }
    return c.json({ updated: true, locale: result.locale });
  });

  /** Signed provider webhook for bounces and spam complaints. */
  app.post("/webhooks/email", async (c) => {
    if (!webhookSecret) {
      return c.json(
        { code: "WEBHOOK_UNCONFIGURED", message: "Email webhook secret is not configured." },
        503,
      );
    }

    const rawBody = await c.req.text();
    const signature = c.req.header("x-pactly-email-signature");
    if (!verifyEmailWebhookSignature(rawBody, signature, webhookSecret)) {
      return c.json({ code: "INVALID_SIGNATURE", message: "Webhook signature verification failed." }, 401);
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return c.json({ code: "INVALID_PAYLOAD", message: "Webhook body must be valid JSON." }, 400);
    }

    const rawEvent =
      typeof parsed.event === "string"
        ? parsed.event.toLowerCase()
        : typeof parsed.type === "string"
          ? parsed.type.toLowerCase()
          : "";
    const email = typeof parsed.email === "string" ? parsed.email : "";
    const reason = typeof parsed.reason === "string" ? parsed.reason : null;

    if (!email || !["bounce", "hard_bounce", "complaint", "soft_bounce"].includes(rawEvent)) {
      return c.json(
        { code: "INVALID_PAYLOAD", message: "Webhook requires 'email' and 'event' (bounce, complaint, or soft_bounce)." },
        400,
      );
    }

    const normalizedEvent =
      rawEvent === "hard_bounce" ? "bounce" : (rawEvent as "bounce" | "complaint" | "soft_bounce");

    const result = service.handleProviderWebhookEvent(db, {
      type: normalizedEvent,
      email,
      reason,
    });

    return c.json({
      processed: true,
      ignored: result.ignored,
      disabledCount: result.disabledWallets.length,
    });
  });
}
