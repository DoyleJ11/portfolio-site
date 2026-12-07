# Jackson Doyle’s portfolio

Read [PORTFOLIO_HANDOFF.md](./PORTFOLIO_HANDOFF.md) for the portfolio scope, design references, and build checkpoints.

## Local development

Use Node.js 22.22 or later and npm. From this folder, run:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the landing page](http://localhost:5173), select **Power on & enter** on the monitor, then select **Read case study** on Workbench to open Pulse. You can also open [Workbench](http://localhost:5173/workbench) or [Pulse](http://localhost:5173/projects/pulse) directly. In shells without PowerShell’s script execution restrictions, `npm` works in place of `npm.cmd`.

To see the page bleed, open Pulse from Workbench with **Reduce motion** off. Workbench prepares the page in the background. When you open Pulse, the bleed takes the visible artwork with it, including the grain, scanlines, and current wave position if selected. An SVG fallback plays when the prepared frame or WebGL is unavailable. Turn on **Reduce motion** to compare the immediate route change. The control starts with the device preference and remembers your choice for this browser.

## Try the retro effects

On Workbench and Pulse, hover over **Testing** at the right end of the toolbar, tap it, or focus it and press Enter. Use **Effects** to choose a treatment for the project artwork. **CRT wave** rolls a band down the artwork and bends it near the pointer. **Dithered grain** adds a warmer, limited palette with a still texture. **CRT + grain** combines the palette and texture with the rolling band and scanlines. Choose **Off** to show the original artwork. The browser remembers your selection.

**Reduce motion** keeps each effect still. On touch screens, both CRT treatments roll without pointer input when motion is enabled. Browsers without WebGL use static treatments.

## Tune the page transition

- The 1.45-second dissolve reveals the bright lines in the Pulse cover first. The page title emerges with the surrounding page as the Workbench heading breaks up into grain. The shader and SVG fallback share a small brightness map generated once per navigation. [Reveal map](./app/transition-reveal-map.ts)
- To compare the two animations, open **Testing** on Workbench, turn off **Reduce motion**, and choose **Pixel bleed (old)** or **Luma dissolve (new)** under **Transition**. Open Pulse, then go Back to try the other one. The choice is saved in this browser and controls both the WebGL shader and its SVG fallback. Pixel bleed lasts 1.04 seconds. [Transition settings](./app/transition-style.ts)
- The fragment shader controls how strongly the old scene influences the reveal and how quickly the threshold crosses the midtones. The SVG fallback mirrors that curve. [Dissolve shader](./app/luma-dissolve.frag) · [SVG fallback](./app/project-smear-filter.tsx)

## Type check and production build

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

`typecheck` generates React Router’s route types and checks the project with TypeScript. The production build pre-renders static routes into `build/client`. The preview serves their HTML directly, including the [Pulse case study](http://127.0.0.1:4173/projects/pulse) on a fresh visit or refresh.
