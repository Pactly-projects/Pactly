import { useEffect, useState } from "react";

import { SESSION_CHANGED_EVENT, getSession, type Session } from "../wallet";

/** Reads the stored session and refreshes when the wallet signs in or out. */
export function useSession(): Session | undefined {
  const [session, setSession] = useState<Session | undefined>(() => getSession());

  useEffect(() => {
    if (typeof window === "undefined") return;
    const refresh = (): void => setSession(getSession());
    window.addEventListener(SESSION_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(SESSION_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return session;
}
