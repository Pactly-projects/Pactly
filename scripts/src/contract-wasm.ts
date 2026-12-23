/**
 * Issue #323: the contract's wasm gate. Builds the release wasm twice, in two
 * different directories, and fails when the two differ or when the size is
 * over the checked-in budget. Prints the size and SHA-256 and writes them to a
 * report. It never edits the budget: raising that is a reviewed decision.
 *
 * Usage: npm run contracts:wasm
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WASM_TARGET = "wasm32v1-none";
const WASM_FILE = "pactly_escrow.wasm";

const repositoryRoot = fileURLToPath(new URL("../../", import.meta.url));
const contractDirectory = join(repositoryRoot, "contracts/escrow");
const budgetPath = join(contractDirectory, "wasm-budget.json");
const reportPath = join(contractDirectory, "target/wasm-report.json");

export class GateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GateError";
  }
}

export interface WasmBudget {
  /** The size this contract is expected to have. */
  budgetBytes: number;
  /** How far over that a harmless change may go before the gate fails. */
  toleranceBytes: number;
  /** One line on why the budget is what it is. */
  reason: string;
}

export function parseBudget(text: string): WasmBudget {
  let value: Partial<Record<keyof WasmBudget, unknown>>;
  try {
    value = JSON.parse(text) as typeof value;
  } catch {
    throw new GateError("wasm-budget.json is not valid JSON.");
  }
  const { budgetBytes, toleranceBytes, reason } = value ?? {};
  const isSize = (size: unknown): size is number => Number.isSafeInteger(size) && (size as number) >= 0;
  if (!isSize(budgetBytes) || budgetBytes === 0 || !isSize(toleranceBytes)) {
    throw new GateError("wasm-budget.json needs budgetBytes and toleranceBytes as whole numbers.");
  }
  if (typeof reason !== "string" || reason.trim() === "" || reason.includes("\n")) {
    throw new GateError("wasm-budget.json needs a one-line reason.");
  }
  return { budgetBytes, toleranceBytes, reason };
}

/** Throws when `size` is over the budget plus its tolerance. */
export function checkSize(size: number, budget: WasmBudget): void {
  const limit = budget.budgetBytes + budget.toleranceBytes;
  if (size <= limit) return;
  throw new GateError(
    `The wasm is ${size} bytes, ${size - limit} over the limit of ${limit} ` +
      `(${budget.budgetBytes} budget + ${budget.toleranceBytes} tolerance). ` +
      "Make it smaller, or raise budgetBytes in contracts/escrow/wasm-budget.json and say why in its reason.",
  );
}

export function checkReproducible(first: string, second: string): void {
  if (first === second) return;
  throw new GateError(
    `Two builds with the same toolchain differ: ${first} and ${second}. ` +
      "Something in the build depends on where or when it runs.",
  );
}

/** Rewrites machine-specific paths, so none can reach the wasm. */
export function remapFlags(sourceDirectory: string, cargoHome: string): string {
  return [`--remap-path-prefix=${sourceDirectory}=/contract`, `--remap-path-prefix=${cargoHome}=/cargo`].join("\x1f");
}

function output(command: string, args: string[], cwd: string): string {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });
  if (result.error || result.status !== 0) {
    throw new GateError(
      `Could not run "${command} ${args.join(" ")}": ${result.error?.message ?? result.stderr.trim()}. ` +
        "Install Rust with rustup; rust-toolchain.toml picks the version.",
    );
  }
  return result.stdout.trim();
}

function requireWasmTarget(): void {
  const library = output("rustc", ["--print", "target-libdir", "--target", WASM_TARGET], contractDirectory);
  if (!existsSync(library)) {
    throw new GateError(`The ${WASM_TARGET} target is not installed. Run: rustup target add ${WASM_TARGET}`);
  }
}

/** Builds the contract in `sourceDirectory` without network access. */
function build(sourceDirectory: string, targetDirectory: string): Buffer {
  const cargoHome = resolve(process.env.CARGO_HOME ?? join(homedir(), ".cargo"));
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    CARGO_TARGET_DIR: targetDirectory,
    CARGO_ENCODED_RUSTFLAGS: remapFlags(sourceDirectory, cargoHome),
  };
  const args = ["build", "--locked", "--offline", "--target", WASM_TARGET, "--release"];
  const result = spawnSync("cargo", args, { cwd: sourceDirectory, env, stdio: ["ignore", "inherit", "inherit"] });
  if (result.status !== 0) {
    throw new GateError(
      "The release build failed. If a dependency is missing, fetch it first: " +
        "cargo fetch --locked --manifest-path contracts/escrow/Cargo.toml",
    );
  }
  return readFileSync(join(targetDirectory, WASM_TARGET, "release", WASM_FILE));
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export function runGate(log: (message: string) => void = console.log): void {
  const budget = parseBudget(readFileSync(budgetPath, "utf8"));
  requireWasmTarget();

  // realpath: cargo reports resolved paths, and macOS's temp dir is a symlink.
  const scratch = realpathSync(mkdtempSync(join(tmpdir(), "pactly-wasm-")));
  try {
    const copy = join(scratch, "elsewhere", "escrow");
    mkdirSync(dirname(copy), { recursive: true });
    cpSync(contractDirectory, copy, { recursive: true, filter: (path) => basename(path) !== "target" });
    // Outside the repository, rust-toolchain.toml has to travel with the copy.
    cpSync(join(repositoryRoot, "rust-toolchain.toml"), join(copy, "rust-toolchain.toml"));

    const wasm = build(realpathSync(contractDirectory), join(scratch, "target-1"));
    const digest = sha256(wasm);
    const secondDigest = sha256(build(copy, join(scratch, "target-2")));

    log(`size:   ${wasm.length} bytes (budget ${budget.budgetBytes} + ${budget.toleranceBytes} tolerance)`);
    log(`sha256: ${digest}`);
    const report = {
      file: WASM_FILE,
      sizeBytes: wasm.length,
      sha256: digest,
      reproducible: digest === secondDigest,
      ...(digest === secondDigest ? {} : { secondSha256: secondDigest }),
      budgetBytes: budget.budgetBytes,
      toleranceBytes: budget.toleranceBytes,
      rustc: output("rustc", ["--version"], contractDirectory),
    };
    mkdirSync(dirname(reportPath), { recursive: true });
    writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
    log("report: contracts/escrow/target/wasm-report.json");

    checkReproducible(digest, secondDigest);
    checkSize(wasm.length, budget);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    runGate();
  } catch (error) {
    if (!(error instanceof GateError)) throw error;
    console.error(`[contracts:wasm] ${error.message}`);
    process.exitCode = 1;
  }
}
