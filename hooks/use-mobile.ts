
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Detects mobile screen sizes for BudgetWise.
 * It receives viewport information from the browser.
 * It subscribes to changes in the browser's media query.
 * It updates the mobile layout when the viewport changes.
 * It returns a boolean indicating whether the screen is mobile-sized.
 */

import { useSyncExternalStore } from "react";

const MOBILE_BREAKPOINT = 768;

const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

// Subscribe to viewport changes
function subscribe(callback: () => void) {
  const mediaQuery = window.matchMedia(MOBILE_QUERY);

  mediaQuery.addEventListener("change", callback);

  return () => {
    mediaQuery.removeEventListener("change", callback);
  };
}

// Read the current viewport state
function getSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches;
}

// Default value during server rendering
function getServerSnapshot() {
  return false;
}

// Export mobile detection hook
export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
}
