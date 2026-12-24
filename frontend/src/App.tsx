import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Link, Route, Routes, useLocation } from "react-router";

import { ErrorBoundary, PageBoundary } from "./components/ErrorBoundary";
import { PageFallback } from "./components/PageFallback";
import { RequireSession } from "./components/RequireSession";
import { useSession } from "./lib/useSession";
import { LandingPage } from "./pages/landing/LandingPage";
import { NotFoundPage } from "./pages/not-found/NotFoundPage";

/** Every page except the landing page is split into its own chunk. */
const DiscoverPage = lazy(() => import("./pages/discover/DiscoverPage").then((module) => ({ default: module.DiscoverPage })));
const ApplyPage = lazy(() => import("./pages/apply/ApplyPage").then((module) => ({ default: module.ApplyPage })));
const ProviderProfilePage = lazy(() => import("./pages/provider/ProviderProfilePage").then((module) => ({ default: module.ProviderProfilePage })));
const BookingPage = lazy(() => import("./pages/booking/BookingPage").then((module) => ({ default: module.BookingPage })));
const ProofPage = lazy(() => import("./pages/proof/ProofPage").then((module) => ({ default: module.ProofPage })));
const MyBookingsPage = lazy(() => import("./pages/my-bookings/MyBookingsPage").then((module) => ({ default: module.MyBookingsPage })));
const EventsPage = lazy(() => import("./pages/me-events/EventsPage").then((module) => ({ default: module.EventsPage })));
const SessionsPage = lazy(() => import("./pages/me-sessions/SessionsPage").then((module) => ({ default: module.SessionsPage })));
const MySavedShopsPage = lazy(() => import("./pages/my-saved-shops/MySavedShopsPage").then((module) => ({ default: module.MySavedShopsPage })));
const ProfileEditorPage = lazy(() => import("./pages/panel/ProfileEditorPage").then((module) => ({ default: module.ProfileEditorPage })));
const AvailabilityPage = lazy(() => import("./pages/panel/AvailabilityPage").then((module) => ({ default: module.AvailabilityPage })));
const BookingsPage = lazy(() => import("./pages/panel/BookingsPage").then((module) => ({ default: module.BookingsPage })));
const CashOutPage = lazy(() => import("./pages/panel/CashOutPage").then((module) => ({ default: module.CashOutPage })));
const ResolutionsPage = lazy(() => import("./pages/admin/ResolutionsPage").then((module) => ({ default: module.ResolutionsPage })));
const ApplicationsPage = lazy(() => import("./pages/admin/ApplicationsPage").then((module) => ({ default: module.ApplicationsPage })));

/** The minimal top bar every screen shares (Task list): brand, and the
 * escrow-provenance note DESIGN.md/EXPERIENCE.md require to be visible
 * even before any booking exists. Saved shops is shown only when a session
 * is present. */
function TopBar() {
  const session = useSession();
  return (
    <div className="top-bar">
      <Link to="/" className="top-bar__brand">
        Pactly
      </Link>
      <span className="top-bar__escrow-note">Deposits held in escrow by Trustless Work</span>
      <nav className="top-bar__nav">
        <Link to="/discover">Discover</Link>
        <Link to="/me/bookings">My bookings</Link>
        {session ? <Link to="/me/saved">Saved shops</Link> : null}
        <Link to="/me/events">My events</Link>
        <Link to="/me/sessions">Devices</Link>
        <Link to="/panel/bookings">Provider panel</Link>
        <Link to="/providers/apply" className="button-ghost">
          List your shop
        </Link>
      </nav>
    </div>
  );
}

/** Moves keyboard focus to the page heading after a route change. */
function RouteFocus() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof document === "undefined") return;
    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector("h1");
      if (!(heading instanceof HTMLElement)) return;
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return null;
}

/** One page render: its own error boundary plus the shared suspense skeleton. */
function page(element: ReactNode, guard?: { area: "panel" | "admin"; title: string }): ReactNode {
  const content = guard ? (
    <RequireSession area={guard.area} title={guard.title}>
      {element}
    </RequireSession>
  ) : (
    element
  );
  return (
    <PageBoundary scope="page">
      <Suspense fallback={<PageFallback />}>{content}</Suspense>
    </PageBoundary>
  );
}

export function App() {
  const location = useLocation();
  return (
    <ErrorBoundary scope="app" resetKey={location.pathname}>
      <TopBar />
      <RouteFocus />
      <Routes>
        <Route path="/" element={page(<LandingPage />)} />
        <Route path="/discover" element={page(<DiscoverPage />)} />
        <Route path="/providers/apply" element={page(<ApplyPage />)} />
        <Route path="/providers/:id" element={page(<ProviderProfilePage />)} />
        <Route path="/book/:providerId" element={page(<BookingPage />)} />
        <Route path="/proof/:id" element={page(<ProofPage />)} />
        <Route path="/me/bookings" element={page(<MyBookingsPage />)} />
        <Route path="/me/events" element={page(<EventsPage />)} />
        <Route path="/me/sessions" element={page(<SessionsPage />)} />
        <Route path="/me/saved" element={page(<MySavedShopsPage />)} />
        <Route
          path="/panel/profile"
          element={page(<ProfileEditorPage />, { area: "panel", title: "Your profile" })}
        />
        <Route
          path="/panel/availability"
          element={page(<AvailabilityPage />, { area: "panel", title: "Availability" })}
        />
        <Route
          path="/panel/bookings"
          element={page(<BookingsPage />, { area: "panel", title: "Provider bookings" })}
        />
        <Route
          path="/panel/cash-out"
          element={page(<CashOutPage />, { area: "panel", title: "Cash out" })}
        />
        <Route
          path="/admin/resolutions"
          element={page(<ResolutionsPage />, { area: "admin", title: "Resolutions" })}
        />
        <Route
          path="/admin/applications"
          element={page(<ApplicationsPage />, { area: "admin", title: "Applications" })}
        />
        <Route path="*" element={page(<NotFoundPage />)} />
      </Routes>
    </ErrorBoundary>
  );
}
