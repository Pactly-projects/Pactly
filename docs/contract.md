# Pactly Native Soroban Escrow Contract Reference

This document is the complete reference for the Rust Soroban contract in `contracts/escrow/src/` (`lib.rs`, `types.rs`, `storage.rs`, `error.rs`, `events.rs`).

> **Runtime note:** The active Pactly deployment uses per-booking Trustless Work Core v2 escrows rather than this contract (see [`docs/booking-lifecycle.md`](booking-lifecycle.md) for the exact behavioural differences). Every entry point, signer, error discriminant, and event below is verified directly against `contracts/escrow/src/` by `backend/test/docs-diagrams.test.ts`.

---

## 1. Storage Model & TTL Policy (`storage.rs`, `types.rs`)

### On-Chain Types (`types.rs`)
- `BookingId`: `BytesN<16>` (16-byte off-chain ULID, used as the storage key).
- `BookingState`: `Locked = 0`, `Released = 1`, `Refunded = 2` (`Released` and `Refunded` are terminal; there is **no** on-chain `Disputed` state).
- `Booking`: `{ professional: Address, client: Address, token: Address, amount: i128, cancel_deadline: u64, state: BookingState }`.

### Persistent Storage Keys (`DataKey`)
| Key | Value | Written by |
|---|---|---|
| `DataKey::Admin` | `Address` | `initialize`, `accept_admin` |
| `DataKey::PendingAdmin` | `Address` | `propose_admin` (cleared by `accept_admin` / `cancel_admin_proposal`) |
| `DataKey::Paused` | `bool` (defaults `false` when unset) | `set_paused` |
| `DataKey::Booking(BookingId)` | `Booking` | `create_booking`, `release`, `cancel_by_professional`, `cancel_by_client`, `claim_no_show` |

### TTL & Deadline Bounds (`storage.rs`, `lib.rs`)
- `LEDGER_CLOSE_SECONDS = 5`
- `DAY_IN_LEDGERS = 17_280` (`86_400 / 5`)
- `BUMP_LEDGERS = 120 * DAY_IN_LEDGERS` (`2_073_600` ledgers, ~120 days)
- `BUMP_THRESHOLD_LEDGERS = 119 * DAY_IN_LEDGERS` (`BUMP_LEDGERS - DAY_IN_LEDGERS`)
- `SETTLEMENT_MARGIN_SECONDS = 30 * 86_400` (30-day post-deadline grace window so `claim_no_show` / late `cancel_by_client` never hit an archived booking)
- `MAX_DEADLINE_AHEAD_SECONDS = BUMP_LEDGERS * LEDGER_CLOSE_SECONDS - SETTLEMENT_MARGIN_SECONDS` (~90 days ahead of current ledger timestamp)
- Only write helpers bump TTL; read-only view functions never mutate ledger TTL.

---

## 2. Contract Entry Points (`lib.rs`)

All 13 `#[contractimpl]` entry points on `EscrowContract`:

| Entry Point | Required Signer (`require_auth`) | State / Token Effects | Possible Errors | Events Emitted |
|---|---|---|---|---|
| `initialize(env, admin: Address) -> Result<(), Error>` | `admin` | Sets `DataKey::Admin` once. | `AlreadyInitialized` | None |
| `get_admin(env) -> Result<Address, Error>` | None (read-only) | Returns stored `DataKey::Admin`. | `NotInitialized` | None |
| `propose_admin(env, new_admin: Address) -> Result<(), Error>` | Current `admin` | Sets/replaces `DataKey::PendingAdmin`. Rejects current admin or contract address. | `NotInitialized`, `InvalidAdmin` | `AdminProposed` |
| `accept_admin(env) -> Result<(), Error>` | Stored `pending_admin` | Moves `PendingAdmin` into `Admin` and removes `PendingAdmin`. | `NoPendingAdmin`, `NotInitialized` | `AdminAccepted` |
| `cancel_admin_proposal(env) -> Result<(), Error>` | Current `admin` | Removes `DataKey::PendingAdmin`. | `NotInitialized`, `NoPendingAdmin` | `AdminCancelled` |
| `get_pending_admin(env) -> Option<Address>` | None (read-only) | Returns `DataKey::PendingAdmin` if set. | None | None |
| `set_paused(env, paused: bool) -> Result<(), Error>` | Current `admin` | Updates `DataKey::Paused` only when value changes (repeating same value is a no-op with no event). | `NotInitialized` | `PauseChanged` (only on change) |
| `is_paused(env) -> bool` | None (read-only) | Returns whether new bookings are paused (`false` when unset). | None | None |
| `create_booking(env, booking_id, professional, client, token, amount, cancel_deadline) -> Result<(), Error>` | `client` | Transfers `amount` from `client` to contract via `TokenClient::transfer`; writes `Booking` with `BookingState::Locked`. | `NotInitialized`, `Paused`, `InvalidAmount`, `InvalidDeadline`, `InvalidParties`, `BookingExists` | `Locked` |
| `release(env, booking_id) -> Result<(), Error>` | `booking.client` | Transfers full `booking.amount` from contract to `booking.professional`; sets `BookingState::Released`. No fee, no split. | `BookingNotFound`, `InvalidState` | `Released` |
| `cancel_by_professional(env, booking_id) -> Result<(), Error>` | `booking.professional` | Transfers full `booking.amount` from contract to `booking.client`; sets `BookingState::Refunded`. Ignores `cancel_deadline`. | `BookingNotFound`, `InvalidState` | `Cancelled` |
| `cancel_by_client(env, booking_id) -> Result<(), Error>` | `booking.client` | If `now <= cancel_deadline`: refunds `booking.client` (`Refunded`). If `now > cancel_deadline`: pays `booking.professional` (`Released`). | `BookingNotFound`, `InvalidState` | `Refunded` (on time) or `Forfeited` (late) |
| `claim_no_show(env, booking_id) -> Result<(), Error>` | `booking.professional` | Requires `now > cancel_deadline`. Transfers full `booking.amount` to `booking.professional`; sets `BookingState::Released`. | `BookingNotFound`, `InvalidState`, `TooEarly` | `Forfeited` |

