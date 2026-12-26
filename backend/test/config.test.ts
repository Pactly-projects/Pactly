import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

import "./testConfigEnv.js";
import { createHandler } from "../../api/index.js";
import { PreconditionFailedError, type ObjectStore, type StoredObject, type WriteCondition } from "../../api/storage.js";
import { seedIfEmpty } from "../src/boot.js";
import { createFakeClock } from "../src/clock.js";
import {
  ConfigError,
  PUBLIC_STELLAR_NETWORK_PASSPHRASE,
  formatStartupSummary,
  loadConfigFromEnv,
} from "../src/config.js";
import { listCategories } from "../src/db/categories.js";
import { listApprovedProviderProfiles } from "../src/db/providerProfiles.js";
import { DEMO_PROVIDERS, seedDemoData } from "../src/seed/demoData.js";
import { closeDatabase, openTestDatabase } from "./helpers.js";

const entry = fileURLToPath(new URL("../src/index.ts", import.meta.url));
// Points at a file that does not exist, so a developer's real root .env is never loaded.
const noEnvFile = join(mkdtempSync(join(tmpdir(), "pactly-config-")), "absent.env");
const tempDbPath = join(mkdtempSync(join(tmpdir(), "pactly-config-db-")), "pactly.db");

function freePort(): Promise<number> {
  return new Promise((resolvePort, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, () => {
      const address = server.address();
      server.close(() => {
        if (address && typeof address === "object") resolvePort(address.port);
        else reject(new Error("no port"));
      });
    });
  });
}

function baseEnv(port: number): NodeJS.ProcessEnv {
  return {
    PATH: process.env.PATH,
    PACTLY_ENV_FILE: noEnvFile,
    PACTLY_ENV: "development",
    BACKEND_PORT: String(port),
    STELLAR_NETWORK_PASSPHRASE: "Test SDF Network ; September 2015",
    SOROBAN_RPC_URL: "https://soroban-testnet.stellar.org",
    ANCHOR_HOME_DOMAIN: "tr-mock-anchor.fly.dev",
    PACTLY_HOME_DOMAIN: "pactly.test",
    PACTLY_AUTH_SIGNING_SECRET: "test-signing-secret-not-for-production-use",
    ESCROW_CONTRACT_ID: "",
    PACTLY_ADMIN_WALLETS: "",
    TRUSTLESS_WORK_API_URL: "",
    TRUSTLESS_WORK_API_KEY: "",
    TRUSTLESS_WORK_PLATFORM_ID: "",
    TRUSTLESS_WORK_PLATFORM_ADDRESS: "",
    DATABASE_PATH: tempDbPath,
  };
}

function validProductionEnv(port = 3001): NodeJS.ProcessEnv {
  return {
    ...baseEnv(port),
    PACTLY_ENV: "production",
    STELLAR_NETWORK_PASSPHRASE: PUBLIC_STELLAR_NETWORK_PASSPHRASE,
    PACTLY_RP_ID: "app.pactly.example",
    PACTLY_RP_ORIGIN: "https://app.pactly.example",
    PACTLY_CUSTODIAL_ENCRYPTION_KEY: "prod-custodial-encryption-key-not-empty",
    PACTLY_ADMIN_WALLETS: "GADMINPROD0000000000000000000000000000000000000000000001",
    DATABASE_PATH: tempDbPath,
  };
}

function startBackend(env: NodeJS.ProcessEnv) {
  return spawn(process.execPath, ["--import", "tsx", entry], { env, stdio: ["ignore", "pipe", "pipe"] });
}

async function runBackendExpectFailure(env: NodeJS.ProcessEnv): Promise<{ code: number | null; stderr: string }> {
  const child = startBackend(env);
  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  const code = await new Promise<number | null>((done) => child.on("exit", done));
  return { code, stderr };
}

test("exits 1 and names PACTLY_ENV when PACTLY_ENV is unset or invalid", async () => {
  const missingEnv = baseEnv(await freePort());
  delete missingEnv.PACTLY_ENV;
  const missing = await runBackendExpectFailure(missingEnv);
  assert.equal(missing.code, 1);
  assert.match(missing.stderr, /PACTLY_ENV/);

  const invalidEnv = baseEnv(await freePort());
  invalidEnv.PACTLY_ENV = "staging";
  const invalid = await runBackendExpectFailure(invalidEnv);
  assert.equal(invalid.code, 1);
  assert.match(invalid.stderr, /PACTLY_ENV/);
});

