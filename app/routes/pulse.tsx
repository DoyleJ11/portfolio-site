import { href, Link } from "react-router";
import cover from "../assets/pulse-cover.png";
import { RetroMedia } from "../effects/retro/retro-media";
import { CaseStudyNavigation, CaseStudySection as Section, useActiveSection } from "../case-studies/case-study";
import type { Route } from "./+types/pulse";

const repository = "https://github.com/DoyleJ11/Pulse";
export const meta: Route.MetaFunction = () => [
  { title: "Pulse — A real-time music bracket | Jackson Doyle" },
  { name: "description", content: "Inside Pulse: a multiplayer music bracket built with React, TypeScript, Node.js, Socket.IO, and PostgreSQL. The experience, engineering decisions, and lessons behind the game." },
];

function MatchupIllustration() {
  return (
    <div className="pulse-matchup-demo" role="img" aria-label="Illustrative matchup: After Hours competes against Night Drive, and Night Drive advances to the next round.">
      <div className="pulse-demo-topline" aria-hidden="true"><b>PULSE</b><span><i /> Judging · Round 1</span></div>
      <div className="pulse-demo-grid" aria-hidden="true">
        <div className="pulse-demo-contenders">
          <span className="pulse-demo-label">The matchup</span>
          <div className="pulse-demo-track"><span className="pulse-record pulse-record-coral" /><div><strong>After Hours</strong><small>Player A · Seed 1</small></div><span className="pulse-demo-play">▶</span></div>
          <div className="pulse-demo-track"><span className="pulse-record pulse-record-teal" /><div><strong>Night Drive</strong><small>Player B · Seed 8</small></div><span className="pulse-demo-play">▶</span></div>
        </div>
        <span className="pulse-demo-connector" />
        <div className="pulse-demo-winner"><span className="pulse-demo-label">Advances</span><div className="pulse-demo-track"><span className="pulse-record pulse-record-purple" /><div><strong>Night Drive</strong><small>One step closer.</small></div><span>↗</span></div></div>
      </div>
      <div className="pulse-demo-bottom" aria-hidden="true"><span>Listen. Compare. Crown a winner.</span><span>01 / 15</span></div>
    </div>
  );
}

function PickingIllustration() {
  return (
    <figure className="pulse-picking-figure">
      <div className="pulse-picking-demo" role="img" aria-label="Illustrative song selection screen with eight song slots, a search field, and a player who has selected three songs.">
        <div className="pulse-window-chrome" aria-hidden="true"><span>● ● ●</span><span>pulse / picking</span><span>↗</span></div>
        <div className="pulse-picking-inner" aria-hidden="true">
          <div className="pulse-picking-title"><span className="pulse-demo-label">Player A</span><span>3 of 8 selected</span></div>
          <h3>Bring your best eight.</h3>
          <div className="pulse-faux-search"><span>⌕</span> Search for a song or artist</div>
          <div className="pulse-pick-slots">{Array.from({ length: 8 }, (_, i) => <span key={i} data-filled={i < 3}><span>{String(i + 1).padStart(2, "0")}</span>{i < 3 ? <i className="pulse-record" /> : <span>＋</span>}</span>)}</div>
          <div className="pulse-picking-status"><span><i /> Your opponent is picking, too.</span><span>Live room</span></div>
        </div>
      </div>
      <figcaption>Song selection · Illustrative layout, to be replaced with a gameplay capture.</figcaption>
    </figure>
  );
}

function ArchitectureIllustration() {
  return (
    <figure className="pulse-architecture">
      <div className="pulse-architecture-heading"><span className="pulse-demo-label">A judge picks a winner</span><span>Request → Validate → Persist → Broadcast</span></div>
      <div className="pulse-architecture-flow">
        <div><span className="pulse-system-number">01</span><strong>Browser</strong><small>React + Zustand</small><p>Request a pick</p></div>
        <span className="pulse-system-arrow" aria-hidden="true">→</span>
        <div className="pulse-system-server"><span className="pulse-system-number">02</span><strong>Game server</strong><small>Node.js + Socket.IO</small><p>Check role & matchup</p></div>
        <span className="pulse-system-arrow" aria-hidden="true">→</span>
        <div><span className="pulse-system-number">03</span><strong>Database</strong><small>PostgreSQL + Prisma</small><p>Save the bracket</p></div>
      </div>
      <div className="pulse-broadcast"><span aria-hidden="true">↳</span> The server broadcasts the updated bracket to the room.</div>
      <figcaption>Simplified system flow · Search and audio previews are supplied through Deezer.</figcaption>
    </figure>
  );
}

