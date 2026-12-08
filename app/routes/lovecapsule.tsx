import { href, Link } from "react-router";
import cover from "../assets/lovecapsule-cover.svg";
import { CaseStudyNavigation, CaseStudySection as Section, useActiveSection } from "../case-studies/case-study";
import { RetroMedia } from "../effects/retro/retro-media";
import "../case-studies/lovecapsule-case-study.css";
import type { Route } from "./+types/lovecapsule";

const repository = "https://github.com/DoyleJ11/LoveCapsule";

export const meta: Route.MetaFunction = () => [
  { title: "LoveCapsule — A diary for a later date | Jackson Doyle" },
  { name: "description", content: "A couples diary for saving dates, opening memories on special occasions, and reliving a year together. Inside its React Native editor, reveal logic, and Supabase access model." },
];

function RecapIllustration() {
  return (
    <figure className="lc-recap-figure">
      <div className="lc-recap-scene" role="img" aria-label="Illustrative anniversary experience: a sealed capsule beside a year-in-review screen with notes, photos, and places.">
        <div className="lc-recap-intro" aria-hidden="true"><span className="lc-micro-label">Worth the wait</span><p>A year of us,<br /> <em>in little moments.</em></p><span>Write it now. Rediscover it together.</span></div>
        <div className="lc-phone lc-phone-sealed" aria-hidden="true">
          <div className="lc-phone-island" /><div className="lc-phone-brand">LoveCapsule <span>♡</span></div>
          <div className="lc-phone-envelope"><span>♡</span></div>
          <p className="lc-micro-label">Our anniversary</p><h3>A little patience.<br />A lot of memories.</h3>
          <div className="lc-phone-date">Sealed until our anniversary</div><span className="lc-phone-bottom">Your story is still being written.</span>
        </div>
        <div className="lc-phone lc-phone-recap" aria-hidden="true">
          <div className="lc-phone-island" /><div className="lc-phone-brand">Our year <span>✧</span></div>
          <p className="lc-micro-label">The little things added up.</p><h3>Look at all<br />we kept.</h3>
          <div className="lc-recap-bars">{[38, 64, 45, 85, 60, 98, 77, 52].map((height, i) => <span key={i} style={{ height: `${height}%` }} />)}</div>
          <div className="lc-recap-topics"><span>Notes</span><span>Photos</span><span>Places</span></div>
          <div className="lc-recap-ticket">The moments. The words.<br />The story only we could write.</div>
        </div>
      </div>
      <figcaption>Anniversary capsule + year in review · Illustrative screens for future app captures.</figcaption>
    </figure>
  );
}

function RevealDiagram() {
  return (
    <figure className="lc-diagram lc-reveal-diagram">
      <div className="lc-diagram-header"><span className="lc-micro-label">Two ways to open a memory</span><span>Server time determines when it is ready.</span></div>
      <div className="lc-reveal-lane"><div className="lc-diagram-node"><span className="lc-node-number">01 / Checkpoint</span><strong>A birthday or milestone</strong><small>Saved date, time & timezone</small></div><span className="lc-arrow" aria-hidden="true">→</span><div className="lc-diagram-node lc-node-rose"><strong>One partner note</strong><small>Randomly selected, if eligible</small><span className="lc-receipt">Saved per recipient + occurrence</span></div></div>
      <div className="lc-reveal-lane"><div className="lc-diagram-node"><span className="lc-node-number">02 / Anniversary</span><strong>A year to look back on</strong><small>The anniversary’s saved boundary</small></div><span className="lc-arrow" aria-hidden="true">→</span><div className="lc-diagram-node lc-node-sage"><strong>The eligible collection</strong><small>Entry IDs + a recap snapshot</small><span className="lc-receipt">Saved as one annual event</span></div></div>
      <div className="lc-diagram-note"><span aria-hidden="true">↳</span> Open again → return the saved result.</div>
      <figcaption>Simplified reveal model. A checkpoint with no eligible note also saves that outcome.</figcaption>
    </figure>
  );
}

