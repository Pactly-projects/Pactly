import React from "react";
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";

import { MyBookingsPage } from "../../src/pages/my-bookings/MyBookingsPage.js";
import { BookingsPage } from "../../src/pages/panel/BookingsPage.js";
import { createFakeApi, errorResponse } from "../harness/fakeApi.js";
import { createFakeWallet, TEST_SESSION } from "../harness/fakeWallet.js";
import {
  FUTURE_SLOT,
  makeClientBookingListItem,
  makeProviderBookingListItem,
  makeProviderProfile,
  makeRate,
} from "../harness/fixtures.js";
import { cleanupTestClients, renderWithProviders } from "../harness/render.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  cleanup();
  cleanupTestClients();
  while (cleanups.length > 0) cleanups.pop()!();
});

const now = () => Math.floor(Date.now() / 1000);

function politeText(): string {
  return document.querySelector('[data-announcer="polite"]')?.textContent ?? "";
}

function assertiveText(): string {
  return document.querySelector('[data-announcer="assertive"]')?.textContent ?? "";
}

function seriesItems() {
  const future = FUTURE_SLOT;
  return [
    makeClientBookingListItem({
      id: "s1a",
      seriesId: "series-1",
      slotStartsAt: future + 7 * 86400,
      escrowState: "locked",
      lifecycle: { action: "funded" },
    }),
    makeClientBookingListItem({
      id: "s1b",
      seriesId: "series-1",
      slotStartsAt: future + 14 * 86400,
      escrowState: "locked",
      lifecycle: { action: "funded" },
    }),
    makeClientBookingListItem({
      id: "s1c",
      seriesId: "series-1",
      slotStartsAt: future - 7 * 86400,
      escrowState: "released",
      lifecycle: { action: "released" },
    }),
    makeClientBookingListItem({
      id: "s1d",
      seriesId: "series-1",
      slotStartsAt: future + 21 * 86400,
      escrowState: "refunded",
      lifecycle: { action: "resolved", outcome: "refund-client" },
    }),
  ];
}

test("client and panel pages group series occurrences and show the summary", async () => {
  const items = seriesItems();
  const api = createFakeApi()
    .on("GET", "/me/bookings", () => ({ body: { items, nextCursor: null, bookings: items } }))
    .on("GET", "/rate", () => ({ body: makeRate() }));
  cleanups.push(api.install());
  const wallet = createFakeWallet();
  cleanups.push(wallet.restore);

  renderWithProviders(<MyBookingsPage />, { route: "/me/bookings", session: TEST_SESSION });
  await screen.findByRole("heading", { name: "Booking series" });
  assert.ok(screen.getByText(/4 sessions · 1 completed · 2 upcoming · 1 cancelled/));
  assert.ok(screen.getByText(/Deposit still held/));
  assert.ok(screen.getByRole("button", { name: "End the series" }));
  await waitFor(() => assert.ok(politeText().includes("Booking series: 4 sessions")));
  cleanup();
  cleanupTestClients();

  const providerItems = items.map((item) =>
    makeProviderBookingListItem({
      id: item.id,
      seriesId: item.seriesId,
      slotStartsAt: item.slotStartsAt,
      escrowState: item.escrowState,
      lifecycle: item.lifecycle,
    }),
  );
  const panelApi = createFakeApi()
    .on("GET", "/me/provider/bookings", () => ({
      body: { items: providerItems, nextCursor: null, bookings: providerItems, trustline: { hasTrustline: true } },
    }))
    .on("GET", "/me/provider", () => ({ body: makeProviderProfile() }))
    .on("GET", "/me/provider/deposit-week-totals", () => ({
      body: {
        weekStart: 1,
        weekEnd: 2,
        returned: { amount: "0", asset: "USDC" },
        released: { amount: "0", asset: "USDC" },
      },
    }))
    .on("GET", "/rate", () => ({ body: makeRate() }));
  cleanups.push(panelApi.install());

  renderWithProviders(<BookingsPage />, { route: "/panel/bookings", session: TEST_SESSION });
  await screen.findAllByRole("heading", { name: "Booking series" });
  assert.ok(screen.getAllByText(/4 sessions · 1 completed · 2 upcoming · 1 cancelled/).length > 0);
  assert.ok(screen.getAllByText("Series").length > 0, "each occurrence carries a series badge");
});

