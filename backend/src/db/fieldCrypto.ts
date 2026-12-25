/**
 * Issue #267: authenticated field-level encryption for the personal and
 * credential values this backend stores -- anchor JWTs, the anchor
 * bank-detail snapshot, client emails, private notes and late notes.
 *
 * Format: `enc:v1:k<keyVersion>:<iv>.<tag>.<ciphertext>` (base64url parts,
 * AES-256-GCM, a fresh random 12-byte IV per value, so the same plain text
 * never encrypts to the same stored string twice). The column name is the
 * GCM additional authenticated data, so a ciphertext copied into a
 * different column does not decrypt there. Values that do not carry the
 * `enc:v1:` prefix are plain text from before this issue and are returned
 * unchanged on read, which is what makes the batch migration
 * (`fieldCryptoMigration.ts`) resumable and a rolling deploy safe; a value
 * that *does* carry the prefix but fails to parse or authenticate throws
 * {@link FieldDecryptionError} and never yields partial plain text. No
 * error or log line from this module ever contains a value.
 *
 * Keys are separate from the custodial account-key encryption
 * (`../custodial/keys.ts`): `FIELD_ENCRYPTION_KEYS` holds
 * `version:material` pairs (`1:...,2:...`), `FIELD_ENCRYPTION_KEY` is the
 * single-key shorthand for version 1, and
 * `FIELD_ENCRYPTION_CURRENT_VERSION` optionally names the version new
 * writes use (default: the highest configured). Material that is 64 hex
 * characters or base64 for exactly 32 bytes is used as the raw key;
 * anything else is run through sha256, the same derivation the custodial
 * key uses. `../config.ts` refuses to start outside local development
 * when no key is configured; the fallback below (derived from the auth
 * signing secret under its own prefix, or a fixed local-only string when
 * even that is absent, as in db-layer tests that load no config) exists
 * only so local dev and tests keep working, mirroring the custodial key's
 * own local-dev derivation.
 *
 * This module reads `process.env` lazily instead of importing
 * `../config.ts`: the db layer deliberately never imports config (config
 * exits the process on a missing variable, and db tests run with no env
 * file at all). Config still validates the same variables at startup --
 * it imports {@link parseFieldEncryptionKeys} from here -- and in a real
 * process config has already loaded the `.env` file into `process.env`
 * before any accessor below runs.
 */
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;
const PREFIX = "enc:v1:";

/** A stored value carried the encryption prefix but could not be
 * decrypted: tampered, truncated, written for a different column, or
 * encrypted under a key version that is no longer configured. The message
 * names the column and version only -- never the value. */
export class FieldDecryptionError extends Error {
  readonly context: string;
  readonly keyVersion: number | undefined;
  constructor(context: string, keyVersion?: number) {
    super(
      `Could not decrypt the stored ${context} value` +
        (keyVersion === undefined ? "." : ` (key version ${keyVersion} is unavailable or the value is corrupt).`),
    );
    this.name = "FieldDecryptionError";
    this.context = context;
    this.keyVersion = keyVersion;
  }
}

/** No field-encryption key is configured and this does not look like local
 * development. Config refuses startup in this state first; this is the
 * defence-in-depth copy for a write that somehow runs without config. */
export class FieldEncryptionKeyMissingError extends Error {
  constructor() {
    super("FIELD_ENCRYPTION_KEYS (or FIELD_ENCRYPTION_KEY) must be set outside local development.");
    this.name = "FieldEncryptionKeyMissingError";
  }
}

export interface FieldCrypto {
  readonly currentVersion: number;
  readonly versions: readonly number[];
  /** Encrypts under the current key version. `context` is the column name
   * (e.g. `bookings.client_email`), bound into the GCM tag. */
  encrypt(plainText: string, context: string): string;
  /** Decrypts an `enc:v1:` value; returns a plain (pre-migration) value
   * unchanged. Throws {@link FieldDecryptionError} on any failure. */
  decrypt(stored: string, context: string): string;
  encryptNullable(value: string | null, context: string): string | null;
  decryptNullable(value: string | null, context: string): string | null;
  /** Keyed HMAC for equality lookups, formatted `h1:k<version>:<hex>`.
   * The caller normalizes first (emails: trim + lowercase). */
  hashForEquality(normalizedValue: string, context: string): string;
}

