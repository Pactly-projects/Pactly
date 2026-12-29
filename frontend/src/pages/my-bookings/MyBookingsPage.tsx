import { useState } from "react";
import { useSession } from "../../session/SessionProvider";
import { Link } from "react-router";
import { CalendarCheckIcon } from "@phosphor-icons/react";

import { silenceBookingReminder, useMyAccount, useMyBookings } from "../../api/hooks";
import type { ClientBookingListItem, ProviderReview } from "../../api/types";
import { BookingCard } from "../../components/BookingCard";
import { SeriesBookingGroup } from "../../components/SeriesBookingGroup";
import { groupBookingsBySeries } from "../../lib/bookingSeries";
import { PageMasthead } from "../../components/PageMasthead";
import { SignInPanel } from "../../components/SignInPanel";
import { type Session } from "../../wallet";
import { resumeUrl } from "../../lib/resumeFlow";
import { formatMoney } from "../../lib/money";

/** `GET /me/bookings` also carries these fields for settled bookings; the
 * shared list type predates them, so widen only this page's local view. */
type ClientBookingWithDetails = ClientBookingListItem & {
  holdReleasedReason?: "shop-closed-date" | "transfer-failed" | "transfer-expired" | "transfer-refunded" | null;
  review?: ProviderReview;
};

/**
 * `/me/bookings` -- "My bookings" (Task list): every booking the signed-in
 * account is the client on, across every provider, as mobile-first cards.
 * Sign-in only happens here, when the client actually wants to see their
 * bookings -- never before (Epic 3 context: sign-in is requested only at
 * payment, and now also at this read).
 */
