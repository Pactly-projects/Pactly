/**
 * Issue #1 (Story 2.3): a provider turns released USDC into local currency.
 *
 * Issue #256 makes cash-outs resumable and safe against overlapping
 * withdrawals: a provider can have only one open cash-out, starting reserves
 * the amount it needs, an expired envelope can be rebuilt for the same
 * anchor transaction after its instructions are verified, an expired anchor
 * transaction releases the reservation, and a provider can cancel before
 * sending.
 *
 * Plain words only at this boundary (`statusLabel`); SEP vocabulary and raw
 * anchor bodies never reach the panel.
 */
import { Horizon, Transaction, TransactionBuilder } from "@stellar/stellar-sdk";

import { config } from "../config.js";
import { AmountOutOfRangeError } from "../anchor/errors.js";
import type { AnchorFetchLike } from "../anchor/http.js";
import { ensureSep12Approved } from "../anchor/sep12.js";
import { fetchIndicativePrice } from "../anchor/sep38.js";
import { AnchorAuthRequiredError } from "../anchor/errors.js";
import { fetchSep6WithdrawLimits, openSep6Withdraw } from "../anchor/sep6-withdraw.js";
import { fetchSep6Transaction, type Sep6Transaction } from "../anchor/sep6-deposit.js";
import { resolveUsdcAsset } from "../anchor/usdc.js";
import { appendAuditEntrySync, auditedTransaction } from "../db/auditLog.js";
import type { Db, DbOrTx } from "../db/client.js";
import {
  getCashOutById,
  getCashOutForProvider,
  getCashOutForProviderSync,
  getOpenCashOutForProvider,
  getOpenCashOutForProviderSync,
  insertCashOutSync,
  listCashOutsForProvider,
  listReservingCashOutsForProvider,
  updateCashOutSync,
  type CashOutRow,
} from "../db/cashOuts.js";
import { getProviderProfileByWallet } from "../db/providerProfiles.js";
import type { CashOutState } from "../db/schema.js";
import {
  PAYMENT_TIMEOUT_SECONDS,
  buildBalancePaymentTransaction,
  smallestUnitToStellarAmount,
  submitBalancePaymentTransaction,
  type BuildPaymentDeps,
  type SubmitPaymentDeps,
} from "../payments/stellar.js";
import { PaymentUnavailableError } from "../payments/errors.js";
import {
  beginAnchorSep10,
  completeAnchorSep10,
  requireFreshAnchorJwt,
  type GetOrRefreshAnchorJwtDeps,
} from "./auth.js";
import { XdrMismatchError } from "./booking.js";
import { NotAProviderError } from "./profile.js";

export class CashOutNotFoundError extends Error {
  constructor(message = "That cash-out could not be found.") {
    super(message);
    this.name = "CashOutNotFoundError";
  }
}

export class InsufficientBalanceError extends Error {
  constructor(message = "That's more than your wallet holds right now.") {
    super(message);
    this.name = "InsufficientBalanceError";
  }
}

export class InvalidCashOutAmountError extends Error {
  constructor(message = "Enter an amount to cash out.") {
    super(message);
    this.name = "InvalidCashOutAmountError";
  }
}

/** Issue #256: the requested action is not allowed for this cash-out's
 * current state (e.g. cancelling one that was already sent). */
export class CashOutStateError extends Error {
  constructor(message = "This cash-out can't do that right now.") {
    super(message);
    this.name = "CashOutStateError";
  }
}

/** Issue #256: the payment envelope expired and needs a resume. */
export class CashOutExpiredError extends Error {
  constructor(message = "This payment request has expired. Resume the cash-out to get a new one.") {
    super(message);
    this.name = "CashOutExpiredError";
  }
}

/** Issue #256: the anchor's transfer instructions changed, so a resumed
 * envelope is refused rather than paying a different destination or memo. */
export class AnchorInstructionsMismatchError extends Error {
  constructor(message = "The bank's transfer instructions changed. Cancel this cash-out and start a new one.") {
    super(message);
    this.name = "AnchorInstructionsMismatchError";
  }
}

export type CashOutStatusLabel =
  | "Waiting for your signature"
  | "Waiting for your transfer"
  | "Sent"
  | "Paid out"
  | "Not sent"
  | "Expired";

const STATUS_LABELS: Record<CashOutState, CashOutStatusLabel> = {
  awaiting_signature: "Waiting for your transfer",
  waiting: "Waiting for your transfer",
  sent: "Sent",
  paid_out: "Paid out",
  failed: "Not sent",
  expired: "Expired",
};

