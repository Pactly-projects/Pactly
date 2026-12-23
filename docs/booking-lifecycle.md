# Booking Lifecycle & Both Escrow Paths

Pactly manages every booking through **three independent state machines**:

1. **Booking hold** (off-chain slot reservation before a deposit is locked on chain)
2. **Escrow state** (`bookings.escrow_state`, mirrored from on-chain evidence only)
3. **Balance state** (`bookings.balance_state`, off-chain remainder payment independent of escrow)

> **Automated consistency check:** The three Mermaid state diagrams below are parsed directly by `backend/test/docs-diagrams.test.ts` and verified against `ESCROW_STATES`, `BALANCE_STATES`, and `backend/src/services/bookingTransitions.ts`. Adding or changing a state in code without updating these diagrams fails the backend test suite.

---

## 1. State Diagrams

### 1.1 Booking Hold States (Pre-Lock — Off-Chain Only)

Every state before `locked` (`held`, `hold_expired`, `hold_cancelled`, `hold_declined`, `hold_released_shop_closed`) exists **only off chain** in SQLite (`bookings.hold_expires_at`, `declined_at`, `hold_released_at`, `hold_release_reason`) and has no on-chain representation. A client may hold at most 3 open holds at once (`MAX_PENDING_HOLDS_PER_WALLET = 3`). Expired, cancelled, declined, and released hold rows are retained for audit while immediately freeing the `availability_slots` row.

<!-- diagram:hold-states -->
```mermaid
stateDiagram-v2
    [*] --> held : holdSlot (off-chain, 10m TTL)
    held --> locked : on-chain deposit observed (reconciler / event-worker)
    held --> hold_expired : hold_expires_at elapsed (off-chain runner)
    held --> hold_cancelled : client cancels hold (off-chain)
    held --> hold_declined : shop declines hold (off-chain)
    held --> hold_released_shop_closed : shop closes date (off-chain)

    note right of held
      Off-chain only (escrow_state IS NULL).
      deploySubmittedAt extends TTL by 10m.
    end note
    note right of hold_expired
      Off-chain only. Row kept; slot freed.
    end note
```

### 1.2 Escrow State (`bookings.escrow_state`)

`unfunded` represents `bookings.escrow_state IS NULL` (an off-chain hold before the first on-chain deposit event lands). `released` and `refunded` are **terminal** states—`updateEscrowStateIfNotTerminalSync` refuses any regression once terminal.

> **Important difference between the two escrow paths:**
> - **Trustless Work path (runtime):** `bookings.escrow_state` stays `"locked"` across `funded`, `completed`, `approved`, and `disputed` (see `escrowStateForLifecycleAction` in `backend/src/escrow/trustless-work/reconciler.ts`), while finer milestones and disputes are recorded in `escrow_processed_events` and `escrow_dispute_openings`. Resolving a dispute joins `escrow_dispute_resolutions.outcome` to transition to `released` (`pay-provider`) or `refunded` (`refund-client`).
> - **Pactly native contract path (`contracts/escrow/`):** Has **no** `disputed` state on chain (`BookingState` is `Locked`, `Released`, or `Refunded`). `event-worker.ts` maps `locked -> locked`, `released`/`forfeited -> released`, and `refunded`/`cancelled -> refunded`.

<!-- diagram:escrow-states -->
```mermaid
stateDiagram-v2
    [*] --> unfunded : booking row created (off-chain hold)
    unfunded --> locked : funded / locked event on chain
    locked --> disputed : dispute opened (schema state; TW keeps locked + dispute row)
    locked --> released : released / forfeited / resolve(pay-provider)
    locked --> refunded : refunded / cancelled / resolve(refund-client)
    disputed --> released : resolve(pay-provider)
    disputed --> refunded : resolve(refund-client)
    released --> [*]
    refunded --> [*]
```

### 1.3 Balance State (`bookings.balance_state`)

The remainder of the session price (`balance_amount = price_amount - deposit_amount`) is settled completely independently of `escrow_state` (AD-3). Neither Trustless Work nor `contracts/escrow/` ever touches `balance_state`.

<!-- diagram:balance-states -->
```mermaid
stateDiagram-v2
    [*] --> unpaid : holdSlot snapshots balance_amount
    unpaid --> paid_platform : classic Stellar USDC payment SUCCESS (getTransaction)
    unpaid --> paid_cash : shop marks settled in person
    paid_platform --> [*]
    paid_cash --> [*]
```