function deriveKey(material: string): Buffer {
  if (/^[0-9a-fA-F]{64}$/.test(material)) {
    return Buffer.from(material, "hex");
  }
  if (/^[A-Za-z0-9+/=_-]+$/.test(material)) {
    const decoded = Buffer.from(material, "base64");
    if (decoded.length === 32 && decoded.toString("base64").replace(/=+$/, "") === material.replace(/=+$/, "")) {
      return decoded;
    }
  }
  return createHash("sha256").update(material).digest();
}

/** Parses `FIELD_ENCRYPTION_KEYS` (`1:material,2:material`). Throws a
 * plain `Error` naming the variable (never a material value) on a
 * malformed entry; config turns that into its own startup refusal. */
export function parseFieldEncryptionKeys(raw: string): Map<number, string> {
  const keys = new Map<number, string>();
  for (const entry of raw.split(",")) {
    const trimmed = entry.trim();
    if (trimmed === "") continue;
    const separator = trimmed.indexOf(":");
    const version = separator > 0 ? Number(trimmed.slice(0, separator)) : NaN;
    const material = separator > 0 ? trimmed.slice(separator + 1).trim() : "";
    if (!Number.isInteger(version) || version < 1 || material.length < 32) {
      throw new Error(
        "FIELD_ENCRYPTION_KEYS must be comma-separated version:material pairs with material of at least 32 characters.",
      );
    }
    if (keys.has(version)) {
      throw new Error(`FIELD_ENCRYPTION_KEYS configures key version ${version} twice.`);
    }
    keys.set(version, material);
  }
  if (keys.size === 0) {
    throw new Error("FIELD_ENCRYPTION_KEYS must configure at least one key version.");
  }
  return keys;
}

