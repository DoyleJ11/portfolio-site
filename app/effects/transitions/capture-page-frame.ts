import { getFontEmbedCSS, toCanvas } from "html-to-image";

let embeddedFonts: Promise<string> | undefined;

// Copy the styles used by the portfolio panes to keep the texture small enough
// to prepare in the background. Keep this list in sync with the pane styles.
// Copy the font shorthand to avoid html-to-image's font-size rounding.
const pageStyles = [
  "align-items", "aspect-ratio", "background-color", "border-radius",
  "border-top", "box-sizing", "color", "column-gap", "display", "font",
  "grid-template-columns", "grid-template-rows", "grid-row", "height",
  "left", "letter-spacing", "line-height", "margin-bottom", "margin-left",
  "margin-right", "margin-top", "max-width", "min-height", "object-fit",
  "object-position", "overflow", "padding-bottom", "padding-left",
  "padding-right", "padding-top", "position", "right", "row-gap", "text-align",
  "text-decoration", "text-underline-offset", "text-wrap", "top", "translate", "width",
];

export async function capturePageFrame(
  element: HTMLElement,
  width: number,
  height: number,
  backgroundColor: string,
) {
  const preferredFontFormat = "woff2";
  embeddedFonts ??= getFontEmbedCSS(element, { preferredFontFormat }).catch(
    () => {
      embeddedFonts = undefined;
      return "";
    },
  );

  return toCanvas(element, {
    width,
    height,
    backgroundColor,
    // Keep the texture close to its display size and cap the work on large screens.
    pixelRatio: Math.min(
      window.devicePixelRatio,
      1.5,
      Math.sqrt(1_050_000 / (width * height)),
    ),
    style: { overflow: "hidden" },
    fontEmbedCSS: await embeddedFonts,
    fetchRequestInit: { cache: "force-cache" },
    includeStyleProperties: pageStyles,
    // Prepare a stable base frame without the retro overlay or Workbench entrance layers.
    filter: (node) => node.tagName !== "LINK" &&
      !node.hasAttribute?.("data-frame-exclude") &&
      !node.hasAttribute?.("data-retro-overlay") &&
      !node.hasAttribute?.("data-workbench-name-swap") &&
      !node.classList?.contains("crt-power-on"),
  });
}
