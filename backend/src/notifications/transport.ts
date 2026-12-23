/**
 * Email transports implementing the `NotificationTransport` interface:
 * 1. `LogEmailTransport`: development log-only transport (default).
 * 2. `HttpEmailTransport`: JSON POST transport for HTTP email providers.
 * 3. `SmtpEmailTransport`: RFC 5321 SMTP transport (works directly against
 *    local mail catchers such as Mailpit/MailHog on port 1025 or real SMTP).
 */
import net from "node:net";
import tls from "node:tls";

import type { Config } from "../config.js";
import { buildRawMimeMessage } from "./mime.js";
import type {
  EmailDisableReason,
  EmailMessage,
  NotificationTransport,
  TransportDeliveryResult,
} from "./types.js";

/** Development log-only transport: records delivery metadata without network I/O. */
export class LogEmailTransport implements NotificationTransport {
  readonly name = "log";
  private readonly log: (line: string) => void;

  constructor(log: (line: string) => void = (line) => console.info(line)) {
    this.log = log;
  }

  async send(message: EmailMessage): Promise<TransportDeliveryResult> {
    const attachmentNames = message.attachments.map((att) => att.filename);
    const kind = message.headers["X-Pactly-Notification-Kind"] ?? "unknown";
    this.log(
      `[email:log] to=${message.to} kind=${kind} subject=${JSON.stringify(message.subject)} ` +
        `attachments=${JSON.stringify(attachmentNames)} listUnsubscribe=${Boolean(message.headers["List-Unsubscribe"])}`,
    );
    return { status: "delivered", providerMessageId: `log-${Date.now()}` };
  }
}

export interface HttpEmailTransportOptions {
  apiUrl: string;
  apiKey?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

/** HTTP email provider transport supporting success, temporary retryable failures and bounces. */
export class HttpEmailTransport implements NotificationTransport {
  readonly name = "http";
  private readonly apiUrl: string;
  private readonly apiKey: string;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;

  constructor(options: HttpEmailTransportOptions) {
    this.apiUrl = options.apiUrl.trim();
    this.apiKey = options.apiKey?.trim() ?? "";
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 10_000;
  }

  async send(message: EmailMessage): Promise<TransportDeliveryResult> {
    if (!this.apiUrl) {
      return {
        status: "temporary_failure",
        error: "PACTLY_EMAIL_API_URL is not configured.",
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const headers: Record<string, string> = {
        "content-type": "application/json",
      };
      if (this.apiKey) {
        headers.authorization = `Bearer ${this.apiKey}`;
      }

      const response = await this.fetchImpl(this.apiUrl, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          from: message.from,
          to: message.to,
          subject: message.subject,
          text: message.text,
          html: message.html,
          headers: message.headers,
          attachments: message.attachments.map((att) => ({
            filename: att.filename,
            contentType: att.contentType,
            contentBase64: Buffer.from(att.content, "utf8").toString("base64"),
          })),
          rawMime: buildRawMimeMessage(message),
        }),
      });

      const bodyText = await response.text().catch(() => "");
      let parsed: Record<string, unknown> | null = null;
      try {
        parsed = bodyText ? (JSON.parse(bodyText) as Record<string, unknown>) : null;
      } catch {
        parsed = null;
      }

      if (response.ok) {
        const providerMessageId =
          typeof parsed?.id === "string"
            ? parsed.id
            : typeof parsed?.messageId === "string"
              ? parsed.messageId
              : undefined;
        return { status: "delivered", providerMessageId };
      }

      const errorDetail =
        typeof parsed?.message === "string"
          ? parsed.message
          : typeof parsed?.error === "string"
            ? parsed.error
            : `HTTP ${response.status}`;

      if (response.status === 429 || response.status >= 500) {
        const retryHeader = response.headers.get("retry-after");
        const retryAfterSeconds =
          retryHeader && /^\d+$/.test(retryHeader.trim()) ? Number(retryHeader.trim()) : undefined;
        return {
          status: "temporary_failure",
          retryAfterSeconds,
          error: errorDetail,
        };
      }

      const rawType = typeof parsed?.bounceType === "string" ? parsed.bounceType.toLowerCase() : "";
      const code = typeof parsed?.code === "string" ? parsed.code.toLowerCase() : "";
      let bounceType: EmailDisableReason | undefined;
      if (rawType === "complaint" || code.includes("complaint")) {
        bounceType = "complaint";
      } else if (
        rawType === "bounce" ||
        rawType === "hard_bounce" ||
        code.includes("bounce") ||
        response.status === 422
      ) {
        bounceType = "bounce";
      }

