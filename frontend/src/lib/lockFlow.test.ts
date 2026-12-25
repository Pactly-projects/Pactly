import assert from "node:assert/strict";
import { test } from "node:test";

import {
  displayPhase,
  escrowConfirmationOf,
  flowFatalErrorOf,
  flowNoticeOf,
  holdErrorOf,
  initialLockFlowState,
  pendingSignatureOf,
  reduceLockFlow,
  type LockFlowCommand,
  type LockFlowEvent,
  type LockFlowState,
} from "./lockFlow.js";

const BOOKING = "booking-1";
const CONTRACT = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
const EXPIRY = 2_000_000_000;
const NOW_MS = 1_700_000_000_000;

function run(state: LockFlowState, event: LockFlowEvent): { state: LockFlowState; commands: LockFlowCommand[] } {
  return reduceLockFlow(state, event);
}

function toAwaitingPayment(): LockFlowState {
  let { state } = run(initialLockFlowState, { type: "hold-requested", mode: "explicit", hasSession: true });
  const attempt = state.flow.status === "holding" ? state.flow.attempt : -1;
  ({ state } = run(state, { type: "hold-acquired", attempt, bookingId: BOOKING, holdExpiresAt: EXPIRY }));
  return state;
}

function toReadyToLock(): LockFlowState {
  const { state } = run(toAwaitingPayment(), { type: "local-deposit-status", status: "received" });
  return state;
}

function toDeployBuilt(unsignedXdr: string | null = "deploy-xdr"): LockFlowState {
  let { state, commands } = run(toReadyToLock(), { type: "lock-requested" });
  const build = commands[0];
  assert.equal(build?.type, "build-deploy");
  ({ state } = run(state, {
    type: "deploy-build-succeeded",
    attempt: build.type === "build-deploy" ? build.attempt : -1,
    contractId: CONTRACT,
    unsignedXdr: unsignedXdr ?? undefined,
  }));
  return state;
}

function toDeploySigning(): { state: LockFlowState; signAttempt: number } {
  const { state, commands } = run(toDeployBuilt(), { type: "escrow-confirmed", nowMs: NOW_MS });
  const sign = commands[0];
  assert.equal(sign?.type, "sign-deploy");
  return { state, signAttempt: sign.type === "sign-deploy" ? sign.attempt : -1 };
}

function toFundBuilding(): { state: LockFlowState; buildAttempt: number } {
  const signing = toDeploySigning();
  let { state, commands } = run(signing.state, {
    type: "deploy-sign-succeeded",
    attempt: signing.signAttempt,
    signedXdr: "signed-deploy",
  });
  const submit = commands[0];
  assert.equal(submit?.type, "submit-deploy");
  ({ state, commands } = run(state, {
    type: "deploy-submit-succeeded",
    attempt: submit.type === "submit-deploy" ? submit.attempt : -1,
    nowMs: NOW_MS,
  }));
  const build = commands.find((c) => c.type === "build-fund");
  assert.ok(build && build.type === "build-fund");
  return { state, buildAttempt: build.attempt };
}

function toFundSigning(): { state: LockFlowState; signAttempt: number } {
  const building = toFundBuilding();
  let { state, commands } = run(building.state, {
    type: "fund-build-succeeded",
    attempt: building.buildAttempt,
    unsignedXdr: "fund-xdr",
  });
  assert.equal(state.flow.status, "fund-built");
  const sign = commands[0];
  assert.equal(sign?.type, "sign-fund");
  const signAttempt = sign.type === "sign-fund" ? sign.attempt : -1;
  ({ state } = run(state, { type: "fund-signing-started", attempt: signAttempt }));
  return { state, signAttempt };
}

function toDeploySubmitted(): LockFlowState {
  const building = toFundBuilding();
  const { state } = run(building.state, {
    type: "fund-build-failed",
    attempt: building.buildAttempt,
    failure: { kind: "assertion-cancelled" },
    nowMs: NOW_MS,
  });
  assert.equal(state.flow.status, "deploy-submitted");
  return state;
}

test("hold: explicit request signs in first, then holds, then awaits payment", () => {
  const requested = run(initialLockFlowState, { type: "hold-requested", mode: "explicit", hasSession: false });
  assert.equal(requested.state.flow.status, "holding");
  assert.equal(requested.state.flow.status === "holding" && requested.state.flow.stage, "signing-in");
  assert.deepEqual(requested.commands.map((c) => c.type), ["acquire-hold"]);
  const attempt = requested.state.flow.status === "holding" ? requested.state.flow.attempt : -1;
  const staged = run(requested.state, { type: "hold-stage-changed", attempt, stage: "holding" });
  assert.equal(staged.state.flow.status === "holding" && staged.state.flow.stage, "holding");
  const acquired = run(staged.state, { type: "hold-acquired", attempt, bookingId: BOOKING, holdExpiresAt: EXPIRY });
  assert.equal(acquired.state.flow.status, "awaiting-payment");
  assert.equal(displayPhase(acquired.state), "idle");
});

