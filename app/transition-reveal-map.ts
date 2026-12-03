// The shader and SVG fallback sample the same stationary exposure pattern.
// Build it once at the destination's actual layout size, below display resolution.
function makeGrain() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const pixels = ctx.createImageData(64, 64);
  let seed = 37;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const shade = seed >>> 24;
    pixels.data.set([shade, shade, shade, 255], i);
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

let grain: HTMLCanvasElement | null | undefined;

function keyTitle(ctx: CanvasRenderingContext2D, title: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(title);
  const box = range.getBoundingClientRect();
  const style = getComputedStyle(title);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.letterSpacing = style.letterSpacing;
  const text = title.textContent ?? "";
  const metrics = ctx.measureText(text);
  const baseline = box.top + (box.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
  // On the light portfolio page the printed title plays the role of the
  // reference's bright emblem. Only its letterforms get the early exposure.
  const exposure = ctx.createLinearGradient(box.left, box.top, box.right, box.bottom);
  exposure.addColorStop(0, "#fff");
  exposure.addColorStop(1, "#bababa");
  ctx.strokeStyle = exposure;
  ctx.lineJoin = "round";
  ctx.lineWidth = parseFloat(style.fontSize) * 0.22;
  ctx.globalAlpha = 0.65;
  ctx.strokeText(text, box.left, baseline);
  ctx.fillStyle = exposure;
  ctx.globalAlpha = 0.85;
  ctx.fillText(text, box.left, baseline);
}

export function createTransitionRevealMap(layer: HTMLElement, pane: HTMLElement) {
  const bounds = layer.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return null;
  const scale = Math.min(1, 896 / Math.max(bounds.width, bounds.height));
  const map = document.createElement("canvas");
  map.width = Math.max(1, Math.round(bounds.width * scale));
  map.height = Math.max(1, Math.round(bounds.height * scale));
  const ctx = map.getContext("2d");
  if (!ctx) return null;

  // Treat the paper as a midtone so a large white margin doesn't flash first.
  ctx.fillStyle = "#565656";
  ctx.fillRect(0, 0, map.width, map.height);
  grain ??= makeGrain();
  if (grain) {
    // A few broad exposure differences break up flat colors. Fine, fixed
    // grains cross the threshold individually along their receding edges.
    const aspect = map.width / map.height;
    ctx.globalAlpha = 0.54;
    ctx.drawImage(grain, 3, 8, Math.min(60, 5 * aspect), 5, 0, 0, map.width, map.height);
    ctx.globalAlpha = 0.13;
    ctx.drawImage(grain, 0, 17, Math.min(64, 21 * aspect), 21, 0, 0, map.width, map.height);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = ctx.createPattern(grain, "repeat")!;
    ctx.fillRect(0, 0, map.width, map.height);
  }
  // Work in the same viewport coordinates as the mounted destination.
  const sx = map.width / bounds.width;
  const sy = map.height / bounds.height;
  ctx.setTransform(sx, 0, 0, sy, -bounds.left * sx, -bounds.top * sy);
  for (const image of pane.querySelectorAll<HTMLImageElement>("img[data-transition-luma]")) {
    if (!image.complete || !image.naturalWidth) continue;
    const box = image.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(image.parentElement!).borderTopLeftRadius);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(box.left, box.top, box.width, box.height, radius);
    ctx.clip();
    // Multiply darkens the flat cover without erasing the exposure variation.
    // Screen lets bright artwork lines cut through it much earlier.
    ctx.globalAlpha = 0.39;
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(image, box.left, box.top, box.width, box.height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(image, box.left, box.top, box.width, box.height);
    ctx.restore();
  }
  const title = pane.querySelector<HTMLElement>("[data-transition-ink]");
  if (title) keyTitle(ctx, title);
  return map;
}
