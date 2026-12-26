import { useEffect, useState } from "react";

export const REDUCED_MOTION_MEDIA_QUERY = "(prefers-reduced-motion: reduce)";

export interface MatchMediaHost {
  matchMedia?: (query: string) => {
    matches: boolean;
    addEventListener?: (type: "change", listener: (event: { matches: boolean }) => void) => void;
    removeEventListener?: (type: "change", listener: (event: { matches: boolean }) => void) => void;
  };
}

/** Read the current system reduced-motion setting safely in browser or SSR/Node tests. */
export function readPrefersReducedMotion(
  host: MatchMediaHost | undefined = typeof window !== "undefined" ? window : undefined,
): boolean {
  return Boolean(host?.matchMedia?.(REDUCED_MOTION_MEDIA_QUERY).matches);
}

/**
 * Single React hook for reduced-motion preference across all animated Pactly components.
 * Subscribes to live `prefers-reduced-motion` media query changes so toggling the OS
 * accessibility setting updates motion immediately without reloading the page.
 */
export function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState<boolean>(() => readPrefersReducedMotion());

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mediaQueryList = window.matchMedia(REDUCED_MOTION_MEDIA_QUERY);
    setPrefersReduced(mediaQueryList.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReduced(event.matches);
    };

    if (typeof mediaQueryList.addEventListener === "function") {
      mediaQueryList.addEventListener("change", handleChange);
      return () => mediaQueryList.removeEventListener("change", handleChange);
    }
    return undefined;
  }, []);

  return prefersReduced;
}
