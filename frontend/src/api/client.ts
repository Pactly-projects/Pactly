/**
 * Typed fetch client for `/api/*` (proxied to the backend by
 * `vite.config.ts`, prefix stripped, so the browser never hits CORS).
 *
 * Issue #276: every request has a timeout and accepts an AbortSignal,
 * failures are classified honestly (`not-sent`, `unknown-outcome`,
 * `refused`, `unavailable`), GET requests retry with backoff on network
 * errors and 502/503/504 (honouring `Retry-After`), state-changing requests
 * carry an idempotency key reused on every retry, identical in-flight POSTs
 * are collapsed into one, 429 waits for `Retry-After` before one retry, and
 * an offline browser queues GETs until the connection returns.
 *
 * Only the money actions the backend deduplicates (issue #229) carry an
 * idempotency key, so only they are retried after an unknown outcome; the
 * key survives a failure whose outcome is unknown, so the user's own retry
 * of the same action reuses it. A `session_expired` answer renews the
 * Pactly session once and resends (issue #237).
 */

import { renewSession, tokenForRequest } from "../lib/pactlySession";

export interface ApiErrorEnvelope {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/** How a failure happened, so callers never claim money did not move when
 * the request may already have reached the server. */
export type ApiFailureKind = "not-sent" | "unknown-outcome" | "refused" | "unavailable";

export interface ApiErrorMeta {
  failureKind?: ApiFailureKind;
  retryable?: boolean;
  retryAfterMs?: number;
  aborted?: boolean;
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, unknown>;
  readonly failureKind: ApiFailureKind;
  readonly retryable: boolean;
  readonly retryAfterMs?: number;
  readonly aborted: boolean;
  /** The full response body, including non-error envelopes such as
   * `{ needsIdentity, fields, existing }` returned with 409. */
  readonly body: Record<string, unknown>;

