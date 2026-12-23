/**
 * Canonical booking lifecycle state sets and transition tables.
 *
 * Referenced both by backend lifecycle documentation (`docs/booking-lifecycle.md`)
 * and by `backend/test/docs-diagrams.test.ts`, which parses the Mermaid
 * `stateDiagram-v2` diagrams in `docs/booking-lifecycle.md` and fails whenever a
 * state or transition in code drifts from the documented diagrams.
 *
 * Notice that `ESCROW_STATE_NODES` and `BALANCE_STATE_NODES` derive directly
 * from `ESCROW_STATES` and `BALANCE_STATES` in `backend/src/db/schema.ts`, so
 * adding any new state to the schema immediately surfaces in both TypeScript
 * exhaustiveness checks and the diagram consistency test.
 */
import {
  BALANCE_STATES,
  ESCROW_STATES,
  type BalanceState,
  type EscrowState,
} from "../db/schema.js";

export type TransitionSource =
  | "client-action"
  | "provider-action"
  | "admin-action"
  | "hold-expiry-runner"
  | "event-worker"
  | "reconciler";

export interface StateTransition<TState extends string> {
  from: TState;
  to: TState;
  sources: readonly TransitionSource[];
  note: string;
}

// ---------------------------------------------------------------------------
// 1. Booking Hold state machine (all pre-lock states exist ONLY off chain)
// ---------------------------------------------------------------------------

export const OFF_CHAIN_HOLD_STATES = [
  "held",
  "hold_expired",
  "hold_cancelled",
  "hold_declined",
  "hold_released_shop_closed",
] as const;

export const BOOKING_HOLD_STATES = [...OFF_CHAIN_HOLD_STATES, "locked"] as const;
export type BookingHoldState = (typeof BOOKING_HOLD_STATES)[number];

export const BOOKING_HOLD_TRANSITIONS: readonly StateTransition<BookingHoldState>[] = [
  {
    from: "held",
    to: "locked",
    sources: ["reconciler", "event-worker"],
    note: "Deposit funded on chain; reconciler (Trustless Work) or event worker (Pactly contract) writes escrow_state = locked.",
  },
  {
    from: "held",
    to: "hold_expired",
    sources: ["hold-expiry-runner"],
    note: "Off-chain 10-minute hold_expires_at passes while escrow_state is still NULL; row is kept and slot becomes free.",
  },
  {
    from: "held",
    to: "hold_cancelled",
    sources: ["client-action"],
    note: "Client cancels an unfunded hold via POST /bookings/:id/cancel-hold; hold_expires_at moves to the past.",
  },
  {
    from: "held",
    to: "hold_declined",
    sources: ["provider-action"],
    note: "Shop declines an unfunded hold via POST /bookings/:id/decline; declined_at is set and slot is freed.",
  },
  {
    from: "held",
    to: "hold_released_shop_closed",
    sources: ["provider-action"],
    note: "Shop closes the appointment date; hold_released_at and hold_release_reason = 'shop-closed-date' are set.",
  },
] as const;

// ---------------------------------------------------------------------------
// 2. Escrow state machine (`bookings.escrow_state`)
// ---------------------------------------------------------------------------

/** `unfunded` represents `bookings.escrow_state IS NULL` before the first chain event. */
export const ESCROW_STATE_NODES = ["unfunded", ...ESCROW_STATES] as const;
export type EscrowStateNode = "unfunded" | EscrowState;

export const TERMINAL_ESCROW_STATE_NODES: readonly EscrowState[] = ["released", "refunded"];

export const ESCROW_STATE_TRANSITIONS: readonly StateTransition<EscrowStateNode>[] = [
  {
    from: "unfunded",
    to: "locked",
    sources: ["reconciler", "event-worker"],
    note: "Trustless Work reconciler observes funded/completed/approved/disputed, or Soroban event worker observes locked.",
  },
  {
    from: "locked",
    to: "disputed",
    sources: ["reconciler"],
    note: "Dispute state in ESCROW_STATES; note that current Trustless Work reconciler keeps bookings.escrow_state = 'locked' while recording 'disputed' in escrow_processed_events and escrow_dispute_openings.",
  },
  {
    from: "locked",
    to: "released",
    sources: ["reconciler", "event-worker"],
    note: "Trustless Work release/resolve(pay-provider) or Soroban contract release/forfeited event.",
  },
  {
    from: "locked",
    to: "refunded",
    sources: ["reconciler", "event-worker"],
    note: "Trustless Work resolve(refund-client) or Soroban contract refunded/cancelled event.",
  },
  {
    from: "disputed",
    to: "released",
    sources: ["reconciler", "admin-action"],
    note: "Admin resolves dispute with outcome pay-provider; reconciler observes dispute.resolved.",
  },
  {
    from: "disputed",
    to: "refunded",
    sources: ["reconciler", "admin-action"],
    note: "Admin resolves dispute with outcome refund-client; reconciler observes dispute.resolved.",
  },
] as const;

// ---------------------------------------------------------------------------
// 3. Balance state machine (`bookings.balance_state`, independent of escrow)
// ---------------------------------------------------------------------------

export const BALANCE_STATE_NODES: readonly BalanceState[] = [...BALANCE_STATES];

export const BALANCE_STATE_TRANSITIONS: readonly StateTransition<BalanceState>[] = [
  {
    from: "unpaid",
    to: "paid_platform",
    sources: ["client-action"],
    note: "Classic Stellar USDC payment confirmed SUCCESS via Soroban RPC getTransaction (markBalancePaidPlatform).",
  },
  {
    from: "unpaid",
    to: "paid_cash",
    sources: ["provider-action"],
    note: "Shop marks remainder settled in person (markBalancePaidCashIfUnpaid); never touches escrow_state.",
  },
] as const;
