/**
 * Issue #355: `npm run -w backend ledger:backfill` -- builds ledger entries
 * for bookings and cash-outs that predate the ledger, using the same
 * deterministic source keys as the live write paths so replaying it inserts
 * nothing new. Prints a JSON report, including every booking it could not
 * classify; exits non-zero when anything is unclassifiable.
 */
import { config } from "../config.js";
import { closeDatabase, openDatabase } from "../db/client.js";
import { backfillProviderLedger } from "../services/providerLedger.js";

const result = openDatabase(config.databasePath);
try {
  const report = await backfillProviderLedger(result.db);
  console.log(JSON.stringify(report, null, 2));
  if (report.unclassifiable.length > 0) {
    process.exitCode = 1;
  }
} finally {
  closeDatabase(result);
}
