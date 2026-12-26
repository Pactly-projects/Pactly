/**
 * The route table's paths and titles, kept free of page imports so a test
 * can check matching without loading every lazy page. `App.tsx` renders the
 * same paths.
 */
export interface AppRouteMeta {
  path: string;
  title: string;
  requiresSession?: boolean;
}

export const APP_ROUTES: readonly AppRouteMeta[] = [
  { path: "/", title: "Pactly" },
  { path: "/discover", title: "Discover shops · Pactly" },
  { path: "/providers/apply", title: "List your shop · Pactly" },
  { path: "/providers/:id", title: "Shop · Pactly" },
  { path: "/book/:providerId", title: "Book · Pactly" },
  { path: "/bookings/:bookingId/resume", title: "Book · Pactly", requiresSession: true },
  { path: "/proof/:id", title: "Escrow proof · Pactly" },
  { path: "/me/bookings", title: "My bookings · Pactly" },
  { path: "/me/events", title: "My events · Pactly" },
  { path: "/me/sessions", title: "Devices · Pactly" },
  { path: "/me/saved", title: "Saved shops · Pactly" },
  { path: "/panel/profile", title: "Your profile · Pactly", requiresSession: true },
  { path: "/panel/availability", title: "Availability · Pactly", requiresSession: true },
  { path: "/panel/bookings", title: "Provider bookings · Pactly", requiresSession: true },
  { path: "/panel/cash-out", title: "Cash out · Pactly", requiresSession: true },
  { path: "/panel/staff", title: "Staff · Pactly", requiresSession: true },
  { path: "/admin/resolutions", title: "Resolutions · Pactly", requiresSession: true },
  { path: "/admin/applications", title: "Applications · Pactly", requiresSession: true },
  { path: "/admin/review-reports", title: "Review reports · Pactly", requiresSession: true },
  { path: "/admin/operations", title: "Operations · Pactly", requiresSession: true },
  { path: "*", title: "Page not found · Pactly" },
];

/** Compiles a route path like `/providers/:id` into a matcher. */
function compile(path: string): RegExp {
  if (path === "*") return /^.*$/;
  const pattern = path
    .split("/")
    .map((segment) => {
      if (segment.startsWith(":")) return "[^/]+";
      return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return new RegExp(`^${pattern}/?$`);
}

/** Returns the route metadata for a pathname, falling back to the catch-all. */
export function matchAppRoute(pathname: string): AppRouteMeta {
  for (const route of APP_ROUTES) {
    if (route.path === "*") continue;
    if (compile(route.path).test(pathname)) return route;
  }
  return APP_ROUTES.find((route) => route.path === "*")!;
}
