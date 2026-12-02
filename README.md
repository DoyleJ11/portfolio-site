# Jackson Doyle’s portfolio

Read [PORTFOLIO_HANDOFF.md](./PORTFOLIO_HANDOFF.md) for the portfolio scope, design references, and build checkpoints.

## Local development

Use Node.js 22.22 or later and npm. From this folder, run:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the landing page](http://localhost:5173) and follow **Enter Workbench** and **Read case study** to Pulse. You can also open [Workbench](http://localhost:5173/workbench) or [Pulse](http://localhost:5173/projects/pulse) directly. In shells without PowerShell’s script execution restrictions, `npm` works in place of `npm.cmd`.

To see the page bleed, open Pulse from Workbench with **Reduce motion** off. Workbench prepares the page in the background. When you open Pulse, the bleed takes the visible artwork with it, including the grain, scanlines, and current wave position if selected. An SVG fallback plays when the prepared frame or WebGL is unavailable. Turn on **Reduce motion** to compare the immediate route change. The control starts with the device preference and remembers your choice for this browser.

## Try the retro effects

Use **Effects** to choose a treatment for the project artwork on Workbench and Pulse. **CRT wave** rolls a band down the artwork and bends it near the pointer. **Dithered grain** adds a warmer, limited palette with a still texture. **CRT + grain** combines the palette and texture with the rolling band and scanlines. Choose **Off** to show the original artwork. The browser remembers your selection.

**Reduce motion** keeps each effect still. On touch screens, both CRT treatments roll without pointer input when motion is enabled. Browsers without WebGL use static treatments.

## Tune the page transition

- **Transition speed.** Change `projectSmearDuration` from `1040` to `1300` for a slower page bleed. The value is in milliseconds and applies to both the shader and the SVG fallback. [app/project-smear-filter.tsx](./app/project-smear-filter.tsx)
- **Shader shape and pacing.** Adjust `elapsed / durationMs` where it feeds `progress` to change pacing within the duration. `blockSize`, `horizontal`, and `vertical` shape the streaks. [app/page-bleed-shader.ts](./app/page-bleed-shader.ts)
- **SVG fallback.** `keyTimes` sets relative timing from `0` to `1`. The matching `values` set displacement and how much of the old page stays visible at each point. [app/project-smear-filter.tsx](./app/project-smear-filter.tsx)

## Type check and production build

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

`typecheck` generates React Router’s route types and checks the project with TypeScript. The production build pre-renders static routes into `build/client`. The preview serves their HTML directly, including the [Pulse case study](http://127.0.0.1:4173/projects/pulse) on a fresh visit or refresh.
