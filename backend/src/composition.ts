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
import { realListEscrows } from "./escrow/trustless-work/reconciler.js";
import { newOwnerId } from "./jobs/scheduler.js";

function productionLog(message: string): void {
  console.error(message);
}

export function productionRateLimitSettings(cfg: Config = appConfig): AppDependencies["rateLimit"] {
  return {
    discovery: { max: cfg.rateLimitDiscoveryMax, windowSeconds: cfg.rateLimitWindowSeconds },
    booking: { max: cfg.rateLimitBookingMax, windowSeconds: cfg.rateLimitWindowSeconds },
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
    walletLoginDeps: {},
    walletLoginAvailable: true,
  };
}

/** Builds every production dependency of the background runner from `config`. */
export function productionRunnerDependencies(db: Db, cfg: Config = appConfig): RunnerDependencies {
  return {
    db,
    log: productionLog,
    reconciler: productionReconcilerDependencies(cfg),
    jobs: undefined,
    owner: newOwnerId(),
    now: Date.now,
    random: Math.random,
  };
}
