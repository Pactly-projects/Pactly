# Pactly escrow contract

The hand-written Soroban escrow from before Pactly moved to Trustless Work. It is
not deployed, and the running app does not call it. See
[the main README](../../README.md#the-pre-pivot-soroban-contract).

## Checks

Run from the repository root. The Rust version, clippy, rustfmt and the wasm
target come from `rust-toolchain.toml`.

| Command | What it checks |
|---|---|
| `npm run contracts:fmt` | Formatting (`cargo fmt --check`) |
| `npm run contracts:lint` | Clippy on all targets, warnings denied |
| `npm run contracts:test` | Unit and property tests |
| `npm run contracts:wasm` | Size budget and reproducible build |
| `npm run contracts:quality` | Formatting, clippy and the wasm check, in that order |

To fix formatting, run `cargo fmt --manifest-path contracts/escrow/Cargo.toml`.

## Wasm size and digest

`npm run contracts:wasm` builds the release wasm twice, once here and once in a
copy in a temporary directory. It prints the size and SHA-256, and writes them to
`contracts/escrow/target/wasm-report.json`. It fails when:

- the two builds differ, or
- the size is over `budgetBytes` + `toleranceBytes` from `wasm-budget.json`.

The script never changes the budget. To raise it, edit `budgetBytes` and replace
`reason` with one line on why.

It builds offline. On a fresh machine, fetch the dependencies first:

```bash
cargo fetch --locked --manifest-path contracts/escrow/Cargo.toml
```

Compare digests only between builds with the same Rust version. File paths are
rewritten during the build, so the directory it runs in does not matter.
