# Portfolio handoff

This is Jackson Doyle’s software engineering portfolio. It should help recruiters quickly understand his experience and see how he builds. Full-stack roles are the primary focus, with frontend and backend roles also welcome.

## Current state

The plan is accepted and the design passes are complete. The current visible Workbench, Projects, and Pulse frames are the implementation reference. The scaffold is on GitHub. Checkpoint 1 is complete locally with the landing, Workbench, and Pulse routes. Checkpoint 2 covers the SVG smear between Workbench and Pulse.

- [Accepted portfolio plan](https://chatgpt.com/space/page_3e71c1978f188191bbdcad01ba3508b6)
- [Portfolio Figma file](https://www.figma.com/design/CRUiPoO32ClUkx6T2uNjj2/Portfolio-%E2%80%94-Inside-the-Computer?node-id=7-298)

## Experience and design

- The landing page features a live, floating 3D vintage computer on desktop and phone. On desktop it sits toward the right. Entering it opens the workbench. Projects and Résumé are also available directly from the landing page.
- The workbench centers the headline “Hey! I’m Jackson, a software engineer building interactive web apps.” and leads into a large featured Pulse visual. The slim bar handles section navigation. The phone view presents the same content and URLs in a simpler single-column layout.
- Use clean, modern layouts and readable type. A retro filter supplies the character. Keep a slim navigation bar for Workbench, Projects, Résumé, About, and Contact. Give each project page its own colors, imagery, and layout below the bar.
- A quick pixel smear plays when opening a project or switching between projects on either device. The outgoing content streaks as the incoming project appears. The slim bar stays sharp and steady. About and Résumé open directly, and shared URLs open their destinations immediately.
- Provide a labeled Reduce motion control on the landing page and in the slim bar. Start with the device setting and remember any visitor override. With reduced motion, use a tappable still of the computer and immediate page changes.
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

2. **SVG smear.** Test Workbench → Pulse before building the 3D entrance. Keep the outgoing HTML briefly in a non-interactive layer, render Pulse beneath it, apply SVG displacement to the old pixels, then remove the layer. Check desktop and phone, steady navigation, reduced motion, Back, and quick clicks. If SVG falls short visually, test a shader that samples an image of the outgoing pane.
3. **Computer entrance.** Build the responsive 3D scene, the click or tap into the workbench, the direct shortcuts, and the tappable still. Verify mouse, keyboard, touch, and the still fallback.
4. **Projects and workbench.** Finish the introduction, Projects index, and both case studies. Verify shared project URLs and the transition between the two project styles.
5. **Résumé, About, and Contact.** Add résumé highlights and the PDF, the rest of the bio, and confirmed contact details. Verify that recruiters can reach and scan the résumé from the landing page.
6. **Release preview.** Check the production build on desktop and phone, including direct links, Back, refresh, keyboard navigation, motion settings, and the PDF. Choose a static host before publishing.

## Original references

The original files are local to Jackson’s Windows machine. The second is a chat image in a temporary folder.

- Transition clip at `%USERPROFILE%\Desktop\transition.mp4`
- Computer image at `%USERPROFILE%\AppData\Local\Temp\codex-clipboard-e923748d-12d8-4601-afb4-7ef2b63a4912.png`

## New chat prompts

### Figma refinements

> Read `PORTFOLIO_HANDOFF.md` and open the linked current Figma frames. Use the visible layouts as the basis for these refinements. Focus this chat on design.
>
> [Paste my Figma changes here.]

### Start coding

> Read `AGENTS.md` and `PORTFOLIO_HANDOFF.md` in the Portfolio workspace. Use the latest visible Figma frames linked there as the design reference. Start with checkpoint 0, the React Router and TypeScript project and Git setup. Verify the scaffold runs and builds, then walk me through the files, Git status, and checks before we start the portfolio routes.
