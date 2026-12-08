import { createChoicePreference } from "../../preferences/choice-preference";

export const transitionStyles = {
  "luma-dissolve": { label: "Luma dissolve (new)", duration: 1450 },
  "pixel-bleed": { label: "Pixel bleed (old)", duration: 1040 },
} as const;

export type TransitionStyle = keyof typeof transitionStyles;
export const defaultTransition: TransitionStyle = "luma-dissolve";
export const transitionPreference = createChoicePreference<TransitionStyle>(
  "portfolio-transition", defaultTransition,
  (value): value is TransitionStyle => value !== null && Object.hasOwn(transitionStyles, value),
);