      return {
        status: "permanent_failure",
        bounceType,
        error: errorDetail,
      };
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      return {
        status: "temporary_failure",
        error: `Email HTTP transport error: ${reason}`,
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

export interface SmtpEmailTransportOptions {
  host: string;
  port: number;
  user?: string;
  pass?: string;
  secure?: boolean;
  timeoutMs?: number;
  ehloHost?: string;
}

function extractAngleAddress(headerValue: string): string {
  const match = headerValue.match(/<([^>]+)>/);
  return (match?.[1] ?? headerValue).trim().replace(/[\r\n]/g, "");
}

function dotStuffSmtpBody(rawMime: string): string {
  const normalized = rawMime.replace(/\r?\n/g, "\r\n");
  return normalized
    .split("\r\n")
    .map((line) => (line.startsWith(".") ? `.${line}` : line))
    .join("\r\n");
}

interface SmtpResponse {
  code: number;
  message: string;
}

/**
 * Minimal RFC 5321 SMTP client over Node's `net`/`tls` sockets.
 * Handles multi-line replies, optional `AUTH PLAIN`, dot-stuffing, and maps
 * 2xx -> delivered, 4xx/network -> temporary_failure, 5xx -> permanent_failure
 * (with `bounceType: "bounce"` for permanent mailbox rejections 550-554).
 */
export class SmtpEmailTransport implements NotificationTransport {
  readonly name = "smtp";
  private readonly host: string;
  private readonly port: number;
  private readonly user: string;
  private readonly pass: string;
  private readonly secure: boolean;
  private readonly timeoutMs: number;
  private readonly ehloHost: string;

  constructor(options: SmtpEmailTransportOptions) {
    this.host = options.host.trim();
    this.port = options.port;
    this.user = options.user?.trim() ?? "";
    this.pass = options.pass ?? "";
    this.secure = Boolean(options.secure);
    this.timeoutMs = options.timeoutMs ?? 10_000;
    this.ehloHost = options.ehloHost ?? "pactly.local";
  }

  async send(message: EmailMessage): Promise<TransportDeliveryResult> {
    if (!this.host) {
      return { status: "temporary_failure", error: "PACTLY_EMAIL_SMTP_HOST is not configured." };
    }

    const rawMime = buildRawMimeMessage(message);
    const mailFrom = extractAngleAddress(message.from);
    const rcptTo = extractAngleAddress(message.to);

    return new Promise<TransportDeliveryResult>((resolve) => {
      let settled = false;
      const finish = (result: TransportDeliveryResult) => {
        if (settled) return;
        settled = true;
        socket.destroy();
        resolve(result);
      };

      const socket: net.Socket = this.secure
        ? tls.connect({ host: this.host, port: this.port, servername: this.host })
        : net.createConnection({ host: this.host, port: this.port });

      socket.setTimeout(this.timeoutMs);
      socket.on("timeout", () => {
        finish({ status: "temporary_failure", error: "SMTP connection timed out." });
      });
      socket.on("error", (err) => {
        finish({ status: "temporary_failure", error: `SMTP socket error: ${err.message}` });
      });

      let buffer = "";
      let pendingResolve: ((res: SmtpResponse) => void) | null = null;
      let pendingReject: ((err: Error) => void) | null = null;
      const queuedResponses: SmtpResponse[] = [];
      let currentLines: string[] = [];

      const flushLines = () => {
        while (true) {
          const idx = buffer.indexOf("\r\n");
          const lfIdx = idx === -1 ? buffer.indexOf("\n") : idx;
          if (lfIdx === -1) break;
          const step = idx !== -1 ? 2 : 1;
          const line = buffer.slice(0, lfIdx);
          buffer = buffer.slice(lfIdx + step);
          if (!line) continue;
          currentLines.push(line);
          // Final line of an SMTP response has a space (or end) after the 3-digit code.
          if (/^\d{3}( |$)/.test(line)) {
            const code = Number(line.slice(0, 3));
            const res: SmtpResponse = { code, message: currentLines.join(" | ") };
            currentLines = [];
            if (pendingResolve) {
              const fn = pendingResolve;
              pendingResolve = null;
              pendingReject = null;
              fn(res);
            } else {
              queuedResponses.push(res);
            }
          }
        }
      };

      socket.on("data", (chunk) => {
        buffer += chunk.toString("utf8");
        flushLines();
      });

      socket.on("close", () => {
        if (!settled && pendingReject) {
          const fn = pendingReject;
          pendingResolve = null;
          pendingReject = null;
          fn(new Error("SMTP connection closed unexpectedly."));
        }
      });

      const readResponse = (): Promise<SmtpResponse> => {
        const queued = queuedResponses.shift();
        if (queued) return Promise.resolve(queued);
        return new Promise<SmtpResponse>((res, rej) => {
          pendingResolve = res;
          pendingReject = rej;
        });
      };

      const sendCommand = async (cmd: string): Promise<SmtpResponse> => {
        socket.write(`${cmd}\r\n`);
        return readResponse();
      };

      const classifyFailure = (res: SmtpResponse): TransportDeliveryResult => {
        if (res.code >= 400 && res.code < 500) {
          return { status: "temporary_failure", error: res.message };
        }
        const bounceType: EmailDisableReason | undefined =
          res.code >= 550 && res.code <= 554 ? "bounce" : undefined;
        return { status: "permanent_failure", bounceType, error: res.message };
      };

      void (async () => {
        try {
          const greeting = await readResponse();
          if (greeting.code !== 220) {
            finish(classifyFailure(greeting));
            return;
          }

          const ehlo = await sendCommand(`EHLO ${this.ehloHost}`);
          if (ehlo.code < 200 || ehlo.code >= 300) {
            finish(classifyFailure(ehlo));
            return;
          }

          if (this.user) {
            const authPayload = Buffer.from(`\u0000${this.user}\u0000${this.pass}`, "utf8").toString(
              "base64",
            );
            const authRes = await sendCommand(`AUTH PLAIN ${authPayload}`);
            if (authRes.code !== 235) {
              finish(classifyFailure(authRes));
              return;
            }
          }

          const fromRes = await sendCommand(`MAIL FROM:<${mailFrom}>`);
          if (fromRes.code < 200 || fromRes.code >= 300) {
            finish(classifyFailure(fromRes));
            return;
          }

          const rcptRes = await sendCommand(`RCPT TO:<${rcptTo}>`);
          if (rcptRes.code < 200 || rcptRes.code >= 300) {
            finish(classifyFailure(rcptRes));
            return;
          }

          const dataInit = await sendCommand("DATA");
          if (dataInit.code !== 354) {
            finish(classifyFailure(dataInit));
            return;
          }

          socket.write(`${dotStuffSmtpBody(rawMime)}\r\n.\r\n`);
          const dataDone = await readResponse();
          if (dataDone.code < 200 || dataDone.code >= 300) {
            finish(classifyFailure(dataDone));
            return;
          }

          try {
            await sendCommand("QUIT");
          } catch {
            // Best-effort QUIT after accepted DATA.
          }
          finish({ status: "delivered", providerMessageId: dataDone.message });
        } catch (err) {
          const reason = err instanceof Error ? err.message : String(err);
          finish({ status: "temporary_failure", error: reason });
        }
      })();
    });
  }
}

/** Creates the email transport configured via environment variables in `config.ts`. */
export function createEmailTransport(
  cfg: Pick<
    Config,
    | "emailTransport"
    | "emailSmtpHost"
    | "emailSmtpPort"
    | "emailSmtpUser"
    | "emailSmtpPass"
    | "emailSmtpSecure"
    | "emailApiUrl"
    | "emailApiKey"
    | "pactlyHomeDomain"
  >,
  log?: (line: string) => void,
): NotificationTransport {
  if (cfg.emailTransport === "smtp") {
    return new SmtpEmailTransport({
      host: cfg.emailSmtpHost,
      port: cfg.emailSmtpPort,
      user: cfg.emailSmtpUser,
      pass: cfg.emailSmtpPass,
      secure: cfg.emailSmtpSecure,
      ehloHost: cfg.pactlyHomeDomain,
    });
  }
  if (cfg.emailTransport === "http") {
    return new HttpEmailTransport({
      apiUrl: cfg.emailApiUrl,
      apiKey: cfg.emailApiKey,
    });
  }
  return new LogEmailTransport(log);
}
