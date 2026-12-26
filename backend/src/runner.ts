/**
 * The background jobs a running backend needs (never in tests unless a
 * test starts them, never inside `createApp`): the Trustless Work
 * reconciler, the hold-expiry double-sale sweep, the anchor poll and the
 * native chain jobs, declared in `jobs/registry.ts`.
 *
 * Issue #264: every run happens under a lease in the `jobs` table
 * (`jobs/scheduler.ts`), so however many instances or overlapping
 * serverless requests are running, each job runs once per interval in
 * total, never twice at once. Each job keeps its own timer; a failed run is
 * logged, recorded, and retried after a growing backoff -- never allowed to
 * stop the timer or crash the process (the spec's own "Runner resilience"
 * I/O-matrix row). A job never overlaps itself: its next timer is armed
 * only once the current run has finished.
 *
 * Issue #334: `startRunner` and `runRunnerTicksOnce` take one required
 * dependency object built in `composition.ts` (or by the test helper).
 * This module never reads `config` and never chooses a production default.
 */
import type { ListEscrowsParams, ListEscrowsResponse } from "@trustless-work/escrow-js";
import type BetterSqlite3 from "better-sqlite3";

import type { AnchorFetchLike } from "./anchor/http.js";
import type { Db } from "./db/client.js";
import { releaseJobLease } from "./db/jobs.js";
import { buildJobRegistry, type JobDefinition } from "./jobs/registry.js";
import type { NotificationTransport } from "./notifications/types.js";
import { checkIntegrity, IntegrityCheckError, writeRotatingBackup } from "./db/maintenance.js";
import { delayUntilNextAttempt, nextRunDelay, runJobUnderLease, type SchedulerOptions } from "./jobs/scheduler.js";

export { ANCHOR_POLL_INTERVAL_MS, HOLD_EXPIRY_INTERVAL_MS, PAYMENT_RECONCILER_INTERVAL_MS, RECONCILER_INTERVAL_MS, TTL_KEEPER_INTERVAL_MS } from "./jobs/registry.js";

/** The Trustless Work seams the reconciler job depends on. Production code
 * builds them in `composition.ts` from `config`. */
export interface ReconcilerDependencies {
  /** `true` only while every Trustless Work variable the reconciler needs
   * is non-empty. While false the reconciler tick is skipped and logged
   * once. */
  configComplete: () => boolean;
  /** Platform address every reconciler row is cross-checked against. */
  platformAddress: string;
  /** The escrow read. Tests inject a fake to exercise a real reconciler run
   * without a live API key. */
  listEscrows: (params: ListEscrowsParams) => Promise<ListEscrowsResponse>;
}

/** Issue #263: the database upkeep jobs. */
export interface RunnerMaintenanceOptions {
  /** The raw handle of the database `db` wraps -- backups read through it. */
  sqlite: BetterSqlite3.Database;
  /** Where rotating backups go; empty or absent turns the backup job off. */
  backupDir?: string;
  backupIntervalMs?: number;
  backupKeep?: number;
  integrityIntervalMs?: number;
  /** Called when a scheduled integrity check fails. Defaults to logging a
   * clear message and exiting the process: serving from a damaged file
   * would only spread the damage into new writes and backups. */
  onIntegrityFailure?: (error: IntegrityCheckError) => void;
}

/** Every dependency a runner needs. Production code builds this once in
 * `composition.ts`; tests use `test/appHelper.ts`. Fields that were
 * optional overrides choosing a production default are now required. */
export interface RunnerDependencies {
  db: Db;
  log: (message: string) => void;
  reconciler: ReconcilerDependencies;
  /** Registry interval override. Omitted means the registry default. */
  reconcilerIntervalMs?: number;
  /** Registry interval override. Omitted means the registry default. */
  holdExpiryIntervalMs?: number;
  anchorPollIntervalMs?: number;
  anchorFetch: AnchorFetchLike | undefined;
  ttlKeeperIntervalMs?: number;
  /** Whether the booking TTL keeper has what it needs. */
  ttlKeeperEnabled: () => boolean;
  /** One keeper pass (`chain/ttl-keeper.ts`). */
  runTtlKeeper: () => Promise<void>;
  /** When set, reconcile only this booking instead of every open booking. */
  bookingId?: string;
  /** Skip the Trustless Work reconcile (breaker open, or min interval). */
  skipReconcile?: boolean;
  eventWorkerIntervalMs?: number;
  nativeReconcilerIntervalMs?: number;
  /** The native escrow contract; empty leaves both chain jobs idle. */
  nativeContractId: string;
  /** The native chain passes. Tests replace them. */
  runEventWorker: () => Promise<void>;
  runNativeReconciler: () => Promise<void>;
  /** Issue #278: replaces the notification transport (tests). */
  notificationTransport?: NotificationTransport;
  notificationIntervalMs?: number;
  paymentReconcilerIntervalMs?: number;
  paymentReconcilerDeps?: import("./services/paymentReconciler.js").PaymentReconcilerDeps;
  runPaymentReconciler?: () => Promise<void>;
  /** Replaces the registry's jobs (tests only: the registry is the one
   * place real jobs are declared). */
  jobs: JobDefinition[] | undefined;
  /** This instance's lease owner id. */
  owner: string;
  /** Lease length per job. Omitted means its timeout plus 10 s. */
  leaseMs?: number;
  /** How long past expiry another instance waits before taking a lease
   * over. Omitted means 5 s. */
  skewToleranceMs?: number;
  now: () => number;
  random: () => number;
  /** Issue #263: database upkeep (backups, integrity checks). Only the
   * long-lived process passes this; the serverless path never does. */
  maintenance: RunnerMaintenanceOptions | undefined;
}

