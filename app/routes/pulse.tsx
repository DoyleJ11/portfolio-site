import cover from "../assets/pulse-cover.png";
import { RetroMedia } from "../retro-media";
import type { Route } from "./+types/pulse";

export const meta: Route.MetaFunction = () => [
  { title: "Pulse | Jackson Doyle" },
];

export default function Pulse() {
  return (
    <main className="page-width case-study">
      <h1 data-transition-ink>Pulse</h1>

      <figure>
        <RetroMedia className="pulse-cover">
          <img
            className="pulse-cover-image"
            data-transition-luma
            src={cover}
            alt=""
            width={2112}
            height={1080}
          />
        </RetroMedia>
        <figcaption className="project-caption">
          <p>A real-time multiplayer party game where songs go head-to-head.</p>
          <a className="text-link" href="https://pulse-liart-zeta.vercel.app/">
            Play Pulse <span aria-hidden="true">↗</span>
          </a>
        </figcaption>
      </figure>

      <section className="matchup-flow" aria-labelledby="matchup-flow-heading">
        <h2 id="matchup-flow-heading">How a vote moves the bracket</h2>
        <ol className="matchup-steps" role="list">
          <li>
            <h3>Join the lobby</h3>
            <p>Players take on roles and submit songs for the bracket.</p>
          </li>
          <li>
            <h3>Judge a matchup</h3>
            <p>The judge picks a winner from two songs.</p>
          </li>
          <li>
            <h3>Advance the winner</h3>
            <p>The bracket updates and the view pans to the next matchup.</p>
          </li>
        </ol>
      </section>
    </main>
  );
}
