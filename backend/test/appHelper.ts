/**
 * Issue #334: tests build the app and runner through this helper instead of
 * constructing production dependencies by hand. It starts from the single
 * production composition (`src/composition.ts`, which reads the test fixture
 * env from `testConfigEnv.ts`) and replaces only the seams a test needs.
 */
import { createApp, type App, type AppDependencies, type AppRateLimitSettings } from "../src/app.js";
import { productionAppDependencies, productionRunnerDependencies } from "../src/composition.js";
import {
  runRunnerTicksOnce,
  startRunner,
  type ReconcilerDependencies,
  type RunJobsOnceOptions,
  type RunnerDependencies,
  type RunnerHandle,
} from "../src/runner.js";
import { newOwnerId } from "../src/jobs/scheduler.js";
import type { Db } from "../src/db/client.js";

export type TestAppOverrides = Partial<Omit<AppDependencies, "rateLimit">> & {
  rateLimit?: Partial<AppRateLimitSettings>;
};

export function createTestApp(db: Db, overrides: TestAppOverrides = {}): App {
  const production = productionAppDependencies(db);
  const { rateLimit, ...rest } = overrides;
  return createApp({
    ...production,
    ...rest,
    rateLimit: { ...production.rateLimit, ...rateLimit },
  });
}

/** Accepts both the new nested `reconciler` object and the flat seam names
 * the runner tests used before issue #334. */
export type TestRunnerOverrides = Partial<Omit<RunnerDependencies, "reconciler">> & {
  budgetMs?: number;
  reconciler?: Partial<ReconcilerDependencies>;
  reconcilerConfigComplete?: () => boolean;
  reconcilerPlatformAddress?: string;
  listEscrows?: ReconcilerDependencies["listEscrows"];
};

function testRunnerDependencies(db: Db, overrides: TestRunnerOverrides = {}): RunJobsOnceOptions {
  const {
    budgetMs,
    reconciler: reconcilerOverrides,
    reconcilerConfigComplete,
    reconcilerPlatformAddress,
    listEscrows,
    ...rest
  } = overrides;
  const production = productionRunnerDependencies(db);
  const reconciler: ReconcilerDependencies = {
    ...production.reconciler,
    ...reconcilerOverrides,
    ...(reconcilerConfigComplete !== undefined ? { configComplete: reconcilerConfigComplete } : {}),
    ...(reconcilerPlatformAddress !== undefined ? { platformAddress: reconcilerPlatformAddress } : {}),
    ...(listEscrows !== undefined ? { listEscrows } : {}),
  };
  return {
    ...production,
    owner: newOwnerId(),
    ...rest,
    reconciler,
    ...(budgetMs !== undefined ? { budgetMs } : {}),
  };
}

export function startTestRunner(db: Db, overrides: TestRunnerOverrides = {}): RunnerHandle {
  return startRunner(testRunnerDependencies(db, overrides));
}

export function runTestRunnerTicksOnce(db: Db, overrides: TestRunnerOverrides = {}) {
  return runRunnerTicksOnce(testRunnerDependencies(db, overrides));
}
