import { createChoicePreference } from "../../preferences/choice-preference";

const effects = ["off", "crt-wave", "dithered-grain", "crt-grain"] as const;
export type RetroEffect = (typeof effects)[number];

const preference = createChoicePreference<RetroEffect>(
  "portfolio-retro-effect", "off",
  (value): value is RetroEffect => effects.some(effect => effect === value),
);

export const useRetroEffect = preference.useChoice;
