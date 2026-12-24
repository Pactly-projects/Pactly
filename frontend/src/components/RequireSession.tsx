import { useState, type ReactNode } from "react";

import { PageMasthead } from "./PageMasthead";
import { SignInPanel } from "./SignInPanel";
import { getSession, type Session } from "../wallet";

/**
 * Route-level guard for the signed-in screens (provider panel and Pactly
 * admin). When no session is present it renders a clear sign-in state
 * instead of an empty page. Once sign-in succeeds the page renders and
 * reads the stored session itself.
 *
 * Pages still handle an expired or non-authorised session returned by the
 * backend (the API answers 401/403 with its own message).
 */
export function RequireSession({
  children,
  area,
  title,
}: {
  children: ReactNode;
  area: "panel" | "admin";
  title: string;
}) {
  const [session, setSession] = useState<Session | undefined>(() => getSession());

  if (!session) {
    return (
      <div className="page">
        <PageMasthead
          eyebrow={area === "admin" ? "Pactly admin" : "Provider panel"}
          title={title}
          lede="Sign in with a passkey to continue."
        />
        <SignInPanel onSignedIn={setSession} />
      </div>
    );
  }

  return <>{children}</>;
}
