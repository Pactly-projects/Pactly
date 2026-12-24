# Contributing to Pactly

Thank you for helping improve Pactly. Keep changes small, focused and easy to
review.

## Branch names

Use a short, descriptive branch name:

- `feat/<short-topic>` for a new feature
- `fix/<issue-number>-<short-topic>` for a bug fix
- `docs/<short-topic>` for documentation only
- `chore/<short-topic>` for maintenance

Start from the latest `main`.

## Commit messages

Use imperative mood and a short subject line (72 characters or less). Add a
body when the reason for the change is not obvious. One logical change per
commit is ideal.

```
fix(booking): refuse a hold on a closed date

The slot list already hides closed dates. The direct hold route now checks
the same rule so a stale link cannot book a closed day.
```

## Running the checks

Run the checks for the workspace you changed:

```bash
npm run -w backend typecheck
npm run -w backend test
npm run -w backend build

npm run -w frontend typecheck
npm run -w frontend test
npm run -w frontend build

npm run -w scripts typecheck
npm run -w scripts test

npm run contracts:test -- --locked
npm run contracts:build -- --locked
```

From the repository root, `npm run build` builds all workspaces. CI runs the
same commands.

## Keeping a change focused

- Link the issue in the pull request description.
- Touch one area when possible (contract, backend, frontend, scripts or docs).
- Do not mix formatting-only edits with behaviour changes.
- Add or update tests for changed behaviour.
- Update `.env.example` when you add or rename a variable in
  `backend/src/config.ts`. The environment parity check (`npm run -w scripts
  check:env`, also run by the scripts tests) fails if the two files disagree.
- Keep secrets, real keys and personal data out of commits.

## Generated files

Generated files are marked in `.gitattributes` so reviewers can collapse them.
If you change a generated file, regenerate it with its normal command and
commit the result in the same change. Do not edit generated files by hand.
Contract test snapshots under `contracts/escrow/test_snapshots` are generated
by `npm run contracts:test`; regenerate and commit them when contract behaviour
changes intentionally.

## Adding a dependency

1. Open an issue or explain in the pull request why the dependency is needed.
2. Add it to the right workspace manifest with a pinned or narrow version.
3. Regenerate the lockfile with `npm install` and commit the matching
   `package.json` and `package-lock.json` change together. A lockfile change
   without a manifest change fails CI.
4. Install scripts are blocked by default. To allow one, add the package name
   to `allowScripts` in the root `package.json` and say why in the pull
   request. An unlisted package with an install script fails CI.
5. For the contract crate, edit `contracts/escrow/Cargo.toml`, run
   `cargo update` only for the new crate, and commit `Cargo.lock`.

## Reading security reports

The security workflow runs npm advisory audits, `cargo audit` and
`cargo deny` on a schedule and on pull requests. The npm threshold is `high`
for runtime dependencies; dev-only findings are reported separately and fail
only at `critical`. Reports are dated in the workflow summary.

A finding with no available fix must be added to
`security/audit-allowlist.json` with an owner, a reason and an expiry date.
Expired entries fail the check. Do not ignore a finding permanently. Cargo
new entries set `"ecosystem": "cargo"` and use the `RUSTSEC-…` identifier.
See `security/README.md` for the exact rules. For the contract crate, the
licence allow list is `contracts/escrow/deny.toml`.

Any workflow that runs a container image must pin it by digest
(`image: name@sha256:...`); the current workflows use no container jobs.