test("hold: a second request while holding is ignored", () => {
  const first = run(initialLockFlowState, { type: "hold-requested", mode: "explicit", hasSession: true });
  const second = run(first.state, { type: "hold-requested", mode: "explicit", hasSession: true });
  assert.equal(second.state, first.state);
  assert.deepEqual(second.commands, []);
});

test("hold: expired resume returns to no-hold with the ended flag", () => {
  const requested = run(initialLockFlowState, { type: "hold-requested", mode: "resume", hasSession: true });
  const attempt = requested.state.flow.status === "holding" ? requested.state.flow.attempt : -1;
  const expired = run(requested.state, { type: "hold-acquire-expired", attempt });
  assert.deepEqual(expired.state.flow, { status: "no-hold", holdEnded: true });
  assert.deepEqual(expired.commands, [{ type: "clear-hold", reason: "expired-idle" }]);
});

test("hold: explicit failure shows its message and same-day slots", () => {
  const requested = run(initialLockFlowState, { type: "hold-requested", mode: "explicit", hasSession: true });
  const attempt = requested.state.flow.status === "holding" ? requested.state.flow.attempt : -1;
  const failed = run(requested.state, {
    type: "hold-acquire-failed",
    attempt,
    failure: { kind: "message", message: "That slot just went.", sameDaySlots: [123] },
  });
  assert.deepEqual(holdErrorOf(failed.state), { message: "That slot just went.", sameDaySlots: [123] });
});

test("hold: silent resume failure allows a later resume attempt", () => {
  const requested = run(initialLockFlowState, { type: "hold-requested", mode: "resume", hasSession: true });
  const attempt = requested.state.flow.status === "holding" ? requested.state.flow.attempt : -1;
  const failed = run(requested.state, { type: "hold-acquire-failed", attempt, failure: { kind: "silent" } });
  assert.deepEqual(failed.state.flow, { status: "no-hold" });
  assert.deepEqual(failed.commands, [{ type: "resume-retry-allowed" }]);
});

test("hold: unauthorized acquire signs out and asks for sign-in", () => {
  const requested = run(initialLockFlowState, { type: "hold-requested", mode: "resume", hasSession: true });
  const attempt = requested.state.flow.status === "holding" ? requested.state.flow.attempt : -1;
  const failed = run(requested.state, { type: "hold-acquire-failed", attempt, failure: { kind: "unauthorized" } });
  assert.equal(failed.state.needsSignIn, true);
  assert.deepEqual(failed.commands.map((c) => c.type), ["resume-retry-allowed", "sign-out"]);
});

test("hold: stale acquire result for a superseded attempt is ignored", () => {
  const requested = run(initialLockFlowState, { type: "hold-requested", mode: "explicit", hasSession: true });
  const stale = run(requested.state, { type: "hold-acquired", attempt: 999, bookingId: BOOKING, holdExpiresAt: EXPIRY });
  assert.equal(stale.state, requested.state);
});

test("cancel hold: success, generic failure, expiry and unauthorized", () => {
  const awaiting = toAwaitingPayment();
  const cancelling = run(awaiting, { type: "cancel-hold-requested" });
  assert.equal(cancelling.state.flow.status, "cancelling-hold");
  assert.deepEqual(cancelling.commands.map((c) => c.type), ["cancel-hold"]);
  const attempt = cancelling.state.flow.status === "cancelling-hold" ? cancelling.state.flow.attempt : -1;

  const done = run(cancelling.state, { type: "cancel-hold-succeeded", attempt });
  assert.deepEqual(done.state.flow, { status: "no-hold", holdCancelled: true });
  assert.deepEqual(done.commands, [{ type: "clear-hold", reason: "cancelled" }]);

  const generic = run(cancelling.state, {
    type: "cancel-hold-failed",
    attempt,
    failure: { kind: "message", message: "Nope." },
  });
  assert.equal(generic.state.flow.status, "awaiting-payment");
  assert.equal(holdErrorOf(generic.state)?.message, "Nope.");

  const expired = run(cancelling.state, {
    type: "cancel-hold-failed",
    attempt,
    failure: { kind: "hold-expired", message: "This hold has expired." },
  });
  assert.equal(expired.state.flow.status, "no-hold");
  assert.equal(holdErrorOf(expired.state)?.message, "This hold has expired.");

  const unauthorized = run(cancelling.state, {
    type: "cancel-hold-failed",
    attempt,
    failure: { kind: "unauthorized" },
  });
  assert.equal(unauthorized.state.flow.status, "awaiting-payment");
  assert.equal(unauthorized.state.needsSignIn, true);
  assert.deepEqual(unauthorized.commands, [{ type: "sign-out" }]);
});