test("end the series previews refund or forfeit, uses one assertion, and reports partial failure with a retry", async () => {
  const base = now() + 7 * 86400;
  const items = [
    makeClientBookingListItem({ id: "b1", seriesId: "series-1", slotStartsAt: base, escrowState: "locked", lifecycle: { action: "funded" } }),
    makeClientBookingListItem({ id: "b2", seriesId: "series-1", slotStartsAt: base + 7 * 86400, escrowState: "locked", lifecycle: { action: "funded" } }),
    makeClientBookingListItem({ id: "b3", seriesId: "series-1", slotStartsAt: base + 14 * 86400, escrowState: "locked", lifecycle: { action: "disputed" } }),
  ];
  const preview = {
    seriesId: "series-1",
    serverTime: now(),
    eligibleCount: 2,
    refundCount: 1,
    forfeitCount: 1,
    occurrences: [
      { bookingId: "b1", slotStartsAt: base, deposit: { amount: "200000000", asset: "USDC" }, outcome: "refund", action: "dispute", eligible: true, suggestedOutcome: "refund-client", escrowState: "locked" },
      { bookingId: "b2", slotStartsAt: base + 7 * 86400, deposit: { amount: "200000000", asset: "USDC" }, outcome: "forfeit", action: "dispute", eligible: true, suggestedOutcome: "pay-provider", escrowState: "locked" },
      { bookingId: "b3", slotStartsAt: base + 14 * 86400, deposit: { amount: "200000000", asset: "USDC" }, outcome: "none", action: "none", eligible: false, reason: "disputed", escrowState: "locked" },
    ],
  };
  let failB2 = true;
  const api = createFakeApi()
    .on("GET", "/me/bookings", () => ({ body: { items, nextCursor: null, bookings: items } }))
    .on("GET", "/rate", () => ({ body: makeRate() }))
    .on("GET", "/bookings/series/:id/end/preview", () => ({ body: preview }))
    .on("POST", "/bookings/series/:id/end", ({ request }) => {
      const requested = (request.body as { bookingIds?: string[] }).bookingIds;
      const ids = requested ?? ["b1", "b2", "b3"];
      const results = ids.map((bookingId) => {
        if (bookingId === "b3") {
          return { bookingId, slotStartsAt: base + 14 * 86400, outcome: "none", status: "skipped", reason: "disputed" };
        }
        return {
          bookingId,
          slotStartsAt: bookingId === "b1" ? base : base + 7 * 86400,
          outcome: bookingId === "b1" ? "refund" : "forfeit",
          status: "built",
          unsignedXdr: `xdr-${bookingId}`,
          txHash: `hash-${bookingId}`,
        };
      });
      return {
        body: {
          seriesId: "series-1",
          serverTime: now(),
          results,
          succeeded: results.filter((r) => r.status === "built").map((r) => r.bookingId),
          failed: [],
          skipped: results.filter((r) => r.status === "skipped").map((r) => r.bookingId),
        },
      };
    })
    .on("POST", "/bookings/:id/submit", ({ params }) => {
      if (params.id === "b2" && failB2) {
        return errorResponse("XDR_MISMATCH", "That transaction could not be submitted.", 409);
      }
      return { body: { txHash: `submit-${params.id}` } };
    });
  cleanups.push(api.install());
  const wallet = createFakeWallet();
  cleanups.push(wallet.restore);

  renderWithProviders(<MyBookingsPage />, { route: "/me/bookings", session: TEST_SESSION });
  fireEvent.click(await screen.findByRole("button", { name: "End the series" }));

  // Preview shows each occurrence's outcome before anything is sent.
  await screen.findByText(/Ending the series will:/);
  assert.equal(api.calls("POST", "/bookings/series/:id/end").length, 0);
  assert.equal(screen.getByTestId("series-end-outcome-b1").textContent?.includes("Refund"), true);
  assert.equal(screen.getByTestId("series-end-outcome-b2").textContent?.includes("Forfeit"), true);
  assert.equal(screen.getByTestId("series-end-outcome-b3").textContent?.includes("In dispute · untouched"), true);

  fireEvent.click(screen.getByRole("button", { name: "Confirm end series" }));
  await screen.findByText(/Partly ended: 1 cancelled, 1 failed\./);
  // One fresh assertion for the whole bulk action, but one signed transaction per occurrence.
  assert.equal(wallet.calls.assertMoneyAction.length, 1);
  assert.equal(wallet.calls.signXdr.length, 2);
  assert.equal(api.calls("POST", "/bookings/:id/submit").length, 2);
  assert.equal(api.calls("POST", "/bookings/series/:id/end").length, 1);
  await waitFor(() => assert.ok(assertiveText().includes("1 failed")));
  assert.ok(screen.getByText(/Succeeded:/));
  assert.ok(screen.getByText(/Failed:/));

  // Retry sends only the failed occurrence and preserves the succeeded one.
  failB2 = false;
  const previewBefore = api.calls("GET", "/bookings/series/:id/end/preview").length;
  fireEvent.click(screen.getByRole("button", { name: "Retry failed occurrences" }));
  await screen.findAllByText(/Series ended: 2 cancelled/);
  assert.equal(api.calls("GET", "/bookings/series/:id/end/preview").length, previewBefore);
  const endCalls = api.calls("POST", "/bookings/series/:id/end");
  assert.equal(endCalls.length, 2);
  assert.deepEqual((endCalls[1]!.body as { bookingIds: string[] }).bookingIds, ["b2"]);
  assert.equal(wallet.calls.assertMoneyAction.length, 2, "one fresh assertion for the retry, not one per occurrence");
  assert.equal(api.calls("POST", "/bookings/:id/submit").length, 3);
  await waitFor(() => assert.ok(politeText().includes("Series ended: 2 cancelled")));
});
