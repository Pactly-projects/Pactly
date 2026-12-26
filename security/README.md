# Security checks

The `Security` workflow runs on every pull request, on pushes to `main` and
on a weekly schedule.

- `npm-audit` runs `npm audit --json` and applies the policy in
  `scripts/src/audit-policy.ts`. Runtime findings fail at **high**; dev-only
  findings are reported separately and fail at **critical**.
- `cargo-audit` runs `cargo audit` on `contracts/escrow/Cargo.lock` and
  `cargo deny check licenses` with `contracts/escrow/deny.toml`.
- `secret-scan` runs gitleaks with `.gitleaks.toml`, which allowlists only
  test fixtures, generated snapshots and documentation examples.

## Advisory allowlist

A finding with no available fix must be added to
`security/audit-allowlist.json` with an owner, a reason and an expiry date
(`YYYY-MM-DD`). Expired entries fail the check. Matching is by ecosystem,
package and advisory id (or `"*"` for a reviewed package-level exception).

The report is dated in the workflow summary on every run.
