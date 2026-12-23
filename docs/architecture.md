# Pactly Architecture & Sources of Truth

This document describes every runtime and contract component in Pactly and states which component is the **source of truth** for each piece of state.

## System Components

```mermaid
flowchart LR
  subgraph Client["Frontend (React + Vite)"]
    UI["Pages & Hooks<br/>frontend/src/"]
    PK["Passkey Kit / WebAuthn<br/>frontend/src/wallet/"]
  end

  subgraph Backend["Backend API & Workers (Node + Hono + SQLite)"]
    API["HTTP API<br/>backend/src/app.ts"]
    SVC["Domain Services<br/>backend/src/services/"]
    DB[("SQLite + Drizzle<br/>backend/src/db/")]
    RUNNER["Background Runner<br/>backend/src/runner.ts"]
    RECON["Trustless Work Reconciler<br/>backend/src/escrow/trustless-work/reconciler.ts"]
    WORKER["Soroban Event Worker<br/>backend/src/chain/event-worker.ts"]
    TW_CLIENT["Escrow Adapter<br/>backend/src/escrow/trustless-work/client.ts"]
    PAY["Classic Stellar Payments<br/>backend/src/payments/stellar.ts"]
    ANCHOR["Anchor Clients<br/>backend/src/anchor/"]
  end

  subgraph External["On-Chain & External Services"]
    TW_API["Trustless Work Core v2 API<br/>(per-booking single-release escrows)"]
    RPC["Soroban RPC / Stellar Testnet"]
    NATIVE["Pactly Escrow Contract<br/>contracts/escrow/ (pre-pivot)"]
    SEP["Stellar Anchor (SEP-1/6/10/12/38)<br/>tr-mock-anchor.fly.dev"]
  end

  UI --> PK
  UI -->|"HTTPS /api/* (Pactly JWT + passkey assertion)"| API
  API --> SVC
  SVC --> DB
  SVC --> TW_CLIENT
  SVC --> PAY
  SVC --> ANCHOR
  TW_CLIENT --> TW_API
  PAY --> RPC
  ANCHOR --> SEP
  RUNNER -->|"15s tick"| RECON
  RUNNER -->|"30s tick (expireHolds)"| DB
  RECON -->|"listEscrows({ contractIds })"| TW_API
  RECON --> DB
  WORKER -->|"getEvents(cursor)"| RPC
  WORKER --> DB
  TW_API --> RPC
  RPC --- NATIVE
```

### Component Responsibilities

