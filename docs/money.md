# Money, Units, Splitting & Rounding

Pactly enforces **AD-7** across the database, API, Soroban contract, and frontend: every stored and wire-level crypto amount is a **base-10 integer string in the asset's smallest unit**—never a floating-point number, and never a SQLite `INTEGER`.

---

## 1. Units & Why `TEXT` Integer Strings (AD-7)

| Asset / Layer | Unit | Decimals | 1 whole unit in smallest units | Storage / Wire Type |
|---|---|---|---|---|
| **Stellar USDC (escrow, balance, cash-out)** | USDC smallest unit (stroops-scale) | `7` | `10_000_000` (`"10000000"`) | SQLite `TEXT` integer string (`backend/src/db/schema.ts`); `BigInt` in TS; `i128` in Soroban Rust (`contracts/escrow/src/types.rs`) |
| **Deposit rate** | Basis points (`deposit_rate_bps`) | integer `0..10000` | `10000` = 100%, `2000` = 20% | SQLite `INTEGER` (`0 <= bps <= 10000`) |
| **Anchor fiat (TRY)** | Decimal currency string (2 dp) | `2` (kuruş) | `"1.00"` | String (e.g. `cash_outs.fiat_amount`, `bookings.anchor_deposit_amount_in`); converted in `BigInt` minor units |

**Why SQLite `TEXT` instead of `INTEGER` or `REAL`:**
- Soroban tokens use `i128` (`contracts/escrow/src/types.rs`), whereas SQLite `INTEGER` is signed 64-bit (`i64`) and JS `Number` loses integer precision above `2^53 - 1` (`Number.MAX_SAFE_INTEGER`).
- Storing base-10 integer strings as `TEXT` round-trips full `i128` amounts losslessly through SQLite, Drizzle, JSON, and `BigInt` (`backend/test/db.test.ts` asserts `i128::MAX` round-trips identically).

---

## 2. Deposit & Balance Split

When a provider defines pricing rules or a client holds a slot, the session price splits cleanly into two non-overlapping amounts:

1. **Deposit (`depositAmount`)** — computed in `computeDepositAmount(priceAmount, depositRateBps)` (`backend/src/services/profile.ts`):
   ```ts
   depositAmount = ((BigInt(priceAmount) * BigInt(depositRateBps)) / 10000n).toString();
   ```
   - **Rounding rule:** **Floor (truncation toward zero)** via `BigInt` integer division.
   - Guarantees `0 <= depositAmount <= priceAmount`.
   - When a shop configures rules (`validateProviderRules` in `backend/src/services/profile.ts`), a non-zero price whose floored deposit rounds to `"0"` is **rejected** (`"The deposit would round to zero. Raise the price or the deposit rate."`).

2. **Remainder balance (`balanceAmount`)** — computed in `holdSlot()` (`backend/src/services/booking.ts`):
   ```ts
   balanceAmount = (BigInt(profile.priceAmount) - BigInt(depositAmount)).toString();
   ```
   - Guarantees the exact conservation identity:
     ```text
     BigInt(depositAmount) + BigInt(balanceAmount) === BigInt(priceAmount)
     ```
   - Any fractional smallest unit dropped by flooring `depositAmount` stays in `balanceAmount`—zero value is lost or created.

