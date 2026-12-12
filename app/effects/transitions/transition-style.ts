import { createChoicePreference } from "../../preferences/choice-preference";

export const transitionDurations = {
  "luma-dissolve": 1450,
  "pixel-bleed": 1040,
} as const;

export type TransitionStyle = keyof typeof transitionDurations;
export const defaultTransition: TransitionStyle = "luma-dissolve";
export const transitionPreference = createChoicePreference<TransitionStyle>(
  "portfolio-transition", defaultTransition,
  (value): value is TransitionStyle => value !== null && Object.hasOwn(transitionDurations, value),
);