export function MyBookingsPage() {
  const { session, setSession, signOut } = useSession();

  const bookingsQuery = useMyBookings(session);
  const accountQuery = useMyAccount(session);

  function handleSignOut(): void {
    signOut();
    setSession(undefined);
  }

  async function handleToggleSilence(bookingId: string, currentSilenced: boolean): Promise<void> {
    try {
      await silenceBookingReminder(bookingId, !currentSilenced, session);
      await bookingsQuery.refetch();
    } catch {
      // ignore
    }
  }

  if (!session) {
    return (
      <div className="page">
        <PageMasthead
          eyebrow="Your side of the escrow"
          icon={<CalendarCheckIcon size={14} weight="bold" aria-hidden="true" />}
          title="My bookings"
          lede="Sign in to see the sessions you've locked a deposit for."
        />

        {accountQuery.data && BigInt(accountQuery.data.unallocatedBalance) > 0n && (
          <div className="banner" role="status">
            <strong>{formatMoney(accountQuery.data.unallocatedBalance, accountQuery.data.unallocated.asset)} available</strong>
            <p>Use these funds for another booking or return them to your bank.</p>
          </div>
        )}
        <SignInPanel onSignedIn={setSession} />
      </div>
    );
  }

  if (bookingsQuery.isLoading) {
    return (
      <div className="page">
        <p>Loading your bookings…</p>
      </div>
    );
  }

  if (bookingsQuery.error) {
    return (
      <div className="page">
        <div className="banner banner--alert" role="alert">
          <p>Connection dropped. Try again.</p>
        </div>
        <button type="button" className="button-ghost" onClick={handleSignOut} style={{ marginTop: "var(--space-4)" }}>
          Sign out
        </button>
      </div>
    );
  }

  const bookings = bookingsQuery.items as ClientBookingWithDetails[];
  // "An expired, never-funded hold is listed under 'Expired holds'
  // (collapsed), never as a booking" -- the spec's own "Always" rule.
  const active = bookings.filter((booking) => !booking.isExpiredHold);
  const expired = bookings.filter((booking) => booking.isExpiredHold);
  const groupedActive = groupBookingsBySeries(active);

  return (
    <div className="page">
      <PageMasthead
        eyebrow="Your side of the escrow"
        icon={<CalendarCheckIcon size={14} weight="bold" aria-hidden="true" />}
        title="My bookings"
        actions={
          <button type="button" className="button-ghost" onClick={handleSignOut}>
            Sign out
          </button>
        }
      />

      {active.length === 0 && (
        <div className="banner" role="status">
          <p>No bookings yet.</p>
          <Link to="/discover" className="button-primary" style={{ textDecoration: "none", display: "inline-flex", marginTop: "var(--space-3)" }}>
            Find a provider
          </Link>
        </div>
      )}

      {active.length > 0 && (
        <div className="booking-list">
          {groupedActive.map((group) => {
            const renderBookingCard = (booking: ClientBookingWithDetails, inSeries: boolean) => (
              <BookingCard
                key={booking.id}
                viewer="client"
                id={booking.id}
                heading={booking.provider.displayName}
                subheading={booking.provider.title}
                slotStartsAt={booking.slotStartsAt}
                disputeDeadline={booking.disputeDeadline}
                deposit={booking.deposit}
                balance={booking.balance}
                escrowState={booking.escrowState}
                lifecycle={booking.lifecycle}
                pendingAction={booking.pendingAction}
                balanceState={booking.balanceState}
                cancelDeadline={booking.cancelDeadline}
                serverTime={booking.serverTime}
                arrivedAt={booking.arrivedAt}
                holdReleasedReason={booking.holdReleasedReason}
                contractId={booking.contractId}
                balancePaymentTxHash={booking.balancePaymentTxHash}
                anchorTransactionId={booking.anchorTransactionId}
                session={session}
                onActionSubmitted={() => bookingsQuery.refetch()}
                onUnauthorized={handleSignOut}
                review={booking.review}
                onReviewSubmitted={() => bookingsQuery.refetch()}
                declinedAt={booking.declinedAt}
                noFurtherReminder={booking.noFurtherReminder}
                clientReminderSilenced={booking.clientReminderSilenced}
                onToggleSilence={() => void handleToggleSilence(booking.id, Boolean(booking.clientReminderSilenced))}
                continueHref={
                  booking.escrowState === null && booking.declinedAt === null
                    ? resumeUrl(booking.id)
                    : undefined
                }
                continueLabel={
                  booking.contractId
                    ? "Continue: sign to fund your escrow"
                    : "Continue: finish locking your deposit"
                }
                seriesBadge={inSeries}
              />
            );
            if (group.kind === "series") {
              return (
                <SeriesBookingGroup
                  key={`series-${group.seriesId}`}
                  seriesId={group.seriesId}
                  items={group.items}
                  summary={group.summary}
                  session={session}
                  renderOccurrence={(booking, inSeries) => renderBookingCard(booking, inSeries)}
                  onChanged={() => bookingsQuery.refetch()}
                  onUnauthorized={handleSignOut}
                />
              );
            }
            return renderBookingCard(group.item, false);
          })}
        </div>
      )}

      {expired.length > 0 && (
        <details className="expired-holds">
          <summary>Expired holds ({expired.length})</summary>
          <div className="booking-list">
            {expired.map((booking) => (
              <BookingCard
                key={booking.id}
                viewer="client"
                id={booking.id}
                heading={booking.provider.displayName}
                subheading={booking.provider.title}
                slotStartsAt={booking.slotStartsAt}
                disputeDeadline={booking.disputeDeadline}
                deposit={booking.deposit}
                balance={booking.balance}
                escrowState={booking.escrowState}
                lifecycle={booking.lifecycle}
                pendingAction={booking.pendingAction}
                balanceState={booking.balanceState}
                cancelDeadline={booking.cancelDeadline}
                serverTime={booking.serverTime}
                arrivedAt={booking.arrivedAt}
                contractId={booking.contractId}
                balancePaymentTxHash={booking.balancePaymentTxHash}
                anchorTransactionId={booking.anchorTransactionId}
                session={session}
                onActionSubmitted={() => bookingsQuery.refetch()}
                onUnauthorized={handleSignOut}
                review={booking.review}
              />
            ))}
          </div>
        </details>
      )}

      {bookingsQuery.hasNextPage && (
        <div style={{ marginTop: "var(--space-6)", display: "flex", justifyContent: "center" }}>
          <button
            type="button"
            className="button-ghost"
            disabled={bookingsQuery.isFetchingNextPage}
            onClick={() => void bookingsQuery.fetchNextPage()}
          >
            {bookingsQuery.isFetchingNextPage ? "Loading more…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