3. **Snapshot immutability (Issue #50):**
   - Both `depositAmount` and `balanceAmount` are persisted onto the `bookings` row when `holdSlot()` runs.
   - Later edits to `provider_profiles.price_amount` or `deposit_rate_bps` (`updateProviderRules`) apply **only to new bookings**. Every existing booking view (`getBookingView`, `listBookingsForClient`, `listBookingsForProvider`) derives total price from `BigInt(booking.depositAmount) + BigInt(booking.balanceAmount)`, never from the current provider profile.

4. **Short-deposit validation before lock (Issue #48):**
   - `lockDeposit()` (`backend/src/services/booking.ts`) checks that an anchor deposit exists (`anchorDepositId`) and that the credited USDC for `booking.tokenAddress` is at least `booking.depositAmount`. A short deposit throws `ShortDepositError`, keeps the hold intact, and surfaces both received and required amounts.

---

## 3. Conversion Boundaries & Rounding Rules

| Conversion | Location | Direction | Rounding / Guard Rule |
|---|---|---|---|
| **Deposit calculation** | `backend/src/services/profile.ts` (`computeDepositAmount`) | `(priceAmount, depositRateBps) -> depositAmount` | **Floor** (`BigInt` integer division by `10000n`). Rejects zero deposit when configuring rules. |
| **Balance calculation** | `backend/src/services/booking.ts` (`holdSlot`) | `(priceAmount, depositAmount) -> balanceAmount` | **Exact subtraction** (`priceAmount - depositAmount`). |
| **Trustless Work API writes** | `backend/src/escrow/trustless-work/client.ts` (`toHumanAmount`) | Smallest-unit string -> human-decimal `number` | Divides by `10^7` (`ASSET_DECIMALS = 7`). Runs regex, `> 0n`, and `<= BigInt(Number.MAX_SAFE_INTEGER)` checks **before** converting to `number` (throws `EscrowConfigError` if unsafe). |
| **Trustless Work read-model** | `backend/src/escrow/trustless-work/reconciler.ts` (`humanDecimalToSmallestUnits`) | Human-decimal string -> `bigint` smallest units | Exact string + `BigInt` scaling by `10^7`; rejects > 7 fractional digits or non-decimal strings (never uses `Number`). |
| **Classic Stellar USDC payments** (balance payment & cash-out) | `backend/src/payments/stellar.ts` (`smallestUnitToStellarAmount`) | Smallest-unit string -> Stellar 7-dp decimal string (`"whole.fffffff"`) | Exact `BigInt` formatting. Rejects non-integer strings and values `> 9223372036854775807n` (`i64::MAX` stroops). |
| **Pactly native Soroban contract** | `contracts/escrow/src/lib.rs`, `types.rs` | `i128` smallest units -> `i128` | **No conversion, no fee, no split.** Full `booking.amount` moves atomically on `create_booking`, `release`, `cancel_by_professional`, `cancel_by_client`, and `claim_no_show`. |
| **Frontend USDC debug display** | `frontend/src/lib/money.ts` (`formatMoney`) | Smallest-unit string -> `"1,234.50 USDC"` | **Truncates** (never rounds up) to 2 display decimals so UI never overstates held value. |
| **Frontend TRY display (`<TryAmount>`)** | `frontend/src/lib/money.ts` (`usdcToCurrency`, `formatCurrency`) | `(USDC smallest units, SEP-38 rate) -> "2,912.46 TRY"` | **Half-up** integer division in minor units (kuruş): `(num + denom / 2n) / denom`. |
| **Frontend TRY input -> API USDC** | `frontend/src/lib/money.ts` (`currencyToUsdcSmallestUnit`, `tryToUsdcSmallestUnit`) | `(typed TRY, SEP-38 rate) -> USDC smallest-unit string` | **Half-up** to 7-decimal smallest unit. Because USDC->TRY and TRY->USDC round in opposite directions and the rate moves, untouched form fields resubmit the stored USDC string rather than re-converting display text. |
| **Frontend rules form decimal input** | `frontend/src/lib/money.ts` (`parseDecimalToSmallestUnit`, `smallestUnitToDecimalInput`) | `"90.5"` <-> `"905000000"` | Exact string pad/split at 7 decimals; rejects > 7 fractional digits. |
| **SEP-38 fiat display** | `frontend/src/lib/money.ts` (`formatFiatAmount`) | Anchor decimal string -> grouped 2 dp | Truncates fractional digits beyond 2 places; never prepends a hardcoded currency symbol. |

---

## 4. Where Each Amount Is Computed

| Stored / Displayed Field | Where Computed | Persisted Column / Contract Field |
|---|---|---|
| Provider listed session price | Provider rules form (`frontend/src/lib/money.ts`) -> validated in `services/profile.ts` | `provider_profiles.price_amount` |
| Provider application preview deposit | `services/providerApplications.ts` (`previewApplicationDeposit` -> `computeDepositAmount`) | Computed on read from `provider_applications.session_price_amount` & `deposit_rate_bps` |
| Booking deposit | `services/booking.ts` (`holdSlot` -> `computeDepositAmount`) | `bookings.deposit_amount` (immutable after hold) |
| Booking balance | `services/booking.ts` (`holdSlot`: `price - deposit`) | `bookings.balance_amount` (immutable after hold) |
| Booking total price | `services/booking.ts` (`depositAmount + balanceAmount`) | Derived on read (never re-read from `provider_profiles`) |
| In-person settled balance (cancelled booking) | Provider panel -> `services/booking.ts` (`correctInPersonBalance`) | `bookings.in_person_balance_amount` (1 correction allowed; original kept in `in_person_balance_previous_amount`) |
| Anchor deposit TRY amount | Anchor SEP-38 / SEP-6 (`services/localDeposit.ts`) | `bookings.anchor_deposit_amount_in` |
| Provider cash-out USDC & fiat amounts | `services/cashOut.ts` (`startCashOut`) | `cash_outs.amount` (USDC smallest unit), `cash_outs.fiat_amount` (fiat 2 dp) |
| Weekly returned / released deposit totals | `services/booking.ts` (`computeDepositWeekTotals`) | Summed in `BigInt` from `bookings.deposit_amount` |
