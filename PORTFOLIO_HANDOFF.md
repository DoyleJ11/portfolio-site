# Portfolio handoff

This is Jackson Doyle’s software engineering portfolio. It should help recruiters quickly understand his experience and see how he builds. Full-stack roles are the primary focus, with frontend and backend roles also welcome.

## Current state

The landing, Workbench, Pulse and LoveCapsule routes are implemented. The running site is the reference for refinement. Earlier design frames and build notes below document the decisions that led to it.

- [Accepted portfolio plan](https://chatgpt.com/space/page_3e71c1978f188191bbdcad01ba3508b6)
- [Portfolio Figma file](https://www.figma.com/design/CRUiPoO32ClUkx6T2uNjj2/Portfolio-%E2%80%94-Inside-the-Computer?node-id=7-298)

## Refinement checkpoints

Jackson approved the [performance and codebase audit](https://chatgpt.com/space/page_cd8816ce5f5481919f0b7f8ae3623d0e) for local implementation. The production site at `1810505` is the visual and behavioral reference. Jackson approved retiring the hidden Testing menu while preserving visitor preferences. He also approved correcting the LoveCapsule heading overflow in its own checkpoint.

- **Comparison set.** The production build passed all 49 browser tests on Windows. The suite covers Chromium, Firefox and WebKit, with 25 Chromium screenshot references from the original build. It includes the four public routes, phone menus and deep links, carousel, saved treatments and fallback. Local recordings cover the monitor entrance and both project transition renderers. See the [browser test instructions](./README.md#browser-regression-checks) to repeat the checks.

- **Responsive heading.** LoveCapsule’s mobile title now fits its column. Its existing stacked header takes precedence through 768 px, and the title scales with the narrowest columns. Direct and linked visits fit at all 14 sampled widths from 320 through 1440 px. Only the two intended phone references changed.

- **About photos.** Three 24 MP originals totaled 21.89 MB. The selected 1× set now totals 0.65 MB and the high-density set totals 2.36 MB. Each retains the original color profile and orientation. All nine rendered crops were compared at 1×, 2× and 3×. Original files remain at revision `1810505`. The original public URLs serve the high-density set.

- **Transition preparation.** Workbench omits About photo pixels from its cached frame and keeps their layout boxes. Native lazy loading brings the overlapping slides in together. Paging keeps the current slide visible while the selected one loads. The production waterfall showed one request per photo and zero capture fetches at both tested densities. The sampled desktop heap fell from 34.6 MB after photo resizing to 24.9 MB. Verified the prepared shader, a visible second photo via SVG, an immediate SVG fallback, and all 52 browser tests.

- **Remaining artwork.** The coast, phone mockup and name collage now ship as lossless WebP with identical decoded pixels and alpha. Their original PNGs remain as authoring sources. The three assets save 1.32 MB combined. Inspected direct and linked covers, both transition renderers and the name entrance on desktop and phone. All 25 screenshot references matched.

- **Toolbar retirement and hygiene.** Removed the hidden header, menu, control-only styles and writers. Existing storage keys, system motion changes, cross-tab updates and both renderers remain supported. Removed the three unused public SVG placeholders after checking source references, dynamic loading and production output. Historical case-study and design links now point at their retained revision. All 58 browser tests passed. AI instructions, handoff, modeling files and design sources remain available.

- **Case-study organization.** The shared reading layout now lives in `app/case-studies/case-study.css`. Pulse alone imports its illustration stylesheet. The navigation owns active-section state. Scrolling through six sections on each study produced zero route component renders, down from six. LoveCapsule loaded 8,957 fewer CSS bytes and Pulse loaded 192 additional bytes. Direct screenshots passed and linked screenshots matched their previous pixels.

- **Monitor and first-use motion.** Blender now exports a powered-off web model alongside the illustrated standalone GLB. The original public model is byte-identical. The web export removes 202,100 bytes, with identical mesh and accessor data, and eliminates the runtime screen-material clone. Two fixed-pose renders matched to within one RGB level. In five alternating constrained Chrome trial pairs, median poster-to-live time measured from navigation start fell from 7.27 s to 6.84 s. First-use Workbench → Pulse still showed a 174 ms maximum frame gap versus 167 ms in the control sample. Warm transitions were smoother. Shader quality, timing and camera motion were retained.

- **Local release verification.** A clean checkout at `f429264` passed `npm ci`, dependency resolution, type checking, production prerender and all 58 browser tests. Verified 56 local route and asset URLs, five expected 404s and six additional phone-emulation journeys. In five alternating cold desktop samples per build, Workbench fell from 43.30 to 5.10 MB, and its longest task fell from 759 to 108 ms at the median. Five valid mobile Lighthouse samples per build put Workbench at 42 → 56 and landing at 31 → 31. Under applied network and CPU constraints, median navigation-to-live CRT time was 7.65 → 7.15 s. Twelve route cycles retained the same listener count in both builds.

- **Local development entry.** On a cold start, Vite discovered the monitor dependencies after serving React and reloaded the page with a second React bundle. The original Firefox error showed both bundles. Vite now scans the root and route modules at startup. The new `npm run test:dev` check caught the original reload and passed on a cold cache and reopened tab after the fix. A separate Firefox run verified the live monitor, Workbench and Pulse before and after a server restart. All 62 production files matched their previous SHA-256 hashes.

- **Release follow-up.** Check iPhone Safari, Android hardware, desktop Safari, hosted compression and cache headers when a preview is available. Field Core Web Vitals need real traffic. LinkedIn declined anonymous automation. Warm LoveCapsule paint rose from 56 to 76 ms locally while cold transfer fell by 0.92 MB. A higher priority for the Workbench coast produced the same 12.816 s median paint in the applied slow-network trial. The branch retains the original priority.

## Laptop setup

Verified on macOS on December 7, 2026 with Node.js 24.1.0 and npm 11.3.0. The cloned repository is at `~/Desktop/portfolio-site`; run npm commands from that directory, where `package.json` lives. Dependencies installed with `npm ci`, type checking passed, and the production build pre-rendered the three routes present at setup. The production preview returned HTTP 200 for those routes and the monitor GLB. Inspected the rendered landing page, Workbench and Pulse, and checked the entrance and case study navigation. The README now includes macOS commands. No application changes were needed for this setup; the existing checkpoint review status is unchanged.

## Original experience and design brief

- The landing page shows Jackson Doyle’s name and subtitle beside a floating 3D vintage computer on desktop and above it on phones. The introduction is vertically centered beside the monitor on desktop. Selecting the monitor opens Workbench.
- The workbench centers the approved `collageTitle_01.png` name artwork above “a software engineer building interactive web apps.” and leads into a large featured Pulse visual. The slim bar handles section navigation. The phone view presents the same content and URLs in a simpler single-column layout.
- Use clean, modern layouts and readable type. Keep a slim navigation bar for Workbench, Projects, Résumé, About, and Contact. Give each project page its own colors, imagery, and layout below the bar.
- A viewport-wide pixel bleed plays when opening a project or switching between projects on either device. Parts of the outgoing page linger and streak as the incoming project appears. The slim bar stays sharp and steady. About and Résumé open directly, and shared URLs open their destinations immediately.
- Provide a labeled Reduce motion control in the slim bar’s Testing menu. Start with the device setting and remember any visitor override. With reduced motion, use a tappable still of the computer and immediate page changes.
- Use a warm background, generous image and video areas, and concise copy as design references. Use the supplied transition clip for the pixel smear. [Amy La’s portfolio](https://amylalai.com/) · [Pulse](https://pulse-liart-zeta.vercel.app/)

## Current Figma designs

Use these three visible frames on the **Inside the computer** page for implementation. They have a warm editorial palette, generous whitespace, serif display type, and one dominant visual per project. Hidden comparison frames are design history. The separate artwork and asset groups support the media design.

- **Workbench.** Centered introduction, slim navigation, and a single large featured Pulse visual with a bracket illustration over coastal artwork. [Workbench A · Editorial refinement](https://www.figma.com/design/CRUiPoO32ClUkx6T2uNjj2/Portfolio-%E2%80%94-Inside-the-Computer?node-id=7-298)
- **Projects.** One spacious column with a cover and short caption per project. Pulse uses the dark vinyl and bracket artwork. LoveCapsule uses the warm anniversary-envelope illustration. [Projects A · Media gallery refinement](https://www.figma.com/design/CRUiPoO32ClUkx6T2uNjj2/Portfolio-%E2%80%94-Inside-the-Computer?node-id=7-402)
- **Pulse.** Large media slot with the dark artwork, followed by the matchup flow and a LoveCapsule handoff. The slot can hold an animated trailer when the trailer is produced. [Pulse A · Bracket-led refinement](https://www.figma.com/design/CRUiPoO32ClUkx6T2uNjj2/Portfolio-%E2%80%94-Inside-the-Computer?node-id=7-528)

The 3D entrance, both case studies, Résumé, About, and Contact remain part of the agreed launch scope. Use the accepted plan for their requirements and carry the current editorial style into their design during the relevant checkpoints.

## Launch content

- **Pulse.** A real-time multiplayer music bracket party game and the featured project. Use the cream surface, bold black type, and coral, teal, yellow, and lavender from the live app as cues. Follow a matchup to explain votes, lobbies, roles, phases, and bracket advancement. In the first version, a single judge’s vote advances the bracket and pans the camera to the next matchup. Multiple judges were in progress at planning time. That version waits for every judge and advances the higher-seeded song on a tie. Verify the feature status before publishing.
- **LoveCapsule.** A private couples diary Jackson built for himself and his girlfriend to save thoughts about their dates and open them later. Public release is planned. Verified main-branch code supports one-time or recurring checkpoints with saved date, time and timezone; each recipient can claim one randomly chosen eligible partner note for each due occurrence. Annual opening saves the eligible entry IDs and recap statistics as an event. Entry content can still reflect later edits. Lead with the personal idea, special-date reveals, anniversary recap and custom editor; use access rules and recoverable saves to explain the engineering. See the source notes in the LoveCapsule draft below.
- **Résumé.** Show selected experience and skills in HTML, with a link to the full PDF near the top. Choose highlights from Jackson’s current résumé. Use supplied project screenshots, contact links, and verified work details when the relevant pages are built.

## Original build checkpoints

Use React Router and TypeScript. Generate HTML for public routes at build time and use a shared layout for the slim bar. Keep the landing scene separate, with Three.js as the proposed renderer. Work through each requested checkpoint locally and in GitHub. Explain the code and verification before moving to the next component.

### Checkpoint 0 — Project and repository setup

Inspect the Portfolio folder, then scaffold the React Router and TypeScript project while preserving `AGENTS.md` and this handoff. Initialize local Git if needed and add the scaffold’s run and build instructions and ignore rules. Use the GitHub destination Jackson specifies, or confirm the destination and visibility before creating a remote or pushing. Run the scaffold locally, verify type checking and the production build, and review the project structure and Git status with Jackson. The portfolio routes are checkpoint 1.

Completed on December 1, 2026. The placeholder at `/` returned HTTP 200 in development and production preview. Type checking passed and the build generated `build/client/index.html` with the page content. Jackson committed the scaffold and pushed `main` to GitHub. See [README.md](./README.md) for the commands.

### Implementation and release

1. **Routes and shared layout.** Connect a simple landing page, the workbench, and a basic Pulse page. Confirm that Pulse can be opened directly and refreshed, and that the workbench reads clearly on a phone.

   Completed locally. The route map defines `/`, `/workbench`, and `/projects/pulse`. Workbench and Pulse share the navigation and use the artwork from the visible Figma frames. Type checking and the production build passed. The static preview served the Pulse HTML on a direct visit and reload. Workbench fit 320px and 390px phone viewports, and the case study link worked with the keyboard and browser Back.

2. **Page bleed.** Tune Workbench → Pulse against the supplied transition clip before building the 3D entrance. Gradually reveal Pulse beneath the outgoing page across the viewport while the slim bar stays steady. Check desktop and phone, reduced motion, Back, and quick clicks.

   The page bleed is complete locally. The 1.04-second shader reveals broad, irregular patches and streaks the outgoing pixels around the edges of those patches. Workbench prepares its texture in the background. The SVG fallback starts immediately if capture or WebGL is unavailable. Both Pulse links trigger the effect. Reduce motion follows the device setting until the visitor chooses an override. Verified desktop and phone-width previews, scrolled-frame alignment, Back, rapid navigation, direct Pulse links, refresh, and the saved motion preference. [Transition tuning](./README.md#tune-the-page-transition)

   The bleed starts from the visible Workbench artwork, including the selected retro treatment at click time. Pulse renders its selected treatment as the bleed reveals the new page.

   **Transition trial for review.** Workbench → Pulse defaults to a 1.45-second dissolve based on the supplied clip. Bright details of the Pulse artwork appear first. The Pulse title dissolves with the surrounding page as the Workbench heading clears. The right-aligned **Testing** menu groups Effects, Transition, and Reduce motion. Its Transition selector remembers the choice between the new dissolve and the original 1.04-second pixel bleed. [Preview instructions](./README.md#tune-the-page-transition)

   The transition runs with the toolbar hidden. The overlay starts at the top of the viewport when the toolbar is absent and below the toolbar when it is rendered. [Transition trigger](./app/routes/portfolio-layout.tsx)

   The outgoing WebGL snapshot copies the computed font shorthand and text wrapping. This preserves the Workbench subtitle’s balanced lines and the case study link’s size across repeated visits, including when a quick click uses the SVG fallback. [Frame capture](./app/effects/transitions/capture-page-frame.ts)

   An earlier CRT overlay, three static retro treatments, and their preview selector were removed after review.

   Retro effects apply to the project artwork on Workbench and Pulse. Jackson chose image-only effects after the full-page filters made interaction sluggish in Zen. The **Effects** selector starts at Off and remembers the chosen treatment. CRT wave, Dithered grain, and CRT + grain each support Reduce motion. The combined treatment applies the grain to the CRT color samples in one shader pass. [Preview instructions](./README.md#try-the-retro-effects)

3. **Computer entrance.** Build the responsive 3D scene, the click or tap into the workbench, and the tappable still. Verify mouse, keyboard, touch, and the still fallback.

   **Approved monitor, December 3, 2026.** The Raster 15 uses the supplied image for the cream bezel, recessed glass, underslung controls, and low swivel stand. At Jackson’s request, the rear is 40.5 mm shallower, bringing the overall depth to 337.4 mm. Each side has two vent columns. The centered control row has six graphite keys and one lavender power button. The raster artwork is a placeholder for a future portfolio mockup. [Before and after](./modeling/crt-monitor/previews/depth-and-controls.png) · [Reference](https://github.com/DoyleJ11/portfolio-site/blob/c0593b8d7baac1d11b19f75a946bb184f8ca7a3f/docs/references/compRef1.png) · [Hero](./modeling/crt-monitor/previews/hero.png) · [Front](./modeling/crt-monitor/previews/front.png) · [Side](./modeling/crt-monitor/previews/side.png) · [Rear](./modeling/crt-monitor/previews/rear.png)

   The editable Blender 5.3 scene includes packed textures. To regenerate the model and product renders, run Blender from the project root with `--background --factory-startup --python modeling/crt-monitor/monitor.py -- --render`. The live scene loads the public GLB. A transparent WebP captured from the live browser scene supplies the matching powered-off fallback. [Blender file](./modeling/crt-monitor/raster-15.blend) · [Python source](./modeling/crt-monitor/monitor.py) · [Web asset](./public/models/raster-15.glb) · [Fallback still](./public/models/raster-15-off.webp)

   The revised export contains 28,020 triangles and renders in 35 draw calls. A clean Blender import and the standalone Three.js viewer verified the asset. `ScreenDisplay` is a single curved mesh with a 292 × 219 mm face. `ScreenAnchor` sits at the glass center with local +Z outward and +Y up. A 4:3 canvas texture rendered upright with `flipY = false` and updated on the next frame in the initial screen test. This revision preserves the same geometry, UVs, anchor and embedded artwork. To display the portfolio mockup with the glass material, assign its texture to both `map` and `emissiveMap`.

   **Approved scene.** The monitor floats at the right on desktop and centers below the introduction on phones. The runtime gives the curved glass a dark, reflective finish. The Blender asset retains the original display artwork. The `studio` settings control the camera, lights, materials and idle motion. [Scene and tuning settings](./app/intro/monitor-scene.tsx)

   **Entrance ready for review.** Run `npm run dev`, open `/`, and select **Power on & enter**. The idle motion eases to a stop, the camera aligns with `ScreenAnchor`, and a phosphor line opens onto the existing HTML Workbench. The sequence took about 1.6 seconds in desktop and phone browser checks. With Reduce motion or a WebGL failure, selecting the powered-off still opens Workbench directly. [Timing and framing](./app/intro/monitor-entry.ts) · [Monitor interaction](./app/intro/monitor-preview.tsx) · [Power-on reveal](./app/intro/workbench-power-on.tsx)

   Inspected the initial pose, camera approach, reveal and final page on desktop and phone. The camera finished centered and perpendicular to the glass, with coverage beyond all four viewport edges. The header, heading, featured media and caption matched a direct Workbench visit throughout the reveal. Verified mouse, keyboard, emulated touch, repeated activation, reduced motion, WebGL loss, Back, Forward, refresh and the featured Pulse link. Type checking and the production build passed. [Desktop sequence](https://github.com/DoyleJ11/portfolio-site/blob/c0593b8d7baac1d11b19f75a946bb184f8ca7a3f/docs/references/monitor-entry-desktop.webp) · [Phone sequence](https://github.com/DoyleJ11/portfolio-site/blob/c0593b8d7baac1d11b19f75a946bb184f8ca7a3f/docs/references/monitor-entry-phone.webp)

4. **Projects and workbench.** Finish the introduction, Projects index, and both case studies. Verify shared project URLs and the transition between the two project styles.

   Jackson approved the collage name above the Workbench subtitle. The image and subtitle form one heading, and the collage scales within the page width.

   **Name animation trial.** Select **Power on & enter** on the landing page. The plain serif name is visible when the CRT shutters finish opening. Over the next 0.73 seconds, the letters swap left to right into the approved artwork, with a slight tilt on a few cutouts. The cutouts share the original PNG, which preloads during the monitor flight. Direct visits, refresh, and Reduce motion show the finished collage immediately. [Letter masks and timing](./app/workbench/workbench-name.tsx)

   **Pulse case study first draft, December 7, 2026.** Jackson accepted six stages: TL;DR → Problem → Solution → Engineering → Results → Learnings, using Amy La’s case studies as the reference for reading hierarchy and section navigation. Pulse now has a sticky desktop section menu, a keyboard-accessible phone menu, a warm editorial reading layout, and labeled illustrative matchup and song-selection visuals. The existing Pulse cover/retro treatment and Workbench entry link remain in place. The placeholders are code-native and can be replaced with real captures.

   The opening uses Jackson’s original activity: friends supplied top-16 playlists and he manually assembled a music-taste tournament. The app format is explicitly two players choosing eight songs each and one judge. Results include Jackson’s confirmed friends-and-family playtesting and feedback rounds. Engineering covers server-validated actions, the 31-slot bracket model, and refresh recovery. The draft is based on Pulse `main` at `716d9f0cabf865eec60284da5cd6774eef202daa`; the separate `dev` reliability changes are not presented as deployed capabilities. [Written draft, visual plan, sources, and follow-ups](https://github.com/DoyleJ11/portfolio-site/blob/c0593b8d7baac1d11b19f75a946bb184f8ca7a3f/docs/PULSE_CASE_STUDY_DRAFT.md) · [Page](./app/routes/pulse.tsx) · [Styles](./app/case-studies/pulse-case-study.css)

   Type checking and static production generation passed. Inspected the rendered desktop, tablet (820px), and phone (390px and 320px) layouts, native section links, keyboard menu access, current-section highlighting, and navigation from Workbench. Before finalizing, review the prose and technical lessons with Jackson, confirm ownership/timeframe, add a specific feedback-driven change, and replace illustrative game screens with captures. Jackson subsequently approved the case study design and diagrams. This remains working copy within checkpoint 4; the Projects index is unfinished.


   **LoveCapsule case study first draft, December 7, 2026.** Workbench now presents LoveCapsule beneath Pulse, with a warm anniversary-envelope illustration and its own `/projects/lovecapsule` route. It follows the accepted six sections and shared desktop/phone section navigation, while using terracotta and sage accents. Pulse’s approved content and visuals are preserved. Footer links connect the two case studies with the existing project transition; long case studies use its SVG fallback instead of preparing a full-page WebGL texture.

   Jackson confirmed the origin: a hidden journal of dates with his girlfriend, opened together on their anniversary. It is currently used only by the two of them, with a public launch planned. The draft emphasizes the features he highlighted: birthday/milestone reveals, a Spotify Wrapped–inspired anniversary recap, and the custom writing editor. Engineering diagrams explain saved reveal results, shared entry/media entitlements and entry-save recovery. The envelope and capsule/recap screens are labeled placeholders for real captures.

   Technical claims were checked against LoveCapsule `main` at `0a0ff609cafcdb886d6294c92e10d0384b12cb05`, including migrations 012–018, the reveal hooks, annual recap and editor save workflow. The page labels 183 app tests, 53 database tests and 5 worker tests as results recorded in the repository’s October 27 verification report; those LoveCapsule tests were not rerun during this portfolio edit. No live database or app-user data was accessed. [Written draft, evidence and editorial follow-ups](https://github.com/DoyleJ11/portfolio-site/blob/c0593b8d7baac1d11b19f75a946bb184f8ca7a3f/docs/LOVECAPSULE_CASE_STUDY_DRAFT.md) · [Page](./app/routes/lovecapsule.tsx) · [Project styles](./app/case-studies/lovecapsule-case-study.css) · [Shared navigation](./app/case-studies/case-study.tsx)

   Portfolio type checking and production generation pass for all four routes. Reviewed desktop, 820px tablet, 390px and 320px phone layouts, section links and active highlighting, keyboard phone menu access, Workbench → LoveCapsule, both project footer links, Back/Forward, direct URLs and refresh. The first draft is ready for Jackson’s content review and real app captures. Checkpoint 4 remains in progress until the Projects index and remaining editorial review are complete.

   **LoveCapsule cover variation, December 11, 2026.** The Workbench card and case study hero use the same centered graphite phone mockup over the coastal artwork, inspired by the proportions in Jackson’s Amy La reference. The original anniversary reveal screenshot is composited inside the device frame at its original proportions. The phone fills 90% of the cover height, and the cover uses a taller 4:3 crop on phones. Inspected both covers in Zen at desktop and 402px viewport widths and verified navigation from the card to the case study and back. [Phone PNG](./app/assets/lovecapsule-phone-mockup.png) · [Cover component](./app/case-studies/lovecapsule-cover.tsx)

5. **Résumé, About, and Contact.** Add résumé highlights and the PDF, the rest of the bio, and confirmed contact details. Verify that recruiters can reach and scan the résumé from the landing page.

   **Workbench About section first draft, December 7, 2026.** At Jackson’s request, a compact About section sits below both case studies at `/workbench#about`. It keeps the warm editorial type and pairs a short personal bio with a printed-photo carousel. Jackson confirmed Western Governors University and a Bachelor’s in Software Engineering; Olympic College is omitted. The copy mentions making furniture, competitive gaming, and learning piano and Chinese. No new location, employment, graduation year or contact claims were added.

   The photo stack rotates every six seconds while visible, with pause/play and previous/next controls. Hover pauses it temporarily; entering with keyboard focus or choosing a photo pauses until Play. Reduced motion starts with a still and removes the fade, while an explicit Play choice can enable rotation. Hidden tabs and offscreen photos pause their timer. If the carousel is visible during a project transition, the existing SVG path captures the current photo rather than using an older cached frame. The approved hidden toolbar was restored after checking the existing Reduce motion control.

   Add photos to `public/images/about/` and update the `aboutPhotos` list in `app/workbench/about-content.ts`. Each object contains the filename URL, alt text, caption and crop position; the list also controls ordering and count. The three SVG illustrations are placeholders. [Replacement guide](./README.md#workbench-about-section-and-photos) · [Content and photo list](./app/workbench/about-content.ts) · [Component](./app/workbench/workbench-about.tsx) · [Styles](./app/workbench/workbench-about.css)

   Reviewed Amy La, Brittany Chiang and Josh Comeau for concise personal introductions, hierarchy and hobbies, plus the WAI carousel pattern for controls. Type checking and all four static route builds passed. Checked 1280px desktop, 820px tablet, 390px and 320px phone layouts, automatic rotation, mouse pause, keyboard focus pause, previous/next wraparound, reduced-motion still/fade behavior, project navigation, and production direct URL/refresh. All placeholder image URLs returned HTTP 200 and loaded in the production page, with no browser errors. The first draft was ready for copy and photo review.

   **About layout update, December 11, 2026.** Jackson supplied updated bio copy and three personal photos. Both bio paragraphs now sit above a thin divider, with his Western Governors University education, Seattle, WA location, and a compact download link to the existing résumé PDF underneath. The photo stack sits beside the bio at wider widths and below the details on phones. Inspected both layouts in Zen, paged through all three photos, and confirmed that the link downloaded `Doyle_Resume.pdf`. Type checking and the static production build passed.
6. **Release preview.** Check the production build on desktop and phone, including direct links, Back, refresh, keyboard navigation, motion settings, and the PDF. Choose a static host before publishing.

   **Hosting and repository cleanup, December 8, 2026.** GitHub Pages is the planned host for `jackcdoyle.com`. The existing GitHub repository is public, and React Router’s static build already generates the portfolio routes. The current domain still serves the old Netlify site. GitHub Pages setup, the deployment workflow, and the DNS cutover are release steps. The repository now groups app code by feature and keeps retained design references under `docs/references/`. Removed unused artwork, retired monitor stills, and the unused `@react-three/drei` dependency. [Repository map and hosting steps](./README.md#repository-structure)

   Type checking and the production build passed after cleanup. A local static server returned HTTP 200 for all four routes, the résumé PDF, the monitor model and fallback, and all three About placeholders.

## 3D Portfolio Development

- Use Blender Agent Studio for model creation, refinement, and render inspection.
- Preserve editable Blender files and reproducible modeling scripts.
- Export models as GLB with meaningful mesh names.
- Use the relevant Three.js skills when developing the introductory scene.
- After significant modeling changes, render and visually inspect the model before proceeding.
- After significant frontend changes, open the development website using the browser tools and inspect screenshots of the result.
- Critically evaluate proportions, materials, lighting, composition, and interaction quality. Fix significant issues rather than only checking whether the code runs.
- Preserve previously approved design decisions.
- Keep the implementation simple and avoid unnecessary abstractions or dependencies.
- Preserve the existing portfolio website. Do not redesign or rebuild it unless explicitly requested.
- Do not claim visual verification unless the actual rendered output was inspected.

## Original references

The original files are local to Jackson’s Windows machine. The computer image is a chat image in a temporary folder.

- Transition clip at `%USERPROFILE%\Desktop\transition.mp4`
- Recording of the initial transition at `%USERPROFILE%\Desktop\Recording 2026-12-01 201814.mp4`
- Computer image at `%USERPROFILE%\AppData\Local\Temp\codex-clipboard-e923748d-12d8-4601-afb4-7ef2b63a4912.png`

## New chat prompts

### Figma refinements

> Read `PORTFOLIO_HANDOFF.md` and open the linked current Figma frames. Use the visible layouts as the basis for these refinements. Focus this chat on design.
>
> [Paste my Figma changes here.]

### Start coding

> Read `AGENTS.md` and `PORTFOLIO_HANDOFF.md` in the Portfolio workspace. Use the latest visible Figma frames linked there as the design reference. Start with checkpoint 0, the React Router and TypeScript project and Git setup. Verify the scaffold runs and builds, then walk me through the files, Git status, and checks before we start the portfolio routes.