---

## 3. Contract Errors (`error.rs`)

Discriminants are explicit and stable (`#[repr(u32)]`). Code `10` is deliberately skipped so Stellar Asset Contract `BalanceError (10)` is never decoded as an escrow contract error.

| Variant | Code (`u32`) | Meaning |
|---|---|---|
| `AlreadyInitialized` | `1` | `initialize` was called when `DataKey::Admin` already exists. |
| `NotInitialized` | `2` | Called before `initialize` has run. |
| `BookingExists` | `3` | `create_booking` called with a `booking_id` already stored. |
| `BookingNotFound` | `4` | No `Booking` exists under the supplied `booking_id`. |
| `InvalidAmount` | `5` | `amount <= 0` in `create_booking`. |
| `InvalidState` | `6` | Booking is not `BookingState::Locked` (already `Released` or `Refunded`). |
| `InvalidDeadline` | `7` | `cancel_deadline <= now` or `cancel_deadline > now + MAX_DEADLINE_AHEAD_SECONDS`. |
| `InvalidParties` | `8` | `professional == client` or `professional == current_contract_address()`. |
| `TooEarly` | `9` | `claim_no_show` called while `now <= cancel_deadline`. |
| `NoPendingAdmin` | `100` | `accept_admin` or `cancel_admin_proposal` called with no pending proposal. |
| `InvalidAdmin` | `101` | `propose_admin` named the current admin or the contract itself. |
| `Paused` | `102` | `create_booking` called while `DataKey::Paused == true`. |

---

## 4. Contract Events (`events.rs`)

All money events share a fixed wire shape: topics `("<name>", booking_id)` and single-value data `amount: i128`. Events are published **only after** the token transfer and storage write succeed.

| Event Struct | Topic(s) | Payload Data | Emitted By | Off-Chain Effect (`backend/src/chain/event-worker.ts`) |
|---|---|---|---|---|
| `AdminProposed` | `("admin_proposed", admin)` | `new_admin: Address` | `propose_admin` | Ignored by money event worker (`decodeEvent` drops non-money topics). |
| `AdminAccepted` | `("admin_accepted", old_admin)` | `new_admin: Address` | `accept_admin` | Ignored by money event worker. |
| `AdminCancelled` | `("admin_cancelled", admin)` | `proposed_admin: Address` | `cancel_admin_proposal` | Ignored by money event worker. |
| `PauseChanged` | `("pause_changed", admin)` | `paused: bool` | `set_paused` (when toggled) | Ignored by money event worker. |
| `Locked` | `("locked", booking_id)` | `amount: i128` | `create_booking` | Sets `bookings.escrow_state = "locked"`, records `(booking_id, "locked")` in `processed_events`. |
| `Released` | `("released", booking_id)` | `amount: i128` | `release` | Sets `bookings.escrow_state = "released"`, increments `provider_profiles.verified_session_count` once. |
| `Refunded` | `("refunded", booking_id)` | `amount: i128` | `cancel_by_client` (`now <= cancel_deadline`) | Sets `bookings.escrow_state = "refunded"`. Does not affect provider cancellation count. |
| `Cancelled` | `("cancelled", booking_id)` | `amount: i128` | `cancel_by_professional` | Sets `bookings.escrow_state = "refunded"`. Distinct event name allows provider cancellation counting. |
| `Forfeited` | `("forfeited", booking_id)` | `amount: i128` | `cancel_by_client` (`now > cancel_deadline`), `claim_no_show` | Sets `bookings.escrow_state = "released"`. Deliberately does **not** increment `verified_session_count`. |
