import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Link, Route, Routes, useLocation } from "react-router";

import { applyPageMeta, pageMetaFor } from "./lib/pageMeta";

import { LOCALES, LOCALE_LABELS, type Locale } from "./i18n/catalogue";
import { useI18n } from "./i18n/I18nProvider";

import { ErrorBoundary, PageBoundary } from "./components/ErrorBoundary";
import { PageFallback } from "./components/PageFallback";
import { LandingPage } from "./pages/landing/LandingPage";
import { NotFoundPage } from "./pages/not-found/NotFoundPage";
import { useBookingStreamSession } from "./api/hooks";
import { RequireAdmin, RequireSession, useSession } from "./session/SessionProvider";

/** Every page except the landing page is split into its own chunk. */
const DiscoverPage = lazy(() => import("./pages/discover/DiscoverPage").then((module) => ({ default: module.DiscoverPage })));
const ProviderProfilePage = lazy(() => import("./pages/provider/ProviderProfilePage").then((module) => ({ default: module.ProviderProfilePage })));
const ProfileEditorPage = lazy(() => import("./pages/panel/ProfileEditorPage").then((module) => ({ default: module.ProfileEditorPage })));
const AvailabilityPage = lazy(() => import("./pages/panel/AvailabilityPage").then((module) => ({ default: module.AvailabilityPage })));
const BookingsPage = lazy(() => import("./pages/panel/BookingsPage").then((module) => ({ default: module.BookingsPage })));
const CashOutPage = lazy(() => import("./pages/panel/CashOutPage").then((module) => ({ default: module.CashOutPage })));
const StaffPage = lazy(() => import("./pages/panel/StaffPage").then((module) => ({ default: module.StaffPage })));
const BookingPage = lazy(() => import("./pages/booking/BookingPage").then((module) => ({ default: module.BookingPage })));
const ProofPage = lazy(() => import("./pages/proof/ProofPage").then((module) => ({ default: module.ProofPage })));
const MyBookingsPage = lazy(() => import("./pages/my-bookings/MyBookingsPage").then((module) => ({ default: module.MyBookingsPage })));
const EventsPage = lazy(() => import("./pages/me-events/EventsPage").then((module) => ({ default: module.EventsPage })));
const SessionsPage = lazy(() => import("./pages/me-sessions/SessionsPage").then((module) => ({ default: module.SessionsPage })));
const ResolutionsPage = lazy(() => import("./pages/admin/ResolutionsPage").then((module) => ({ default: module.ResolutionsPage })));
const ApplicationsPage = lazy(() => import("./pages/admin/ApplicationsPage").then((module) => ({ default: module.ApplicationsPage })));
const ApplyPage = lazy(() => import("./pages/apply/ApplyPage").then((module) => ({ default: module.ApplyPage })));
const ReviewReportsPage = lazy(() => import("./pages/admin/ReviewReportsPage").then((module) => ({ default: module.ReviewReportsPage })));
const OperationsPage = lazy(() => import("./pages/admin/OperationsPage").then((module) => ({ default: module.OperationsPage })));
const MySavedShopsPage = lazy(() => import("./pages/my-saved-shops/MySavedShopsPage").then((module) => ({ default: module.MySavedShopsPage })));

/** Keeps the document title and the robots tag in step with the route
 * (issue #361), so client-side navigation matches what the server sent. */
function PageMetaSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = pageMetaFor(pathname);
    // A shop page sets its own title once the shop has loaded.
    if (/^\/providers\/(?!apply\/?$)[^/]+\/?$/.test(pathname)) {
      applyPageMeta(document, { ...meta, title: document.title });
      return;
    }
    applyPageMeta(document, meta);
  }, [pathname]);
  return null;
}

/** The minimal top bar every screen shares (Task list): brand, and the
 * escrow-provenance note DESIGN.md/EXPERIENCE.md require to be visible
 * even before any booking exists. Saved shops is shown only when a session
 * is present. */
function TopBar() {
  const { locale, setLocale, t } = useI18n();
  const { session } = useSession();
  return (
    <div className="top-bar">
      <Link to="/" className="top-bar__brand">
        Pactly
      </Link>
      <span className="top-bar__escrow-note">{t("app.escrowNote")}</span>
      <nav className="top-bar__nav">
        <Link to="/discover">{t("app.discover")}</Link>
        <Link to="/me/bookings">{t("app.myBookings")}</Link>
        {session ? <Link to="/me/saved">{t("app.savedShops")}</Link> : null}
        <Link to="/me/events">{t("app.myEvents")}</Link>
        <Link to="/me/sessions">{t("app.devices")}</Link>
        <Link to="/panel/bookings">{t("app.providerPanel")}</Link>
        <Link to="/providers/apply" className="button-ghost">
          {t("app.listYourShop")}
        </Link>
        <label className="top-bar__language">
          <span className="visually-hidden">{t("app.language")}</span>
          <select
            aria-label={t("app.language")}
            value={locale}
            onChange={(event) => setLocale(event.target.value as Locale)}
          >
            {LOCALES.map((option) => (
              <option key={option} value={option}>
                {LOCALE_LABELS[option]}
              </option>
            ))}
          </select>
        </label>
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

/** One page render: its own error boundary plus the shared suspense
 * skeleton. `guard` wraps the page in the session or admin route guard. */
function page(element: ReactNode, guard?: "session" | "admin"): ReactNode {
  let content = element;
  if (guard === "admin") content = <RequireAdmin>{element}</RequireAdmin>;
  if (guard === "session") content = <RequireSession>{element}</RequireSession>;
  return (
    <PageBoundary scope="page">
      <Suspense fallback={<PageFallback />}>{content}</Suspense>
    </PageBoundary>
  );
}

export function App() {
  useBookingStreamSession();
  const location = useLocation();
  return (
    <ErrorBoundary scope="app" resetKey={location.pathname}>
      <PageMetaSync />
      <TopBar />
      <RouteFocus />
      <Routes>
        <Route path="/" element={page(<LandingPage />)} />
        <Route path="/discover" element={page(<DiscoverPage />)} />
        <Route path="/providers/apply" element={page(<ApplyPage />)} />
        <Route path="/providers/:id" element={page(<ProviderProfilePage />)} />
        <Route path="/book/:providerId" element={page(<BookingPage />)} />
        <Route path="/bookings/:bookingId/resume" element={page(<BookingPage />, "session")} />
        <Route path="/proof/:id" element={page(<ProofPage />)} />
        <Route path="/me/bookings" element={page(<MyBookingsPage />, "session")} />
        <Route path="/me/events" element={page(<EventsPage />, "session")} />
        <Route path="/me/saved" element={page(<MySavedShopsPage />, "session")} />
        <Route path="/me/sessions" element={page(<SessionsPage />, "session")} />
        <Route path="/panel/profile" element={page(<ProfileEditorPage />, "session")} />
        <Route path="/panel/availability" element={page(<AvailabilityPage />, "session")} />
        <Route path="/panel/bookings" element={page(<BookingsPage />, "session")} />
        <Route path="/panel/cash-out" element={page(<CashOutPage />, "session")} />
        <Route path="/panel/staff" element={page(<StaffPage />, "session")} />
        <Route path="/admin/resolutions" element={page(<ResolutionsPage />, "admin")} />
        <Route path="/admin/applications" element={page(<ApplicationsPage />, "admin")} />
        <Route path="/admin/review-reports" element={page(<ReviewReportsPage />, "admin")} />
        <Route path="/admin/operations" element={page(<OperationsPage />, "admin")} />
        <Route path="*" element={page(<NotFoundPage />)} />
      </Routes>
    </ErrorBoundary>
  );
}