export function createFieldCrypto(keys: ReadonlyMap<number, string>, currentVersion?: number): FieldCrypto {
  if (keys.size === 0) {
    throw new FieldEncryptionKeyMissingError();
  }
  const derived = new Map<number, Buffer>();
  for (const [version, material] of keys) {
    derived.set(version, deriveKey(material));
  }
  const current = currentVersion ?? Math.max(...derived.keys());
  if (!derived.has(current)) {
    throw new Error(`FIELD_ENCRYPTION_CURRENT_VERSION ${current} has no configured key.`);
  }

  function encrypt(plainText: string, context: string): string {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, derived.get(current)!, iv);
    cipher.setAAD(Buffer.from(context, "utf8"));
    const ciphertext = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${PREFIX}k${current}:${iv.toString("base64url")}.${tag.toString("base64url")}.${ciphertext.toString("base64url")}`;
  }

  function decrypt(stored: string, context: string): string {
    if (!isEncryptedFieldValue(stored)) {
      return stored;
    }
    const match = /^enc:v1:k(\d+):([A-Za-z0-9_-]*)\.([A-Za-z0-9_-]*)\.([A-Za-z0-9_-]*)$/.exec(stored);
    if (!match) {
      throw new FieldDecryptionError(context);
    }
    const version = Number(match[1]);
    const key = derived.get(version);
    if (!key) {
      throw new FieldDecryptionError(context, version);
    }
    try {
      const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(match[2]!, "base64url"));
      decipher.setAAD(Buffer.from(context, "utf8"));
      decipher.setAuthTag(Buffer.from(match[3]!, "base64url"));
      return Buffer.concat([decipher.update(Buffer.from(match[4]!, "base64url")), decipher.final()]).toString("utf8");
    } catch {
      throw new FieldDecryptionError(context, version);
    }
  }

  return {
    currentVersion: current,
    versions: [...derived.keys()].sort((a, b) => a - b),
    encrypt,
    decrypt,
    encryptNullable: (value, context) => (value === null ? null : encrypt(value, context)),
    decryptNullable: (value, context) => (value === null ? null : decrypt(value, context)),
    hashForEquality(normalizedValue, context) {
      // Domain-separated from the encryption use of the same key material:
      // the HMAC key is sha256 of the raw key under a fixed label, so the
      // hash column never doubles as an encryption oracle.
      const hashKey = createHash("sha256")
        .update("pactly-field-equality-hash:")
        .update(derived.get(current)!)
        .digest();
      const digest = createHmac("sha256", hashKey).update(`${context}\n${normalizedValue}`).digest("hex");
      return `h1:k${current}:${digest}`;
    },
  };
}

/** `true` when a stored value carries the encryption prefix (whether or
 * not it still decrypts -- that is {@link FieldCrypto.decrypt}'s call). */
export function isEncryptedFieldValue(value: string | null): boolean {
  return value !== null && value.startsWith(PREFIX);
}

/** The key version an encrypted value records, or `undefined` for a plain
 * value or a malformed prefix. */
export function fieldValueKeyVersion(value: string | null): number | undefined {
  if (!isEncryptedFieldValue(value)) return undefined;
  const match = /^enc:v1:k(\d+):/.exec(value!);
  return match ? Number(match[1]) : undefined;
}

let cached: FieldCrypto | undefined;
let override: FieldCrypto | undefined;

/** The process-wide field crypto, built from the environment on first
 * use. See the module comment for the local-dev fallback. */
export function fieldCrypto(): FieldCrypto {
  if (override) return override;
  if (cached) return cached;
  const env = process.env;
  const keysRaw = env.FIELD_ENCRYPTION_KEYS?.trim();
  const singleRaw = env.FIELD_ENCRYPTION_KEY?.trim();
  if (keysRaw || singleRaw) {
    const keys = keysRaw ? parseFieldEncryptionKeys(keysRaw) : new Map([[1, singleRaw!]]);
    if (!keysRaw && singleRaw!.length < 32) {
      throw new Error("FIELD_ENCRYPTION_KEY must be at least 32 characters long.");
    }
    const currentRaw = env.FIELD_ENCRYPTION_CURRENT_VERSION?.trim();
    const current = currentRaw ? Number(currentRaw) : undefined;
    if (current !== undefined && (!Number.isInteger(current) || current < 1)) {
      throw new Error("FIELD_ENCRYPTION_CURRENT_VERSION must be a positive integer.");
    }
    cached = createFieldCrypto(keys, current);
    return cached;
  }
  if (env.VERCEL === "1" || env.NODE_ENV === "production") {
    throw new FieldEncryptionKeyMissingError();
  }
  const material = env.PACTLY_AUTH_SIGNING_SECRET
    ? `pactly-field-encryption-dev:${env.PACTLY_AUTH_SIGNING_SECRET}`
    : "pactly-field-encryption-local-dev-only";
  cached = createFieldCrypto(new Map([[1, material]]));
  return cached;
}

/** Test seam: inject key versions (rotation tests) or `null` to restore
 * the environment-derived instance. */
export function setFieldCryptoForTests(crypto: FieldCrypto | null): void {
  override = crypto ?? undefined;
  if (crypto === null) {
    cached = undefined;
  }
}

/** Column contexts -- the AAD each encrypted column binds to. One place so
 * writers, readers, the migration and rotation can never drift apart. */
export const FIELD_CONTEXTS = {
  anchorJwt: "anchor_jwts.jwt",
  clientEmail: "bookings.client_email",
  bookingNote: "bookings.note",
  lateNote: "bookings.late_note",
  bankDetails: "bookings.anchor_deposit_bank_details",
} as const;

/** Normalized form the client-email hash is computed over. */
export function normalizeEmailForHash(email: string): string {
  return email.trim().toLowerCase();
}

export function clientEmailHash(email: string | null): string | null {
  if (email === null || email.trim() === "") return null;
  return fieldCrypto().hashForEquality(normalizeEmailForHash(email), FIELD_CONTEXTS.clientEmail);
}