  constructor(envelope: ApiErrorEnvelope, status: number, meta: ApiErrorMeta = {}) {
    const body = envelope as unknown as Record<string, unknown>;
    const message = typeof envelope.message === "string" ? envelope.message : "The request could not be completed.";
    super(message);
    this.name = "ApiError";
    this.code = typeof envelope.code === "string" ? envelope.code : "unknown_error";
    this.status = status;
    this.details = envelope.details;
    this.failureKind =
      meta.failureKind ?? (status === 0 ? "not-sent" : status >= 500 ? "unavailable" : "refused");
    this.retryable =
      meta.retryable ??
      (status === 0 || status === 429 || status === 502 || status === 503 || status === 504);
    this.retryAfterMs = meta.retryAfterMs;
    this.aborted = meta.aborted ?? envelope.code === "ABORTED";
    this.body = body;
  }
}

export const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_GET_RETRIES = 2;
/** Internal resends after an unknown outcome. Only for requests with an
 * idempotency key: the backend answers a repeat with the first result. */
const DEFAULT_UNKNOWN_OUTCOME_RETRIES = 1;
const BASE_BACKOFF_MS = 250;
const RETRYABLE_GET_STATUSES = new Set([502, 503, 504]);

export interface RetryNotice {
  code: "RATE_LIMITED" | "OFFLINE";
  /** How long the request is waiting before it tries again. */
  retryAfterMs: number;
}

const retryListeners = new Set<(notice: RetryNotice) => void>();

/** Subscribe to notices shown while a request is deliberately waiting
 * (a 429's `Retry-After`, or an offline queue). Returns an unsubscribe. */
export function subscribeRetryNotice(listener: (notice: RetryNotice) => void): () => void {
  retryListeners.add(listener);
  return () => retryListeners.delete(listener);
}

function notifyRetry(notice: RetryNotice): void {
  for (const listener of retryListeners) {
    try {
      listener(notice);
    } catch {
      // A listener must never break a request.
    }
  }
}

function isOnline(): boolean {
  return !(typeof navigator !== "undefined" && navigator.onLine === false);
}

function abortError(): ApiError {
  return new ApiError(
    { code: "ABORTED", message: "The request was cancelled." },
    0,
    { failureKind: "not-sent", retryable: false, aborted: true },
  );
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, Math.max(0, ms));
    function onAbort(): void {
      clearTimeout(timer);
      reject(abortError());
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** Issue #271: the session provider registers one expiry handler. When a
 * request answers `401 session_expired` (and the silent renewal inside the
 * request could not recover it), the handler moves the session to expired,
 * prompts once for passkey re-confirmation, and the failed request is
 * retried once with the fresh token. */
export type SessionExpiryHandler = () => Promise<string | undefined>;
let sessionExpiryHandler: SessionExpiryHandler | undefined;
export function registerSessionExpiryHandler(handler: SessionExpiryHandler | undefined): void {
  sessionExpiryHandler = handler;
}
export function isSessionExpiredError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401 && error.code === "session_expired";
}

/** Runs `send` with the caller's token; on `session_expired` asks the
 * registered handler for a fresh token and resends once. */
async function withSessionExpiryRetry<T>(token: string | undefined, send: (token?: string) => Promise<T>): Promise<T> {
  try {
    return await send(token);
  } catch (error) {
    if (!token || !isSessionExpiredError(error) || !sessionExpiryHandler) throw error;
    const freshToken = await sessionExpiryHandler();
    if (!freshToken || freshToken === token) throw error;
    return send(freshToken);
  }
}

function waitForOnline(signal?: AbortSignal): Promise<void> {
  if (isOnline()) return Promise.resolve();
  if (signal?.aborted) return Promise.reject(abortError());
  return new Promise((resolve, reject) => {
    const target: EventTarget | undefined =
      typeof window !== "undefined" && typeof window.addEventListener === "function"
        ? window
        : typeof (globalThis as unknown as EventTarget).addEventListener === "function"
          ? (globalThis as unknown as EventTarget)
          : undefined;
    if (!target) {
      resolve();
      return;
    }
    function onOnline(): void {
      cleanup();
      resolve();
    }
    function onAbort(): void {
      cleanup();
      reject(abortError());
    }
    function cleanup(): void {
      target!.removeEventListener("online", onOnline);
      signal?.removeEventListener("abort", onAbort);
    }
    target.addEventListener("online", onOnline);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** Parses `Retry-After` as either delta-seconds or an HTTP-date. */
export function parseRetryAfterHeader(value: string | null | undefined, now = Date.now()): number | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return Math.max(0, Math.round(Number(trimmed) * 1000));
  }
  const at = Date.parse(trimmed);
  if (Number.isNaN(at)) return undefined;
  return Math.max(0, at - now);
}

function backoffDelay(attempt: number, baseMs = BASE_BACKOFF_MS): number {
  return baseMs * 2 ** attempt;
}

/** Generates a fresh idempotency key for one user action. */
export function createIdempotencyKey(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }
  return `pactly-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function stableBody(body: unknown): string {
  if (body === undefined) return "";
  try {
    return JSON.stringify(body);
  } catch {
    return String(body);
  }
}

async function readEnvelope(response: Response): Promise<ApiErrorEnvelope> {
  const text = await response.text().catch(() => "");
  if (text) {
    try {
      const parsed = JSON.parse(text) as Partial<ApiErrorEnvelope>;
      if (parsed && typeof parsed.code === "string") {
        return {
          ...parsed,
          code: parsed.code,
          message: typeof parsed.message === "string" ? parsed.message : `Request failed (${response.status}).`,
          details: parsed.details,
        };
      }
      // A JSON body without a `code` (the 409 `{ needsIdentity, fields,
      // existing }` answer): keep it whole so callers can read it.
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && response.status < 500) {
        return {
          ...parsed,
          code: `HTTP_${response.status}`,
          message: typeof parsed.message === "string" ? parsed.message : response.statusText || `The server refused the request (${response.status}).`,
        };
      }
    } catch {
      // HTML from a proxy, or another non-JSON body.
    }
  }
  if (response.status >= 500) {
    return { code: "INVALID_RESPONSE", message: "The server is unavailable right now." };
  }
  return {
    code: `HTTP_${response.status}`,
    message: response.statusText || `The server refused the request (${response.status}).`,
  };
}

export interface ApiRequestOptions {
  /** A fresh passkey-confirmation token (`/auth/assertion/verify`) for a
   * money action build route. */
  assertionToken?: string;
  /** An explicit idempotency key for one money action. Generated once when
   * omitted and reused for every internal retry and for the user's retry of
   * the same action after an unknown outcome. */
  idempotencyKey?: string;
  /** Per-request timeout in milliseconds. */
  timeoutMs?: number;
  /** Cancels the request (for example when a component unmounts). */
  signal?: AbortSignal;
  /** Overrides the number of GET retries (default 2). */
  retries?: number;
  /** Overrides the base backoff delay (default 250ms). */
  retryDelayMs?: number;
  /** Called when a request waits on `Retry-After` or on the connection. */
  onWaiting?: (notice: RetryNotice) => void;
}

