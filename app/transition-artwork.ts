// Only the live renderer owns the uniforms for the last frame it displayed.
export const copyRetroFrame = new WeakMap<HTMLCanvasElement, (to: CanvasRenderingContext2D) => boolean>();

export type TransitionArtwork = {
  image: HTMLCanvasElement;
  bounds: DOMRect;
  radius: number;
};

export function captureTransitionArtwork(pane: HTMLElement, clone: HTMLElement, viewportTop: number) {
  const artwork: TransitionArtwork[] = [];
  const copies = clone.querySelectorAll<HTMLElement>("[data-retro-overlay]");
  let useMarkup = false;
  pane.querySelectorAll<HTMLElement>("[data-retro-overlay]").forEach((overlay, index) => {
    const bounds = overlay.getBoundingClientRect();
    if (!bounds.width || !bounds.height || bounds.bottom <= viewportTop || bounds.top >= window.innerHeight) return;

    // cloneNode copies canvas dimensions, but its bitmap starts empty.
    const copy = copies[index];
    const image = copy.querySelector("canvas");
    const live = overlay.querySelector("canvas");
    try {
      const target = image?.getContext("2d");
      if (overlay.dataset.renderer === "shader" && live && image && target && copyRetroFrame.get(live)?.(target)) {
        const radius = parseFloat(getComputedStyle(overlay.parentElement!).borderTopLeftRadius);
        artwork.push({ image, bounds, radius });
        return;
      }
    } catch {
      // The live context may be lost between the last paint and the click.
    }
    // The cloned CSS overlay can be composited directly by the SVG transition.
    copy.dataset.renderer = "fallback";
    useMarkup = true;
  });
  return useMarkup ? null : artwork;
}
