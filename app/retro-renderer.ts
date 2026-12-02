import type { RetroEffect } from "./retro-preference";
import { createRetroShader } from "./retro-shader";

const pointerFadeMs = 260;
const crtCycle = 4_800;
const maxPixels = 850_000;

function composeArtwork(
  context: CanvasRenderingContext2D,
  artwork: HTMLElement,
  bounds: DOMRect,
  images: HTMLImageElement[],
  ratio: number,
) {
  const { width, height } = bounds;
  context.canvas.width = Math.max(1, Math.round(width * ratio));
  context.canvas.height = Math.max(1, Math.round(height * ratio));
  context.setTransform(context.canvas.width / width, 0, 0, context.canvas.height / height, 0, 0);
  context.fillStyle = getComputedStyle(artwork).backgroundColor;
  context.fillRect(0, 0, width, height);

  for (const image of images) {
    const box = image.getBoundingClientRect();
    const x = box.left - bounds.left;
    const y = box.top - bounds.top;
    const style = getComputedStyle(image);
    if (style.objectFit === "cover") {
      const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
      const sourceWidth = box.width / scale;
      const sourceHeight = box.height / scale;
      // The current covers use centered or percentage positioning on each axis.
      const [positionX, positionY] = style.objectPosition.split(" ").map(Number.parseFloat);
      context.drawImage(
        image,
        (image.naturalWidth - sourceWidth) * (positionX / 100),
        (image.naturalHeight - sourceHeight) * (positionY / 100),
        sourceWidth,
        sourceHeight,
        x,
        y,
        box.width,
        box.height,
      );
    } else {
      context.drawImage(image, x, y, box.width, box.height);
    }
  }
}

export function startRetroEffect(
  artwork: HTMLElement,
  output: HTMLCanvasElement,
  effect: Exclude<RetroEffect, "off">,
  reducedMotion: boolean,
  setRenderer: (renderer: "shader" | "fallback") => void,
) {
  const images = Array.from(artwork.querySelectorAll<HTMLImageElement>(":scope > img"));
  const context = document.createElement("canvas").getContext("2d");
  const shader = images.length && context ? createRetroShader(output, effect) : null;
  if (!shader || !context) {
    setRenderer("fallback");
    return;
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  const finePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
  const moves = !reducedMotion && effect !== "dithered-grain";
  let pointerX = 0;
  let pointerY = 0;
  let pointerLeftAt = -Infinity;
  let hovering = false;
  let visible = false;
  let ready = false;
  let shown = false;
  let frame: number | null = null;

  function cancelDraw() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }

  function syncDraw() {
    if (signal.aborted || !ready || !visible || document.hidden) {
      cancelDraw();
    } else if (frame === null) {
      frame = requestAnimationFrame(draw);
    }
  }

  function draw(now: number) {
    frame = null;
    const fade = Math.max(0, 1 - Math.max(0, now - pointerLeftAt) / pointerFadeMs);
    shader?.draw(moves, (now % crtCycle) / crtCycle, pointerX, pointerY, hovering ? 1 : fade);
    if (!shown) {
      shown = true;
      setRenderer("shader");
    }
    if (moves) syncDraw();
  }

  function clearPointer() {
    pointerLeftAt = -Infinity;
    hovering = false;
    syncDraw();
  }

  function movePointer(event: PointerEvent) {
    if (!ready || event.pointerType === "touch" || !finePointer.matches) return;
    const bounds = artwork.getBoundingClientRect();
    pointerX = event.clientX - bounds.left;
    pointerY = event.clientY - bounds.top;
    hovering = true;
    syncDraw();
  }

  function leavePointer() {
    if (!hovering) return;
    hovering = false;
    pointerLeftAt = performance.now();
    syncDraw();
  }

  function refreshArtwork() {
    if (signal.aborted || !context || !shader) return;
    const bounds = artwork.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return;
    try {
      const ratio = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(maxPixels / (bounds.width * bounds.height)));
      composeArtwork(context, artwork, bounds, images, ratio);
      ready = shader.load(context.canvas, bounds.width, bounds.height);
    } catch {
      ready = false;
    }
    if (ready) clearPointer();
    else fallBack();
  }

  const resize = new ResizeObserver(refreshArtwork);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncDraw();
  });

  function stop() {
    if (signal.aborted) return;
    listeners.abort();
    resize.disconnect();
    intersection.disconnect();
    cancelDraw();
    shader?.dispose();
  }

  function fallBack() {
    stop();
    setRenderer("fallback");
  }

  output.addEventListener("webglcontextlost", fallBack, { signal });
  document.addEventListener("visibilitychange", syncDraw, { signal });
  intersection.observe(artwork);
  if (moves) {
    artwork.addEventListener("pointermove", movePointer, { signal });
    artwork.addEventListener("pointerleave", leavePointer, { signal });
    artwork.addEventListener("pointercancel", leavePointer, { signal });
    window.addEventListener("scroll", clearPointer, { signal, passive: true });
    finePointer.addEventListener("change", clearPointer, { signal });
  }

  void Promise.all(images.map((image) => image.decode())).then(() => {
    if (signal.aborted) return;
    resize.observe(artwork);
  }, () => {
    if (!signal.aborted) fallBack();
  });

  return stop;
}
