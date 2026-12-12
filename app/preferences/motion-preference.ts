import { useSyncExternalStore } from "react";

const storageKey = "portfolio-motion";
const devicePreference = "(prefers-reduced-motion: reduce)";

export function isMotionReduced() {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === "reduce" || saved === "allow") return saved === "reduce";
  } catch {
    // The device setting still works when storage is unavailable.
  }

  return window.matchMedia(devicePreference).matches;
}

function subscribe(update: () => void) {
  const media = window.matchMedia(devicePreference);
  media.addEventListener("change", update);
  window.addEventListener("storage", update);

  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("storage", update);
  };
}

export function useReducedMotion(serverReducedMotion = false) {
  return useSyncExternalStore(subscribe, isMotionReduced, () => serverReducedMotion);
}
