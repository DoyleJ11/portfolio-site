import { useSyncExternalStore } from "react";

export function createChoicePreference<T extends string>(
  key: string,
  initial: T,
  isChoice: (value: string | null) => value is T,
) {
  function get() {
    try {
      const saved = window.localStorage.getItem(key);
      if (isChoice(saved)) return saved;
    } catch {
      // Storage can be unavailable in private or restricted browsing.
    }
    return initial;
  }

  function subscribe(update: () => void) {
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }

  function useChoice() {
    return useSyncExternalStore(subscribe, get, () => initial);
  }

  return { get, useChoice };
}
