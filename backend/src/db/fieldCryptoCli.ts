/**
 * Issue #267 operator command:
 *
 *   npm run -w backend field-crypto -- check
 *   npm run -w backend field-crypto -- migrate [--batch-size N] [--dry-run]
 *   npm run -w backend field-crypto -- rotate  [--batch-size N] [--dry-run]
 *
 * `check` reports plain values left per column (counts only). `migrate`
 * encrypts them in resumable batches. `rotate` re-encrypts everything
 * under the current key version -- configure the new key first, keep the
 * old one until rotation finishes, then remove it. Opens the database at
 * `DATABASE_PATH` through the normal config, so the startup key gate
 * applies here too.
 */
import { config } from "../config.js";
import { closeDatabase, openDatabase } from "./client.js";
import { countPlainFieldValues, migratePlainFieldValues, rotateFieldEncryption } from "./fieldCryptoMigration.js";

function main(argv: string[]): number {
  const [command, ...rest] = argv;
  if (command !== "check" && command !== "migrate" && command !== "rotate") {
    console.error("Usage: field-crypto check|migrate|rotate [--batch-size N] [--dry-run]");
    return 2;
  }
  let batchSize = 500;
  let dryRun = false;
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === "--dry-run") {
      dryRun = true;
    } else if (rest[i] === "--batch-size" && rest[i + 1]) {
      batchSize = Number(rest[i + 1]);
      i += 1;
      if (!Number.isInteger(batchSize) || batchSize < 1) {
        console.error("--batch-size must be a positive integer");
        return 2;
      }
    } else {
      console.error(`Unknown argument: ${rest[i]}`);
      return 2;
    }
  }

  const result = openDatabase(config.databasePath);
  try {
    if (command === "check") {
      let total = 0;
      for (const column of countPlainFieldValues(result.db)) {
        console.log(`${column.table}.${column.column}: ${column.converted} plain value(s)`);
        total += column.converted;
      }
      console.log(`total: ${total} plain value(s)`);
      return total === 0 ? 0 : 1;
    }
    const run =
      command === "migrate"
        ? migratePlainFieldValues(result.db, { batchSize, dryRun })
        : rotateFieldEncryption(result.db, { batchSize, dryRun });
    for (const column of run.columns) {
      console.log(
        `${column.table}.${column.column}: ${column.converted} value(s) ${dryRun ? "would be" : ""} converted` +
          (dryRun ? "" : ` in ${column.batches} batch(es)`),
      );
    }
    console.log(`total: ${run.totalConverted} value(s)${dryRun ? " (dry run, nothing written)" : ""}`);
    return 0;
  } finally {
    closeDatabase(result);
  }
}

process.exitCode = main(process.argv.slice(2));
