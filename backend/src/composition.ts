/**
 * Issue #334: the one place production dependencies are composed from
 * `config`. `createApp` and `startRunner` take the objects built here as
 * required arguments; no route module and no runner builds its own defaults.
 *
 * Tests use `backend/test/appHelper.ts` instead: it starts from these
 * production objects and replaces only the seams a test needs.
 */
import { config as appConfig, type Config } from "./config.js";
import type { AppDependencies } from "./app.js";
import type { RunnerDependencies, ReconcilerDependencies } from "./runner.js";
import type { Db } from "./db/client.js";
import { defaultRateLimitStore } from "./http/rateLimit.js";
import { defaultEscrowAdapter } from "./escrow/trustless-work/client.js";
import { submitPasskeyKitXdr } from "./auth/passkeyKit.js";
import { realListEscrows } from "./escrow/trustless-work/reconciler.js";
import { liveReadNativeBookings } from "./chain/reconciler-live.js";
import { newOwnerId } from "./jobs/scheduler.js";

function productionLog(message: string): void {
  console.error(message);
}

export function productionRateLimitSettings(cfg: Config = appConfig): AppDependencies["rateLimit"] {
  return {
    discovery: { max: cfg.rateLimitDiscoveryMax, windowSeconds: cfg.rateLimitWindowSeconds },
    booking: { max: cfg.rateLimitBookingMax, windowSeconds: cfg.rateLimitWindowSeconds },
    sponsorDeployment: { max: cfg.rateLimitSponsorDeployMax, windowSeconds: cfg.rateLimitWindowSeconds },
    sponsorWallet: { max: cfg.rateLimitSponsorWalletMax, windowSeconds: cfg.rateLimitWindowSeconds },
    trustProxy: cfg.trustProxy,
    store: defaultRateLimitStore,
    now: Date.now,
  };
}

export function productionReconcilerDependencies(cfg: Config = appConfig): ReconcilerDependencies {
  return {
    configComplete: () =>
      Boolean(cfg.trustlessWorkApiUrl && cfg.trustlessWorkApiKey && cfg.trustlessWorkPlatformAddress),
    platformAddress: cfg.trustlessWorkPlatformAddress,
    listEscrows: realListEscrows(),
  };
}

/** Builds every production dependency of the HTTP app from `config`. */
export function productionAppDependencies(db: Db, cfg: Config = appConfig): AppDependencies {
  return {
    db,
    escrowAdapter: defaultEscrowAdapter,
    reconcilerPlatformAddress: cfg.trustlessWorkPlatformAddress,
    reconcilerListEscrows: realListEscrows(),
    nativeContractId: cfg.escrowContractId,
    nativeReconcilerRead: liveReadNativeBookings(cfg.escrowContractId),
    buildBalancePaymentDeps: {},
    submitBalancePaymentDeps: {},
    quoteFetchImpl: undefined,
    localDepositDeps: {},
    cashOutDeps: {},
    passkeyDeps: {},
    accountReadyDeps: {},
    rateFetchImpl: undefined,
    usdcTrustlineDeps: {},
    rateLimit: productionRateLimitSettings(cfg),
    isShuttingDown: () => false,
    idempotency: {},
    passkeySponsorAvailable: true,
    submitSponsoredWallet: submitPasskeyKitXdr,
    walletLoginDeps: {},
    walletLoginAvailable: true,
    allowedOrigins: cfg.allowedOrigins,
    trustProxy: cfg.trustProxy,
  };
}

async function runLiveTtlKeeper(db: Db, cfg: Config, log: (message: string) => void): Promise<void> {
  const { runTtlKeeperOnce } = await import("./chain/ttl-keeper.js");
  const live = await import("./chain/ttl-keeper-live.js");
  await runTtlKeeperOnce({
    db,
    readEntries: live.liveReadEntries(cfg.escrowContractId),
    restoreEntry: live.liveRestoreEntry(cfg.escrowContractId),
    extendBooking: live.liveExtendBooking(cfg.escrowContractId),
    extendInstance: live.liveExtendInstance(cfg.escrowContractId),
    marginLedgers: cfg.ttlMarginLedgers,
    batchSize: cfg.ttlBatchSize,
    ceiling: cfg.ttlTickCeiling,
    log,
  });
}

async function runLiveEventWorker(db: Db, log: (message: string) => void): Promise<void> {
  const { runEventWorkerOnce } = await import("./chain/event-worker.js");
  const { realFetchEvents } = await import("./chain/events.js");
  await runEventWorkerOnce({ db, fetchEvents: realFetchEvents(), log });
}

async function runLiveNativeReconciler(db: Db, cfg: Config, log: (message: string) => void): Promise<void> {
  const { runNativeReconcilerOnce } = await import("./chain/reconciler.js");
  await runNativeReconcilerOnce({
    db,
    nativeContractId: cfg.escrowContractId,
    readBookings: liveReadNativeBookings(cfg.escrowContractId),
    log,
  });
}

/** Builds every production dependency of the background runner from `config`. */
export function productionRunnerDependencies(db: Db, cfg: Config = appConfig): RunnerDependencies {
  const log = productionLog;
  return {
    db,
    log,
    reconciler: productionReconcilerDependencies(cfg),
    anchorFetch: undefined,
    ttlKeeperEnabled: () =>
      cfg.escrowProvider === "native" && Boolean(cfg.escrowOpsSecret && cfg.escrowContractId),
    runTtlKeeper: () => runLiveTtlKeeper(db, cfg, log),
    nativeContractId: cfg.escrowProvider === "native" ? cfg.escrowContractId : "",
    runEventWorker: () => runLiveEventWorker(db, log),
    runNativeReconciler: () => runLiveNativeReconciler(db, cfg, log),
    jobs: undefined,
    owner: newOwnerId(),
    now: Date.now,
    random: Math.random,
    maintenance: undefined,
  };
}