---

## 2. How the Two Escrow Paths Differ

Behaviour that differs between the active **Trustless Work Core v2** path and the pre-pivot **Pactly native Soroban contract** (`contracts/escrow/`) must never be averaged:

| Dimension | Path A: Trustless Work Core v2 (Active Runtime) | Path B: Pactly Native Contract (`contracts/escrow/`) |
|---|---|---|
| **Contract topology** | One newly deployed `single-release` Soroban escrow contract (`C…`) per booking, persisted to `bookings.escrow_contract_id` and `escrow_contract_deployments`. | One shared Soroban contract (`ESCROW_CONTRACT_ID`) storing `DataKey::Booking(BytesN<16>)` entries. |
| **Lock & Fund** | **Two separate on-chain transactions:** `deploy` (unsigned XDR from TW API, relayed via `submit`, sets `deploy_submitted_at`) followed by `fund` (client transfers USDC into the deployed escrow, relayed via `submit`). | **One atomic transaction:** `create_booking` (client authorizes token transfer + creates `BookingState::Locked` in one call). |
| **Role map** | `approvers: [client]`, `serviceProviders: [provider]`, `releaseSigners: [provider]`, `receiver: provider`, `platform / disputeResolvers / admin: TRUSTLESS_WORK_PLATFORM_ADDRESS`. | `client`, `professional`, `admin` (contract-level pause & admin transfer only—admin **cannot** move or resolve booking funds). |
| **Happy-path settlement** | **Three signed steps:** provider calls `complete` (`changeMilestoneStatus`), client calls `approve` (`approveMilestones`), provider self-claims via `release` (`releaseFunds`). | **One signed step:** client calls `release(booking_id)` directly; no `complete` or `approve` step exists. |
| **Cancellation & no-show** | **Never automatic on deadline (AC7).** Client or provider opens a dispute (`startDispute`) with a role-scoped `DISPUTE_REASONS` value; Pactly's admin/dispute-resolver explicitly builds & signs `resolveDispute` (`refund-client` or `pay-provider`). | **Clock-enforced on chain, no disputes:** `cancel_by_professional` always refunds client; `cancel_by_client` checks `now <= cancel_deadline` (refund vs forfeit); `claim_no_show` requires `now > cancel_deadline` (forfeit). |
| **Dispute reasons** | Five role-scoped reasons (`DISPUTE_REASONS`): client (`client-cancel`, `provider-no-show`, `disagreement`); provider (`provider-cancel`, `client-no-show`, `disagreement`). Policy suggests an outcome except for `disagreement` (`suggested_outcome = null`). | Not supported on chain (no `dispute` or `resolve` entry points). |
| **Chain indexing** | `reconciler.ts` polls `listEscrows({ contractIds })` for known `bookings.escrow_contract_id` rows, verifies roles/amount/trustline, and derives lifecycle transitions (`funded`, `completed`, `approved`, `disputed`, `released`, `resolved`). | `event-worker.ts` polls Soroban RPC `getEvents(cursor)` for the 5 money events (`locked`, `released`, `refunded`, `cancelled`, `forfeited`). |
| **Trust assumption** | Pactly's `TRUSTLESS_WORK_PLATFORM_ADDRESS` holds `platform`, `disputeResolvers`, and `admin` roles on every deployed escrow (explicitly documented as a trust assumption, not trustless). | Contract `admin` can only pause new bookings (`set_paused`) and transfer admin; it has no custody or dispute-resolution power over existing deposits. |
| **Amount format at boundary** | Trustless Work API uses human-decimal USDC `number`s on writes and decimal strings on reads (`toHumanAmount` / `humanDecimalToSmallestUnits`, 7 decimals). | Native contract takes and emits `i128` smallest units directly (no scaling). |

---

## 3. Sequence Diagrams — Path A: Trustless Work Core v2 (Active Runtime)

### 3.1 Hold, Anchor Deposit, Lock & Fund

