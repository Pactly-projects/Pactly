/**
 * The only place SQL touches the `anchor_jwts` table -- the anchor JWT
 * cache `../services/auth.ts` reads before ever running the anchor's real
 * SEP-10 exchange (`../anchor/sep10.ts`).
 */
import { eq } from "drizzle-orm";

import type { Db } from "./client.js";
import { FIELD_CONTEXTS, fieldCrypto } from "./fieldCrypto.js";
import { anchorJwts } from "./schema.js";

export type AnchorJwtRow = typeof anchorJwts.$inferSelect;

/** Issue #267: the stored JWT is field-encrypted; callers always see the
 * plain token. A pre-migration plain row reads back unchanged. */
export async function getAnchorJwt(db: Db, walletAddress: string): Promise<AnchorJwtRow | undefined> {
  const rows = await db.select().from(anchorJwts).where(eq(anchorJwts.walletAddress, walletAddress)).limit(1);
  const row = rows[0];
  if (!row) return undefined;
  return { ...row, jwt: fieldCrypto().decrypt(row.jwt, FIELD_CONTEXTS.anchorJwt) };
}

export interface UpsertAnchorJwt {
  walletAddress: string;
  jwt: string;
  /** Epoch milliseconds. */
  expiresAt: number;
  updatedAt?: number;
}

/** Writes (or replaces) the cached anchor JWT for one wallet. A second
 * exchange for the same wallet replaces the row in place -- there is never
 * more than one cached anchor JWT per wallet. */
export async function upsertAnchorJwt(db: Db, values: UpsertAnchorJwt): Promise<void> {
  const updatedAt = values.updatedAt ?? Date.now();
  const storedJwt = fieldCrypto().encrypt(values.jwt, FIELD_CONTEXTS.anchorJwt);
  await db
    .insert(anchorJwts)
    .values({ walletAddress: values.walletAddress, jwt: storedJwt, expiresAt: values.expiresAt, updatedAt })
    .onConflictDoUpdate({
      target: anchorJwts.walletAddress,
      set: { jwt: storedJwt, expiresAt: values.expiresAt, updatedAt },
    });
}
