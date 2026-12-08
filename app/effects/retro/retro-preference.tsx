import { createChoicePreference } from "../../preferences/choice-preference";

const effects = {
  off: "Off",
  "crt-wave": "CRT wave",
  "dithered-grain": "Dithered grain",
  "crt-grain": "CRT + grain",
} as const;

export type RetroEffect = keyof typeof effects;

const preference = createChoicePreference<RetroEffect>(
  "portfolio-retro-effect", "off",
  (value): value is RetroEffect => value !== null && Object.hasOwn(effects, value),
);

export const useRetroEffect = preference.useChoice;

export function RetroEffectSelect() {
  const effect = useRetroEffect();

  return (
    <label className="retro-effect-select">
      Effects
      <select
        value={effect}
        onChange={({ currentTarget }) => preference.set(currentTarget.value)}
      >
        {Object.entries(effects).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </label>
  );
}