```mermaid
sequenceDiagram
    actor Client
    participant UI as Frontend
    participant API as Backend API
    participant DB as SQLite
    participant Anchor as Stellar Anchor (SEP-10/12/38/6)
    participant TW as Trustless Work API
    participant Recon as Reconciler (Runner)

    Note over Client,DB: Step 1: Off-chain Hold (slot reserved for 10 min; max 3 open holds/client)
    Client->>UI: Pick open slot
    UI->>API: POST /bookings/hold { providerId, slotStartsAt }
    API->>DB: insertBookingHoldIfSlotFree (snapshots depositAmount & balanceAmount, hold_expires_at = now + 600)
    API-->>UI: 201 { bookingId, holdExpiresAt, deposit, balance }

    Note over Client,Anchor: Step 2: Optional TRY local deposit rail (SEP-6)
    UI->>API: POST /bookings/:id/local-deposit/open
    API->>Anchor: SEP-38 quote + SEP-6 deposit (server-side SEP-10 JWT)
    Anchor-->>API: Bank transfer instructions + anchorDepositId
    API->>DB: Save anchor_deposit_* & anchor_quote_id
    Client->>Anchor: Sends TRY bank transfer -> Anchor credits USDC to client wallet

    Note over Client,TW: Step 3: Lock (Deploy Escrow Contract)
    Client->>UI: Tap "Lock with Pactly" (+ Passkey assertion)
    UI->>API: POST /bookings/:id/lock
    API->>DB: Verify slot not in past, hold not expired, short-deposit check (#48), claimEscrowLock
    API->>TW: deployEscrow(single-release, 1 milestone, roles, human USDC amount)
    TW-->>API: { contractId, unsignedXdr, txHash }
    API->>DB: Persist escrow_contract_id, escrow_deploy_xdr, escrow_deploy_tx_hash, escrow_contract_deployments
    API-->>UI: { contractId, unsignedXdr, txHash }
    Client->>UI: Sign deploy XDR with Passkey/wallet
    UI->>API: POST /bookings/:id/submit { signedXdr }
    API->>API: Verify txHash matches escrow_deploy_tx_hash
    API->>TW: POST /stellar/send-transaction
    API->>DB: Set deploy_submitted_at, extend hold_expires_at (+10m)

    Note over Client,Recon: Step 4: Fund Escrow Contract
    UI->>API: POST /bookings/:id/fund
    API->>TW: fundEscrow({ contractId, signer: client, amount })
    TW-->>API: { unsignedXdr, txHash }
    API->>DB: Save escrow_fund_tx_hash
    API-->>UI: { unsignedXdr, txHash }
    Client->>UI: Sign fund XDR
    UI->>API: POST /bookings/:id/submit { signedXdr }
    API->>TW: POST /stellar/send-transaction
    Note over API,DB: escrow_state is NOT written on submit (AD-1)

    loop Every 15s (or POST /bookings/:id/reconcile)
        Recon->>TW: listEscrows({ contractIds })
        TW-->>Recon: EscrowSummary (status=active, balance >= deposit)
        Recon->>Recon: checkEscrowMatchesBooking + deriveEscrowLifecycle -> "funded"
        Recon->>DB: Tx: insert escrow_processed_events(funded) + escrow_state = "locked" + advance watermark
    end
```

### 3.2 Complete, Approve & Release (Happy Path)

```mermaid
sequenceDiagram
    actor Provider as Shop (Provider)
    actor Client
    participant API as Backend API
    participant DB as SQLite
    participant TW as Trustless Work API
    participant Recon as Reconciler

    Note over Provider,Recon: Step 5: Complete (Provider marks appointment done)
    Provider->>API: POST /bookings/:id/complete
    API->>TW: changeMilestoneStatus(milestone 0 -> "completed", signer: provider)
    TW-->>API: { unsignedXdr, txHash }
    API->>DB: Save escrow_complete_tx_hash
    Provider->>API: POST /bookings/:id/submit { signedXdr }
    API->>TW: sendTransaction(signedXdr)
    API->>DB: Set escrow_complete_submitted_at
    Recon->>TW: listEscrows -> milestone.status == "completed"
    Recon->>DB: Record escrow_processed_events(completed); escrow_state remains "locked"

    Note over Client,Recon: Step 6: Approve (Client approves milestone 0)
    Client->>API: POST /bookings/:id/approve
    API->>TW: approveMilestones(milestone 0, signer: client)
    TW-->>API: { unsignedXdr, txHash }
    API->>DB: Save escrow_approve_tx_hash
    Client->>API: POST /bookings/:id/submit { signedXdr }
    API->>TW: sendTransaction(signedXdr)
    API->>DB: Set escrow_approve_submitted_at
    Recon->>TW: listEscrows -> milestone approvals >= 1
    Recon->>DB: Record escrow_processed_events(approved); escrow_state remains "locked"

    Note over Provider,Recon: Step 7: Release (Provider self-claims deposit)
    Provider->>API: POST /bookings/:id/release
    API->>TW: releaseFunds(signer: provider)
    TW-->>API: { unsignedXdr, txHash }
    API->>DB: Save escrow_release_tx_hash
    Provider->>API: POST /bookings/:id/submit { signedXdr }
    API->>TW: sendTransaction(signedXdr)
    API->>DB: Set escrow_release_submitted_at
    Recon->>TW: listEscrows -> status == "released" / snapshot.released == true
    Recon->>DB: Tx: insert escrow_processed_events(released) + escrow_state = "released" + verified_session_count += 1
```