function AccessDiagram() {
  return (
    <figure className="lc-diagram lc-access-diagram">
      <div className="lc-diagram-header"><span className="lc-micro-label">The same access rule travels with the memory</span></div>
      <div className="lc-access-path"><div><span className="lc-access-symbol" aria-hidden="true">♡</span><strong>Partner requests a note</strong><small>Authenticated couple member</small></div><span className="lc-arrow" aria-hidden="true">→</span><div className="lc-access-gate"><strong>Reveal granted?</strong><small>Database access check</small></div></div>
      <div className="lc-access-outcomes"><div><span>Before reveal</span><strong>Sealed</strong><p>Partner cannot read the entry or obtain its protected media.</p></div><div><span>After a reveal grant</span><strong>Available to read</strong><p>The same entitlement permits the entry and its photo or audio.</p></div></div>
      <figcaption>Entry rows, media metadata, and Storage access share the partner-entry entitlement check.</figcaption>
    </figure>
  );
}

function SaveDiagram() {
  return (
    <figure className="lc-diagram lc-save-diagram">
      <div className="lc-diagram-header"><span className="lc-micro-label">One save, with a way back</span><span>Text · Photos · Voice memos</span></div>
      <div className="lc-save-flow"><div className="lc-diagram-node"><span className="lc-node-number">01</span><strong>Keep the draft</strong><small>Persist a local save plan</small></div><span className="lc-arrow" aria-hidden="true">→</span><div className="lc-diagram-node"><span className="lc-node-number">02</span><strong>Upload the files</strong><small>Reuse stable attachment IDs</small></div><span className="lc-arrow" aria-hidden="true">→</span><div className="lc-diagram-node lc-node-sage"><span className="lc-node-number">03</span><strong>Commit & confirm</strong><small>Save entry + media metadata</small></div></div>
      <div className="lc-diagram-note"><span aria-hidden="true">↺</span> Lost response? Retry the same operation ID and recover its saved receipt.</div>
      <figcaption>Files upload before the database transaction. Failed saves retain their local recovery plan.</figcaption>
    </figure>
  );
}