const BACKUP_INTERVAL_MS = 60 * 60_000;
const BACKUP_KEEP = 24;
const INTEGRITY_INTERVAL_MS = 6 * 60 * 60_000;

function defaultIntegrityFailure(log: (message: string) => void): (error: IntegrityCheckError) => void {
  return (error) => {
    log(
      `[runner] ${error.message}. Stopping the server: restore the newest good backup with ` +
        "`npm run -w backend db:restore -- <backup file>` before starting it again.",
    );
    process.exit(1);
  };
}

function maintenanceJob(name: string, intervalMs: number, run: JobDefinition["run"]): JobDefinition {
  return {
    name,
    intervalMs,
    timeoutMs: 10 * 60_000,
    jitterMs: Math.round(intervalMs / 10),
    maxBackoffMs: Math.max(intervalMs, 10 * 60_000),
    run,
  };
}

/** Backups and integrity checks run under the same leases as every other
 * job, so instances sharing one database file write one backup per
 * interval between them. */
function maintenanceJobs(maintenance: RunnerMaintenanceOptions | undefined, log: (message: string) => void): JobDefinition[] {
  if (!maintenance) return [];
  const jobs: JobDefinition[] = [];
  const directory = maintenance.backupDir;
  if (directory) {
    jobs.push(
      maintenanceJob("backup", maintenance.backupIntervalMs ?? BACKUP_INTERVAL_MS, async (context) => {
        context.assertLease();
        const { path, pruned } = await writeRotatingBackup(maintenance.sqlite, directory, maintenance.backupKeep ?? BACKUP_KEEP);
        log(`[runner] backup written to ${path}${pruned.length > 0 ? `; pruned ${pruned.length} old backup(s)` : ""}`);
      }),
    );
  }
  const onFailure = maintenance.onIntegrityFailure ?? defaultIntegrityFailure(log);
  jobs.push(
    maintenanceJob("integrity-check", maintenance.integrityIntervalMs ?? INTEGRITY_INTERVAL_MS, () => {
      try {
        checkIntegrity(maintenance.sqlite);
      } catch (error) {
        if (error instanceof IntegrityCheckError) {
          onFailure(error);
          return;
        }
        throw error;
      }
    }),
  );
  return jobs;
}

export interface RunnerHandle {
  /** Stops scheduling and resolves once any job that is running right now
   * has finished, reached its next batch boundary or timed out. Its leases are released. */
  stop: () => Promise<void>;
}

function resolveJobs(dependencies: RunnerDependencies): JobDefinition[] {
  return [...resolveRegistryJobs(dependencies), ...maintenanceJobs(dependencies.maintenance, dependencies.log)];
}

function resolveRegistryJobs(dependencies: RunnerDependencies): JobDefinition[] {
  const { db, log } = dependencies;
  return (
    dependencies.jobs ??
    buildJobRegistry({
      db,
      log,
      listEscrows: dependencies.reconciler.listEscrows,
      reconcilerConfigComplete: dependencies.reconciler.configComplete,
      reconcilerPlatformAddress: dependencies.reconciler.platformAddress,
      ...(dependencies.reconcilerIntervalMs !== undefined ? { reconcilerIntervalMs: dependencies.reconcilerIntervalMs } : {}),
      ...(dependencies.holdExpiryIntervalMs !== undefined ? { holdExpiryIntervalMs: dependencies.holdExpiryIntervalMs } : {}),
      ...(dependencies.anchorPollIntervalMs !== undefined ? { anchorPollIntervalMs: dependencies.anchorPollIntervalMs } : {}),
      ...(dependencies.anchorFetch !== undefined ? { anchorFetch: dependencies.anchorFetch } : {}),
      now: dependencies.now,
      ...(dependencies.ttlKeeperIntervalMs !== undefined ? { ttlKeeperIntervalMs: dependencies.ttlKeeperIntervalMs } : {}),
      ttlKeeperEnabled: dependencies.ttlKeeperEnabled,
      runTtlKeeper: dependencies.runTtlKeeper,
      ...(dependencies.bookingId !== undefined ? { bookingId: dependencies.bookingId } : {}),
      ...(dependencies.skipReconcile !== undefined ? { skipReconcile: dependencies.skipReconcile } : {}),
      ...(dependencies.eventWorkerIntervalMs !== undefined ? { eventWorkerIntervalMs: dependencies.eventWorkerIntervalMs } : {}),
      ...(dependencies.nativeReconcilerIntervalMs !== undefined
        ? { nativeReconcilerIntervalMs: dependencies.nativeReconcilerIntervalMs }
        : {}),
      nativeContractId: dependencies.nativeContractId,
      runEventWorker: dependencies.runEventWorker,
      runNativeReconciler: dependencies.runNativeReconciler,
      ...(dependencies.notificationTransport !== undefined ? { notificationTransport: dependencies.notificationTransport } : {}),
      ...(dependencies.notificationIntervalMs !== undefined ? { notificationIntervalMs: dependencies.notificationIntervalMs } : {}),
      ...(dependencies.paymentReconcilerIntervalMs !== undefined
        ? { paymentReconcilerIntervalMs: dependencies.paymentReconcilerIntervalMs }
        : {}),
      ...(dependencies.paymentReconcilerDeps !== undefined
        ? { paymentReconcilerDeps: dependencies.paymentReconcilerDeps }
        : {}),
      ...(dependencies.runPaymentReconciler !== undefined
        ? { runPaymentReconciler: dependencies.runPaymentReconciler }
        : {}),
    })
  );
}