### 3.3 Dispute & Resolve (Cancellation / No-Show / Disagreement)

```mermaid
sequenceDiagram
    actor Party as Client or Provider
    actor Admin as Pactly Admin (Dispute Resolver)
    participant API as Backend API
    participant DB as SQLite
    participant TW as Trustless Work API
    participant Recon as Reconciler

    Note over Party,Recon: Step 8: Open Dispute (role-scoped DISPUTE_REASONS)
    Party->>API: POST /bookings/:id/dispute { reason, note?, evidenceHash? }
    API->>API: Validate role whitelist (client: client-cancel/provider-no-show/disagreement; provider: provider-cancel/client-no-show/disagreement)
    API->>TW: startDispute({ contractId, signer: party })
    TW-->>API: { unsignedXdr, txHash }
    API->>DB: Save escrow_dispute_tx_hash + pending_dispute_* (last builder wins)
    Party->>API: POST /bookings/:id/submit { signedXdr }
    API->>TW: sendTransaction(signedXdr)
    API->>DB: Insert escrow_dispute_openings (with suggested_outcome; null for disagreement); if provider-cancel increment provider_cancellation_count once
    Recon->>TW: listEscrows -> snapshot.dispute.isDisputed == true
    Recon->>DB: Record escrow_processed_events(disputed); escrow_state remains "locked"

    Note over Admin,Recon: Step 9: Admin Resolve (explicit decision, never automatic)
    Admin->>API: POST /admin/bookings/:id/resolve { outcome: "refund-client" | "pay-provider" }
    API->>API: Verify wallet in PACTLY_ADMIN_WALLETS AND equals TRUSTLESS_WORK_PLATFORM_ADDRESS
    API->>TW: resolveDispute({ contractId, distributions: [{ address, amount: booking.depositAmount }] })
    TW-->>API: { unsignedXdr, txHash }
    API->>DB: Tx: insert escrow_dispute_resolutions(outcome, txHash) + admin_decision_audit + escrow_resolve_tx_hash
    Admin->>API: POST /bookings/:id/submit { signedXdr }
    API->>TW: sendTransaction(signedXdr)
    API->>DB: Set escrow_resolve_submitted_at
    Recon->>TW: listEscrows -> snapshot.dispute.resolved == true
    Recon->>DB: Read escrow_dispute_resolutions.outcome -> map "refund-client" to "refunded" or "pay-provider" to "released"
    Recon->>DB: Tx: insert escrow_processed_events(resolved) + update bookings.escrow_state (verified_session_count NOT incremented)
```

---

## 4. Sequence Diagrams — Path B: Pactly Native Soroban Contract (`contracts/escrow/`)

The pre-pivot native contract does **not** use Trustless Work, has **no** separate `deploy` / `fund` / `complete` / `approve` / `dispute` / `resolve` calls, and enforces cancellation deadlines directly on chain.