export default function LoveCapsule() {
  const active = useActiveSection();

  return (
    <main className="page-width pulse-study lovecapsule-study">
      <div className="pulse-page-top">
        <Link className="pulse-back" to={href("/workbench")}><span aria-hidden="true">←</span> Workbench</Link>
        <span className="pulse-eyebrow">Selected work / 02</span>
        <a className="text-link" href={repository}>View code <span aria-hidden="true">↗</span></a>
      </div>
      <header className="pulse-heading lc-heading">
        <div><p className="pulse-eyebrow">Mobile development · A shared couples diary</p><h1>LoveCapsule<span aria-hidden="true">.</span></h1></div>
        <div className="pulse-heading-deck"><p>Little moments, kept.<br />A story to open together.</p><span className="lc-project-status"><i /> In private use</span></div>
      </header>
      <figure className="pulse-hero-figure">
        <RetroMedia className="lc-hero-art"><img className="lc-cover-image" data-transition-luma src={cover} alt="An illustrated envelope with a heart seal and a letter saved for an anniversary." width={2112} height={1080} /></RetroMedia>
        <figcaption><span>LoveCapsule / Save now. Open together.</span><span>Envelope study · Placeholder artwork</span></figcaption>
      </figure>

      <div className="pulse-study-layout">
        <CaseStudyNavigation active={active} title="Inside LoveCapsule" caption={<>From an everyday date<br />to an anniversary ritual.</>} repository={repository} />
        <article className="pulse-story" aria-label="LoveCapsule case study">
          <Section id="tldr" title="A hidden journal. A shared anniversary.">
            <p className="pulse-lead">I built LoveCapsule for my girlfriend and me to write about our dates, keep our thoughts hidden from each other, and open them together on our anniversary.</p>
            <p>The mobile app brings text, photos, and voice memos into a shared diary. Special-date reveals offer a small surprise along the way, and a Spotify Wrapped–inspired anniversary recap turns the saved memories into a year-in-review experience.</p>
            <dl className="pulse-facts"><div><dt>Focus</dt><dd>Mobile + backend engineering</dd></div><div><dt>Status</dt><dd>Private use · Public release planned</dd></div><div><dt>App</dt><dd>Expo · React Native · TypeScript</dd></div><div><dt>Backend</dt><dd>Supabase · PostgreSQL · Storage</dd></div></dl>
          </Section>

          <Section id="problem" title="The same date. Two stories worth saving.">
            <p>A date gives us a shared memory, but we each remember different details. I wanted a place to save those thoughts while they were fresh, then discover what the other person had written much later.</p>
            <p>The wait is part of the idea. Entries need to remain readable to their author while staying sealed for their partner. When an anniversary, birthday, or milestone arrives, the app has to know exactly what can open.</p>
            <div className="pulse-problem-statement"><p className="pulse-eyebrow">The challenge</p><p>Make the everyday easy to save, and the eventual reveal worth waiting for.</p></div>
            <p>That turns a personal diary into an engineering problem involving ownership, dates, media access, and recovery. A sealed screen only means something if the underlying data follows the same rule.</p>
          </Section>

          <Section id="solution" title="Write separately. Rediscover together.">
            <p>The experience follows a simple rhythm: capture the moment, let it wait, and open it when the time is right.</p>
            <RecapIllustration />
            <ol className="pulse-experience" role="list">
              <li><span>01</span><div><h3>Give the moment a home.</h3><p>Link two accounts with an invite code and set the anniversary. Write a note, add a photo or voice memo, and include details such as mood or location. Drafts let an entry stay unfinished until it is ready to publish.</p></div></li>
              <li><span>02</span><div><h3>Leave something for a special date.</h3><p>Configure a one-time or recurring checkpoint, such as a birthday or milestone. When it becomes due, each partner can open one randomly chosen eligible note from the other person. The saved schedule includes a time and timezone.</p></div></li>
              <li><span>03</span><div><h3>Open a year of little things.</h3><p>The anniversary brings an eligible collection of published notes and a recap of the cycle’s words, moods, photos, and places. The recap can be skipped or replayed, and the saved library remains available to revisit.</p></div></li>
            </ol>
          </Section>

          <Section id="engineering" title="A meaningful surprise needs predictable rules.">
            <p>The app handles writing and reading, while authenticated database functions decide what can be saved or revealed. Supabase provides account identity, PostgreSQL persistence, and protected media storage.</p>
            <RevealDiagram />

            <div className="pulse-engineering-story">
              <p className="pulse-eyebrow">Decision 01 / Reveal events</p><h3>Choose the surprise once. Remember the result.</h3>
              <p>Checkpoint openings use a saved occurrence ID and a receipt for each recipient. The server checks the due time, selects an eligible partner note, and stores the result. A retry returns that receipt, so another tap cannot draw a different note.</p>
              <p>Annual opening saves its entry IDs, scheduled boundary, opening time, and recap statistics together. A note published after the boundary cannot enter that event just by receiving an earlier diary date. The saved collection is stable; its notes still show current text and attachments when edited.</p>
              <p>Schedules also preserve their named timezone. Recurring dates resolve on the server, including daylight-saving changes and short months. Keeping that logic in the database adds implementation complexity, but gives both phones the same eligibility rules.</p>
              <a className="pulse-source-link" href={`${repository}/blob/main/supabase/migrations/015_exact_reveal_occurrences.sql`}>Explore reveal occurrences <span aria-hidden="true">↗</span></a>
            </div>

            <div className="pulse-engineering-story">
              <p className="pulse-eyebrow">Decision 02 / Access boundaries</p><h3>The seal applies to the data and the attachments.</h3>
              <p>A hidden card is only the visible part of a sealed entry. PostgreSQL row-level policies check whether the requesting partner has an annual or checkpoint entitlement. The same check controls the entry, its media metadata, and access to its stored files.</p>
              <AccessDiagram />
              <p>This keeps the reader and media access tied to one rule. Authors can work on their own entries; their partner gains access through a saved reveal grant.</p>
              <a className="pulse-source-link" href={`${repository}/blob/main/supabase/migrations/012_reveal_guardrails.sql`}>Read the access policies <span aria-hidden="true">↗</span></a>
            </div>

            <div className="pulse-engineering-story">
              <p className="pulse-eyebrow">Decision 03 / The writing experience</p><h3>Keep the words safe while the interface gets out of the way.</h3>
              <p>The custom entry editor combines a native text field with photo, location, and voice controls. Keyboard-aware scrolling and a measured sticky toolbar keep the caret and actions reachable during long entries, while account- and entry-scoped drafts preserve unfinished work.</p>
              <SaveDiagram />
              <p>Each save keeps stable entry, attachment, and operation IDs. Files upload first; a SQL transaction then checks the entry version and commits text, attachment metadata, and publication together. If confirmation is lost, the client can recover the saved receipt before uploading again.</p>
              <p>That recovery path requires more state than a single “Save” request. It also lets a failed save retain its draft and attachments, and makes a conflicting edit explicit instead of silently overwriting another device’s changes.</p>
              <a className="pulse-source-link" href={`${repository}/blob/main/src/features/entries/save-workflow.ts`}>Follow an entry save <span aria-hidden="true">↗</span></a>
            </div>
          </Section>

          <Section id="results" title="Made for two. Still growing with us.">
            <p>LoveCapsule is currently used by me and my girlfriend. It has not been released publicly; a wider release is planned. The private app already brings our writing, special-date reveals, anniversary recap, and memory library into one experience.</p>
            <p>The repository’s October 27, 2026 verification record documents automated checks alongside simulator testing of long-entry writing, keyboard controls, reveal history, and private image and audio playback.</p>
            <dl className="pulse-game-numbers lc-test-numbers"><div><dt>app tests recorded</dt><dd>183</dd></div><div><dt>database tests recorded</dt><dd>53</dd></div><div><dt>worker tests recorded</dt><dd>5</dd></div></dl>
            <div className="pulse-result-note"><h3>Checking the rules beneath the reveal.</h3><p>The database regressions exercise repeat and parallel opens, reveal eligibility, access policies, timezone boundaries, and month-end schedules. Editor tests cover draft recovery, partial uploads, and a lost save response. The recorded simulator checks complement those tests; physical-device and release checks remain part of the rollout plan.</p><a className="pulse-source-link" href={`${repository}/blob/main/docs/ui-ux-verification.md`}>Read the dated verification record <span aria-hidden="true">↗</span></a></div>
          </Section>

          <Section id="learnings" title="The small details carry the promise.">
            <div className="pulse-learning"><span>01</span><div><h3>A date is a product rule.</h3><p>A birthday or anniversary feels straightforward until clocks, timezones, missed openings, and edits enter the picture. Saving a concrete occurrence gives the interface a precise event to explain.</p></div></div>
            <div className="pulse-learning"><span>02</span><div><h3>Privacy has to follow the whole memory.</h3><p>Sealing a note also means controlling its photo and audio access. Sharing one entitlement check across those boundaries makes the rule easier to reason about and test.</p></div></div>
            <div className="pulse-learning"><span>03</span><div><h3>A writing experience includes what happens after Save.</h3><p>Comfortable typing, reachable controls, durable drafts, and safe retries all support the same goal: letting someone keep a memory without losing their work.</p></div></div>
            <div className="pulse-endnote"><p>Small moments, kept for later.</p><a className="pulse-play-link" href={repository}>Explore LoveCapsule <span aria-hidden="true">↗</span></a><Link className="text-link" to={href("/workbench")}>Back to Workbench <span aria-hidden="true">↗</span></Link></div>
          </Section>
        </article>
      </div>
      <nav className="pulse-page-footer" aria-label="More projects"><Link className="text-link" to={href("/workbench")}><span aria-hidden="true">←</span> Workbench</Link><Link className="text-link" to={href("/projects/pulse")} data-project-smear>Explore Pulse <span aria-hidden="true">→</span></Link></nav>
    </main>
  );
}
