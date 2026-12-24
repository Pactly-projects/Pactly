/**
 * Suspense fallback while a lazily loaded page chunk downloads. Uses the
 * same skeleton classes as the provider card skeleton so the loading screen
 * matches the rest of the interface.
 */
export function PageFallback() {
  return (
    <div className="page page-loading" role="status" aria-live="polite" aria-label="Loading page">
      <div className="skeleton-block skeleton-block--name" style={{ width: "12rem", height: "1.75rem" }} />
      <div className="skeleton-block skeleton-block--meta" style={{ width: "100%", maxWidth: "36rem", height: "1rem", marginTop: "var(--space-3)" }} />
      <div className="skeleton-block skeleton-block--tile" style={{ width: "100%", maxWidth: "48rem", height: "12rem", marginTop: "var(--space-4)" }} />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
