# Portfolio handoff

This is Jackson Doyle’s software engineering portfolio. It should help recruiters quickly understand his experience and see how he builds. Full-stack roles are the primary focus, with frontend and backend roles also welcome.

## Current state

The plan is accepted and the current visible Workbench, Projects, and Pulse frames are the implementation reference. The current pages are working placeholders for a later design pass. The scaffold and first routes are committed. Checkpoint 2 is complete locally. Jackson approved the revised CRT and its introductory scene. The checkpoint 3 entrance now runs from the landing page into Workbench and is ready for review.

- [Accepted portfolio plan](https://chatgpt.com/space/page_3e71c1978f188191bbdcad01ba3508b6)
- [Portfolio Figma file](https://www.figma.com/design/CRUiPoO32ClUkx6T2uNjj2/Portfolio-%E2%80%94-Inside-the-Computer?node-id=7-298)

## Experience and design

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

The 3D entrance, LoveCapsule case study, Résumé, About, and Contact remain part of the agreed launch scope. Use the accepted plan for their requirements and carry the current editorial style into their design during the relevant checkpoints.

## Launch content

- **Pulse.** A real-time multiplayer music bracket party game and the featured project. Use the cream surface, bold black type, and coral, teal, yellow, and lavender from the live app as cues. Follow a matchup to explain votes, lobbies, roles, phases, and bracket advancement. In the first version, a single judge’s vote advances the bracket and pans the camera to the next matchup. Multiple judges were in progress at planning time. That version waits for every judge and advances the higher-seeded song on a tie. Verify the feature status before publishing.
- **LoveCapsule.** A couples diary app that reveals entries at intervals and on special occasions, with all entries from the previous year together and a year-in-review recap on the anniversary. Lead with reveal timing and entry selection. Partner linking and access to unrevealed entries can support the story. The recollection that a monthly reveal randomly selects one unrevealed entry from each partner is a detail to verify in the app code when drafting.
- **Résumé.** Show selected experience and skills in HTML, with a link to the full PDF near the top. Choose highlights from Jackson’s current résumé. Use supplied project screenshots, contact links, and verified work details when the relevant pages are built.

## Build checkpoints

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

   The outgoing WebGL snapshot copies the computed font shorthand and text wrapping. This preserves the Workbench subtitle’s balanced lines and the case study link’s size across repeated visits, including when a quick click uses the SVG fallback. [Frame capture](./app/capture-page-frame.ts)

   An earlier CRT overlay, three static retro treatments, and their preview selector were removed after review.

   Retro effects apply to the project artwork on Workbench and Pulse. Jackson chose image-only effects after the full-page filters made interaction sluggish in Zen. The **Effects** selector starts at Off and remembers the chosen treatment. CRT wave, Dithered grain, and CRT + grain each support Reduce motion. The combined treatment applies the grain to the CRT color samples in one shader pass. [Preview instructions](./README.md#try-the-retro-effects)

3. **Computer entrance.** Build the responsive 3D scene, the click or tap into the workbench, and the tappable still. Verify mouse, keyboard, touch, and the still fallback.

   **Approved monitor, December 3, 2026.** The Raster 15 uses the supplied image for the cream bezel, recessed glass, underslung controls, and low swivel stand. At Jackson’s request, the rear is 40.5 mm shallower, bringing the overall depth to 337.4 mm. Each side has two vent columns. The centered control row has six graphite keys and one lavender power button. The raster artwork is a placeholder for a future portfolio mockup. [Before and after](./modeling/crt-monitor/previews/depth-and-controls.png) · [Reference](./references/compRef1.png) · [Hero](./modeling/crt-monitor/previews/hero.png) · [Front](./modeling/crt-monitor/previews/front.png) · [Side](./modeling/crt-monitor/previews/side.png) · [Rear](./modeling/crt-monitor/previews/rear.png)

   The editable Blender 5.3 scene includes packed textures. To regenerate the model and product renders, run Blender from the project root with `--background --factory-startup --python modeling/crt-monitor/monitor.py -- --render`. The live scene loads the public GLB. A transparent WebP captured from the live browser scene supplies the matching powered-off fallback. [Blender file](./modeling/crt-monitor/raster-15.blend) · [Python source](./modeling/crt-monitor/monitor.py) · [Web asset](./public/models/raster-15.glb) · [Fallback still](./public/models/raster-15-off.webp)

   The revised export contains 28,020 triangles and renders in 35 draw calls. A clean Blender import and the standalone Three.js viewer verified the asset. `ScreenDisplay` is a single curved mesh with a 292 × 219 mm face. `ScreenAnchor` sits at the glass center with local +Z outward and +Y up. A 4:3 canvas texture rendered upright with `flipY = false` and updated on the next frame in the initial screen test. This revision preserves the same geometry, UVs, anchor and embedded artwork. To display the portfolio mockup with the glass material, assign its texture to both `map` and `emissiveMap`.

   **Approved scene.** The monitor floats at the right on desktop and centers below the introduction on phones. The runtime gives the curved glass a dark, reflective finish. The Blender asset retains the original display artwork. The `studio` settings control the camera, lights, materials and idle motion. [Scene and tuning settings](./app/intro/monitor-scene.tsx)

   **Entrance ready for review.** Run `npm run dev`, open `/`, and select **Power on & enter**. The idle motion eases to a stop, the camera aligns with `ScreenAnchor`, and a phosphor line opens onto the existing HTML Workbench. The sequence took about 1.6 seconds in desktop and phone browser checks. With Reduce motion or a WebGL failure, selecting the powered-off still opens Workbench directly. [Timing and framing](./app/intro/monitor-entry.ts) · [Monitor interaction](./app/intro/monitor-preview.tsx) · [Power-on reveal](./app/intro/workbench-power-on.tsx)

   Inspected the initial pose, camera approach, reveal and final page on desktop and phone. The camera finished centered and perpendicular to the glass, with coverage beyond all four viewport edges. The header, heading, featured media and caption matched a direct Workbench visit throughout the reveal. Verified mouse, keyboard, emulated touch, repeated activation, reduced motion, WebGL loss, Back, Forward, refresh and the featured Pulse link. Type checking and the production build passed. [Desktop sequence](./references/monitor-entry-desktop.webp) · [Phone sequence](./references/monitor-entry-phone.webp)

4. **Projects and workbench.** Finish the introduction, Projects index, and both case studies. Verify shared project URLs and the transition between the two project styles.

   Jackson approved the collage name above the Workbench subtitle. The image and subtitle form one heading, and the collage scales within the page width.

   **Name animation trial.** Select **Power on & enter** on the landing page. The plain serif name is visible when the CRT shutters finish opening. Over the next 0.73 seconds, the letters swap left to right into the approved artwork, with a slight tilt on a few cutouts. The cutouts share the original PNG, which preloads during the monitor flight. Direct visits, refresh, and Reduce motion show the finished collage immediately. [Letter masks and timing](./app/workbench-name.tsx)

5. **Résumé, About, and Contact.** Add résumé highlights and the PDF, the rest of the bio, and confirmed contact details. Verify that recruiters can reach and scan the résumé from the landing page.
6. **Release preview.** Check the production build on desktop and phone, including direct links, Back, refresh, keyboard navigation, motion settings, and the PDF. Choose a static host before publishing.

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
