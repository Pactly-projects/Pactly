/**
 * Issue #332: tests for cursor-pagination page merging, first-page polling
 * replacement, and query URL building used by the frontend list hooks.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { buildPaginatedPath, mergePaginatedPages, replaceFirstPage, type PaginatedPage } from "../src/lib/pagination.ts";
import { queryKeys } from "../src/api/keys.ts";
import { isSessionScopedKey } from "../src/session/sessionState.ts";

interface Row {
  id: string;
  label: string;
}

test("buildPaginatedPath appends limit and cursor cleanly", () => {
  assert.equal(buildPaginatedPath("/me/bookings"), "/me/bookings");
  assert.equal(buildPaginatedPath("/me/bookings", { limit: 25 }), "/me/bookings?limit=25");
  assert.equal(
    buildPaginatedPath("/me/bookings", { limit: 25, cursor: "abc_123" }),
    "/me/bookings?limit=25&cursor=abc_123",
  );
  assert.equal(
    buildPaginatedPath("/me/bookings?foo=1", { limit: 10, cursor: "next" }),
    "/me/bookings?foo=1&limit=10&cursor=next",
  );
  assert.equal(buildPaginatedPath("/me/events", { limit: 50, cursor: null }), "/me/events?limit=50");
});

test("mergePaginatedPages concatenates pages in order and deduplicates overlapping ids", () => {
  const pages: PaginatedPage<Row>[] = [
    {
      items: [
        { id: "a", label: "A (fresh)" },
        { id: "b", label: "B (fresh)" },
      ],
      nextCursor: "c1",
    },
    {
      items: [
        { id: "b", label: "B (stale duplicate)" },
        { id: "c", label: "C" },
      ],
      nextCursor: "c2",
    },
    {
      items: [{ id: "d", label: "D" }],
      nextCursor: null,
    },
  ];

  const merged = mergePaginatedPages(pages, (row) => row.id);
  assert.deepEqual(merged, [
    { id: "a", label: "A (fresh)" },
    { id: "b", label: "B (fresh)" },
    { id: "c", label: "C" },
    { id: "d", label: "D" },
  ]);
  assert.deepEqual(mergePaginatedPages(undefined, (row: Row) => row.id), []);
  assert.deepEqual(mergePaginatedPages([], (row: Row) => row.id), []);
});

test("replaceFirstPage updates only page 1 on poll while preserving loaded pages 2..N without duplicates", () => {
  const loadedPages: PaginatedPage<Row>[] = [
    {
      items: [
        { id: "1", label: "Booking 1 (old)" },
        { id: "2", label: "Booking 2" },
      ],
      nextCursor: "cursor-after-2",
    },
    {
      items: [
        { id: "3", label: "Booking 3" },
        { id: "4", label: "Booking 4" },
      ],
      nextCursor: "cursor-after-4",
    },
    {
      items: [{ id: "5", label: "Booking 5" }],
      nextCursor: null,
    },
  ];

  // A poll refreshes ONLY page 1: booking "0" was inserted at the top and booking "1" updated.
  const polledFirstPage: PaginatedPage<Row> = {
    items: [
      { id: "0", label: "Booking 0 (new)" },
      { id: "1", label: "Booking 1 (locked)" },
    ],
    nextCursor: "cursor-after-1",
  };

  const afterPoll = replaceFirstPage(loadedPages, polledFirstPage);
  assert.equal(afterPoll.length, 3);
  assert.deepEqual(afterPoll[0], polledFirstPage);
  // Pages 2 and 3 remain untouched (never re-fetched by polling).
  assert.equal(afterPoll[1], loadedPages[1]);
  assert.equal(afterPoll[2], loadedPages[2]);

  // Merging produces the refreshed first page plus pages 2..3 with no duplicate ids.
  const merged = mergePaginatedPages(afterPoll, (row) => row.id);
  assert.deepEqual(
    merged.map((r) => `${r.id}:${r.label}`),
    [
      "0:Booking 0 (new)",
      "1:Booking 1 (locked)",
      "3:Booking 3",
      "4:Booking 4",
      "5:Booking 5",
    ],
  );

  // When only one page was loaded, replaceFirstPage replaces it cleanly.
  const single = replaceFirstPage([loadedPages[0]!], polledFirstPage);
  assert.deepEqual(single, [polledFirstPage]);
});

test("paginated query keys extend base resource keys and remain session-scoped", () => {
  const wallet = "CWALLET123";
  const cases = [
    [queryKeys.me.bookings(wallet), queryKeys.me.bookings(wallet, 25)],
    [queryKeys.me.events(wallet), queryKeys.me.events(wallet, 25)],
    [queryKeys.me.providerBookings(wallet), queryKeys.me.providerBookings(wallet, 25)],
    [queryKeys.admin.disputes(wallet), queryKeys.admin.disputes(wallet, 25)],
    [queryKeys.admin.applications(wallet), queryKeys.admin.applications(wallet, 25)],
  ] as const;

  for (const [base, paginated] of cases) {
    assert.deepEqual(paginated.slice(0, base.length), base);
    assert.equal(paginated.at(-1), 25);
    assert.equal(isSessionScopedKey(paginated, wallet), true);
  }
});
