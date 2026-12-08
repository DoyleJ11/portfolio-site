import { useSyncExternalStore } from "react";

const storageKey = "portfolio-motion";
const preferenceChanged = "portfolio-motion-change";
const devicePreference = "(prefers-reduced-motion: reduce)";
let sessionOverride: boolean | undefined;

export function isMotionReduced() {
  if (sessionOverride !== undefined) return sessionOverride;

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
  window.addEventListener(preferenceChanged, update);

  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("storage", update);
    window.removeEventListener(preferenceChanged, update);
  };
}

export function useReducedMotion(serverReducedMotion = false) {
  return useSyncExternalStore(subscribe, isMotionReduced, () => serverReducedMotion);
}

function setReducedMotion(reduced: boolean) {
  sessionOverride = reduced;

  try {
    window.localStorage.setItem(storageKey, reduced ? "reduce" : "allow");
    sessionOverride = undefined;
  } catch {
    // Keep the override for this session if it cannot be saved.
  }

  window.dispatchEvent(new Event(preferenceChanged));
}

export function MotionToggle() {
  const reduced = useReducedMotion();

  return (
    <label className="motion-toggle">
      <input
        type="checkbox"
        checked={reduced}
        onChange={({ currentTarget }) => setReducedMotion(currentTarget.checked)}
      />
      Reduce motion
    </label>
  );
}
