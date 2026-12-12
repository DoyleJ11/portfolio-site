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

`npm run dev` serves the current source directly. If a tab was open during a dev-server restart and still shows an old error, hard-refresh it once (Ctrl+Shift+R on Windows).

## Motion and project transitions

Opening a project from Workbench plays the 1.45-second luma dissolve. Workbench prepares a snapshot in the background. Early navigation and visible carousel photos use the SVG transition. A device preference for reduced motion gives visitors a still monitor and immediate navigation.

Returning visitors keep their saved motion override, retro treatment and transition style, including the 1.04-second pixel bleed. The browser tests exercise the saved choices directly. [Transition settings](./app/effects/transitions/transition-style.ts) · [Dissolve shader](./app/effects/transitions/luma-dissolve.frag) · [SVG fallback](./app/effects/transitions/project-smear-filter.tsx)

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

## Browser regression checks

Run these commands from the repository root after installing the locked dependencies. On Windows PowerShell, use `npm.cmd` and `npx.cmd`.

```sh
npx playwright install chromium firefox webkit
npm run test:dev
npm run typecheck
npm run build
npm run test:e2e
```

`test:dev` starts a local Vite server with a fresh dependency cache. In Chromium it opens the live monitor, enters Workbench and follows the Pulse link, then repeats in a reopened tab. An unexpected full-page reload or React hook error fails the check.

Playwright starts its own static preview on loopback port 4174. The route and preference tests exercise all four production routes in Chromium, Firefox and WebKit. To run just these portable checks on a Mac or Linux machine, use `npm run test:e2e -- --project=chromium --project=firefox --project=webkit`.

The visual project compares Windows Chromium renders with the references in `tests/screenshots/win32/`. The initial set came from a separate production build of commit `1810505`. Reviewed updates cover the phone heading and About photo encodings. Capture uses Playwright 1.66.0, light mode, local fonts and reduced motion. Widths are 1440, 820, 390 and 320 CSS pixels. The 390 px photo crops retain DPR 2 detail. Long case-study screenshots include all six sections. Check a failed comparison in `test-results/` before changing a reference.

Use `npm run test:e2e -- --project=visual` to repeat just the comparisons on Windows. For an approved reference update, set `PORTFOLIO_TEST_CHECKOUT` to the path of the independently built control checkout and use Playwright’s explicit `--update-snapshots` option. The normal run leaves references untouched. Use the audit’s motion frame strips for camera and shader review.

## Repository structure

- `app/routes/` contains the pages and shared portfolio route layout. `app/intro/`, `app/workbench/`, and `app/case-studies/` hold their feature code.
- `app/layout/`, `app/preferences/`, and `app/effects/` hold the shared footer, saved visitor preferences, and visual effects.
- `app/assets/` contains fingerprinted media and its authoring sources. `public/` holds files served at fixed URLs, including the monitor model, fallback still, About photos, and résumé PDF.
- `modeling/crt-monitor/` contains the editable Blender model, source script, and review renders. Running `monitor.py` in Blender exports both the illustrated standalone `raster-15.glb` and the landing page’s powered-off `raster-15-off.glb`.

## Hosting plan

The portfolio can use GitHub Pages on the existing public repository, with `jackcdoyle.com` as the primary address. Hosting and standard GitHub Actions runners are free for this public repo. The domain registration renews separately. The current site is still served by Netlify, so the DNS cutover is part of the release. [GitHub Pages publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage)

