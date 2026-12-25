import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Link, Route, Routes, useLocation } from "react-router";

import { ErrorBoundary, PageBoundary } from "./components/ErrorBoundary";
import { PageFallback } from "./components/PageFallback";
import { RequireSession } from "./components/RequireSession";
import { useSession } from "./lib/useSession";
import { LandingPage } from "./pages/landing/LandingPage";
import { NotFoundPage } from "./pages/not-found/NotFoundPage";
import { DiscoverPage } from "./pages/discover/DiscoverPage";
import { ProviderProfilePage } from "./pages/provider/ProviderProfilePage";
import { ProfileEditorPage } from "./pages/panel/ProfileEditorPage";
import { AvailabilityPage } from "./pages/panel/AvailabilityPage";
import { BookingsPage } from "./pages/panel/BookingsPage";
import { CashOutPage } from "./pages/panel/CashOutPage";
import { BookingPage } from "./pages/booking/BookingPage";
import { ProofPage } from "./pages/proof/ProofPage";
import { MyBookingsPage } from "./pages/my-bookings/MyBookingsPage";
import { EventsPage } from "./pages/me-events/EventsPage";
import { SessionsPage } from "./pages/me-sessions/SessionsPage";
import { ResolutionsPage } from "./pages/admin/ResolutionsPage";
import { ApplicationsPage } from "./pages/admin/ApplicationsPage";
import { ApplyPage } from "./pages/apply/ApplyPage";
import { RequireAdmin, RequireSession } from "./session/SessionProvider";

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
        <Route path="/" element={<LandingPage />} />
        <Route path="*" element={page(<NotFoundPage />)} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/providers/apply" element={<ApplyPage />} />
        <Route path="/providers/:id" element={<ProviderProfilePage />} />
        <Route path="/book/:providerId" element={<BookingPage />} />
        <Route path="/bookings/:bookingId/resume" element={<RequireSession><BookingPage /></RequireSession>} />
        <Route path="/proof/:id" element={<ProofPage />} />
        <Route path="/me/bookings" element={<RequireSession><MyBookingsPage /></RequireSession>} />
        <Route path="/me/events" element={<RequireSession><EventsPage /></RequireSession>} />
        <Route path="/me/sessions" element={<RequireSession><SessionsPage /></RequireSession>} />
        <Route path="/panel/profile" element={<RequireSession><ProfileEditorPage /></RequireSession>} />
        <Route path="/panel/availability" element={<RequireSession><AvailabilityPage /></RequireSession>} />
        <Route path="/panel/bookings" element={<RequireSession><BookingsPage /></RequireSession>} />
        <Route path="/panel/cash-out" element={<RequireSession><CashOutPage /></RequireSession>} />
        <Route path="/admin/resolutions" element={<RequireAdmin><ResolutionsPage /></RequireAdmin>} />
        <Route path="/admin/applications" element={<RequireAdmin><ApplicationsPage /></RequireAdmin>} />
      </Routes>
    </ErrorBoundary>
  );
}
