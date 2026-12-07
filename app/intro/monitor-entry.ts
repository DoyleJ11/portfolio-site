import { useLayoutEffect } from "react";

// Flight time in milliseconds. Power-on starts when the Workbench route commits.
export const entry = {
  flightMs: 1120,
  settleMs: 240,
  glassOverscan: 0.89,
  powerOnMs: 430,
};

export type MonitorFlight = {
  started: number;
  frame: DOMRect;
  canvas: HTMLSpanElement;
};

export function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// Let the flight and shutters paint across the scrollbar gutter while keeping
// the page underneath at its original width, including during the route swap.
export function useEntryViewport(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const gutter = window.innerWidth - document.body.getBoundingClientRect().width;
    root.style.setProperty("--entry-gutter", `${Math.max(0, gutter)}px`);
    root.classList.add("entering-crt");
    return () => {
      root.classList.remove("entering-crt");
      root.style.removeProperty("--entry-gutter");
    };
  }, [active]);
}
