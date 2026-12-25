/**
 * Issue #266 operator command:
 *
 *   npm run -w backend purge -- [--dry-run] [--batch-size N]
 *
 * Runs one purge against `DATABASE_PATH` with the configured retention
 * periods and safety margin, printing the per-table summary (counts and
 * cutoffs only, never values). `--dry-run` writes nothing.
 */
import { config } from "../config.js";
import { closeDatabase, openDatabase } from "../db/client.js";
import { runPurge } from "./purge.js";

function main(argv: string[]): number {
  let dryRun = false;
  let batchSize = 500;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--dry-run") {
      dryRun = true;
    } else if (argv[i] === "--batch-size" && argv[i + 1]) {
      batchSize = Number(argv[i + 1]);
      i += 1;
      if (!Number.isInteger(batchSize) || batchSize < 1) {
        console.error("--batch-size must be a positive integer");
        return 2;
      }
    } else {
      console.error(`Unknown argument: ${argv[i]}`);
      return 2;
    }
  }
  const result = openDatabase(config.databasePath);
  try {
    const purge = runPurge(result.db, { dryRun, batchSize });
    for (const summary of purge.summaries) {
      console.log(
        `${summary.table}: ${summary.rowsAffected} row(s) ${dryRun ? "would be " : ""}removed/cleared ` +
          `(cutoff ${new Date(summary.cutoffAt).toISOString()})`,
      );
    }
    return 0;
  } finally {
    closeDatabase(result);
  }
}

process.exitCode = main(process.argv.slice(2));