export default function Pulse() {
  const active = useActiveSection();

  return (
    <main className="page-width pulse-study">
      <div className="pulse-page-top">
        <Link className="pulse-back" to={href("/workbench")}><span aria-hidden="true">←</span> Workbench</Link>
        <span className="pulse-eyebrow">Selected work / 01</span>
        <a className="text-link" href={repository}>View code <span aria-hidden="true">↗</span></a>
      </div>

      <header className="pulse-heading">
        <div><p className="pulse-eyebrow">Full-stack development · Multiplayer web app</p><h1>Pulse<span aria-hidden="true">.</span></h1></div>
        <div className="pulse-heading-deck"><p>Your songs. A little rivalry.<br />One shared bracket.</p><a className="pulse-play-link" href="https://pulse-liart-zeta.vercel.app/">Play Pulse <span aria-hidden="true">↗</span></a></div>
      </header>

      <figure className="pulse-hero-figure">
        <RetroMedia className="pulse-hero-art">
          <img className="pulse-cover-image" data-transition-luma src={cover} alt="" width={2112} height={1080} />
          <div className="pulse-hero-content"><span className="pulse-hero-kicker">Good music. Friendly competition.</span><MatchupIllustration /><span className="pulse-hero-footer"><span>16 songs enter.</span><span>One song takes the crown.</span></span></div>
        </RetroMedia>
        <figcaption><span>Pulse / A real-time music bracket game</span><span>Illustrative matchup · Gameplay capture to follow</span></figcaption>
      </figure>

      <div className="pulse-study-layout">
        <CaseStudyNavigation active={active} title="Inside Pulse" caption={<>From the first pick<br />to the final verdict.</>} repository={repository} />

        <article className="pulse-story" aria-label="Pulse case study">
          <Section id="tldr" title="A music night, turned into a tournament.">
            <p className="pulse-lead">Pulse turns a music-taste tournament I played with friends into a real-time party game. Two players bring eight songs each, a judge listens to short previews, and the room follows every pick until one song wins.</p>
            <p>The full-stack application connects song discovery, room sessions, and a live tournament in the browser. React presents the game; a Node.js server validates actions, saves the bracket, and shares updates over Socket.IO.</p>
            <dl className="pulse-facts"><div><dt>Focus</dt><dd>Full-stack engineering</dd></div><div><dt>Experience</dt><dd>Browser-based multiplayer</dd></div><div><dt>Frontend</dt><dd>React · TypeScript · Zustand</dd></div><div><dt>Backend</dt><dd>Node.js · Socket.IO · PostgreSQL</dd></div></dl>
          </Section>

          <Section id="problem" title="The music was fun. Building the bracket wasn’t.">
            <p>I used to ask friends to make playlists of their top 16 songs of all time. I would listen to both playlists, manually build a bracket, and run a mini tournament to decide who had the best music taste.</p>
            <p>The activity was a lot of fun. Assembling the bracket was tedious. Pulse grew out of wanting to spend more time on the music and the rivalry, with the setup handled by the app.</p>
            <div className="pulse-problem-statement"><p className="pulse-eyebrow">The challenge</p><p>Keep the friendly rivalry. Let the app handle the bracket.</p></div>
            <p>The current app adapts that activity into a focused format: two competing players, eight picks each, and a single judge. Visitors join a room without creating a permanent account, while a shared bracket keeps everyone following the same tournament.</p>
          </Section>

          <Section id="solution" title="From “join my room” to “play that one again.”">
            <p>One complete game moves through three clear moments. The interface changes with the room’s phase, giving players the next action without asking them to manage the tournament themselves.</p>
            <PickingIllustration />
            <ol className="pulse-experience" role="list">
              <li><span>01</span><div><h3>Get everyone in the room.</h3><p>Create or join with a room code, then take a player, judge, or spectator role. The lobby shows who is connected before the game begins.</p></div></li>
              <li><span>02</span><div><h3>Build your side of the bracket.</h3><p>Search Deezer, listen to previews, and choose eight tracks. Once both players submit, the server seeds their songs into a 16-song bracket.</p></div></li>
              <li><span>03</span><div><h3>Listen, judge, and advance.</h3><p>The judge compares each pair using 30-second previews and picks a winner. The bracket updates across the room, and the view pans to the next matchup. The final pick crowns the champion.</p></div></li>
            </ol>
          </Section>

          <Section id="engineering" title="The shared experience starts on the server.">
            <p>Pulse separates the interface, game rules, and persistent state. The browser handles interaction and audio; the server decides whether an action is allowed; PostgreSQL stores the room and bracket.</p>
            <ArchitectureIllustration />
            <div className="pulse-engineering-story">
              <p className="pulse-eyebrow">Decision 01 / Real-time state</p><h3>Ask the server. Then update the room.</h3>
              <p>A browser requests a winning song; it doesn’t announce a new bracket. The socket handler checks the room session and judge role. The bracket service checks that the submitted song belongs to the active matchup before saving and broadcasting the result.</p>
              <p>This gives every client the same source of truth, at the cost of a server round trip for each decision. Socket payloads are validated with Zod, and identity comes from the verified session rather than a player ID supplied with each action.</p>
              <a className="pulse-source-link" href={`${repository}/blob/main/server/src/sockets/roomEvents.ts`}>Read the socket handlers <span aria-hidden="true">↗</span></a>
            </div>
            <div className="pulse-engineering-story">
              <p className="pulse-eyebrow">Decision 02 / Data model</p><h3>A whole tournament in 31 slots.</h3>
              <p>The bracket is stored as one JSON array: 16 starting songs, 14 intermediate winners, and a champion. For a matchup at index <code>i</code>, its two contenders live at <code>2i + 1</code> and <code>2i + 2</code>.</p>
              <div className="pulse-bracket-strip" aria-label="The bracket narrows from sixteen songs to eight winners, then four, two, and one champion"><span><b>16</b>songs</span><i aria-hidden="true">→</i><span><b>8</b>winners</span><i aria-hidden="true">→</i><span><b>4</b>winners</span><i aria-hidden="true">→</i><span><b>2</b>finalists</span><i aria-hidden="true">→</i><span><b>1</b>champion</span></div>
              <p>The fixed structure makes the bracket straightforward to store and send as a snapshot. The tradeoff is flexibility: a different tournament size or format would need a change to the model and progression logic.</p>
              <a className="pulse-source-link" href={`${repository}/blob/main/server/src/services/bracketService.ts`}>Explore bracket progression <span aria-hidden="true">↗</span></a>
            </div>
            <div className="pulse-engineering-story">
              <p className="pulse-eyebrow">Decision 03 / Session recovery</p><h3>A refresh should find the game, not reset it.</h3>
              <p>Saved browser state helps remember a room, but it can be out of date. On app load, Pulse uses the room session token to request the current state from the server and routes the visitor back to the lobby, picking, bracket, or postgame screen.</p>
              <p>The extra recovery request keeps navigation tied to persisted game state. Invalid or expired sessions are cleared so visitors can join again, rather than staying on a screen for a room they can no longer access.</p>
              <a className="pulse-source-link" href={`${repository}/blob/main/docs/DECISIONS.md`}>Read the recovery decision <span aria-hidden="true">↗</span></a>
            </div>
          </Section>

          <Section id="results" title="One complete path from lobby to champion.">
            <p>The current version brings room creation, song selection, live judging, and a champion screen into one game flow. It also includes presence indicators, server-backed refresh recovery, and user-facing errors for failed requests or audio previews.</p>
            <p>Friends and family have played Pulse through repeated rounds of feedback and iteration. That has taken the project beyond an initial implementation and into an ongoing process of playing, reviewing, and refining the experience.</p>
            <dl className="pulse-game-numbers"><div><dt>songs in each game</dt><dd>16</dd></div><div><dt>head-to-head decisions</dt><dd>15</dd></div><div><dt>winning track</dt><dd>1</dd></div></dl>
            <div className="pulse-result-note"><h3>Checking the progression.</h3><p>Five focused unit tests on the main branch cover the next-matchup selector: the opening matchup, order within a round, the move into round two, the final, and completion. This gives the bracket’s progression explicit cases to check as the game evolves.</p><a className="pulse-source-link" href={`${repository}/blob/main/server/src/services/bracketService.test.ts`}>See the bracket tests <span aria-hidden="true">↗</span></a></div>
          </Section>

          <Section id="learnings" title="A live interface needs a recovery story, too.">
            <div className="pulse-learning"><span>01</span><div><h3>Live updates and persistence do different jobs.</h3><p>Socket events keep an open room responsive. Persisted state gives a returning browser a place to start. A multiplayer flow needs both, with a clear rule for which one is authoritative.</p></div></div>
            <div className="pulse-learning"><span>02</span><div><h3>A small data model can carry a complete experience.</h3><p>The fixed bracket makes a tree-shaped problem manageable as one array. Its value comes from fitting this game’s constraints, with the limits kept explicit.</p></div></div>
            <div className="pulse-learning"><span>03</span><div><h3>Playing the game is part of building it.</h3><p>Pulse started with an activity people already enjoyed. Repeated feedback from friends and family has kept the project connected to that experience as the implementation has changed.</p></div></div>
            <p className="pulse-next-step"><strong>Next to explore:</strong> multiple judges and synchronized playback. Both would introduce new decisions about voting and timing beyond the single-judge flow described here.</p>
            <div className="pulse-endnote"><p>Hear it for yourself.</p><a className="pulse-play-link" href="https://pulse-liart-zeta.vercel.app/">Play Pulse <span aria-hidden="true">↗</span></a><a className="text-link" href={repository}>View the code <span aria-hidden="true">↗</span></a></div>
          </Section>
        </article>
      </div>
      <nav className="pulse-page-footer" aria-label="More projects"><Link className="text-link" to={href("/workbench")}><span aria-hidden="true">←</span> Back to Workbench</Link><Link className="text-link" to={href("/projects/lovecapsule")} data-project-smear>Next: LoveCapsule <span aria-hidden="true">→</span></Link></nav>
    </main>
  );
}