export interface CashOutLimitsView {
  min?: string;
  max?: string;
  currency?: string;
}

export interface CashOutBalanceView {
  /** Integer string, USDC smallest units (AD-7) -- available after
   * subtracting active cash-out reservations; `"0"` without a trustline. */
  balance: string;
  /** Issue #256: total currently reserved by open awaiting/waiting rows. */
  reserved: string;
  asset: string;
  hasTrustline: boolean;
  limits?: CashOutLimitsView;
}

export interface CashOutView {
  id: string;
  status: CashOutState;
  statusLabel: CashOutStatusLabel;
  /** The USDC the provider sends, smallest units. */
  amount: { amount: string; asset: string };
  fiat: { amount: string; currency: string };
  /** The anchor's own transaction id, kept for support. */
  anchorTransactionId: string;
  moreInfoUrl?: string;
  /** UTC epoch seconds. */
  createdAt: number;
  sentAt?: number;
  reason?: string;
  /** Anchor unreachable on the last poll: show the last known status. */
  stale?: boolean;
  needsReauth?: boolean;
  /** Issue #256: amount currently reserved by this row, if still open. */
  reservedAmount?: string;
  /** Issue #256: UTC epoch seconds when the built envelope expires. */
  paymentExpiresAt?: number;
  /** Issue #256: the panel can offer a resume when the envelope expired. */
  canResume: boolean;
  /** Issue #256: the panel can offer cancel until the transfer is sent. */
  canCancel: boolean;
}

export interface CashOutDeps extends GetOrRefreshAnchorJwtDeps {
  fetchImpl?: AnchorFetchLike;
  now?: () => number;
  /** Overrides the Horizon balance/trustline read. */
  readBalance?: (account: string, assetCode: string, assetIssuer: string) => Promise<{ balance: string; hasTrustline: boolean }>;
  buildPayment?: BuildPaymentDeps;
  submitPayment?: SubmitPaymentDeps;
  /** Issue #256: injectable anchor/USDC seams for tests and cleaner composition. */
  resolveUsdcAsset?: typeof resolveUsdcAsset;
  fetchQuote?: typeof fetchIndicativePrice;
  fetchWithdrawLimits?: typeof fetchSep6WithdrawLimits;
  ensureSep12Approved?: typeof ensureSep12Approved;
  openWithdraw?: typeof openSep6Withdraw;
  fetchTransaction?: typeof fetchSep6Transaction;
}

function horizonUrl(): string {
  return config.stellarNetworkPassphrase.startsWith("Public Global Stellar Network")
    ? "https://horizon.stellar.org"
    : "https://horizon-testnet.stellar.org";
}

async function defaultReadBalance(
  account: string,
  assetCode: string,
  assetIssuer: string,
): Promise<{ balance: string; hasTrustline: boolean }> {
  try {
    const loaded = await new Horizon.Server(horizonUrl()).loadAccount(account);
    const line = loaded.balances.find(
      (balance) => "asset_code" in balance && balance.asset_code === assetCode && balance.asset_issuer === assetIssuer,
    );
    if (!line || !("balance" in line)) {
      return { balance: "0", hasTrustline: false };
    }
    const decimal = String(line.balance);
    const [whole = "0", fraction = ""] = decimal.split(".");
    const smallest = `${whole}${fraction.padEnd(7, "0").slice(0, 7)}`.replace(/^0+(?=\d)/, "");
    return { balance: smallest || "0", hasTrustline: true };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    const message = error instanceof Error ? error.message : String(error);
    if (name === "NotFoundError" || /not found|404/i.test(message)) {
      return { balance: "0", hasTrustline: false };
    }
    throw new PaymentUnavailableError(`Could not reach Horizon to read the USDC balance: ${message}`);
  }
}

function fiatToMinor(decimal: string): bigint | undefined {
  if (!/^\d+(\.\d+)?$/.test(decimal.trim())) return undefined;
  const [whole = "0", fraction = ""] = decimal.trim().split(".");
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0").slice(0, 2));
}

function authDeps(deps: CashOutDeps): GetOrRefreshAnchorJwtDeps {
  return {
    now: deps.now,
    tomlFetch: deps.tomlFetch ?? deps.fetchImpl,
    sep10Fetch: deps.sep10Fetch ?? deps.fetchImpl,
  };
}

function nowMs(deps: CashOutDeps): number {
  return deps.now?.() ?? Date.now();
}

function buildDeps(deps: CashOutDeps): BuildPaymentDeps {
  return { ...(deps.buildPayment ?? {}), clockMs: deps.buildPayment?.clockMs ?? deps.now };
}

