import { href, Link } from "react-router";
import bracket from "../assets/workbench-bracket.svg";
import coast from "../assets/workbench-coast.webp";
import { RetroMedia } from "../retro-media";
import type { Route } from "./+types/workbench";

export const meta: Route.MetaFunction = () => [
  { title: "Workbench | Jackson Doyle" },
];

export default function Workbench() {
  return (
    <main className="page-width workbench">
      <h1>Hey! I’m Jackson, a software engineer building interactive web apps.</h1>

      <Link
        className="featured-project"
        to={href("/projects/pulse")}
        aria-labelledby="featured-pulse-action featured-pulse-title"
        data-project-smear
        prefetch="intent"
      >
        <RetroMedia className="workbench-media">
          <img
            className="workbench-coast"
            src={coast}
            alt=""
            width={2112}
            height={1080}
          />
          <img
            className="workbench-bracket"
            src={bracket}
            alt="A Pulse matchup where Night Drive advances over After Hours."
            width={772}
            height={464}
          />
        </RetroMedia>
        <div className="project-caption workbench-caption">
          <div>
            <h2 id="featured-pulse-title">Pulse</h2>
            <p>A real-time multiplayer party game where songs go head-to-head.</p>
          </div>
          <span id="featured-pulse-action" className="text-link">
            Read case study <span aria-hidden="true">↗</span>
          </span>
        </div>
      </Link>
    </main>
  );
}