test("countdown tick updates seconds left and idle expiry clears the hold", () => {
  const awaiting = toAwaitingPayment();
  const ticked = run(awaiting, { type: "hold-tick", nowSeconds: EXPIRY - 90, nowMs: NOW_MS });
  assert.equal(ticked.state.holdSecondsLeft, 90);
  assert.equal(ticked.state.flow.status, "awaiting-payment");
  const expired = run(ticked.state, { type: "hold-tick", nowSeconds: EXPIRY + 1, nowMs: NOW_MS });
  assert.deepEqual(expired.state.flow, { status: "no-hold", holdEnded: true });
  assert.deepEqual(expired.commands, [{ type: "clear-hold", reason: "expired-idle" }]);
});

test("hold expiring during a signature prompt does not interrupt signing", () => {
  const { state, signAttempt } = toDeploySigning();
  const ticked = run(state, { type: "hold-tick", nowSeconds: EXPIRY + 30, nowMs: NOW_MS });
  assert.equal(ticked.state.flow.status, "deploy-signing");
  assert.equal(ticked.state.holdSecondsLeft, 0);
  assert.deepEqual(ticked.commands, []);
  const dismissed = run(ticked.state, { type: "deploy-sign-dismissed", attempt: signAttempt });
  assert.equal(dismissed.state.flow.status, "ready-to-lock");
  assert.match(flowNoticeOf(dismissed.state) ?? "", /still yours for 0:00/);
});

test("idle expiry does not clear a ready flow that already has an escrow", () => {
  const built = toDeployBuilt();
  const cancelled = run(built, { type: "escrow-confirmation-cancelled" });
  assert.equal(cancelled.state.flow.status, "ready-to-lock");
  const ticked = run(cancelled.state, { type: "hold-tick", nowSeconds: EXPIRY + 1, nowMs: NOW_MS });
  assert.equal(ticked.state.flow.status, "ready-to-lock");
});

test("quote refresh is an event/command pair and stale quotes are dropped", () => {
  const requested = run(initialLockFlowState, {
    type: "quote-refresh-requested",
    amount: "100",
    refresh: false,
    showBusy: false,
    failureMessage: "load failed",
  });
  assert.equal(requested.commands[0]?.type, "fetch-quote");
  const attempt = requested.commands[0]?.type === "fetch-quote" ? requested.commands[0].attempt : -1;
  const stale = run(requested.state, { type: "quote-loaded", attempt: attempt + 5, quotedAt: 42 });
  assert.equal(stale.state, requested.state);
  const loaded = run(requested.state, { type: "quote-loaded", attempt, quotedAt: 42 });
  assert.equal(loaded.state.quote.quotedAt, 42);
  assert.equal(loaded.state.quote.error, undefined);

  const again = run(loaded.state, {
    type: "quote-refresh-requested",
    amount: "100",
    refresh: true,
    showBusy: true,
    failureMessage: "That price is out of date",
  });
  assert.equal(again.state.quote.busy, true);
  const attempt2 = again.commands[0]?.type === "fetch-quote" ? again.commands[0].attempt : -1;
  const failed = run(again.state, { type: "quote-refresh-failed", attempt: attempt2, message: "That price is out of date" });
  assert.equal(failed.state.quote.busy, false);
  assert.equal(failed.state.quote.error, "That price is out of date");
  assert.equal(failed.state.quote.quotedAt, 42);
});

test("local-deposit polling: only pollable statuses emit a fetch, received readies the lock", () => {
  const awaiting = toAwaitingPayment();
  assert.deepEqual(run(awaiting, { type: "local-deposit-poll-requested" }).commands, []);
  const waiting = run(awaiting, { type: "local-deposit-status", status: "waiting", holdExpiresAt: EXPIRY + 600 });
  assert.deepEqual(waiting.commands, [{ type: "sync-hold-expiry", holdExpiresAt: EXPIRY + 600 }]);
  const poll = run(waiting.state, { type: "local-deposit-poll-requested" });
  assert.deepEqual(poll.commands, [{ type: "fetch-local-deposit", bookingId: BOOKING, purpose: "poll" }]);
  const failed = run(waiting.state, { type: "local-deposit-poll-failed" });
  assert.equal(failed.state, waiting.state);
  const received = run(waiting.state, { type: "local-deposit-status", status: "received" });
  assert.equal(received.state.flow.status, "ready-to-lock");
  const regressed = run(received.state, { type: "local-deposit-status", status: "failed" });
  assert.equal(regressed.state.flow.status, "awaiting-payment");
});

test("local-deposit status arriving after the hold ended is ignored", () => {
  const stale = run(initialLockFlowState, { type: "local-deposit-status", status: "received" });
  assert.equal(stale.state, initialLockFlowState);
});