export type ApiGetOptions = Omit<ApiRequestOptions, "assertionToken" | "idempotencyKey">;
export type ApiStateChangeOptions = ApiRequestOptions;

interface ExecuteInput {
  method: string;
  path: string;
  body: unknown;
  token?: string;
  options: ApiRequestOptions;
}

const inFlightStateChanges = new Map<string, Promise<unknown>>();

/** The routes whose backend handler honours `Idempotency-Key` (issue #229). */
const MONEY_POST_PATH = /^(?:\/bookings\/[^/]+\/(?:reschedule|lock|fund|submit|release|dispute|balance\/(?:pay|submit|swap(?:\/submit)?))|\/me\/provider\/cash-out(?:\/(?:identity|[^/]+\/submit))?|\/admin\/bookings\/[^/]+\/resolve)$/;
/** One key per pending money action (path + body), kept until it settles. */
const retryKeys = new Map<string, string>();

/** A failure after which the same action may still be retried under the
 * same key: the first attempt may have reached the server. */
function keepsActionKey(error: unknown): boolean {
  return error instanceof ApiError && (error.failureKind === "unknown-outcome" || error.code === "IDEMPOTENCY_IN_PROGRESS");
}

async function executeRequest<T>({ method, path, body, token, options }: ExecuteInput): Promise<T> {
  const action = method === "POST" && MONEY_POST_PATH.test(path) ? `${path}\n${stableBody(body)}` : undefined;
  const idempotencyKey = action ? (options.idempotencyKey ?? retryKeys.get(action) ?? createIdempotencyKey()) : undefined;
  if (action && idempotencyKey) retryKeys.set(action, idempotencyKey);
  // Without a key the backend cannot tell a resend from a second request.
  const maxUnknownRetries = idempotencyKey ? DEFAULT_UNKNOWN_OUTCOME_RETRIES : 0;
  if (!action) return sendRequest<T>({ method, path, body, token, options }, undefined, maxUnknownRetries);
  const clearKey = () => {
    if (retryKeys.get(action) === idempotencyKey) retryKeys.delete(action);
  };
  try {
    const value = await sendRequest<T>({ method, path, body, token, options }, idempotencyKey, maxUnknownRetries);
    clearKey();
    return value;
  } catch (error) {
    if (!keepsActionKey(error)) clearKey();
    throw error;
  }
}