| Component | Location | Role |
|---|---|---|
| **Frontend** | `frontend/src/` | React 19 + TanStack Query UI. Handles discovery, slot holding, TRY display (`<TryAmount>`), Passkey Kit / WebAuthn sign-in and money-action signing, booking polling (`GET /bookings/:id`), provider panel, and admin resolution UI. Never holds private keys or writes database state directly. |
| **HTTP API** | `backend/src/app.ts`, `backend/src/services/` | Hono server verifying Pactly JWTs (`requirePactlyAuth`), short-lived passkey assertions for money actions, rate limits (`backend/src/http/rateLimit.ts`), and business rules. Builds unsigned XDR transactions via `EscrowAdapter` or `payments/stellar.ts`, and relays caller-signed XDRs—**never** mutates `bookings.escrow_state` on submit (AD-1). |
| **Background Runner** | `backend/src/runner.ts` | Long-lived process loop started by `backend/src/index.ts` (and invoked on-demand via `runRunnerTicksOnce` on serverless Vercel). Runs two isolated, non-overlapping timers: `reconciler` (15 s) and `hold-expiry` (`expireHolds`, 30 s). |
| **Trustless Work Reconciler** | `backend/src/escrow/trustless-work/reconciler.ts` | Polls Trustless Work's read model **strictly by `bookings.escrow_contract_id`** (never by self-reported `engagementId`, preventing spoofed escrows), cross-checks roles/amount/trustline, derives lifecycle actions (`funded`, `completed`, `approved`, `disputed`, `released`, `resolved`), deduplicates in `escrow_processed_events`, updates `bookings.escrow_state`, and advances per-contract `escrow_reconciler_watermarks`. |
| **Soroban Event Worker** | `backend/src/chain/event-worker.ts` | Cursored, idempotent worker for the pre-pivot Pactly native Soroban contract (`contracts/escrow/`). Reads `getEvents` from Soroban RPC using `event_worker_state.cursor`, deduplicates `(booking_id, event_type)` in `processed_events`, and writes `bookings.escrow_state` atomically. Not active in the Trustless Work runtime loop unless wired against a deployed `ESCROW_CONTRACT_ID`. |
| **Escrow Contracts (Two Paths)** | Trustless Work Core v2 (runtime) vs `contracts/escrow/` (pre-pivot Soroban Rust contract) | **Active runtime path**: Trustless Work deploys one isolated `single-release` Soroban escrow contract per booking. **Pre-pivot native contract**: a single shared Soroban contract holding `DataKey::Booking(BookingId)` entries on chain. Both paths have materially different lifecycles—see [`docs/booking-lifecycle.md`](booking-lifecycle.md) and [`docs/contract.md`](contract.md). |
| **Stellar Anchors** | `backend/src/anchor/` (`stellar-toml.ts`, `sep10.ts`, `sep12.ts`, `sep38.ts`, `sep6-deposit.ts`, `sep6-withdraw.ts`, `usdc.ts`, `trustline.ts`) | Discovers SEP endpoints from `ANCHOR_HOME_DOMAIN`'s `stellar.toml`, caches anchor SEP-10 JWTs in `anchor_jwts` (never exposed to the browser), fetches indicative and firm SEP-38 TRY↔USDC quotes, opens/polls SEP-6 local-currency bank-transfer deposits and provider cash-outs, and checks USDC trustlines. |

---

## Source of Truth Matrix

Every piece of state in Pactly has **one** authoritative owner. Downstream caches or UI projections may read it, never forge it.