function schedulerOptions(dependencies: RunnerDependencies): SchedulerOptions {
  return {
    owner: dependencies.owner,
    log: dependencies.log,
    now: dependencies.now,
    random: dependencies.random,
    ...(dependencies.leaseMs !== undefined ? { leaseMs: () => dependencies.leaseMs! } : {}),
    ...(dependencies.skewToleranceMs !== undefined ? { skewToleranceMs: dependencies.skewToleranceMs } : {}),
  };
}

/**
 * Starts one timer per job. Each wakes, tries to take its job's lease, runs
 * it if it got it, and re-arms for when the job is next due -- which,
 * because the schedule lives in the `jobs` row, accounts for runs other
 * instances made. If the database itself fails (so not even the lease can
 * be taken), the failure is logged and this instance backs off on its own.
 */
export function startRunner(dependencies: RunnerDependencies): RunnerHandle {
  const { db, log } = dependencies;
  const jobs = resolveJobs(dependencies);
  let stopped = false;
  const scheduler: SchedulerOptions = { ...schedulerOptions(dependencies), isStopping: () => stopped };
  const timers = new Map<string, NodeJS.Timeout>();
  const running = new Set<Promise<void>>();

  function schedule(job: JobDefinition, delayMs: number, localFailures: number): void {
    if (stopped) return;
    const timer = setTimeout(() => {
      timers.delete(job.name);
      const run = (async () => {
        let failures = localFailures;
        let delay: number;
        try {
          await runJobUnderLease(db, job, scheduler);
          failures = 0;
          delay = delayUntilNextAttempt(db, job, scheduler);
        } catch (error) {
          // The database refused even the lease (closed, locked past the
          // busy timeout): nothing could be recorded, so back off locally.
          failures += 1;
          log(`[runner] ${job.name} tick failed: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`);
          delay = nextRunDelay(job, failures, scheduler.random);
        }
        schedule(job, delay, failures);
      })();
      running.add(run);
      void run.finally(() => running.delete(run));
    }, delayMs);
    timer.unref?.();
    timers.set(job.name, timer);
  }

  for (const job of jobs) schedule(job, job.intervalMs, 0);

  return {
    async stop() {
      stopped = true;
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      // Each run is bounded by its own timeout, so this always settles.
      await Promise.allSettled([...running]);
      for (const job of jobs) {
        try {
          releaseJobLease(db, job.name, scheduler.owner);
        } catch {
          // Database already closed: the lease simply expires.
        }
      }
    },
  };
}

export interface RunJobsOnceOptions extends RunnerDependencies {
  /** Total time this call may spend on jobs (default 10 s). A job only
   * starts if some budget is left, and its timeout is cut to what is. */
  budgetMs?: number;
}

export interface RunJobsOnceResult {
  /** Jobs this call ran. */
  ran: string[];
  /** Jobs not run: not due, leased elsewhere, or no budget left. */
  skipped: string[];
}

/**
 * The serverless path (`api/index.ts`), where a background timer does not
 * survive between requests: runs whichever jobs are due, each under its
 * lease, within `budgetMs`. Overlapping requests therefore never run the
 * same job twice, and a request whose budget is already spent runs none.
 */
export async function runRunnerTicksOnce(options: RunJobsOnceOptions): Promise<RunJobsOnceResult> {
  const { db, log } = options;
  const jobs = resolveJobs(options);
  const scheduler = schedulerOptions(options);
  const clock = options.now;
  const deadline = clock() + (options.budgetMs ?? 10_000);
  const result: RunJobsOnceResult = { ran: [], skipped: [] };
  for (const job of jobs) {
    const remaining = deadline - clock();
    if (remaining <= 0) {
      result.skipped.push(job.name);
      continue;
    }
    try {
      const outcome = await runJobUnderLease(db, job, scheduler, { timeoutMs: Math.min(job.timeoutMs, remaining) });
      (outcome.ran ? result.ran : result.skipped).push(job.name);
    } catch (error) {
      log(`[runner] ${job.name} tick failed: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`);
      result.skipped.push(job.name);
    }
  }
  return result;
}
