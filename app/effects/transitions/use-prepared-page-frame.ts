import { useEffect, useRef, type RefObject } from "react";
import type { startPageBleedShader } from "./page-bleed-shader";

export type PreparedPageFrame = {
  image: HTMLCanvasElement;
  width: number;
  height: number;
  startShader: typeof startPageBleedShader;
};

export function usePreparedPageFrame(
  pane: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  const frame = useRef<PreparedPageFrame | null>(null);

  useEffect(() => {
    const element = pane.current;
    if (!enabled || !element || typeof window.WebGLRenderingContext !== "function") {
      return;
    }

    let revision = 0;
    let pending: number;

    const prepare = () => {
      const currentRevision = ++revision;
      frame.current = null;
      window.clearTimeout(pending);
      pending = window.setTimeout(() => {
        void capture(element, currentRevision).catch(() => {
          // The live HTML can still play the SVG transition.
        });
      }, 80);
    };

    async function capture(element: HTMLDivElement, currentRevision: number) {
      const [{ capturePageFrame }, { startPageBleedShader }] = await Promise.all([
        import("./capture-page-frame"),
        import("./page-bleed-shader"),
        document.fonts.ready,
        ...Array.from(element.querySelectorAll<HTMLImageElement>("img:not([data-frame-exclude])"), image => image.decode()),
      ]);
      if (currentRevision !== revision) return;

      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;

      const background = getComputedStyle(document.documentElement).backgroundColor;
      const image = await capturePageFrame(element, width, height, background);
      if (currentRevision === revision) {
        frame.current = { image, width, height, startShader: startPageBleedShader };
      }
    }

    const observer = new ResizeObserver(prepare);
    observer.observe(element);

    return () => {
      revision++;
      observer.disconnect();
      window.clearTimeout(pending);
      frame.current = null;
    };
  }, [enabled, pane]);

  return frame;
}
