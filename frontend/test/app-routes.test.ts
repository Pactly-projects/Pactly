import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { APP_ROUTES, matchAppRoute } from "../src/routes";
import { NOT_FOUND_TITLE, NotFoundPage } from "../src/pages/not-found/NotFoundPage";
import { MySavedShopsPage } from "../src/pages/my-saved-shops/MySavedShopsPage";
import { SessionProvider } from "../src/session/SessionProvider";

test("an unknown path matches the catch-all and renders the not-found page", () => {
  assert.equal(matchAppRoute("/definitely-not-a-page").path, "*");
  assert.equal(APP_ROUTES.at(-1)?.path, "*");

  const html = renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: ["/unknown"] }, createElement(NotFoundPage)),
  );
  assert.ok(html.includes("Page not found"));
  assert.ok(html.includes('href="/discover"'));
  assert.ok(html.includes('href="/me/bookings"'));
  assert.equal(NOT_FOUND_TITLE, "Page not found · Pactly");
});

function withFakeSessionStorage(session: { token: string; walletAddress: string } | undefined, run: () => void): void {
  const values = new Map<string, string>();
  if (session) values.set("pactly.session", JSON.stringify(session));
  const previous = (globalThis as { sessionStorage?: unknown }).sessionStorage;
  (globalThis as { sessionStorage?: unknown }).sessionStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
  try {
    run();
  } finally {
    (globalThis as { sessionStorage?: unknown }).sessionStorage = previous;
  }
}

test("the saved-shops path matches its route and renders the signed-out state", () => {
  assert.equal(matchAppRoute("/me/saved").path, "/me/saved");

  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  withFakeSessionStorage(undefined, () => {
    const html = renderToStaticMarkup(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(MemoryRouter, { initialEntries: ["/me/saved"] }, createElement(SessionProvider, null, createElement(MySavedShopsPage))),
      ),
    );
    assert.ok(html.includes("Saved shops"));
    assert.ok(html.includes("Sign in to see your saved shops"));
  });
});

test("the saved-shops empty state links to discovery", () => {
  const session = { token: "test-token", walletAddress: "GCLIENTSAVEDSHOPTEST" };
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(["saved-shops", session.walletAddress], { shops: [] });

  withFakeSessionStorage(session, () => {
    const html = renderToStaticMarkup(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(MemoryRouter, { initialEntries: ["/me/saved"] }, createElement(SessionProvider, null, createElement(MySavedShopsPage))),
      ),
    );
    assert.ok(html.includes("No saved shops yet"));
    assert.ok(html.includes('href="/discover"'));
  });
});

test("panel and admin routes are marked as requiring a session", () => {
  for (const path of [
    "/panel/profile",
    "/panel/availability",
    "/panel/bookings",
    "/panel/cash-out",
    "/admin/resolutions",
    "/admin/applications",
  ]) {
    assert.equal(matchAppRoute(path).requiresSession, true, path);
  }
});
