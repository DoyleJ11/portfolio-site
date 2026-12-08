import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "../../preferences/motion-preference";
import { useRetroEffect, type RetroEffect } from "./retro-preference";

export function RetroMedia({ className, children }: { className?: string; children: ReactNode }) {
  const effect = useRetroEffect();
  return (
    <div className={className ? `project-media ${className}` : "project-media"}>
      {children}
      {effect !== "off" && <RetroOverlay key={effect} effect={effect} />}
    </div>
  );
}

function RetroOverlay({ effect }: { effect: Exclude<RetroEffect, "off"> }) {
  const reducedMotion = useReducedMotion();
  const overlay = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = overlay.current;
    const output = canvas.current;
    const artwork = layer?.parentElement;
    if (!layer || !output || !artwork) return;

    let active = true;
    let stop: (() => void) | undefined;
    function showFallback() {
      if (active && layer) layer.dataset.renderer = "fallback";
    }

    import("./retro-renderer").then(({ startRetroEffect }) => {
      if (!active) return;
      stop = startRetroEffect(artwork, output, effect, reducedMotion, (renderer) => {
        if (active) layer.dataset.renderer = renderer;
      });
    }).catch(showFallback);

    return () => {
      active = false;
      stop?.();
      layer.dataset.renderer = "fallback";
    };
  }, [effect, reducedMotion]);

  return (
    <div className="retro-overlay" data-retro-overlay={effect} data-renderer="fallback" ref={overlay} aria-hidden="true">
      <canvas ref={canvas} width={1} height={1} />
    </div>
  );
}
