# Persisted Timestamp Columns and Units

Every persisted timestamp column in `backend/src/db/schema.ts` stores a UTC integer timestamp in either **epoch seconds** (`clock.nowSeconds()`) or **epoch milliseconds** (`clock.nowMs()`).

> **Rule for new columns:** Every new timestamp column must be added to `PERSISTED_TIMESTAMP_COLUMNS` in `backend/src/db/schema.ts` and documented here with its exact unit. Prefer **epoch seconds** for domain timestamps (bookings, availability, cash-outs, reviews, events) and **epoch milliseconds** only when sub-second ordering or millisecond TTLs are required (audit logs, job leases, auth challenges, caches). **Never mix units within a column or compare a seconds column against a milliseconds value.**

Existing stored rows are intentionally unchanged; this inventory records the exact unit already written and read by the backend.

## Complete Column Inventory

| Table | SQL Column | Drizzle Property | Unit | Purpose / Notes |
|---|---|---|---|---|
| `idempotency_responses` | `expires_at` | `expiresAt` | **epoch seconds** | Idempotency response retention expiry (`nowSeconds + retentionSeconds`) |
| `provider_applications` | `decision_at` | `decisionAt` | **epoch ms** | When an admin approved or rejected the application |
| `provider_applications` | `created_at` | `createdAt` | **epoch ms** | When the application row was created |
| `provider_profiles` | `suspended_at` | `suspendedAt` | **epoch ms** | When an admin suspended the shop (`null` when active) |
| `provider_profiles` | `notice_end_date` | `noticeEndDate` | **epoch seconds** | End of the shop's public notice window (`null` when unset) |
| `provider_profiles` | `created_at` | `createdAt` | **epoch ms** | When the provider profile row was created |
| `shop_staff` | `created_at` | `createdAt` | **epoch seconds** | When the staff member row was created |
| `shop_staff` | `deactivated_at` | `deactivatedAt` | **epoch seconds** | When the staff member was deactivated (`null` while active) |
| `availability_slots` | `starts_at` | `startsAt` | **epoch seconds** | Concrete slot start instant |
| `availability_slots` | `withdrawn_at` | `withdrawnAt` | **epoch seconds** | Soft-withdrawal instant when referenced by an inactive booking |
| `availability_slots` | `created_at` | `createdAt` | **epoch ms** | When the slot row was created |
| `provider_closed_dates` | `created_at` | `createdAt` | **epoch ms** | When the date closure was recorded |
| `bookings` | `cancel_deadline` | `cancelDeadline` | **epoch seconds** | End of free cancellation window (`slotStartsAt - cancellationWindowHours * 3600`) |
| `bookings` | `escrow_reconciled_at` | `escrowReconciledAt` | **epoch seconds** | Last successful chain reconciliation for this booking |
| `bookings` | `escrow_reconcile_attempted_at` | `escrowReconcileAttemptedAt` | **epoch seconds** | Last user-requested reconcile attempt (cooldown guard) |
| `bookings` | `escrow_lock_claimed_at` | `escrowLockClaimedAt` | **epoch seconds** | In-flight deploy claim timestamp |
| `bookings` | `hold_expires_at` | `holdExpiresAt` | **epoch seconds** | Slot hold expiry (`nowSeconds + 600`; expired when `<= now`) |
| `bookings` | `hold_released_at` | `holdReleasedAt` | **epoch seconds** | Early release instant (e.g. shop closed date) |
| `bookings` | `deploy_submitted_at` | `deploySubmittedAt` | **epoch seconds** | When the signed deploy transaction was relayed |
| `bookings` | `escrow_complete_submitted_at` | `escrowCompleteSubmittedAt` | **epoch seconds** | When the signed complete transaction was relayed |
| `bookings` | `escrow_approve_submitted_at` | `escrowApproveSubmittedAt` | **epoch seconds** | When the signed approve transaction was relayed |
| `bookings` | `escrow_release_submitted_at` | `escrowReleaseSubmittedAt` | **epoch seconds** | When the signed release transaction was relayed |
| `bookings` | `escrow_dispute_submitted_at` | `escrowDisputeSubmittedAt` | **epoch seconds** | When the signed dispute transaction was relayed |
| `bookings` | `escrow_resolve_submitted_at` | `escrowResolveSubmittedAt` | **epoch seconds** | When the signed resolve transaction was relayed |
| `bookings` | `balance_payment_built_expires_at` | `balancePaymentBuiltExpiresAt` | **epoch seconds** | Expiry of the built balance-payment envelope's time bounds |
| `bookings` | `balance_payment_submitted_at` | `balancePaymentSubmittedAt` | **epoch seconds** | When the signed balance-payment envelope was relayed |
| `bookings` | `balance_payment_reconcile_attempted_at` | `balancePaymentReconcileAttemptedAt` | **epoch seconds** | Last caller-triggered balance payment reconcile attempt |
| `bookings` | `in_person_balance_corrected_at` | `inPersonBalanceCorrectedAt` | **epoch seconds** | When the shop corrected a recorded in-person balance |
| `bookings` | `anchor_deposit_expires_at` | `anchorDepositExpiresAt` | **epoch seconds** | Anchor-reported SEP-6 deposit expiry |
| `bookings` | `anchor_deposit_updated_at` | `anchorDepositUpdatedAt` | **epoch seconds** | Last successful SEP-6 deposit open/poll |
| `bookings` | `verified_session_counted_at` | `verifiedSessionCountedAt` | **epoch seconds** | Once-only marker when the release incremented `verified_session_count` |
| `bookings` | `provider_cancellation_counted_at` | `providerCancellationCountedAt` | **epoch seconds** | Once-only marker when `provider-cancel` incremented `provider_cancellation_count` |
| `bookings` | `conflicted_at` | `conflictedAt` | **epoch seconds** | When reconciler confirmed funding on a slot already held by another booking |
| `bookings` | `arrived_at` | `arrivedAt` | **epoch seconds** | When the shop marked the client as arrived |
| `bookings` | `declined_at` | `declinedAt` | **epoch seconds** | When the shop declined the unpaid hold |
| `bookings` | `client_reminder_shown_at` | `clientReminderShownAt` | **epoch seconds** | Once-only marker when the client reminder was shown |
| `bookings` | `provider_reminder_shown_at` | `providerReminderShownAt` | **epoch seconds** | Once-only marker when the provider reminder was shown |
| `bookings` | `swap_expires_at` | `swapExpiresAt` | **epoch seconds** | Expiry of the quoted strict-receive balance swap path |
| `bookings` | `created_at` | `createdAt` | **epoch ms** | When the booking row was created |
| `reviews` | `created_at` | `createdAt` | **epoch seconds** | When the review was submitted |
| `reviews` | `reply_at` | `replyAt` | **epoch seconds** | When the shop posted its public reply to the review |
| `reviews` | `reply_updated_at` | `replyUpdatedAt` | **epoch seconds** | When the shop last edited its public reply |
| `reviews` | `hidden_at` | `hiddenAt` | **epoch seconds** | When an admin hid the review (`null` while visible) |
| `review_reports` | `created_at` | `createdAt` | **epoch seconds** | When a review report was submitted |
| `shop_embed_origins` | `created_at` | `createdAt` | **epoch seconds** | When an embed origin was allowed for the shop |
| `cash_outs` | `payment_built_expires_at` | `paymentBuiltExpiresAt` | **epoch seconds** | Expiry of the built cash-out transfer envelope's time bounds |
| `cash_outs` | `payment_submitted_at` | `paymentSubmittedAt` | **epoch seconds** | When the signed cash-out transfer was relayed |
| `cash_outs` | `reconcile_attempted_at` | `reconcileAttemptedAt` | **epoch seconds** | Last caller-triggered cash-out reconcile attempt |
| `cash_outs` | `created_at` | `createdAt` | **epoch seconds** | When the SEP-6 cash-out was initiated |
| `cash_outs` | `updated_at` | `updatedAt` | **epoch seconds** | Last update/poll of the cash-out |
| `cash_outs` | `sent_at` | `sentAt` | **epoch seconds** | When the cash-out USDC payment was confirmed on chain |
| `anchor_status_transitions` | `created_at` | `createdAt` | **epoch seconds** | When the anchor status transition was recorded |
| `used_challenge_nonces` | `expires_at` | `expiresAt` | **epoch ms** | SEP-10 challenge timebound maxTime (`maxTime * 1000`) |
| `used_challenge_nonces` | `used_at` | `usedAt` | **epoch ms** | When the challenge nonce was redeemed |
| `pactly_sessions` | `created_at` | `createdAt` | **epoch ms** | When the Pactly session was created |
| `pactly_sessions` | `last_seen_at` | `lastSeenAt` | **epoch ms** | Last authenticated request or token renewal on this session |
| `pactly_sessions` | `revoked_at` | `revokedAt` | **epoch ms** | When the session was revoked (`null` while active) |
| `anchor_jwts` | `expires_at` | `expiresAt` | **epoch ms** | Decoded anchor JWT `exp` claim (`exp * 1000`) |
| `anchor_jwts` | `updated_at` | `updatedAt` | **epoch ms** | When the cached anchor JWT was stored |
| `event_worker_state` | `updated_at` | `updatedAt` | **epoch ms** | Last time the legacy chain event cursor advanced |
| `reindex_progress` | `updated_at` | `updatedAt` | **epoch ms** | Last time the escrow re-index checkpoint was written |
| `processed_events` | `processed_at` | `processedAt` | **epoch ms** | When the chain event was applied |
| `chain_event_anomalies` | `first_seen_at` | `firstSeenAt` | **epoch ms** | When the malformed/unknown RPC event anomaly was first recorded |
| `conflict_warning_pairs` | `first_seen_at` | `firstSeenAt` | **epoch ms** | First time this conflicting slot pair warning was seen |
| `conflict_warning_pairs` | `last_logged_at` | `lastLoggedAt` | **epoch ms** | Most recent time this conflicting slot pair warning was logged |
| `escrow_processed_events` | `processed_at` | `processedAt` | **epoch ms** | When the reconciled escrow lifecycle action was applied |
| `escrow_reconciler_watermarks` | `updated_at` | `updatedAt` | **epoch ms** | Last time the per-contract watermark was updated |
| `escrow_dispute_resolutions` | `decided_at` | `decidedAt` | **epoch seconds** | When the admin built the resolve-dispute transaction |
| `users` | `created_at` | `createdAt` | **epoch ms** | When the passkey user row was created |
| `passkey_credentials` | `created_at` | `createdAt` | **epoch ms** | When the WebAuthn credential was registered |
| `passkey_credentials` | `failures_reset_at` | `failuresResetAt` | **epoch ms** | When the passkey failure counter was last updated/reset |
| `provider_breaks` | `created_at` | `createdAt` | **epoch ms** | When the recurring weekly break row was created |
| `webauthn_challenges` | `expires_at` | `expiresAt` | **epoch ms** | Pending WebAuthn ceremony expiry (`nowMs + 5m`) |
| `admin_decision_audit` | `decided_at` | `decidedAt` | **epoch ms** | When the admin decision was recorded |
| `audit_log` | `created_at` | `createdAt` | **epoch ms** | Hash-chained audit log entry timestamp |
| `escrow_dispute_openings` | `opened_at` | `openedAt` | **epoch seconds** | When the dispute was opened |
| `escrow_dispute_openings` | `withdrawn_at` | `withdrawnAt` | **epoch seconds** | When the opener withdrew the dispute |
| `escrow_dispute_openings` | `confirmed_at` | `confirmedAt` | **epoch seconds** | When the reconciler observed the dispute confirmed on chain |
| `escrow_anomalies` | `first_seen_at` | `firstSeenAt` | **epoch ms** | First time this escrow anomaly was observed |
| `escrow_anomalies` | `last_seen_at` | `lastSeenAt` | **epoch ms** | Most recent time this escrow anomaly was observed |
| `escrow_anomalies` | `resolved_at` | `resolvedAt` | **epoch ms** | When the escrow anomaly cleared (`null` while open) |
| `escrow_anomalies` | `acknowledged_at` | `acknowledgedAt` | **epoch ms** | When an admin acknowledged the escrow anomaly |
| `slot_conflict_reports` | `first_seen_at` | `firstSeenAt` | **epoch seconds** | First time this conflicting slot booking pair was recorded |
| `slot_conflict_reports` | `last_seen_at` | `lastSeenAt` | **epoch seconds** | Most recent time this conflicting slot booking pair was observed |
| `saved_shops` | `created_at` | `createdAt` | **epoch seconds** | When the client saved the shop |
| `shop_reports` | `created_at` | `createdAt` | **epoch seconds** | When the client reported the shop |
| `waitlist_entries` | `created_at` | `createdAt` | **epoch seconds** | When the client joined the waitlist |
| `escrow_contract_deployments` | `deployed_at` | `deployedAt` | **epoch seconds** | When the deployed escrow contract id was recorded |
| `stream_events` | `created_at` | `createdAt` | **epoch ms** | When the SSE stream event row was recorded |
| `notifications` | `next_attempt_at` | `nextAttemptAt` | **epoch ms** | Earliest instant the notification worker may deliver this row |
| `notifications` | `last_attempt_at` | `lastAttemptAt` | **epoch ms** | Most recent delivery attempt timestamp |
| `notifications` | `delivered_at` | `deliveredAt` | **epoch ms** | When delivery succeeded (`null` until delivered) |
| `notifications` | `created_at` | `createdAt` | **epoch ms** | When the outbound notification row was enqueued |
| `notification_preferences` | `updated_at` | `updatedAt` | **epoch ms** | Last time the wallet's notification preference was updated |
| `reconciler_anomalies` | `acknowledged_at` | `acknowledgedAt` | **epoch seconds** | When an admin acknowledged the reconciler anomaly |
| `reconciler_anomalies` | `created_at` | `createdAt` | **epoch ms** | When the reconciler anomaly was recorded |
| `escrow_events` | `created_at` | `createdAt` | **epoch seconds** | When the party-facing escrow event was recorded |
| `jobs` | `lease_expires_at` | `leaseExpiresAt` | **epoch ms** | Active job lease expiry |
| `jobs` | `next_run_at` | `nextRunAt` | **epoch ms** | Earliest instant any instance may run the job next |
| `jobs` | `last_started_at` | `lastStartedAt` | **epoch ms** | Last job run start |
| `jobs` | `last_finished_at` | `lastFinishedAt` | **epoch ms** | Last job run finish |
| `jobs` | `last_succeeded_at` | `lastSucceededAt` | **epoch ms** | Last successful job run finish |
| `jobs` | `last_error_at` | `lastErrorAt` | **epoch ms** | Last failed job run finish |
| `trustless_work_circuit` | `opened_at_ms` | `openedAtMs` | **epoch ms** | When the Trustless Work circuit breaker opened (`null` when closed) |
| `trustless_work_circuit` | `last_reconcile_at_ms` | `lastReconcileAtMs` | **epoch ms** | Last successful serverless reconciler run timestamp |
| `custodial_signature_audit` | `signed_at` | `signedAt` | **epoch seconds** | When the server signed a custodial transaction |
| `wallet_login_failures` | `blocked_until` | `blockedUntil` | **epoch ms** | Rate-limit unblock instant for failed wallet logins |
| `wallet_login_failures` | `expires_at` | `expiresAt` | **epoch ms** | Failure-bucket reset/cleanup expiry |
| `email_addresses` | `token_expires_at` | `tokenExpiresAt` | **epoch seconds** | Expiry of the single-use email verification token |
| `email_addresses` | `verified_at` | `verifiedAt` | **epoch seconds** | When the email address was verified |
| `email_addresses` | `created_at` | `createdAt` | **epoch seconds** | When the email address record was created |
| `email_addresses` | `last_sent_at` | `lastSentAt` | **epoch seconds** | When the last verification email was sent |
| `email_addresses` | `disabled_at` | `disabledAt` | **epoch seconds** | When the address was disabled after a bounce or complaint |
| `email_preferences` | `unsubscribed_at` | `unsubscribedAt` | **epoch seconds** | When the wallet unsubscribed from this notification kind |
| `email_notices` | `created_at` | `createdAt` | **epoch seconds** | When the bounce/complaint in-app notice was created |
| `email_notices` | `acknowledged_at` | `acknowledgedAt` | **epoch seconds** | When the user acknowledged the in-app notice |
| `cache_entries` | `fetched_at_ms` | `fetchedAtMs` | **epoch ms** | When the cached anchor discovery/price entry was fetched |

## Expiry Boundary Rule

- **Standard expiries (`isExpired`: `now >= expiresAt`):** an expiring value equal to `now` is **expired**, and valid only while `now < expiresAt` (`isStillValid`). Applies to `webauthn_challenges.expires_at`, `anchor_jwts.expires_at`, `idempotency_responses.expires_at`, SEP-38 quote expiry, rate-limit windows, `jobs.lease_expires_at`, wallet signer expiries, and `rescheduleLockedBooking`'s `cancel_deadline` check.
- **Inclusive deadlines (`isPastDeadline`: `now > deadline`):** a deadline equal to `now` is still **valid**, and expires strictly after (`now > deadline`). Applies to `bookings.hold_expires_at` (`requireHoldNotExpired` / `insertBookingHoldIfSlotFree`) and `bookings.cancel_deadline` in `services/booking.ts`'s `suggestedOutcome` for `client-cancel`.