test("lock requested before payment is received does nothing", () => {
  const awaiting = toAwaitingPayment();
  const result = run(awaiting, { type: "lock-requested" });
  assert.equal(result.state, awaiting);
  assert.deepEqual(result.commands, []);
});

test("full success path: hold, pay, deploy, fund, confirming, confirmed", () => {
  let state = toReadyToLock();
  // Quote id rides along on the build command.
  const quote = run(state, {
    type: "quote-refresh-requested",
    amount: "100",
    refresh: false,
    showBusy: false,
    failureMessage: "x",
  });
  const quoteAttempt = quote.commands[0]?.type === "fetch-quote" ? quote.commands[0].attempt : -1;
  state = run(quote.state, { type: "quote-loaded", attempt: quoteAttempt, quotedAt: 777 }).state;

  let result = run(state, { type: "lock-requested" });
  assert.equal(result.state.flow.status, "deploy-building");
  assert.deepEqual(result.commands, [
    { type: "build-deploy", attempt: result.state.attemptSeq, bookingId: BOOKING, rebuild: false, anchorQuoteId: 777 },
  ]);
  // A second tap in flight is a no-op.
  assert.equal(run(result.state, { type: "lock-requested" }).state, result.state);

  result = run(result.state, {
    type: "deploy-build-succeeded",
    attempt: result.state.attemptSeq,
    contractId: CONTRACT,
    unsignedXdr: "deploy-xdr",
  });
  assert.equal(result.state.flow.status, "deploy-built");
  assert.deepEqual(escrowConfirmationOf(result.state), { contractId: CONTRACT, unsignedXdr: "deploy-xdr" });
  assert.equal(displayPhase(result.state), "confirming-escrow");

  result = run(result.state, { type: "escrow-confirmed", nowMs: NOW_MS });
  assert.equal(result.state.flow.status, "deploy-signing");
  assert.deepEqual(pendingSignatureOf(result.state), { xdr: "deploy-xdr", kind: "deploy" });
  assert.equal(displayPhase(result.state), "awaiting-deploy-signature");

  result = run(result.state, {
    type: "deploy-sign-succeeded",
    attempt: result.state.attemptSeq,
    signedXdr: "signed-deploy",
  });
  assert.equal(result.state.flow.status, "deploy-submitting");
  assert.deepEqual(result.commands.map((c) => c.type), ["submit-deploy"]);

  result = run(result.state, { type: "deploy-submit-succeeded", attempt: result.state.attemptSeq, nowMs: NOW_MS });
  assert.equal(result.state.flow.status, "fund-building");
  assert.deepEqual(result.commands, [
    { type: "build-fund", attempt: result.state.attemptSeq, bookingId: BOOKING, deploySubmittedAtMs: NOW_MS },
  ]);

  result = run(result.state, {
    type: "fund-build-succeeded",
    attempt: result.state.attemptSeq,
    unsignedXdr: "fund-xdr",
  });
  assert.equal(result.state.flow.status, "fund-built");
  assert.deepEqual(result.commands.map((c) => c.type), ["sign-fund"]);

  result = run(result.state, { type: "fund-signing-started", attempt: result.state.attemptSeq });
  assert.equal(result.state.flow.status, "fund-signing");
  assert.deepEqual(pendingSignatureOf(result.state), { xdr: "fund-xdr", kind: "fund" });

  result = run(result.state, {
    type: "fund-sign-succeeded",
    attempt: result.state.attemptSeq,
    signedXdr: "signed-fund",
  });
  assert.equal(result.state.flow.status, "fund-submitting");

  result = run(result.state, { type: "fund-submit-succeeded", attempt: result.state.attemptSeq, nowMs: NOW_MS });
  assert.equal(result.state.flow.status, "confirming");
  assert.equal(displayPhase(result.state), "reconciling");

  const slow = run(result.state, { type: "hold-tick", nowSeconds: EXPIRY - 60, nowMs: NOW_MS + 3 * 60 * 1000 });
  assert.equal(displayPhase(slow.state), "reconciling-slow");

  const confirmed = run(slow.state, { type: "booking-polled", escrowState: "locked", holdReleasedReason: null, contractId: CONTRACT });
  assert.equal(confirmed.state.flow.status, "confirmed");
  assert.equal(displayPhase(confirmed.state), "locked");
  assert.equal(flowFatalErrorOf(confirmed.state), undefined);
  assert.equal(pendingSignatureOf(confirmed.state), undefined);
});

test("escrow confirmation cancelled keeps the same escrow for the next try", () => {
  const built = toDeployBuilt();
  const cancelled = run(built, { type: "escrow-confirmation-cancelled" });
  assert.equal(cancelled.state.flow.status, "ready-to-lock");
  assert.equal(flowNoticeOf(cancelled.state), "Nothing was signed. The same escrow is kept for this slot.");
  assert.equal(escrowConfirmationOf(cancelled.state), undefined);
});

