import { useEffect } from "react";
import { Link } from "react-router";

export const NOT_FOUND_TITLE = "Page not found · Pactly";

/**
 * Catch-all route: shown for any path the route table does not know. Offers
 * the two paths a lost visitor most likely wants (discovery and their own
 * bookings) and sets the document title.
 */
export function NotFoundPage() {
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = NOT_FOUND_TITLE;
    }
  }, []);

  return (
    <div className="page not-found">
      <p className="editorial-masthead__eyebrow">404</p>
      <h1>Page not found</h1>
      <p>That link does not match any page in Pactly. Try one of these instead:</p>
      <div className="not-found__links">
        <Link to="/discover" className="button-primary">
          Discover shops
        </Link>
        <Link to="/me/bookings" className="button-ghost">
          My bookings
        </Link>
      </div>
    </div>
  );
}