function nowSecondsFromMs(value: number): number {
  return Math.floor(value / 1000);
}

function resolveUsdcFor(deps: CashOutDeps): Promise<{ code: string; issuer: string; contractId: string }> {
  return (deps.resolveUsdcAsset ?? resolveUsdcAsset)({ fetchImpl: deps.fetchImpl });
}

function normalizeMemoType(type: string): "id" | "text" {
  return type.trim().toLowerCase() === "text" ? "text" : "id";
}

function memoForRow(row: Pick<CashOutRow, "memo" | "memoType">): { type: "id" | "text"; value: string } | undefined {
  return row.memo ? { type: normalizeMemoType(row.memoType), value: row.memo } : undefined;
}

function reservationOf(row: CashOutRow): bigint {
  // Legacy open rows have no reservation column: treat them as reserving
  // their full amount so an old awaiting_signature row is still safe.
  const raw = row.reservedAmount ?? row.amount;
  return /^\d+$/.test(raw) ? BigInt(raw) : 0n;
}

async function reservedForProvider(db: Db, providerWalletAddress: string): Promise<bigint> {
  const rows = await listReservingCashOutsForProvider(db, providerWalletAddress);
  return rows.reduce((sum, row) => sum + reservationOf(row), 0n);
}

function terminal(anchorStatus: string): CashOutState | undefined {
  if (anchorStatus === "completed") return "paid_out";
  if (anchorStatus === "expired") return "expired";
  if (
    anchorStatus === "error" ||
    anchorStatus === "no_market" ||
    anchorStatus === "too_small" ||
    anchorStatus === "too_large" ||
    anchorStatus === "refunded"
  ) {
    return "failed";
  }
  return undefined;
}

function terminalReason(status: CashOutState, message?: string): string | null {
  if (status === "failed") return message ?? "The payout did not go through.";
  if (status === "expired") return message ?? "The bank transfer expired.";
  return null;
}

function clearEnvelopeAndReservation(): {
  reservedAmount: null;
  paymentBuiltHash: null;
  paymentBuiltXdr: null;
  paymentBuiltExpiresAt: null;
} {
  return {
    reservedAmount: null,
    paymentBuiltHash: null,
    paymentBuiltXdr: null,
    paymentBuiltExpiresAt: null,
  };
}

export function verifyCashOutEnvelopeInstructions(
  unsignedXdr: string,
  row: Pick<CashOutRow, "treasuryAccount" | "memo" | "memoType">,
): boolean {
  try {
    const parsed = TransactionBuilder.fromXDR(unsignedXdr, config.stellarNetworkPassphrase) as Transaction;
    if (parsed.operations.length !== 1) return false;
    const op = parsed.operations[0];
    if (!op || op.type !== "payment") return false;
    if (op.destination !== row.treasuryAccount) return false;
    if (!row.memo) return parsed.memo.type === "none";
    const expectedMemoType = normalizeMemoType(row.memoType);
    if (parsed.memo.type !== expectedMemoType) return false;
    return String(parsed.memo.value) === row.memo;
  } catch {
    return false;
  }
}

function verifyAnchorTransactionInstructions(
  tx: Pick<Sep6Transaction, "withdrawAccountId" | "withdrawMemo" | "withdrawMemoType">,
  row: CashOutRow,
): void {
  if (tx.withdrawAccountId !== undefined && tx.withdrawAccountId !== row.treasuryAccount) {
    throw new AnchorInstructionsMismatchError();
  }
  if (tx.withdrawMemo !== undefined && tx.withdrawMemo !== row.memo) {
    throw new AnchorInstructionsMismatchError();
  }
  if (
    tx.withdrawMemoType !== undefined &&
    normalizeMemoType(tx.withdrawMemoType) !== normalizeMemoType(row.memoType)
  ) {
    throw new AnchorInstructionsMismatchError();
  }
}