test("already-deployed escrow confirms straight into funding", () => {
  const built = toDeployBuilt(null);
  const confirmed = run(built, { type: "escrow-confirmed", nowMs: NOW_MS });
  assert.equal(confirmed.state.flow.status, "fund-building");
  assert.deepEqual(confirmed.commands.map((c) => c.type), ["build-fund"]);
});

test("passkey dismissed at the deploy signing step returns to ready-to-lock", () => {
  const { state, signAttempt } = toDeploySigning();
  const dismissed = run(state, { type: "deploy-sign-dismissed", attempt: signAttempt });
  assert.equal(dismissed.state.flow.status, "ready-to-lock");
  assert.match(flowNoticeOf(dismissed.state) ?? "", /That didn't go through/);
  assert.equal(pendingSignatureOf(dismissed.state), undefined);
});

test("passkey dismissed at the fund signing step returns to deploy-submitted", () => {
  const { state, signAttempt } = toFundSigning();
  const dismissed = run(state, { type: "fund-sign-dismissed", attempt: signAttempt });
  assert.equal(dismissed.state.flow.status, "deploy-submitted");
  assert.equal(displayPhase(dismissed.state), "deployed");
  assert.match(flowNoticeOf(dismissed.state) ?? "", /You didn't sign/);
  // Continue funding re-enters the fund build.
  const again = run(dismissed.state, { type: "lock-requested" });
  assert.equal(again.state.flow.status, "fund-building");
});

test("signature retry re-issues only the pending signature and stales the old prompt", () => {
  const { state, signAttempt } = toDeploySigning();
  const retried = run(state, { type: "signature-retry-requested" });
  assert.equal(retried.state.flow.status, "deploy-signing");
  assert.deepEqual(retried.commands.map((c) => c.type), ["sign-deploy"]);
  const stale = run(retried.state, { type: "deploy-sign-succeeded", attempt: signAttempt, signedXdr: "old" });
  assert.equal(stale.state, retried.state);
  const fresh = run(retried.state, {
    type: "deploy-sign-succeeded",
    attempt: retried.state.attemptSeq,
    signedXdr: "new",
  });
  assert.equal(fresh.state.flow.status, "deploy-submitting");
});

test("deploy submit failure is recoverable and retry rebuilds", () => {
  const { state, signAttempt } = toDeploySigning();
  const submitting = run(state, { type: "deploy-sign-succeeded", attempt: signAttempt, signedXdr: "s" });
  const failed = run(submitting.state, {
    type: "deploy-submit-failed",
    attempt: submitting.state.attemptSeq,
    failure: { kind: "fatal", message: "Escrow rejected." },
  });
  assert.equal(failed.state.flow.status, "recoverable-failure");
  assert.equal(displayPhase(failed.state), "deploy-failed");
  assert.equal(flowFatalErrorOf(failed.state), "Escrow rejected.");
  const retry = run(failed.state, { type: "deploy-retry-requested" });
  assert.equal(retry.state.flow.status, "deploy-building");
  assert.equal(retry.commands[0]?.type === "build-deploy" && retry.commands[0].rebuild, true);
});

test("deploy submit failure on the signature-retry path reports the pipeline message", () => {
  const { state } = toDeploySigning();
  const retried = run(state, { type: "signature-retry-requested" });
  const submitting = run(retried.state, {
    type: "deploy-sign-succeeded",
    attempt: retried.state.attemptSeq,
    signedXdr: "s",
  });
  const failed = run(submitting.state, {
    type: "deploy-submit-failed",
    attempt: submitting.state.attemptSeq,
    failure: { kind: "fatal", message: "Server detail." },
  });
  assert.equal(flowFatalErrorOf(failed.state), "Server detail.");
});

test("deploy submit success via signature retry refreshes booking facts", () => {
  const { state } = toDeploySigning();
  const retried = run(state, { type: "signature-retry-requested" });
  const submitting = run(retried.state, {
    type: "deploy-sign-succeeded",
    attempt: retried.state.attemptSeq,
    signedXdr: "s",
  });
  const done = run(submitting.state, {
    type: "deploy-submit-succeeded",
    attempt: submitting.state.attemptSeq,
    nowMs: NOW_MS,
  });
  assert.deepEqual(done.commands.map((c) => c.type), ["refresh-booking-facts", "build-fund"]);
});

test("deploy build failures: fatal, escrow-unavailable, intake, in-flight, expired, unauthorized", () => {
  const building = run(toReadyToLock(), { type: "lock-requested" });
  const attempt = building.state.attemptSeq;
  const fail = (failure: Parameters<typeof run>[1] extends never ? never : Extract<LockFlowEvent, { type: "deploy-build-failed" }>["failure"]) =>
    run(building.state, { type: "deploy-build-failed", attempt, failure, nowMs: NOW_MS });

  const fatal = fail({ kind: "fatal", message: "Boom." });
  assert.equal(fatal.state.flow.status, "ready-to-lock");
  assert.equal(flowFatalErrorOf(fatal.state), "Boom.");

  const unavailable = fail({ kind: "escrow-unavailable", message: "ESCROW_UNAVAILABLE" });
  assert.equal(unavailable.state.flow.status, "ready-to-lock");
  assert.equal(unavailable.state.flow.status === "ready-to-lock" && unavailable.state.flow.escrowUnavailable, true);

  const intake = fail({ kind: "intake-incomplete", message: "Answer required." });
  assert.equal(intake.state.flow.status, "ready-to-lock");
  assert.equal(flowNoticeOf(intake.state), "Answer required.");
  assert.deepEqual(intake.commands, [{ type: "refetch-booking" }]);

  const inFlight = fail({ kind: "deploy-in-flight", message: "Already running." });
  assert.equal(flowNoticeOf(inFlight.state), "Already running.");
  assert.deepEqual(inFlight.commands, []);

  const expired = fail({ kind: "hold-expired", message: "This hold has expired." });
  assert.equal(expired.state.flow.status, "fatal-failure");
  assert.deepEqual(expired.commands, [{ type: "clear-hold", reason: "fatal" }]);
  // Re-holding from a fatal failure is allowed.
  assert.equal(
    run(expired.state, { type: "hold-requested", mode: "explicit", hasSession: true }).state.flow.status,
    "holding",
  );

  const unauthorized = fail({ kind: "unauthorized" });
  assert.equal(unauthorized.state.flow.status, "ready-to-lock");
  assert.equal(unauthorized.state.needsSignIn, true);
  assert.deepEqual(unauthorized.commands, [{ type: "sign-out" }]);
});

test("stale deploy build result after a retry is ignored", () => {
  const building = run(toReadyToLock(), { type: "lock-requested" });
  const stale = run(building.state, {
    type: "deploy-build-succeeded",
    attempt: building.state.attemptSeq + 1,
    contractId: CONTRACT,
    unsignedXdr: "x",
  });
  assert.equal(stale.state, building.state);
});

test("fund assertion cancelled rests at deploy-submitted with the unsigned notice", () => {
  const state = toDeploySubmitted();
  assert.match(flowNoticeOf(state) ?? "", /You didn't sign/);
});

test("fund build deposit-landed goes to confirming, never a second fund", () => {
  const building = toFundBuilding();
  const landed = run(building.state, {
    type: "fund-build-failed",
    attempt: building.buildAttempt,
    failure: { kind: "deposit-landed" },
    nowMs: NOW_MS,
  });
  assert.equal(landed.state.flow.status, "confirming");
  assert.deepEqual(landed.commands, []);
});

test("fund build fatal and escrow-unavailable rest at deploy-submitted", () => {
  const building = toFundBuilding();
  const fatal = run(building.state, {
    type: "fund-build-failed",
    attempt: building.buildAttempt,
    failure: { kind: "fatal", message: "Fund refused." },
    nowMs: NOW_MS,
  });
  assert.equal(fatal.state.flow.status, "deploy-submitted");
  assert.equal(flowFatalErrorOf(fatal.state), "Fund refused.");
  const unavailable = run(building.state, {
    type: "fund-build-failed",
    attempt: building.buildAttempt,
    failure: { kind: "escrow-unavailable", message: "down" },
    nowMs: NOW_MS,
  });
  assert.equal(
    unavailable.state.flow.status === "deploy-submitted" && unavailable.state.flow.escrowUnavailable,
    true,
  );
});

test("fund build intake failure bounces to idle but keeps the submitted deploy", () => {
  const building = toFundBuilding();
  const intake = run(building.state, {
    type: "fund-build-failed",
    attempt: building.buildAttempt,
    failure: { kind: "intake-incomplete", message: "Answer required." },
    nowMs: NOW_MS,
  });
  assert.equal(intake.state.flow.status, "ready-to-lock");
  assert.equal(displayPhase(intake.state), "idle");
  const again = run(intake.state, { type: "lock-requested" });
  assert.equal(again.state.flow.status, "fund-building");
});

test("fund submit failure keeps the pending signature for retry", () => {
  const { state, signAttempt } = toFundSigning();
  const submitting = run(state, { type: "fund-sign-succeeded", attempt: signAttempt, signedXdr: "s" });
  const failed = run(submitting.state, {
    type: "fund-submit-failed",
    attempt: submitting.state.attemptSeq,
    failure: { kind: "fatal", message: "Relay dropped." },
    nowMs: NOW_MS,
  });
  assert.equal(failed.state.flow.status, "deploy-submitted");
  assert.equal(flowFatalErrorOf(failed.state), "Relay dropped.");
  assert.deepEqual(pendingSignatureOf(failed.state), { xdr: "fund-xdr", kind: "fund" });
  const retry = run(failed.state, { type: "signature-retry-requested" });
  assert.equal(retry.state.flow.status, "fund-signing");
  assert.deepEqual(retry.commands.map((c) => c.type), ["sign-fund"]);
});

test("deposit landing on chain while funding believed failed confirms the booking", () => {
  const { state, signAttempt } = toFundSigning();
  const submitting = run(state, { type: "fund-sign-succeeded", attempt: signAttempt, signedXdr: "s" });
  const failed = run(submitting.state, {
    type: "fund-submit-failed",
    attempt: submitting.state.attemptSeq,
    failure: { kind: "fatal", message: "Relay dropped." },
    nowMs: NOW_MS,
  });
  const polled = run(failed.state, { type: "booking-polled", escrowState: "locked", holdReleasedReason: null });
  assert.equal(polled.state.flow.status, "confirmed");
  assert.equal(flowFatalErrorOf(polled.state), undefined);
});

test("session expiring mid-flow signs out without losing the step", () => {
  const building = toFundBuilding();
  const expired = run(building.state, { type: "session-expired" });
  assert.equal(expired.state.flow.status, "fund-building");
  assert.equal(expired.state.needsSignIn, true);
  assert.deepEqual(expired.commands, [{ type: "sign-out" }]);
  // The in-flight build then fails unauthorized and rests resumably.
  const failed = run(expired.state, {
    type: "fund-build-failed",
    attempt: building.buildAttempt,
    failure: { kind: "unauthorized" },
    nowMs: NOW_MS,
  });
  assert.equal(failed.state.flow.status, "deploy-submitted");
  assert.equal(failed.state.needsSignIn, true);
});

test("booking facts seed a submitted deploy, once, only before this tab starts", () => {
  const ready = toReadyToLock();
  const requested = run(ready, { type: "booking-facts-requested" });
  assert.deepEqual(requested.commands, [{ type: "fetch-booking-facts", bookingId: BOOKING }]);
  const seeded = run(ready, {
    type: "booking-facts-read",
    contractId: CONTRACT,
    deploySubmitted: true,
    escrowState: null,
    nowMs: NOW_MS,
  });
  assert.equal(seeded.state.flow.status, "deploy-submitted");
  assert.equal(displayPhase(seeded.state), "deployed");
  // Not seeded when nothing was submitted, or once locked, or mid-flow.
  assert.equal(
    run(ready, { type: "booking-facts-read", contractId: CONTRACT, deploySubmitted: false, escrowState: null, nowMs: NOW_MS }).state,
    ready,
  );
  assert.equal(
    run(ready, { type: "booking-facts-read", contractId: CONTRACT, deploySubmitted: true, escrowState: "locked", nowMs: NOW_MS }).state,
    ready,
  );
  const building = run(ready, { type: "lock-requested" }).state;
  assert.equal(
    run(building, { type: "booking-facts-read", contractId: CONTRACT, deploySubmitted: true, escrowState: null, nowMs: NOW_MS }).state,
    building,
  );
});

test("shop closing the date releases the hold with the plain message", () => {
  const awaiting = toAwaitingPayment();
  const released = run(awaiting, {
    type: "booking-polled",
    escrowState: null,
    holdReleasedReason: "shop-closed-date",
  });
  assert.equal(released.state.flow.status, "no-hold");
  assert.equal(holdErrorOf(released.state)?.message, "The shop closed this date. No deposit was taken.");
  assert.deepEqual(released.commands, [{ type: "clear-hold", reason: "shop-closed" }]);
});

test("booking poll with no change is a no-op; locked from awaiting confirms", () => {
  const awaiting = toAwaitingPayment();
  assert.equal(
    run(awaiting, { type: "booking-polled", escrowState: null, holdReleasedReason: null }).state,
    awaiting,
  );
  const locked = run(awaiting, { type: "booking-polled", escrowState: "locked", holdReleasedReason: null, contractId: CONTRACT });
  assert.equal(locked.state.flow.status, "confirmed");
});

test("wallet mismatch fatal lands on the recoverable failure", () => {
  const { state, signAttempt } = toDeploySigning();
  const submitting = run(state, { type: "deploy-sign-succeeded", attempt: signAttempt, signedXdr: "s" });
  const failed = run(submitting.state, {
    type: "deploy-submit-failed",
    attempt: submitting.state.attemptSeq,
    failure: { kind: "fatal", message: "x" },
  });
  const mismatch = run(failed.state, { type: "flow-fatal", message: "The signing wallet changed. Refresh and try again." });
  assert.equal(flowFatalErrorOf(mismatch.state), "The signing wallet changed. Refresh and try again.");
});

test("local-deposit hold expiry clears to no-hold with the error", () => {
  const awaiting = toAwaitingPayment();
  const expired = run(awaiting, { type: "local-deposit-hold-expired", message: "Hold expired." });
  assert.equal(expired.state.flow.status, "no-hold");
  assert.equal(holdErrorOf(expired.state)?.message, "Hold expired.");
  assert.deepEqual(expired.commands, [{ type: "clear-hold", reason: "fatal" }]);
});

test("resume seed: deployed rests at deploy-submitted and lock goes straight to fund build", () => {
  const seeded = run(initialLockFlowState, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "deployed",
    deploySubmitted: true,
    nowMs: NOW_MS,
  });
  assert.equal(seeded.state.flow.status, "deploy-submitted");
  assert.equal(displayPhase(seeded.state), "deployed");
  const again = run(seeded.state, { type: "lock-requested" });
  assert.equal(again.state.flow.status, "fund-building");
  assert.deepEqual(again.commands.map((c) => c.type), ["build-fund"]);
});

test("resume seed: deploy-built envelope rests at escrow confirmation; expired envelope rebuilds", () => {
  const built = run(initialLockFlowState, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "confirming-escrow",
    deploySubmitted: false,
    pendingEnvelope: { xdr: "deploy-xdr", kind: "deploy" },
    nowMs: NOW_MS,
  });
  assert.equal(built.state.flow.status, "deploy-built");
  assert.deepEqual(escrowConfirmationOf(built.state), { contractId: CONTRACT, unsignedXdr: "deploy-xdr" });
  const expired = run(initialLockFlowState, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "confirming-escrow",
    deploySubmitted: false,
    notice: "Your earlier signing request expired",
    nowMs: NOW_MS,
  });
  assert.equal(expired.state.flow.status, "ready-to-lock");
  assert.match(flowNoticeOf(expired.state) ?? "", /expired/);
  assert.equal(run(expired.state, { type: "lock-requested" }).state.flow.status, "deploy-building");
});

