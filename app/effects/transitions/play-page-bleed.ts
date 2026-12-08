import { transitionStyles, type TransitionStyle } from "./transition-style";
import { createTransitionRevealMap } from "./transition-reveal-map";
import type { PreparedPageFrame } from "./use-prepared-page-frame";
import type { TransitionArtwork } from "./transition-artwork";

type BleedLayers = {
  layer: HTMLDivElement;
  source: HTMLDivElement;
  canvas: HTMLCanvasElement;
  filter: SVGFilterElement;
};

export type PageBleedSnapshot = {
  markup: HTMLDivElement;
  top: number;
  paneOffsetTop: number;
  paneOffsetLeft: number;
  frame: PreparedPageFrame | null;
  artwork: TransitionArtwork[];
};

function cropToViewport(
  frame: PreparedPageFrame,
  snapshot: PageBleedSnapshot,
  width: number,
  height: number,
  background: string,
) {
  const image = document.createElement("canvas");
  // Keep fine scanlines at the artwork's sampling density when the viewport
  // fits within the same pixel budget as the prepared page.
  const sourceRatio = snapshot.artwork.reduce(
    (ratio, { image, bounds }) => Math.max(ratio, image.width / bounds.width),
    frame.image.width / frame.width,
  );
  const ratio = Math.min(
    sourceRatio,
    Math.sqrt((frame.image.width * frame.image.height) / (width * height)),
  );
  image.width = Math.round(width * ratio);
  image.height = Math.round(height * ratio);
  const context = image.getContext("2d");
  if (!context) return null;

  context.fillStyle = background;
  context.fillRect(0, 0, image.width, image.height);
  context.drawImage(
    frame.image,
    snapshot.paneOffsetLeft * ratio,
    snapshot.paneOffsetTop * ratio,
    frame.width * ratio,
    frame.height * ratio,
  );
  // Put the treated artwork above the cached HTML at its click-time position.
  for (const { image: pixels, bounds, radius } of snapshot.artwork) {
    const x = Math.round(bounds.left * ratio);
    const y = Math.round((bounds.top - snapshot.top) * ratio);
    const w = Math.round(bounds.right * ratio) - x;
    const h = Math.round((bounds.bottom - snapshot.top) * ratio) - y;
    context.save();
    context.beginPath();
    context.roundRect(x, y, w, h, radius * ratio);
    context.clip();
    context.drawImage(pixels, x, y, w, h);
    context.restore();
  }
  return image;
}

export function playPageBleed(
  { layer, source, canvas, filter }: BleedLayers,
  snapshot: PageBleedSnapshot,
  incomingPane: HTMLElement,
  style: TransitionStyle,
) {
  const isDissolve = style === "luma-dissolve";
  layer.style.top = `${snapshot.top}px`;
  layer.hidden = false;
  let active = true;
  let stopShader: (() => void) | null = null;
  let finishTimer: number | undefined;
  let pendingFrame = 0;
  const mapImage = filter.querySelector<SVGFEImageElement>("[data-reveal-map]");

  function finish() {
    if (!active) return;
    active = false;
    window.removeEventListener("resize", finish);
    cancelAnimationFrame(pendingFrame);
    window.clearTimeout(finishTimer);
    stopShader?.();
    layer.hidden = true;
    delete layer.dataset.renderer;
    source.replaceChildren();
    mapImage?.removeAttribute("href");
    canvas.width = 1;
    canvas.height = 1;
  }

  window.addEventListener("resize", finish, { once: true });
  function start() {
    const map = isDissolve ? createTransitionRevealMap(layer, incomingPane) : null;
    const { clientWidth: width, clientHeight: height } = layer;
    const frame = snapshot.frame;
    if (frame && width && height) {
      const image = cropToViewport(
        frame,
        snapshot,
        width,
        height,
        getComputedStyle(source).backgroundColor,
      );
      if (image) {
        canvas.width = image.width;
        canvas.height = image.height;
        stopShader = frame.startShader(canvas, image, style, finish, map);
        if (stopShader) {
          layer.dataset.renderer = "shader";
          return;
        }
      }
    }

    const animations = filter.querySelectorAll("animate");
    if (typeof animations[0]?.beginElement !== "function" || (isDissolve && !map)) {
      finish();
      return;
    }
    if (map && mapImage) mapImage.setAttribute("href", map.toDataURL("image/jpeg", 0.94));
    layer.dataset.renderer = "svg";
    animations.forEach((animation) => animation.beginElement());
    finishTimer = window.setTimeout(finish, transitionStyles[style].duration);
  }

  source.replaceChildren(snapshot.markup);
  if (isDissolve) {
    // Hold the treated outgoing frame while the router restores the new scroll
    // position. Then the exposure map lines up with the artwork on screen.
    pendingFrame = requestAnimationFrame(start);
  } else {
    start();
  }

  return finish;
}
