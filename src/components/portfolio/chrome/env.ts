// Client-only flags and the global Lenis handle shared by the chrome components.

import { useSyncExternalStore } from "react";
import type Lenis from "lenis";

export const getLenis = (): Lenis | undefined => (window as unknown as { lenis?: Lenis }).lenis;

const never = () => () => {};
/** False in the server HTML and during hydration, true afterwards. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
