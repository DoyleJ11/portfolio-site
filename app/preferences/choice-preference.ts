import { useSyncExternalStore } from "react";

export function createChoicePreference<T extends string>(
  key: string,
  initial: T,
  isChoice: (value: string | null) => value is T,
) {
  const changed = `${key}-change`;
  let sessionChoice: T | undefined;

  function get() {
    if (sessionChoice !== undefined) return sessionChoice;
    try {
      const saved = window.localStorage.getItem(key);
      if (isChoice(saved)) return saved;
    } catch {
      // Storage can be unavailable in private or restricted browsing.
    }
    return initial;
  }

  function set(value: string) {
    if (!isChoice(value)) return;
    try {
      window.localStorage.setItem(key, value);
      sessionChoice = undefined;
    } catch {
      sessionChoice = value;
    }
    window.dispatchEvent(new Event(changed));
  }

  function subscribe(update: () => void) {
    window.addEventListener("storage", update);
    window.addEventListener(changed, update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener(changed, update);
    };
  }

  function useChoice() {
    return useSyncExternalStore(subscribe, get, () => initial);
  }

  return { get, set, useChoice };
}