test("resume seed: fund envelope keeps the pending signature; confirming and locked seed directly", () => {
  const fund = run(initialLockFlowState, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "confirming-escrow",
    deploySubmitted: true,
    pendingEnvelope: { xdr: "fund-xdr", kind: "fund" },
    nowMs: NOW_MS,
  });
  assert.equal(fund.state.flow.status, "deploy-submitted");
  assert.deepEqual(pendingSignatureOf(fund.state), { xdr: "fund-xdr", kind: "fund" });
  const confirming = run(initialLockFlowState, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "reconciling",
    deploySubmitted: true,
    notice: "Confirming your deposit on chain…",
    nowMs: NOW_MS,
  });
  assert.equal(confirming.state.flow.status, "confirming");
  assert.equal(displayPhase(confirming.state), "reconciling");
  assert.match(flowNoticeOf(confirming.state) ?? "", /Confirming/);
  const locked = run(initialLockFlowState, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "locked",
    deploySubmitted: true,
    nowMs: NOW_MS,
  });
  assert.equal(locked.state.flow.status, "confirmed");
  assert.equal(displayPhase(locked.state), "locked");
});

test("resume seed: idle awaits payment, ended hold keeps its notice, in-flight flow is not overwritten", () => {
  const idle = run(initialLockFlowState, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    phase: "idle",
    deploySubmitted: false,
    nowMs: NOW_MS,
  });
  assert.equal(idle.state.flow.status, "awaiting-payment");
  const ended = run(initialLockFlowState, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    phase: "idle",
    deploySubmitted: false,
    notice: "This hold expired before the deposit was locked. No deposit was taken.",
    holdEnded: true,
    nowMs: NOW_MS,
  });
  assert.equal(ended.state.flow.status, "no-hold");
  assert.match(holdErrorOf(ended.state)?.message ?? "", /hold expired/);
  const { state: signing } = toDeploySigning();
  const overwritten = run(signing, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "deployed",
    deploySubmitted: true,
    nowMs: NOW_MS,
  });
  assert.equal(overwritten.state, signing);
  // A resting state for the same booking (the /book -> resume redirect,
  // same component instance) is re-seeded; a different booking is not.
  const awaiting = toAwaitingPayment();
  const reseeded = run(awaiting, {
    type: "resume-seeded",
    bookingId: BOOKING,
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "deployed",
    deploySubmitted: true,
    nowMs: NOW_MS,
  });
  assert.equal(reseeded.state.flow.status, "deploy-submitted");
  const other = run(awaiting, {
    type: "resume-seeded",
    bookingId: "booking-2",
    holdExpiresAt: EXPIRY,
    contractId: CONTRACT,
    phase: "deployed",
    deploySubmitted: true,
    nowMs: NOW_MS,
  });
  assert.equal(other.state, awaiting);
});
