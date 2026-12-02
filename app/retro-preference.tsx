import { useSyncExternalStore } from "react";

const effects = {
  off: "Off",
  "crt-wave": "CRT wave",
  "dithered-grain": "Dithered grain",
  "crt-grain": "CRT + grain",
} as const;

export type RetroEffect = keyof typeof effects;

const storageKey = "portfolio-retro-effect";
const preferenceChanged = "portfolio-retro-effect-change";
let sessionEffect: RetroEffect | undefined;

function isRetroEffect(value: string | null): value is RetroEffect {
  return value !== null && Object.hasOwn(effects, value);
}

function getEffect(): RetroEffect {
  if (sessionEffect) return sessionEffect;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (isRetroEffect(saved)) return saved;
  } catch {
    // The selector still works for this session when storage is unavailable.
  }
  return "off";
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(preferenceChanged, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(preferenceChanged, update);
  };
}

export function useRetroEffect() {
  return useSyncExternalStore(subscribe, getEffect, (): RetroEffect => "off");
}

export function RetroEffectSelect() {
  const effect = useRetroEffect();

  return (
    <label className="retro-effect-select">
      Effects
      <select
        value={effect}
        onChange={({ currentTarget }) => {
          const value = currentTarget.value;
          if (!isRetroEffect(value)) return;
          sessionEffect = value;
          try {
            window.localStorage.setItem(storageKey, value);
            sessionEffect = undefined;
          } catch {
            // Keep the session choice when storage is unavailable.
          }
          window.dispatchEvent(new Event(preferenceChanged));
        }}
      >
        {Object.entries(effects).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </label>
  );
}
