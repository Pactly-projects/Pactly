/**
 * Shared process boot for the local Node listener: open SQLite, check it,
 * seed demo listings if the file is empty, start the runner. `createApp`
 * itself stays side-effect free so unit tests keep constructing it
 * directly.
 *
 * Issue #263: the file's integrity is checked before anything is served
 * (a damaged file stops the boot with a message naming the restore
 * command), the database is marked as held by this process so `demo:reset`
 * and `db:restore` refuse to replace it underneath us, and `shutdown()`
 * stops the ticks, checkpoints the write-ahead log and releases the lock.
 */
import { inArray } from "drizzle-orm";

import { createApp, type App } from "./app.js";
import { systemClock, type Clock } from "./clock.js";
import { AnchorCacheStore } from "./cache/store.js";
import { config, formatStartupSummary, shouldSeedDemoData, type Config } from "./config.js";
import { closeDatabase, openDatabase, type Db, type OpenDatabaseResult } from "./db/client.js";
import { listCategories } from "./db/categories.js";
import { acquireServerLock, checkIntegrity, IntegrityCheckError } from "./db/maintenance.js";
import { providerProfiles } from "./db/schema.js";
import { DEMO_PROVIDERS, seedDemoData } from "./seed/demoData.js";
import { startRunner, type RunnerHandle } from "./runner.js";
import { createShutdown, type Shutdown } from "./shutdown.js";

export interface BootedServer {
  db: Db;
  app: App;
  runner: RunnerHandle;
  /** Issue #331: refuses new requests, stops the jobs (waiting for one that
   * is running), closes the listener, then closes the database and releases
   * the lock. Runs once; later calls share the first call's result. */
  shutdown: Shutdown;
}

/** Startup refused because the database file is damaged. */
export class StartupIntegrityError extends Error {
  constructor(cause: IntegrityCheckError) {
    super(
      `${cause.message}. The server will not start on a damaged database: restore the newest good backup with ` +
        "`npm run -w backend db:restore -- <backup file>` (backups are in PACTLY_BACKUP_DIR), then start it again.",
    );
    this.name = "StartupIntegrityError";
  }
}

let booting: Promise<BootedServer> | undefined;

const DEMO_PROVIDER_WALLETS = DEMO_PROVIDERS.map((provider) => provider.walletAddress);

/**
 * Seeds the demo dataset only when the database has no categories yet AND the
 * active deployment profile explicitly permits demo seeding (`PACTLY_ENV=development`
 * or `PACTLY_SEED_DEMO=true`). Never seeds silently in `production` or `test`.
 *
 * When a production database already holds demo provider rows, those rows are
 * left untouched and a clear warning is logged.
 */
export async function seedIfEmpty(
  db: Db,
  clock: Clock,
  cfg: Pick<Config, "environment" | "seedDemoData"> = config,
  log: (message: string) => void = console.warn,
): Promise<boolean> {
  const existing = await listCategories(db);
  if (existing.length > 0) {
    if (cfg.environment === "production" && !shouldSeedDemoData(cfg)) {
      const demoRows = await db
        .select({ id: providerProfiles.id })
        .from(providerProfiles)
        .where(inArray(providerProfiles.walletAddress, DEMO_PROVIDER_WALLETS))
        .limit(1);
      if (demoRows.length > 0) {
        log(
          "[boot] warning: database already contains demo provider rows under production profile; " +
            "leaving existing rows untouched",
        );
      }
    }
    return false;
  }
  if (!shouldSeedDemoData(cfg)) {
    return false;
  }
  await seedDemoData(db, "[boot]", clock);
  return true;
}

export function boot(clock: Clock = systemClock): Promise<BootedServer> {
  if (!booting) {
    booting = (async () => {
      const lock = acquireServerLock(config.databasePath);
      let database: OpenDatabaseResult | undefined;
      try {
        database = openDatabase(config.databasePath, { busyTimeoutMs: config.sqliteBusyTimeoutMs });
        try {
          checkIntegrity(database.sqlite);
        } catch (error) {
          throw error instanceof IntegrityCheckError ? new StartupIntegrityError(error) : error;
        }
        const { db, sqlite } = database;
        await seedIfEmpty(db, clock, config);
        console.log(formatStartupSummary(config));
        const runner = startRunner(db, {
          clock,
          maintenance: {
            sqlite,
            backupDir: config.backupDir,
            backupIntervalMs: config.backupIntervalMinutes * 60_000,
            backupKeep: config.backupKeep,
            integrityIntervalMs: config.integrityCheckIntervalMinutes * 60_000,
          },
        });
        console.info("[runner] started; see docs/runbooks/workers.md for scheduled-job checks");
        let shuttingDown = false;
        const app = createApp(db, { clock, isShuttingDown: () => shuttingDown, cacheStore: new AnchorCacheStore(sqlite) });
        const shutdown = createShutdown({
          runner,
          refuseRequests: () => {
            shuttingDown = true;
          },
          closeDatabase: () => {
            try {
              closeDatabase({ sqlite });
            } finally {
              lock.release();
            }
          },
        });
        return { db, app, runner, shutdown };
      } catch (error) {
        if (database?.sqlite.open) closeDatabase(database);
        lock.release();
        throw error;
      }
    })();
  }
  return booting as Promise<BootedServer>;
}