function toView(row: CashOutRow, extras: { stale?: boolean; now?: number } = {}): CashOutView {
  const status = row.status as CashOutState;
  const nowSeconds = extras.now ?? Math.floor(Date.now() / 1000);
  const active = status === "awaiting_signature" || status === "waiting";
  const canCancel = active && !row.paymentTxHash && row.sentAt === null;
  const envelopeExpired =
    row.paymentBuiltExpiresAt === null ||
    !row.paymentBuiltHash ||
    !row.paymentBuiltXdr ||
    nowSeconds >= row.paymentBuiltExpiresAt;
  const canResume = active && !row.paymentTxHash && envelopeExpired;
  return {
    id: row.id,
    status,
    statusLabel: STATUS_LABELS[status] ?? "Waiting for your transfer",
    amount: { amount: row.amount, asset: "USDC" },
    fiat: { amount: row.fiatAmount, currency: row.fiatCurrency },
    anchorTransactionId: row.anchorTransactionId,
    moreInfoUrl: row.moreInfoUrl ?? undefined,
    createdAt: row.createdAt,
    sentAt: row.sentAt ?? undefined,
    reason: row.reason ?? undefined,
    stale: extras.stale,
    needsReauth: row.needsReauth === 1 ? true : undefined,
    reservedAmount: row.reservedAmount ?? undefined,
    paymentExpiresAt: row.paymentBuiltExpiresAt ?? undefined,
    canResume,
    canCancel,
  };
}

async function requireProvider(db: Db, walletAddress: string): Promise<void> {
  const profile = await getProviderProfileByWallet(db, walletAddress);
  if (!profile) {
    throw new NotAProviderError();
  }
}

function mapAnchorStatus(row: CashOutRow, anchorStatus: string): CashOutState {
  const final = terminal(anchorStatus);
  if (final) return final;
  if (row.status === "awaiting_signature") return "awaiting_signature";
  return row.paymentTxHash ? "sent" : "waiting";
}

async function limitsView(deps: CashOutDeps): Promise<CashOutLimitsView | undefined> {
  try {
    const fetchLimits = deps.fetchWithdrawLimits ?? fetchSep6WithdrawLimits;
    const fetchQuote = deps.fetchQuote ?? fetchIndicativePrice;
    const [limits, quote] = await Promise.all([
      fetchLimits({ fetchImpl: deps.fetchImpl }),
      fetchQuote({ amount: "10000000" }, { fetchImpl: deps.fetchImpl }),
    ]);
    if (!limits.minAmount && !limits.maxAmount) {
      return undefined;
    }
    return { min: limits.minAmount, max: limits.maxAmount, currency: quote.fiat.currency };
  } catch {
    return undefined;
  }
}

export async function getCashOutBalance(
  db: Db,
  walletAddress: string,
  deps: CashOutDeps = {},
): Promise<CashOutBalanceView> {
  await requireProvider(db, walletAddress);
  const usdc = await resolveUsdcFor(deps);
  const readBalance = deps.readBalance ?? defaultReadBalance;
  const { balance, hasTrustline } = await readBalance(walletAddress, usdc.code, usdc.issuer);
  const reserved = await reservedForProvider(db, walletAddress);
  const walletBalance = /^\d+$/.test(balance) ? BigInt(balance) : 0n;
  const available = walletBalance > reserved ? walletBalance - reserved : 0n;
  return {
    balance: hasTrustline ? available.toString() : "0",
    reserved: reserved.toString(),
    asset: usdc.code,
    hasTrustline,
    limits: await limitsView(deps),
  };
}

/** The provider panel's anchor sign-in, same SEP-10 challenge/verify pair
 * the booking deposit uses -- provider-only, and never mixed with Pactly's
 * own JWT cache. */
export async function beginCashOutAnchorAuth(db: Db, walletAddress: string, deps: CashOutDeps = {}) {
  await requireProvider(db, walletAddress);
  return beginAnchorSep10(db, walletAddress, authDeps(deps));
}

export async function completeCashOutAnchorAuth(
  db: Db,
  walletAddress: string,
  signedXdr: string,
  deps: CashOutDeps = {},
): Promise<void> {
  await requireProvider(db, walletAddress);
  await completeAnchorSep10(db, walletAddress, signedXdr, authDeps(deps));
}

export interface StartCashOutResult {
  cashOutId: string;
  unsignedXdr: string;
}

function appendOrphanAnchorAudit(
  tx: DbOrTx,
  walletAddress: string,
  opened: { id: string },
  amount: string,
  asset: string,
): void {
  // The anchor transaction was opened but could not be attached to a row
  // (a concurrent start won the race or the insert failed). Record it so it
  // is never an unrecorded orphan.
  appendAuditEntrySync(tx, {
    actorWallet: walletAddress,
    role: "provider",
    action: "cash-out.orphaned",
    target: { type: "cash-out", id: opened.id },
    detail: { amount, asset, reasonCode: "anchor-orphan" },
  });
}