1. When the release is ready, choose **GitHub Actions** under [Settings → Pages](https://github.com/DoyleJ11/portfolio-site/settings/pages). Set the workflow to run `npm ci`, `npm run typecheck`, and `npm run build` on Node.js 24, upload `build/client`, and deploy after successful builds on `main`. [GitHub Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
2. Verify `jackcdoyle.com` in the GitHub account’s Pages settings using the TXT record GitHub supplies. Add `jackcdoyle.com` as the repository’s custom domain before changing the web records. The app already uses root-relative URLs, which fit the custom domain. A preview at `doylej11.github.io/portfolio-site/` would need the `/portfolio-site/` prefix configured for Vite, React Router, and public asset links. [Domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
3. At the current DNS provider, replace the apex web records with GitHub’s four `A` records. They are `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Replace the `www` web records with a `CNAME` targeting `doylej11.github.io`. Keep the existing mail and verification records. [GitHub Pages DNS records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#dns-records-for-your-custom-domain)
4. Once GitHub validates DNS and provisions the certificate, enable **Enforce HTTPS**. Check `www` redirects to `jackcdoyle.com`, then open and refresh `/workbench`, `/projects/pulse`, and `/projects/lovecapsule` directly. Check `/Doyle_Resume.pdf` and the monitor entrance on the deployed site.

## Pulse case study draft

Open [Pulse](http://localhost:5173/projects/pulse) for the first six-section draft: TL;DR, Problem, Solution, Engineering, Results, and Learnings. Desktop uses a sticky left section menu; on phones, use **On this page**. Section URLs such as `/projects/pulse#engineering` are shareable.

The matchup and song-selection illustrations are placeholders for real gameplay captures. The [written draft](https://github.com/DoyleJ11/portfolio-site/blob/c0593b8d7baac1d11b19f75a946bb184f8ca7a3f/docs/PULSE_CASE_STUDY_DRAFT.md) records the copy, source evidence, and editorial follow-ups. Page markup lives in `app/routes/pulse.tsx`, with its scoped styles in `app/case-studies/pulse-case-study.css`.

## LoveCapsule case study draft

LoveCapsule appears directly below Pulse on [Workbench](http://localhost:5173/workbench) and opens at [LoveCapsule](http://localhost:5173/projects/lovecapsule). It uses the same six sections, desktop sidebar and phone section menu. Footer links let visitors move between both case studies. The shared section components are in `app/case-studies/case-study.tsx`; LoveCapsule markup and styles are in `app/routes/lovecapsule.tsx` and `app/case-studies/lovecapsule-case-study.css`.

The first draft covers the hidden date journal, special-date reveals, anniversary recap, access rules and custom editor. The envelope and app screens are placeholders; the reveal, access and save diagrams explain the inspected code. The [written draft](https://github.com/DoyleJ11/portfolio-site/blob/c0593b8d7baac1d11b19f75a946bb184f8ca7a3f/docs/LOVECAPSULE_CASE_STUDY_DRAFT.md) records the copy, pinned source evidence and next editorial steps. It describes current private use and a planned public release. Test totals on the page are explicitly dated repository records, not tests rerun during this portfolio edit.

## Workbench About section and photos

Scroll below both case studies on [Workbench](http://localhost:5173/workbench#about). The short bio, WGU education and hobbies live in `app/workbench/workbench-about.tsx`; education text, photos and rotation timing are in `app/workbench/about-content.ts`.

To replace the About photos:

1. Put two versions of each photo in `public/images/about/`, at 800 and 1600 pixels on the long edge. Apply its camera orientation before saving and retain its color profile.
2. Open `app/workbench/about-content.ts` and replace the corresponding objects in `aboutPhotos`:

   ```ts
   {
     src: "/images/about/jackson.webp",
     small: "/images/about/jackson-800.webp",
     alt: "Jackson at his woodworking bench",
     caption: "Making something by hand.",
     position: "50% 35%",
   },
   ```

3. Save the file. The development page updates automatically. Leave `public` out of the `src` URL. Use `alt` to describe the photo, `caption` for the short visible line, and `position` to adjust the crop if a face is too high or low.

Add, remove or reorder objects in that list to change the carousel. Keep each photo's `src` unique. One photo displays as a still with no controls. `photoIntervalMs` sets the delay between photos; the default is six seconds.

Rotation pauses on hover, when keyboard focus enters, when the photos leave view, or when the tab is hidden. Manual navigation pauses rotation until **Play** is selected. Reduce motion starts with a still and removes the fade; a visitor can explicitly choose **Play**. The existing page transition captures the current photo when the carousel is visible.

Design references: [Amy La](https://amylalai.com/about-frommenu/) for personal context and readable hierarchy, [Brittany Chiang](https://brittanychiang.com/) for a focused engineering introduction with hobbies, and [Josh Comeau](https://www.joshwcomeau.com/about-josh/) for a conversational voice. The carousel uses a printed-photo stack with a simple caption and controls. Its controls follow the [WAI carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/).
