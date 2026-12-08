# Jackson Doyle’s portfolio

Read [PORTFOLIO_HANDOFF.md](./PORTFOLIO_HANDOFF.md) for the portfolio scope, design references, and build checkpoints.

## Local development

Use Node.js 22.22 or later and npm. Run commands from the repository folder that contains `package.json`. If you cloned into `Desktop/portfolio-site`, first open that folder in your editor and terminal.

On macOS or Linux:

```sh
cd ~/Desktop/portfolio-site
npm ci
npm run dev
```

On Windows PowerShell, from the repository folder:

```powershell
npm.cmd ci
npm.cmd run dev
```

`npm ci` installs the versions recorded in `package-lock.json`. A clone already has `package.json`, so it does not need `npm init`. An `ENOENT` error for `package.json` means you should check your current directory.

Open [the landing page](http://localhost:5173), select **Power on & enter** on the monitor, then select **Read case study** on Workbench to open Pulse or LoveCapsule. You can also open [Workbench](http://localhost:5173/workbench), [Pulse](http://localhost:5173/projects/pulse), or [LoveCapsule](http://localhost:5173/projects/lovecapsule) directly. In shells without PowerShell’s script execution restrictions, `npm` works in place of `npm.cmd`.

To see the page bleed, open Pulse from Workbench with **Reduce motion** off. Workbench prepares the page in the background. When you open Pulse, the bleed takes the visible artwork with it, including the grain, scanlines, and current wave position if selected. An SVG fallback plays when the prepared frame or WebGL is unavailable. Turn on **Reduce motion** to compare the immediate route change. The control starts with the device preference and remembers your choice for this browser.

## Try the retro effects

On Workbench and Pulse, hover over **Testing** at the right end of the toolbar, tap it, or focus it and press Enter. Use **Effects** to choose a treatment for the project artwork. **CRT wave** rolls a band down the artwork and bends it near the pointer. **Dithered grain** adds a warmer, limited palette with a still texture. **CRT + grain** combines the palette and texture with the rolling band and scanlines. Choose **Off** to show the original artwork. The browser remembers your selection.

**Reduce motion** keeps each effect still. On touch screens, both CRT treatments roll without pointer input when motion is enabled. Browsers without WebGL use static treatments.

## Tune the page transition

- The 1.45-second dissolve reveals the bright lines in the Pulse cover first. The page title emerges with the surrounding page as the Workbench heading breaks up into grain. The shader and SVG fallback share a small brightness map generated once per navigation. [Reveal map](./app/transition-reveal-map.ts)
- To compare the two animations, open **Testing** on Workbench, turn off **Reduce motion**, and choose **Pixel bleed (old)** or **Luma dissolve (new)** under **Transition**. Open Pulse, then go Back to try the other one. The choice is saved in this browser and controls both the WebGL shader and its SVG fallback. Pixel bleed lasts 1.04 seconds. [Transition settings](./app/transition-style.ts)
- The fragment shader controls how strongly the old scene influences the reveal and how quickly the threshold crosses the midtones. The SVG fallback mirrors that curve. [Dissolve shader](./app/luma-dissolve.frag) · [SVG fallback](./app/project-smear-filter.tsx)

## Type check and production build

On macOS or Linux:

```sh
npm run typecheck
npm run build
npm run preview
```

On Windows PowerShell:

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

`typecheck` generates React Router’s route types and checks the project with TypeScript. The production build pre-renders static routes into `build/client`. The preview serves their HTML directly, including the [Pulse case study](http://127.0.0.1:4173/projects/pulse) and [LoveCapsule case study](http://127.0.0.1:4173/projects/lovecapsule) on a fresh visit or refresh.

## Pulse case study draft

Open [Pulse](http://localhost:5173/projects/pulse) for the first six-section draft: TL;DR, Problem, Solution, Engineering, Results, and Learnings. Desktop uses a sticky left section menu; on phones, use **On this page**. Section URLs such as `/projects/pulse#engineering` are shareable.

The matchup and song-selection illustrations are placeholders for real gameplay captures. The [written draft](./docs/PULSE_CASE_STUDY_DRAFT.md) records the copy, source evidence, and editorial follow-ups. Page markup lives in `app/routes/pulse.tsx`, with its scoped styles in `app/pulse-case-study.css`.

## LoveCapsule case study draft

LoveCapsule appears directly below Pulse on [Workbench](http://localhost:5173/workbench) and opens at [LoveCapsule](http://localhost:5173/projects/lovecapsule). It uses the same six sections, desktop sidebar and phone section menu. Footer links let visitors move between both case studies. The shared section components are in `app/case-study.tsx`; LoveCapsule markup and styles are in `app/routes/lovecapsule.tsx` and `app/lovecapsule-case-study.css`.

The first draft covers the hidden date journal, special-date reveals, anniversary recap, access rules and custom editor. The envelope and app screens are placeholders; the reveal, access and save diagrams explain the inspected code. The [written draft](./docs/LOVECAPSULE_CASE_STUDY_DRAFT.md) records the copy, pinned source evidence and next editorial steps. It describes current private use and a planned public release. Test totals on the page are explicitly dated repository records, not tests rerun during this portfolio edit.

## Workbench About section and photos

Scroll below both case studies on [Workbench](http://localhost:5173/workbench#about). The short bio, WGU education and hobbies live in `app/workbench-about.tsx`; education text, photos and rotation timing are in `app/about-content.ts`.

To replace the placeholder photos:

1. Put your photos in `public/images/about/`. For example, add `jackson.webp`, `workshop.jpg` and `piano.webp`. Portrait photos around 800 × 1000 pixels work well; compressed WebP or JPEG keeps them quick to load.
2. Open `app/about-content.ts` and replace the corresponding objects in `aboutPhotos`:

   ```ts
   {
     src: "/images/about/jackson.webp",
     alt: "Jackson at his woodworking bench",
     caption: "Making something by hand.",
     position: "50% 35%",
   },
   ```

3. Save the file. The development page updates automatically. Leave `public` out of the `src` URL. Use `alt` to describe the photo, `caption` for the short visible line, and `position` to adjust the crop if a face is too high or low.

Add, remove or reorder objects in that list to change the carousel. Keep each photo's `src` unique. One photo displays as a still with no controls. `photoIntervalMs` sets the delay between photos; the default is six seconds.

Rotation pauses on hover, when keyboard focus enters, when the photos leave view, or when the tab is hidden. Manual navigation pauses rotation until **Play** is selected. Reduce motion starts with a still and removes the fade; a visitor can explicitly choose **Play**. The existing page transition captures the current photo when the carousel is visible.

Design references: [Amy La](https://amylalai.com/about-frommenu/) for personal context and readable hierarchy, [Brittany Chiang](https://brittanychiang.com/) for a focused engineering introduction with hobbies, and [Josh Comeau](https://www.joshwcomeau.com/about-josh/) for a conversational voice. The carousel uses a printed-photo stack with a simple caption and controls. Its controls follow the [WAI carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/).