async function recordOrphanAnchorTransaction(
  db: Db,
  walletAddress: string,
  opened: { id: string },
  amount: string,
  asset: string,
): Promise<void> {
  try {
    auditedTransaction(db, (tx) => appendOrphanAnchorAudit(tx, walletAddress, opened, amount, asset));
  } catch (error) {
    console.error(
      `[cash-out] could not record orphan anchor transaction ${opened.id}: ` +
        `${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

async function existingOpenStartResult(
  db: Db,
  walletAddress: string,
  row: CashOutRow,
  deps: CashOutDeps,
  currentMs: number,
): Promise<StartCashOutResult> {
  const currentSeconds = nowSecondsFromMs(currentMs);
  if (row.status === "awaiting_signature" || row.status === "waiting") {
    if (
      row.paymentBuiltHash &&
      row.paymentBuiltXdr &&
      row.paymentBuiltExpiresAt !== null &&
      currentSeconds < row.paymentBuiltExpiresAt
    ) {
      return { cashOutId: row.id, unsignedXdr: row.paymentBuiltXdr };
    }
    return resumeCashOut(db, walletAddress, row.id, deps);
  }
  // A sent (but not yet final) cash-out is the one open cash-out: return it
  // without building a second payment. Submit refuses a non-open row.
  return { cashOutId: row.id, unsignedXdr: row.paymentBuiltXdr ?? "" };
}

export async function startCashOut(
  db: Db,
  walletAddress: string,
  amount: string,
  deps: CashOutDeps = {},
): Promise<StartCashOutResult> {
  await requireProvider(db, walletAddress);
  if (!/^\d+$/.test(amount)) {
    throw new InvalidCashOutAmountError("Enter the amount as a whole number of USDC.");
  }
  const amountUnits = BigInt(amount);
  if (amountUnits <= 0n) {
    throw new InvalidCashOutAmountError("Enter an amount greater than zero.");
  }

  const startedMs = nowMs(deps);
  const startedSeconds = nowSecondsFromMs(startedMs);
  const existing = await getOpenCashOutForProvider(db, walletAddress);
  if (existing) {
    return existingOpenStartResult(db, walletAddress, existing, deps, startedMs);
  }

  const token = await requireFreshAnchorJwt(db, walletAddress, authDeps(deps));
  const fetchQuote = deps.fetchQuote ?? fetchIndicativePrice;
  const fetchLimits = deps.fetchWithdrawLimits ?? fetchSep6WithdrawLimits;
  const quote = await fetchQuote({ amount }, { fetchImpl: deps.fetchImpl });
  const limits = await fetchLimits({ fetchImpl: deps.fetchImpl });
  const fiatMinor = fiatToMinor(quote.fiat.amount);
  const minMinor = limits.minAmount ? fiatToMinor(limits.minAmount) : undefined;
  const maxMinor = limits.maxAmount ? fiatToMinor(limits.maxAmount) : undefined;
  if (
    fiatMinor !== undefined &&
    ((minMinor !== undefined && fiatMinor < minMinor) || (maxMinor !== undefined && fiatMinor > maxMinor))
  ) {
    throw new AmountOutOfRangeError(limits.minAmount ?? "0", limits.maxAmount ?? "—", quote.fiat.currency);
  }

  const usdc = await resolveUsdcFor(deps);
  const readBalance = deps.readBalance ?? defaultReadBalance;
  const wallet = await readBalance(walletAddress, usdc.code, usdc.issuer);
  const reserved = await reservedForProvider(db, walletAddress);
  const walletUnits = /^\d+$/.test(wallet.balance) ? BigInt(wallet.balance) : 0n;
  const available = walletUnits > reserved ? walletUnits - reserved : 0n;
  if (!wallet.hasTrustline || available < amountUnits) {
    throw new InsufficientBalanceError();
  }

  const kyc = deps.ensureSep12Approved ?? ensureSep12Approved;
  await kyc({ token, account: walletAddress }, { fetchImpl: deps.fetchImpl });
  const openWithdraw = deps.openWithdraw ?? openSep6Withdraw;
  const opened = await openWithdraw(
    {
      token,
      account: walletAddress,
      amount: smallestUnitToStellarAmount(amount),
      type: "bank_account",
    },
    { fetchImpl: deps.fetchImpl },
  );

  let built: Awaited<ReturnType<typeof buildBalancePaymentTransaction>>;
  try {
    built = await buildBalancePaymentTransaction(
      {
        sourceAddress: walletAddress,
        destinationAddress: opened.accountId,
        assetCode: usdc.code,
        assetIssuer: usdc.issuer,
        amount,
        memo: opened.memo ? { type: normalizeMemoType(opened.memoType), value: opened.memo } : undefined,
      },
      buildDeps(deps),
    );
  } catch (error) {
    await recordOrphanAnchorTransaction(db, walletAddress, opened, amount, usdc.code);
    throw error;
  }

  const id = crypto.randomUUID();
  let outcome: { inserted: true } | { inserted: false; existing: CashOutRow };
  try {
    outcome = auditedTransaction(db, (tx) => {
      const concurrent = getOpenCashOutForProviderSync(tx, walletAddress);
      if (concurrent) {
        appendOrphanAnchorAudit(tx, walletAddress, opened, amount, usdc.code);
        return { inserted: false as const, existing: concurrent };
      }
      insertCashOutSync(tx, {
        id,
        providerWalletAddress: walletAddress,
        anchorTransactionId: opened.id,
        treasuryAccount: opened.accountId,
        memo: opened.memo,
        memoType: opened.memoType,
        amount,
        fiatAmount: quote.fiat.amount,
        fiatCurrency: quote.fiat.currency,
        anchorStatus: opened.status,
        status: "awaiting_signature",
        moreInfoUrl: opened.moreInfoUrl,
        paymentBuiltHash: built.txHash,
        paymentBuiltXdr: built.unsignedXdr,
        paymentBuiltExpiresAt: startedSeconds + PAYMENT_TIMEOUT_SECONDS,
        reservedAmount: amount,
        createdAt: startedSeconds,
        updatedAt: startedSeconds,
      });
      appendAuditEntrySync(tx, {
        actorWallet: walletAddress,
        role: "provider",
        action: "build.cash-out",
        target: { type: "cash-out", id },
        txHash: built.txHash,
        detail: { amount, asset: usdc.code },
      });
      return { inserted: true as const };
    });
  } catch (error) {
    await recordOrphanAnchorTransaction(db, walletAddress, opened, amount, usdc.code);
    throw error;
  }

  if (!outcome.inserted) {
    return existingOpenStartResult(db, walletAddress, outcome.existing, deps, nowMs(deps));
  }
  return { cashOutId: id, unsignedXdr: built.unsignedXdr };
}

/** Issue #256: rebuilds an expired envelope for the same open anchor
 * transaction, after checking the anchor instructions did not change. */
export async function resumeCashOut(
  db: Db,
  walletAddress: string,
  id: string,
  deps: CashOutDeps = {},
): Promise<StartCashOutResult> {
  await requireProvider(db, walletAddress);
  const row = await getCashOutForProvider(db, id, walletAddress);
  if (!row) {
    throw new CashOutNotFoundError();
  }
  if (row.paymentTxHash || row.status === "sent") {
    throw new CashOutStateError("This cash-out has already been sent.");
  }
  if (row.status === "paid_out" || row.status === "failed" || row.status === "expired") {
    throw new CashOutStateError("This cash-out has already ended. Start a new one.");
  }
  if (row.status !== "awaiting_signature" && row.status !== "waiting") {
    throw new CashOutStateError("This cash-out cannot be resumed.");
  }

  const currentMs = nowMs(deps);
  const currentSeconds = nowSecondsFromMs(currentMs);
  if (
    row.paymentBuiltHash &&
    row.paymentBuiltXdr &&
    row.paymentBuiltExpiresAt !== null &&
    currentSeconds < row.paymentBuiltExpiresAt
  ) {
    return { cashOutId: row.id, unsignedXdr: row.paymentBuiltXdr };
  }

  const token = await requireFreshAnchorJwt(db, walletAddress, authDeps(deps));
  const fetchTransaction = deps.fetchTransaction ?? fetchSep6Transaction;
  const anchorTx = await fetchTransaction(row.anchorTransactionId, token, { fetchImpl: deps.fetchImpl });
  const mapped = mapAnchorStatus(row, anchorTx.status);
  if (mapped === "paid_out" || mapped === "failed" || mapped === "expired") {
    auditedTransaction(db, (tx) => {
      updateCashOutSync(tx, id, {
        anchorStatus: anchorTx.status,
        status: mapped,
        reason: terminalReason(mapped, anchorTx.message),
        moreInfoUrl: anchorTx.moreInfoUrl ?? row.moreInfoUrl,
        ...clearEnvelopeAndReservation(),
        updatedAt: currentSeconds,
      });
      appendAuditEntrySync(tx, {
        actorWallet: null,
        role: "system",
        action: `cash-out.${mapped}`,
        target: { type: "cash-out", id },
        txHash: row.paymentTxHash ?? undefined,
        detail: { amount: row.amount },
      });
    });
    if (mapped === "expired") {
      throw new CashOutExpiredError("The bank transfer expired. Start a new cash-out.");
    }
    throw new CashOutStateError("This cash-out can no longer be resumed.");
  }

  verifyAnchorTransactionInstructions(anchorTx, row);

  const usdc = await resolveUsdcFor(deps);
  let built: Awaited<ReturnType<typeof buildBalancePaymentTransaction>>;
  try {
    built = await buildBalancePaymentTransaction(
      {
        sourceAddress: row.providerWalletAddress,
        destinationAddress: row.treasuryAccount,
        assetCode: usdc.code,
        assetIssuer: usdc.issuer,
        amount: row.amount,
        memo: memoForRow(row),
      },
      buildDeps(deps),
    );
  } catch (error) {
    if (error instanceof TypeError) throw error;
    throw new PaymentUnavailableError(
      `Could not reach the Stellar network to resume the cash-out: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  if (!verifyCashOutEnvelopeInstructions(built.unsignedXdr, row)) {
    throw new AnchorInstructionsMismatchError();
  }

  auditedTransaction(db, (tx) => {
    const current = getCashOutForProviderSync(tx, id, walletAddress);
    if (!current) throw new CashOutNotFoundError();
    if (
      current.paymentTxHash ||
      current.status === "sent" ||
      current.status === "paid_out" ||
      current.status === "failed" ||
      current.status === "expired"
    ) {
      throw new CashOutStateError("This cash-out can no longer be resumed.");
    }
    updateCashOutSync(tx, id, {
      status: "awaiting_signature",
      anchorStatus: anchorTx.status,
      moreInfoUrl: anchorTx.moreInfoUrl ?? current.moreInfoUrl,
      // A legacy open row had no reservation column: establish its
      // reservation now so it is subtracted like any other open cash-out.
      reservedAmount: current.reservedAmount ?? current.amount,
      paymentBuiltHash: built.txHash,
      paymentBuiltXdr: built.unsignedXdr,
      paymentBuiltExpiresAt: currentSeconds + PAYMENT_TIMEOUT_SECONDS,
      updatedAt: currentSeconds,
    });
    appendAuditEntrySync(tx, {
      actorWallet: walletAddress,
      role: "provider",
      action: "cash-out.resumed",
      target: { type: "cash-out", id },
      txHash: built.txHash,
      detail: { amount: current.amount, asset: usdc.code },
    });
  });

  return { cashOutId: id, unsignedXdr: built.unsignedXdr };
}

/** Records the signed payment as sent only after the network confirms it. */
export async function submitCashOut(
  db: Db,
  walletAddress: string,
  id: string,
  signedXdr: string,
  deps: CashOutDeps = {},
): Promise<CashOutView> {
  await requireProvider(db, walletAddress);
  const row = await getCashOutForProvider(db, id, walletAddress);
  if (!row) {
    throw new CashOutNotFoundError();
  }
  if (row.status !== "awaiting_signature" && row.status !== "waiting") {
    throw new CashOutStateError("This cash-out is not waiting for a signature.");
  }
  const nowSeconds = nowSecondsFromMs(nowMs(deps));
  if (row.paymentBuiltExpiresAt !== null && nowSeconds >= row.paymentBuiltExpiresAt) {
    throw new CashOutExpiredError();
  }
  if (!row.paymentBuiltHash) {
    throw new XdrMismatchError();
  }
  let hash: string;
  try {
    const tx = TransactionBuilder.fromXDR(signedXdr, config.stellarNetworkPassphrase);
    hash = Buffer.from(tx.hash()).toString("hex").toLowerCase();
  } catch {
    throw new XdrMismatchError();
  }
  if (hash !== row.paymentBuiltHash.toLowerCase()) {
    throw new XdrMismatchError();
  }

  const submitted = await submitBalancePaymentTransaction(signedXdr, deps.submitPayment ?? {});
  auditedTransaction(db, (tx) => {
    updateCashOutSync(tx, id, {
      status: "sent",
      paymentTxHash: submitted.txHash,
      sentAt: nowSeconds,
      reservedAmount: null,
      updatedAt: nowSeconds,
    });
    appendAuditEntrySync(tx, {
      actorWallet: walletAddress,
      role: "provider",
      action: "cash-out.sent",
      target: { type: "cash-out", id },
      txHash: submitted.txHash,
      detail: { amount: row.amount },
    });
  });
  const fresh = await getCashOutById(db, id);
  return toView(fresh ?? row, { now: nowSeconds });
}

/** Issue #256: cancels a cash-out that has not been sent and releases its
 * reservation. Refused once a transfer has left the wallet. */
export async function cancelCashOut(
  db: Db,
  walletAddress: string,
  id: string,
  deps: CashOutDeps = {},
): Promise<CashOutView> {
  await requireProvider(db, walletAddress);
  const nowSeconds = nowSecondsFromMs(nowMs(deps));
  let cancelledRow: CashOutRow | undefined;
  auditedTransaction(db, (tx) => {
    const current = getCashOutForProviderSync(tx, id, walletAddress);
    if (!current) {
      throw new CashOutNotFoundError();
    }
    if (
      current.paymentTxHash ||
      current.sentAt !== null ||
      current.status === "sent" ||
      current.status === "paid_out" ||
      current.status === "failed" ||
      current.status === "expired"
    ) {
      throw new CashOutStateError("Only a cash-out that has not been sent can be cancelled.");
    }
    updateCashOutSync(tx, id, {
      status: "failed",
      reason: "You cancelled this cash-out.",
      ...clearEnvelopeAndReservation(),
      cancelledAt: nowSeconds,
      updatedAt: nowSeconds,
    });
    appendAuditEntrySync(tx, {
      actorWallet: walletAddress,
      role: "provider",
      action: "cash-out.cancelled",
      target: { type: "cash-out", id },
      detail: { amount: current.amount },
    });
    cancelledRow = current;
  });
  const fresh = await getCashOutById(db, id);
  return toView(fresh ?? cancelledRow!, { now: nowSeconds });
}

/** Polls the anchor; an unreachable anchor leaves the last known status and
 * marks the view stale rather than losing the row's state. */
export async function pollCashOut(
  db: Db,
  walletAddress: string,
  id: string,
  deps: CashOutDeps = {},
): Promise<CashOutView> {
  await requireProvider(db, walletAddress);
  const row = await getCashOutForProvider(db, id, walletAddress);
  if (!row) {
    throw new CashOutNotFoundError();
  }
  if (row.status === "paid_out" || row.status === "failed" || row.status === "expired") {
    return toView(row, { now: nowSecondsFromMs(nowMs(deps)) });
  }

  const token = await requireFreshAnchorJwt(db, walletAddress, authDeps(deps));
  try {
    const fetchTransaction = deps.fetchTransaction ?? fetchSep6Transaction;
    const tx = await fetchTransaction(row.anchorTransactionId, token, { fetchImpl: deps.fetchImpl });
    const status = mapAnchorStatus(row, tx.status);
    const terminalStatus = status === "paid_out" || status === "failed" || status === "expired";
    const currentSeconds = nowSecondsFromMs(nowMs(deps));
    auditedTransaction(db, (dbTx) => {
      updateCashOutSync(dbTx, id, {
        anchorStatus: tx.status,
        status,
        reason: terminalStatus ? terminalReason(status, tx.message) : null,
        moreInfoUrl: tx.moreInfoUrl ?? row.moreInfoUrl,
        ...(terminalStatus ? clearEnvelopeAndReservation() : {}),
        updatedAt: currentSeconds,
      });
      if (status !== row.status && terminalStatus) {
        appendAuditEntrySync(dbTx, {
          actorWallet: null,
          role: "system",
          action: `cash-out.${status}`,
          target: { type: "cash-out", id },
          txHash: row.paymentTxHash ?? undefined,
          detail: { amount: row.amount },
        });
      }
    });
    const fresh = await getCashOutById(db, id);
    return toView(fresh ?? row, { now: currentSeconds });
  } catch (error) {
    if (error instanceof AnchorAuthRequiredError) {
      throw error;
    }
    return toView(row, { stale: true, now: nowSecondsFromMs(nowMs(deps)) });
  }
}

export async function getCashOut(
  db: Db,
  walletAddress: string,
  id: string,
  deps: CashOutDeps = {},
): Promise<CashOutView> {
  await requireProvider(db, walletAddress);
  const row = await getCashOutForProvider(db, id, walletAddress);
  if (!row) {
    throw new CashOutNotFoundError();
  }
  return toView(row, { now: nowSecondsFromMs(nowMs(deps)) });
}

export async function listCashOuts(db: Db, walletAddress: string): Promise<CashOutView[]> {
  await requireProvider(db, walletAddress);
  const rows = await listCashOutsForProvider(db, walletAddress);
  const currentSeconds = Math.floor(Date.now() / 1000);
  return rows.map((row) => toView(row, { now: currentSeconds }));
}