| State | Authoritative Owner | Storage / Location | Allowed Writer(s) | Notes & Invariants |
|---|---|---|---|---|
| **Deposit custody & on-chain escrow status** | Stellar ledger (Trustless Work escrow contract or `contracts/escrow/`) | On-chain Soroban contract state | Signed Stellar transactions submitted by client, provider, or Pactly dispute resolver | `submit` returning HTTP 200 is **not** proof of lock/release; only confirmed chain state is authoritative (AD-1). |
| **Mirrored `bookings.escrow_state`** (`null`, `locked`, `disputed`, `released`, `refunded`) | Chain mirror (derived from chain evidence) | `bookings.escrow_state` | **Only** `reconciler.ts` (Trustless Work path, via `updateEscrowStateIfNotTerminalSync`) or `event-worker.ts` (native contract path, via `updateEscrowStateSync`) | HTTP routes and `services/booking.ts` **never** write `escrow_state` directly (AD-1 / AD-3). Terminal states (`released`, `refunded`) cannot regress. |
| **Fine-grained escrow milestones** (`funded`, `completed`, `approved`, `disputed`, `released`, `resolved`) | Trustless Work reconciler | `escrow_processed_events` + `escrow_reconciler_watermarks` | `reconciler.ts` | Deduped by `(contract_id, lifecycle_action)` inside the same SQLite transaction as the `escrow_state` update. |
| **Off-chain booking hold & slot reservation** (`hold_expires_at`, `declined_at`, `hold_released_at`, `hold_release_reason`) | Backend API & Runner | `bookings` (`slot_id`, `hold_expires_at`, ...) | `services/booking.ts` (`holdSlot`, `cancelHold`, `declineHold`), `services/availability.ts` (date closure), `runner.ts` (`expireHolds`) | Exists **only off chain** (AD-13). 10-minute initial hold; extended by 10 minutes on deploy submit. Capped at **`MAX_PENDING_HOLDS_PER_WALLET = 3`** active holds per client (`countPendingHoldsForWallet`, `TooManyHoldsError`). Expired hold rows are kept for audit while freeing the slot. |
| **Frozen booking prices** (`deposit_amount`, `balance_amount`, `token_address`, `cancel_deadline`) | Backend API (snapshotted at hold time) | `bookings` | `services/booking.ts` (`holdSlot`) | Snapshotted from `provider_profiles` when the hold is created and **never recomputed** if the shop later edits its price or deposit rate (existing bookings keep their original amounts; only new bookings see rule edits). |
| **Off-chain remainder balance** (`bookings.balance_state`: `unpaid`, `paid_platform`, `paid_cash`) | Backend API (verified against Stellar RPC for `paid_platform`) | `bookings.balance_state`, `balance_payment_tx_hash`, `in_person_balance_*` | `services/booking.ts` (`markBalancePaidPlatform` after `getTransaction` returns `SUCCESS`, or `markBalancePaidCashIfUnpaid`) | Completely independent of `escrow_state` (AD-3). Never touches Trustless Work or `contracts/escrow/`. |
| **Dispute opening & admin resolution intent** | Backend API | `escrow_dispute_openings`, `escrow_dispute_resolutions`, `admin_decision_audit` | `services/booking.ts` (`submitSignedTransaction` records opening on relayed dispute tx; `resolveBookingDispute` records admin outcome + `tx_hash`) | The Trustless Work read model reports *that* a dispute resolved (`dispute.resolved = true`), not *who* received the funds; the reconciler joins `escrow_dispute_resolutions.outcome` to map `resolved` to `refunded` vs `released`. |
| **Short-deposit guard before lock** | Backend API + Anchor / Stellar horizon | `bookings.anchor_deposit_id`, `bookings.token_address`, `bookings.deposit_amount` | Verified by `services/booking.ts` (`lockDeposit`) | Refuses lock (`ShortDepositError`) if no anchor transfer exists or credited USDC for `booking.tokenAddress` is less than `booking.depositAmount`. Also refuses lock/fund if slot start time is already in the past (`SlotInPastError` -> `409 SLOT_IN_PAST`). |
| **Provider availability, weekly breaks & closed dates** | Backend API | `availability_slots`, `provider_breaks`, `provider_closed_dates` | `services/availability.ts`, `services/profile.ts` | Concrete UTC epoch-second slots; weekly recurring ranges reject overlapping time windows on the same weekday; closing a date releases unpaid holds (`hold_release_reason = 'shop-closed-date'`) without touching locked bookings. |
| **Provider trust counters** (`verified_session_count`, `provider_cancellation_count`) | Reconciler / Event Worker / Booking Service | `provider_profiles`, guarded by once-only markers `bookings.verified_session_counted_at` & `bookings.provider_cancellation_counted_at` | `reconciler.ts`, `event-worker.ts`, `services/booking.ts` | `verified_session_count` increments **only** on a confirmed happy-path `released` (never `forfeited` or dispute resolution). `provider_cancellation_count` increments **only** on `provider-cancel` / `cancelled` (never client cancel or refund). |
| **Passkey identities & custodial Stellar keys** | Backend API | `users`, `passkey_credentials`, `webauthn_challenges` | `auth/passkey.ts`, `auth/passkeyKit.ts`, `custodial/keys.ts` | Custodial seeds are encrypted at rest with AES-256-GCM (`PACTLY_CUSTODIAL_ENCRYPTION_KEY`), never returned by any route. |
| **Anchor auth & fiat rail state** | Stellar Anchor (mirrored in SQLite) | `anchor_jwts`, `bookings.anchor_deposit_*`, `cash_outs` | `services/auth.ts`, `services/localDeposit.ts`, `services/cashOut.ts` | Anchor SEP-10 JWTs stay strictly server-side (AD-5). |

## Related Documentation

- [Booking Lifecycle & Escrow Paths](booking-lifecycle.md) — Mermaid state and sequence diagrams (verified against code by `backend/test/docs-diagrams.test.ts`).
- [Money, Units & Rounding](money.md) — AD-7 smallest-unit representation, deposit/balance split, and conversion boundaries.
- [Pactly Escrow Contract Reference](contract.md) — Every entry point, signer, error code, and event of `contracts/escrow/`.
- [Project Summary](PROJECT-SUMMARY.md) — Product overview and demo context.