test("exits 1 and names the variable when a required one is unset", async () => {
  const env = baseEnv(await freePort());
  delete env.SOROBAN_RPC_URL;
  const { code, stderr } = await runBackendExpectFailure(env);
  assert.equal(code, 1);
  assert.match(stderr, /SOROBAN_RPC_URL/);
});

test("exits 1 and names the variable when PACTLY_AUTH_SIGNING_SECRET is unset", async () => {
  const env = baseEnv(await freePort());
  delete env.PACTLY_AUTH_SIGNING_SECRET;
  const { code, stderr } = await runBackendExpectFailure(env);
  assert.equal(code, 1);
  assert.match(stderr, /PACTLY_AUTH_SIGNING_SECRET/);
});

test("exits 1 and names the length requirement when PACTLY_AUTH_SIGNING_SECRET is too short", async () => {
  const env = baseEnv(await freePort());
  env.PACTLY_AUTH_SIGNING_SECRET = "short-secret"; // 12 chars, under the 32-char floor
  const { code, stderr } = await runBackendExpectFailure(env);
  assert.equal(code, 1);
  assert.match(stderr, /PACTLY_AUTH_SIGNING_SECRET/);
  assert.match(stderr, /32/);
});

test("starts, prints startup summary without secrets, and serves /health when declared-but-empty variables are empty", async () => {
  const port = await freePort();
  const env = { ...baseEnv(port), DATABASE_PATH: join(mkdtempSync(join(tmpdir(), "pactly-boot-")), "pactly.db") };
  const child = startBackend(env);
  let stdout = "";
  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  const exited = new Promise<number | null>((done) => child.on("exit", done));
  let timer: NodeJS.Timeout | undefined;
  try {
    const listening = new Promise<void>((done) => {
      child.stdout.on("data", (chunk) => {
        stdout += chunk;
        if (stdout.includes("listening")) done();
      });
    });
    const outcome = await Promise.race([
      listening.then(() => "listening" as const),
      exited.then(() => "exited" as const),
      new Promise<"timeout">((done) => {
        timer = setTimeout(() => done("timeout"), 15_000);
      }),
    ]);
    assert.equal(outcome, "listening", `backend did not start; stderr: ${stderr}`);
    assert.match(stdout, /\[config\] profile=development/);
    assert.doesNotMatch(stdout, /test-signing-secret-not-for-production-use/);
    const response = await fetch(`http://localhost:${port}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
  } finally {
    clearTimeout(timer);
    child.kill();
    await exited;
  }
});

test("production refuses local or missing PACTLY_RP_ID", async () => {
  for (const badRpId of ["", "localhost", "127.0.0.1", "sub.localhost"]) {
    const env = { ...validProductionEnv(), PACTLY_RP_ID: badRpId };
    assert.throws(() => loadConfigFromEnv(env), (err: unknown) => {
      assert.ok(err instanceof ConfigError);
      assert.match(err.message, /PACTLY_RP_ID/);
      return true;
    });
  }
  const child = await runBackendExpectFailure({ ...validProductionEnv(await freePort()), PACTLY_RP_ID: "localhost" });
  assert.equal(child.code, 1);
  assert.match(child.stderr, /PACTLY_RP_ID/);
});

test("production refuses local, non-https, or missing PACTLY_RP_ORIGIN", async () => {
  for (const badOrigin of ["", "http://localhost:5173", "https://127.0.0.1:5173", "http://app.pactly.example"]) {
    const env = { ...validProductionEnv(), PACTLY_RP_ORIGIN: badOrigin };
    assert.throws(() => loadConfigFromEnv(env), (err: unknown) => {
      assert.ok(err instanceof ConfigError);
      assert.match(err.message, /PACTLY_RP_ORIGIN/);
      return true;
    });
  }
  const child = await runBackendExpectFailure({
    ...validProductionEnv(await freePort()),
    PACTLY_RP_ORIGIN: "http://localhost:5173",
  });
  assert.equal(child.code, 1);
  assert.match(child.stderr, /PACTLY_RP_ORIGIN/);
});

test("production refuses empty PACTLY_CUSTODIAL_ENCRYPTION_KEY", async () => {
  const env = { ...validProductionEnv(), PACTLY_CUSTODIAL_ENCRYPTION_KEY: "" };
  assert.throws(() => loadConfigFromEnv(env), (err: unknown) => {
    assert.ok(err instanceof ConfigError);
    assert.match(err.message, /PACTLY_CUSTODIAL_ENCRYPTION_KEY/);
    return true;
  });
  const child = await runBackendExpectFailure({
    ...validProductionEnv(await freePort()),
    PACTLY_CUSTODIAL_ENCRYPTION_KEY: "",
  });
  assert.equal(child.code, 1);
  assert.match(child.stderr, /PACTLY_CUSTODIAL_ENCRYPTION_KEY/);
});

test("production refuses non-public STELLAR_NETWORK_PASSPHRASE unless explicitly configured", async () => {
  const testnetPassphrase = "Test SDF Network ; September 2015";
  const env = { ...validProductionEnv(), STELLAR_NETWORK_PASSPHRASE: testnetPassphrase };
  assert.throws(() => loadConfigFromEnv(env), (err: unknown) => {
    assert.ok(err instanceof ConfigError);
    assert.match(err.message, /STELLAR_NETWORK_PASSPHRASE/);
    return true;
  });
  const child = await runBackendExpectFailure({
    ...validProductionEnv(await freePort()),
    STELLAR_NETWORK_PASSPHRASE: testnetPassphrase,
  });
  assert.equal(child.code, 1);
  assert.match(child.stderr, /STELLAR_NETWORK_PASSPHRASE/);

  // A testnet production-like deployment is legitimate when explicitly configured.
  const testnetProd = loadConfigFromEnv({
    ...validProductionEnv(),
    STELLAR_NETWORK_PASSPHRASE: testnetPassphrase,
    PACTLY_EXPECTED_NETWORK_PASSPHRASE: testnetPassphrase,
  });
  assert.equal(testnetProd.environment, "production");
  assert.equal(testnetProd.stellarNetworkPassphrase, testnetPassphrase);
  assert.equal(testnetProd.seedDemoData, false);
  assert.equal(testnetProd.friendbotUrl, "");
});

test("production refuses in-memory DATABASE_PATH", async () => {
  for (const badPath of [":memory:", "file::memory:?cache=shared", "file:pactly?mode=memory"]) {
    const env = { ...validProductionEnv(), DATABASE_PATH: badPath };
    assert.throws(() => loadConfigFromEnv(env), (err: unknown) => {
      assert.ok(err instanceof ConfigError);
      assert.match(err.message, /DATABASE_PATH/);
      return true;
    });
  }
  const child = await runBackendExpectFailure({ ...validProductionEnv(await freePort()), DATABASE_PATH: ":memory:" });
  assert.equal(child.code, 1);
  assert.match(child.stderr, /DATABASE_PATH/);
});

test("production refuses empty PACTLY_ADMIN_WALLETS", async () => {
  const env = { ...validProductionEnv(), PACTLY_ADMIN_WALLETS: "" };
  assert.throws(() => loadConfigFromEnv(env), (err: unknown) => {
    assert.ok(err instanceof ConfigError);
    assert.match(err.message, /PACTLY_ADMIN_WALLETS/);
    return true;
  });
  const child = await runBackendExpectFailure({ ...validProductionEnv(await freePort()), PACTLY_ADMIN_WALLETS: "" });
  assert.equal(child.code, 1);
  assert.match(child.stderr, /PACTLY_ADMIN_WALLETS/);
});

test("valid production config loads cleanly and startup summary omits every secret", () => {
  const signingSecret = "super-secret-signing-key-value-1234567890";
  const custodialKey = "super-secret-custodial-key-value-1234567890";
  const twApiKey = "tw-secret-api-key-1234567890";
  const sponsorSecret = "SSPONSORSECRET1234567890";
  const opsSecret = "SOPSSECRET1234567890";
  const cfg = loadConfigFromEnv({
    ...validProductionEnv(),
    PACTLY_AUTH_SIGNING_SECRET: signingSecret,
    PACTLY_CUSTODIAL_ENCRYPTION_KEY: custodialKey,
    TRUSTLESS_WORK_API_URL: "https://beta.api.trustlesswork.com",
    TRUSTLESS_WORK_API_KEY: twApiKey,
    TRUSTLESS_WORK_PLATFORM_ADDRESS: "GPLATFORM00000000000000000000000000000000000000000000001",
    PASSKEY_SPONSOR_SECRET: sponsorSecret,
    ESCROW_PROVIDER: "native",
    ESCROW_OPS_SECRET: opsSecret,
    PACTLY_BACKUP_DIR: "/tmp/pactly-backups",
  });
  assert.equal(cfg.environment, "production");
  assert.equal(cfg.seedDemoData, false);
  assert.equal(cfg.friendbotUrl, "");

  const summary = formatStartupSummary(cfg);
  assert.match(summary, /profile=production/);
  assert.match(summary, /demoSeed=off/);
  assert.match(summary, /trustlessWork=on/);
  assert.match(summary, /passkeySponsor=on/);
  assert.match(summary, /ttlKeeper=on/);
  assert.match(summary, /backups=on/);
  assert.match(summary, /friendbot=off/);
  for (const secret of [signingSecret, custodialKey, twApiKey, sponsorSecret, opsSecret]) {
    assert.ok(!summary.includes(secret), `startup summary leaked secret ${secret}`);
  }
});

test("demo seeding runs only in development or with explicit flag, never silently in production or test", async () => {
  const clock = createFakeClock();

  // Production (default seedDemoData: false) -> never seeds silently.
  const prodDb = openTestDatabase();
  try {
    const seeded = await seedIfEmpty(prodDb.db, clock, { environment: "production", seedDemoData: false });
    assert.equal(seeded, false);
    assert.equal((await listCategories(prodDb.db)).length, 0);
  } finally {
    closeDatabase(prodDb);
  }

  // Test (default seedDemoData: false) -> does not seed unless explicitly flagged.
  const testDb = openTestDatabase();
  try {
    const seeded = await seedIfEmpty(testDb.db, clock, { environment: "test", seedDemoData: false });
    assert.equal(seeded, false);
    assert.equal((await listCategories(testDb.db)).length, 0);

    // Explicit flag enables seeding when requested.
    const explicit = await seedIfEmpty(testDb.db, clock, { environment: "test", seedDemoData: true });
    assert.equal(explicit, true);
    assert.ok((await listCategories(testDb.db)).length > 0);
  } finally {
    closeDatabase(testDb);
  }

  // Development -> seeds empty database.
  const devDb = openTestDatabase();
  try {
    const seeded = await seedIfEmpty(devDb.db, clock, { environment: "development", seedDemoData: true });
    assert.equal(seeded, true);
    assert.equal((await listApprovedProviderProfiles(devDb.db)).length, DEMO_PROVIDERS.length);
  } finally {
    closeDatabase(devDb);
  }

  // Existing database with demo rows under production: warns and keeps existing rows intact.
  const existingDemoDb = openTestDatabase();
  try {
    await seedDemoData(existingDemoDb.db, "[test]", clock);
    const warnings: string[] = [];
    const seeded = await seedIfEmpty(
      existingDemoDb.db,
      clock,
      { environment: "production", seedDemoData: false },
      (msg) => warnings.push(msg),
    );
    assert.equal(seeded, false);
    assert.equal(warnings.length, 1);
    assert.match(warnings[0]!, /demo provider rows/i);
    assert.equal((await listApprovedProviderProfiles(existingDemoDb.db)).length, DEMO_PROVIDERS.length);
  } finally {
    closeDatabase(existingDemoDb);
  }
});

test("serverless cold starts never seed on read-only requests or silently in production", async () => {
  function memoryStore(): ObjectStore {
    const data = new Map<string, StoredObject>();
    let seq = 0;
    return {
      async get(key) {
        return data.get(key) ?? null;
      },
      async put(key, bytes, condition: WriteCondition) {
        const current = data.get(key);
        if ("ifAbsent" in condition && current) throw new PreconditionFailedError(key);
        if ("ifVersion" in condition && current?.version !== condition.ifVersion) {
          throw new PreconditionFailedError(key);
        }
        const version = `v${++seq}`;
        data.set(key, { bytes: new Uint8Array(bytes), version });
        return { version };
      },
    };
  }

  async function invoke(
    handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>,
    method: string,
    path: string,
    body?: string,
  ): Promise<{ status: number; body: string }> {
    const req = Readable.from(body ? [Buffer.from(body)] : []) as IncomingMessage;
    req.method = method;
    req.url = `/api?path=${encodeURIComponent(path)}`;
    req.headers = { host: "localhost", ...(body ? { "content-type": "application/json" } : {}) };
    let status = 200;
    const chunks: Buffer[] = [];
    const res = {
      setHeader() {
        return this;
      },
      end(chunk?: Buffer | string) {
        if (chunk !== undefined) chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
      },
      get statusCode() {
        return status;
      },
      set statusCode(code: number) {
        status = code;
      },
    } as unknown as ServerResponse;
    await handler(req, res);
    return { status, body: Buffer.concat(chunks).toString("utf8") };
  }

  const clock = createFakeClock();

  // Even under development + seedDemoData=true, a GET cold start must not seed demo data.
  const devStore = memoryStore();
  const devHandler = createHandler(devStore, clock, { environment: "development", seedDemoData: true });
  const getProviders = await invoke(devHandler, "GET", "providers");
  assert.equal(getProviders.status, 200);
  assert.deepEqual(JSON.parse(getProviders.body).providers, []);

  // Under production (seedDemoData=false), even a non-GET request must not seed demo data.
  const prodStore = memoryStore();
  const prodHandler = createHandler(prodStore, clock, { environment: "production", seedDemoData: false });
  await invoke(prodHandler, "POST", "bookings/hold", "{}");
  const prodProviders = await invoke(prodHandler, "GET", "providers");
  assert.equal(prodProviders.status, 200);
  assert.deepEqual(JSON.parse(prodProviders.body).providers, []);
});

/** Loads `config.ts` in its own process and prints the origins it allows. */
async function allowedOrigins(overrides: NodeJS.ProcessEnv): Promise<{ code: number | null; origins: string[]; stderr: string }> {
  const module = new URL("../src/config.ts", import.meta.url).href;
  const script = `const { config } = await import(${JSON.stringify(module)}); console.log(JSON.stringify(config.allowedOrigins));`;
  const child = spawn(process.execPath, ["--import", "tsx", "--input-type=module", "-e", script], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { ...baseEnv(3001), ...overrides },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => (stdout += chunk));
  child.stderr.on("data", (chunk) => (stderr += chunk));
  const code = await new Promise<number | null>((done) => child.on("close", done));
  return { code, origins: code === 0 ? (JSON.parse(stdout) as string[]) : [], stderr };
}

test("allowed origins: local ones only with a localhost passkey host, exact origins only", async () => {
  const local = ["http://localhost:5173", "http://127.0.0.1:5173"];
  const [defaults, deployed, listed, path] = await Promise.all([
    allowedOrigins({}),
    allowedOrigins({ PACTLY_RP_ID: "app.example", PACTLY_RP_ORIGIN: "https://app.example,http://localhost:5173" }),
    allowedOrigins({ PACTLY_RP_ID: "app.example", PACTLY_ALLOWED_ORIGINS: "https://Partner.example/, http://127.0.0.1:5173" }),
    allowedOrigins({ PACTLY_ALLOWED_ORIGINS: "https://app.example/path" }),
  ]);
  assert.deepEqual(defaults.origins, local);
  assert.deepEqual(deployed.origins, ["https://app.example"]);
  assert.deepEqual(listed.origins, ["https://partner.example"]);
  assert.equal(path.code, 1);
  assert.match(path.stderr, /PACTLY_ALLOWED_ORIGINS/);
});
