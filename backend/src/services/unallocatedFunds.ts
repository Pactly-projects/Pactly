import type { Db } from "../db/client.js";
import { listOpenHoldsForClient } from "../db/bookings.js";
import { sumPendingWithdrawalReservations } from "../db/fundLedger.js";
import { resolveUsdcAsset, type ResolveUsdcAssetOptions } from "../anchor/usdc.js";
import { Horizon } from "@stellar/stellar-sdk";
import { config } from "../config.js";

export interface UnallocatedFundsView {
  balance: string;
  unallocated: string;
  unallocatedBalance: string;
  asset: string;
  hasTrustline: boolean;
  belowWithdrawalMinimum: boolean;
  withdrawalMinimum?: string;
}

export interface UnallocatedFundsDeps extends ResolveUsdcAssetOptions {
  readBalance?: (account: string, assetCode: string, assetIssuer: string) =>
    Promise<{ balance: string; hasTrustline: boolean }>;
  withdrawalMinimum?: string;
  now?: number;
}

export function integerUnits(value: string): bigint | undefined {
  return /^\d+$/.test(value) ? BigInt(value) : undefined;
}

async function defaultReadBalance(account: string, assetCode: string, assetIssuer: string) {
  const horizonUrl = config.stellarNetworkPassphrase.startsWith("Public Global Stellar Network")
    ? "https://horizon.stellar.org"
    : "https://horizon-testnet.stellar.org";
  try {
    const loaded = await new Horizon.Server(horizonUrl).loadAccount(account);
    const line = loaded.balances.find((b) => "asset_code" in b && b.asset_code === assetCode && b.asset_issuer === assetIssuer);
    if (!line || !("balance" in line)) return { balance: "0", hasTrustline: false };
    const [whole = "0", fraction = ""] = String(line.balance).split(".");
    const smallest = `${whole}${fraction.padEnd(7, "0").slice(0, 7)}`.replace(/^0+(?=\d)/, "");
    return { balance: smallest || "0", hasTrustline: true };
  } catch {
    return { balance: "0", hasTrustline: false };
  }
}

export async function getUnallocatedFunds(
  db: Db,
  walletAddress: string,
  deps: UnallocatedFundsDeps = {},
): Promise<UnallocatedFundsView> {
  const usdc = await resolveUsdcAsset({ fetchImpl: deps.fetchImpl });
  const read = deps.readBalance ?? defaultReadBalance;
  const account = await read(walletAddress, usdc.code, usdc.issuer);
  const balance = integerUnits(account.balance) ?? 0n;
  const now = deps.now ?? Math.floor(Date.now() / 1000);

  let committed = 0n;
  for (const hold of await listOpenHoldsForClient(db, walletAddress, now)) {
    const amount = integerUnits(hold.depositAmount);
    if (amount !== undefined) committed += amount;
  }
  const reservedForReturns = await sumPendingWithdrawalReservations(db, walletAddress);
  const unallocated = balance > committed + reservedForReturns ? balance - committed - reservedForReturns : 0n;
  const minimum = deps.withdrawalMinimum ? integerUnits(deps.withdrawalMinimum) : undefined;

  return {
    balance: balance.toString(),
    unallocated: unallocated.toString(),
    unallocatedBalance: unallocated.toString(),
    asset: usdc.code,
    hasTrustline: account.hasTrustline,
    belowWithdrawalMinimum: minimum !== undefined && unallocated < minimum,
    withdrawalMinimum: deps.withdrawalMinimum,
  };
}