async function sendRequest<T>(
  { method, path, body, token, options }: ExecuteInput,
  idempotencyKey: string | undefined,
  maxUnknownRetries: number,
): Promise<T> {
  const isRead = method === "GET";
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const externalSignal = options.signal;
  const maxGetRetries = options.retries ?? DEFAULT_GET_RETRIES;
  let currentToken = await tokenForRequest(token);
  let renewed = false;

  let getAttempt = 0;
  let unknownRetries = 0;
  let rateLimitRetried = false;

  for (;;) {
    if (externalSignal?.aborted) throw abortError();

    if (!isRead && !isOnline()) {
      throw new ApiError(
        { code: "OFFLINE", message: "You are offline. Nothing was sent." },
        0,
        { failureKind: "not-sent", retryable: false },
      );
    }

    if (isRead && !isOnline()) {
      const notice: RetryNotice = { code: "OFFLINE", retryAfterMs: 5_000 };
      notifyRetry(notice);
      options.onWaiting?.(notice);
      await waitForOnline(externalSignal);
      if (externalSignal?.aborted) throw abortError();
    }

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const forwardAbort = (): void => controller.abort();
    externalSignal?.addEventListener("abort", forwardAbort, { once: true });

    const headers: Record<string, string> = {};
    if (body !== undefined) headers["content-type"] = "application/json";
    if (currentToken) headers.authorization = `Bearer ${currentToken}`;
    if (options.assertionToken) headers["x-pactly-assertion"] = options.assertionToken;
    if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;

    let response: Response | undefined;
    let networkError: unknown;
    try {
      response = await fetch(`/api${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      networkError = error;
    } finally {
      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", forwardAbort);
    }

    if (externalSignal?.aborted) throw abortError();

    if (!response) {
      if (timedOut) {
        if (!isRead && unknownRetries < maxUnknownRetries) {
          unknownRetries += 1;
          await sleep(backoffDelay(0, options.retryDelayMs), externalSignal);
          continue;
        }
        const kind: ApiFailureKind = isRead ? "unavailable" : "unknown-outcome";
        throw new ApiError(
          {
            code: "TIMEOUT",
            message: isRead
              ? "The server took too long to answer."
              : "The request timed out. The outcome is not known yet.",
          },
          0,
          { failureKind: kind, retryable: isRead },
        );
      }

      if (!isOnline()) {
        // The browser knows the request never left the device.
        throw new ApiError(
          { code: "OFFLINE", message: "You are offline. Nothing was sent." },
          0,
          { failureKind: "not-sent", retryable: false },
        );
      }

      // A thrown fetch with no response may still have reached the server.
      if (!isRead) {
        if (unknownRetries < maxUnknownRetries) {
          unknownRetries += 1;
          await sleep(backoffDelay(0, options.retryDelayMs), externalSignal);
          continue;
        }
        throw new ApiError(
          {
            code: "OUTCOME_UNKNOWN",
            message: "The connection dropped before the server answered. The outcome is not known yet.",
          },
          0,
          { failureKind: "unknown-outcome", retryable: true },
        );
      }

      if (getAttempt < maxGetRetries) {
        getAttempt += 1;
        await sleep(backoffDelay(getAttempt - 1, options.retryDelayMs), externalSignal);
        continue;
      }
      throw new ApiError(
        {
          code: "NETWORK",
          message:
            networkError instanceof Error && networkError.name === "TypeError"
              ? "The server could not be reached."
              : "The connection dropped.",
        },
        0,
        { failureKind: "unavailable", retryable: true },
      );
    }

    if (response.status === 401 && currentToken && !renewed && path !== "/auth/renew") {
      const envelope = (await response.clone().json().catch(() => undefined)) as ApiErrorEnvelope | undefined;
      if (envelope?.code === "session_expired") {
        renewed = true;
        const next = await renewSession(currentToken).catch(() => undefined);
        if (next) {
          currentToken = next.token;
          continue;
        }
      }
    }

    const retryAfterMs = parseRetryAfterHeader(response.headers.get("retry-after"));

    if (response.status === 429) {
      if (!rateLimitRetried) {
        rateLimitRetried = true;
        const waitMs = retryAfterMs ?? 1_000;
        const notice: RetryNotice = { code: "RATE_LIMITED", retryAfterMs: waitMs };
        notifyRetry(notice);
        options.onWaiting?.(notice);
        await sleep(waitMs, externalSignal);
        continue;
      }
      const envelope = await readEnvelope(response);
      throw new ApiError(envelope, 429, { failureKind: "refused", retryAfterMs, retryable: true });
    }

    if (!response.ok) {
      const envelope = await readEnvelope(response);
      const unavailable = response.status >= 500 || envelope.code === "INVALID_RESPONSE";
      if (isRead && RETRYABLE_GET_STATUSES.has(response.status) && getAttempt < maxGetRetries) {
        getAttempt += 1;
        const delay = retryAfterMs ?? backoffDelay(getAttempt - 1, options.retryDelayMs);
        await sleep(delay, externalSignal);
        continue;
      }
      throw new ApiError(envelope, response.status, {
        failureKind: unavailable ? "unavailable" : "refused",
        retryAfterMs,
        retryable: RETRYABLE_GET_STATUSES.has(response.status) || response.status === 429,
      });
    }

    if (response.status === 204) {
      return undefined as T;
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new ApiError(
        { code: "INVALID_RESPONSE", message: "The server response could not be read." },
        response.status,
        { failureKind: "unavailable", retryable: true },
      );
    }
  }
}

async function request<T>(
  method: string,
  path: string,
  body: unknown,
  token: string | undefined,
  options: ApiRequestOptions = {},
): Promise<T> {
  const isStateChanging = method !== "GET";
  const dedupeKey = isStateChanging ? `${method} ${path} ${token ?? ""} ${stableBody(body)}` : undefined;
  if (dedupeKey) {
    const existing = inFlightStateChanges.get(dedupeKey);
    if (existing) return existing as Promise<T>;
  }

  const pending = withSessionExpiryRetry<T>(token, (current) =>
    executeRequest<T>({ method, path, body, token: current, options }),
  );
  if (dedupeKey) {
    inFlightStateChanges.set(dedupeKey, pending);
    void pending.finally(() => {
      if (inFlightStateChanges.get(dedupeKey) === pending) {
        inFlightStateChanges.delete(dedupeKey);
      }
    }).catch(() => {
      // The caller's own catch handles the failure.
    });
  }
  return pending;
}

export function apiGet<T>(path: string, token?: string, options: ApiGetOptions = {}): Promise<T> {
  return request<T>("GET", path, undefined, token, options);
}

export function apiPost<T>(
  path: string,
  body: unknown,
  token?: string,
  options: ApiStateChangeOptions = {},
): Promise<T> {
  return request<T>("POST", path, body, token, options);
}

export function apiPut<T>(
  path: string,
  body: unknown,
  token?: string,
  options: ApiStateChangeOptions = {},
): Promise<T> {
  return request<T>("PUT", path, body, token, options);
}

export function apiPatch<T>(
  path: string,
  body: unknown,
  token?: string,
  options: ApiStateChangeOptions = {},
): Promise<T> {
  return request<T>("PATCH", path, body, token, options);
}

/** Issue #258: an identity step that needs fields answers 409 with
 * `{ needsIdentity: true, fields, existing }`. Treat that expected state
 * as a normal result instead of an error so the caller can render the
 * generated form; every other non-2xx still throws ApiError. */
export async function apiPostNeedsIdentity<T>(path: string, body: unknown, token?: string): Promise<T> {
  try {
    return await apiPost<T>(path, body, token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 409 && error.body.needsIdentity === true) {
      return error.body as unknown as T;
    }
    throw error;
  }
}

export function apiDelete<T>(path: string, token?: string, options: ApiStateChangeOptions = {}): Promise<T> {
  return request<T>("DELETE", path, undefined, token, options);
}

/** A binary export (e.g. the provider's bookings CSV). Same timeout, abort
 * and typed error envelope as the JSON helpers, but hands back the raw blob
 * instead of trying to parse it. */
export function apiDownload(
  path: string,
  token?: string,
  options: ApiGetOptions = {},
): Promise<{ blob: Blob; filename?: string }> {
  return withSessionExpiryRetry(token, (current) => downloadOnce(path, current, options));
}

async function downloadOnce(
  path: string,
  token: string | undefined,
  options: ApiGetOptions,
): Promise<{ blob: Blob; filename?: string }> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let currentToken = await tokenForRequest(token);
  let renewed = false;

  for (;;) {
    if (options.signal?.aborted) throw abortError();
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const forwardAbort = (): void => controller.abort();
    options.signal?.addEventListener("abort", forwardAbort, { once: true });

    let response: Response;
    try {
      response = await fetch(`/api${path}`, {
        headers: currentToken ? { authorization: `Bearer ${currentToken}` } : undefined,
        signal: controller.signal,
      });
    } catch {
      if (options.signal?.aborted) throw abortError();
      throw new ApiError(
        {
          code: timedOut ? "TIMEOUT" : "NETWORK",
          message: timedOut ? "The server took too long to answer." : "The server could not be reached.",
        },
        0,
        { failureKind: "unavailable", retryable: true },
      );
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", forwardAbort);
    }

    if (!response.ok) {
      const envelope = await readEnvelope(response);
      // Same silent renewal as the JSON helpers (issue #237): an expired
      // session is renewed once and the download is sent again.
      if (response.status === 401 && envelope.code === "session_expired" && currentToken && !renewed) {
        renewed = true;
        const next = await renewSession(currentToken).catch(() => undefined);
        if (next) {
          currentToken = next.token;
          continue;
        }
      }
      throw new ApiError(envelope, response.status, {
        failureKind: response.status >= 500 || envelope.code === "INVALID_RESPONSE" ? "unavailable" : "refused",
      });
    }
    const filename = response.headers.get("content-disposition")?.match(/filename="?([^";]+)"?/i)?.[1];
    return { blob: await response.blob(), filename };
  }
}

/** TanStack Query retry predicate for queries that do not disable retries:
 * never retry a refusal; retry a temporary network/server failure once. */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false;
  if (!(error instanceof ApiError)) return false;
  if (error.aborted) return false;
  if (error.failureKind === "refused") return false;
  return error.failureKind === "unavailable" || error.failureKind === "unknown-outcome";
}

/** TanStack Query retry delay: honours `Retry-After` when the server sent one. */
export function queryRetryDelay(attemptIndex: number, error: unknown): number {
  if (error instanceof ApiError && error.retryAfterMs !== undefined) {
    return error.retryAfterMs;
  }
  return backoffDelay(attemptIndex);
}