```mermaid
sequenceDiagram
    actor Client
    actor Provider as Professional
    participant API as Backend API
    participant Contract as contracts/escrow (Soroban)
    participant Worker as Soroban Event Worker
    participant DB as SQLite

    Note over Client,DB: Hold (off-chain, identical to Path A) -> Lock & Fund (single on-chain call)
    Client->>API: POST /bookings/hold (off-chain 10m hold)
    Client->>Contract: create_booking(booking_id, professional, client, token, amount, cancel_deadline) [client auth]
    Contract->>Contract: TokenClient.transfer(client -> contract, amount), store BookingState::Locked
    Contract-->>Worker: Emit ("locked", booking_id) => amount
    Worker->>DB: Tx: insert processed_events(locked) + escrow_state = "locked"

    alt Happy path: Client releases deposit (no complete/approve step)
        Client->>Contract: release(booking_id) [client auth]
        Contract->>Contract: transfer(contract -> professional), state = Released
        Contract-->>Worker: Emit ("released", booking_id) => amount
        Worker->>DB: Tx: processed_events(released) + escrow_state = "released" + verified_session_count += 1
    else Provider cancels (any time, ignores cancel_deadline)
        Provider->>Contract: cancel_by_professional(booking_id) [professional auth]
        Contract->>Contract: transfer(contract -> client), state = Refunded
        Contract-->>Worker: Emit ("cancelled", booking_id) => amount
        Worker->>DB: Tx: processed_events(cancelled) + escrow_state = "refunded"
    else Client cancels on or before cancel_deadline (now <= cancel_deadline)
        Client->>Contract: cancel_by_client(booking_id) [client auth]
        Contract->>Contract: transfer(contract -> client), state = Refunded
        Contract-->>Worker: Emit ("refunded", booking_id) => amount
        Worker->>DB: Tx: processed_events(refunded) + escrow_state = "refunded"
    else Client cancels late (now > cancel_deadline) OR Provider claims no-show (now > cancel_deadline)
        Note over Client,Provider: cancel_by_client (late) or claim_no_show [professional auth]
        Contract->>Contract: transfer(contract -> professional), state = Released
        Contract-->>Worker: Emit ("forfeited", booking_id) => amount
        Worker->>DB: Tx: processed_events(forfeited) + escrow_state = "released" (verified_session_count NOT incremented)
    end
```

---

## 5. Tracing One Booking End-to-End on Testnet (Reviewer Walkthrough)

To verify this lifecycle live on Stellar testnet (Trustless Work path):

1. **Hold:** Sign in on the frontend (`/discover` -> pick an approved shop -> select an open slot) -> triggers `POST /bookings/hold`. Confirm a row appears in `bookings` with `escrow_state = NULL` and `hold_expires_at = now + 600`.
2. **Local deposit (if funding via TRY):** Trigger `POST /bookings/:id/local-deposit/open`, complete/simulate the sandbox anchor transfer, and confirm `bookings.anchor_deposit_status = 'completed'`.
3. **Lock (Deploy):** Trigger `POST /bookings/:id/lock`, sign the returned deploy XDR, and relay via `POST /bookings/:id/submit`. Confirm `bookings.escrow_contract_id` and `bookings.deploy_submitted_at` are set while `bookings.escrow_state` is still `NULL`.
4. **Fund:** Trigger `POST /bookings/:id/fund`, sign the fund XDR, and relay via `POST /bookings/:id/submit`. Wait for the 15 s reconciler tick (or call `POST /bookings/:id/reconcile`). Confirm `escrow_processed_events` has `(contract_id, 'funded')` and `bookings.escrow_state = 'locked'`.
5. **Balance (optional, independent of escrow):** Pay remainder via `POST /bookings/:id/balance/build` + `submit` (`balance_state = 'paid_platform'` after `getTransaction` returns `SUCCESS`) or mark in person (`balance_state = 'paid_cash'`).
6. **Complete -> Approve -> Release:** Provider runs `complete` + `submit`, Client runs `approve` + `submit`, Provider runs `release` + `submit`. After reconciliation, confirm `bookings.escrow_state = 'released'`, `escrow_processed_events` records `completed`, `approved`, `released`, and `provider_profiles.verified_session_count` increased by 1.
7. **Alternative — Dispute -> Resolve:** From `locked`, either party calls `POST /bookings/:id/dispute` + `submit`, then an admin whose wallet is both in `PACTLY_ADMIN_WALLETS` and equal to `TRUSTLESS_WORK_PLATFORM_ADDRESS` calls `POST /admin/bookings/:id/resolve` + `submit`. After reconciliation, confirm `bookings.escrow_state` becomes `'refunded'` (`refund-client`) or `'released'` (`pay-provider`) and `verified_session_count` is unchanged.
