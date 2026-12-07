import { useLayoutEffect, useState } from "react";
import { href, Link, useLocation, useNavigationType } from "react-router";
import bracket from "../assets/workbench-bracket.svg";
import coast from "../assets/workbench-coast.webp";
import pulseCover from "../assets/pulse-cover.png";
import { useReducedMotion } from "../motion-preference";
import { RetroMedia } from "../retro-media";
import { WorkbenchPowerOn } from "../intro/workbench-power-on";
import { transitionPreference } from "../transition-style";
import { WorkbenchName } from "../workbench-name";
import type { Route } from "./+types/workbench";

export const meta: Route.MetaFunction = () => [
  { title: "Workbench | Jackson Doyle" },
];

export default function Workbench() {
  const reducedMotion = useReducedMotion();
  const transition = transitionPreference.useChoice();
  const navigation = useNavigationType();
  const { state } = useLocation();
  // A history entry can still carry monitor state on refresh, Back, or Forward.
  const [intro, setIntro] = useState<"power-on" | "name" | "idle">(
    navigation === "PUSH" && state?.monitorPowerOn === true && !reducedMotion ? "power-on" : "idle",
  );
  const phase = reducedMotion ? "idle" : intro;

  useLayoutEffect(() => {
    if (reducedMotion) setIntro("idle");
  }, [reducedMotion]);

  return (
    <main className="page-width workbench" tabIndex={-1}>
      {phase === "power-on" && <WorkbenchPowerOn onFinish={() => setIntro("name")} />}
      {transition === "luma-dissolve" && !reducedMotion && <link rel="preload" as="image" href={pulseCover} />}
      <h1>
        <WorkbenchName showPlain={phase !== "idle"} play={phase === "name"} onFinish={() => setIntro("idle")} />
        a software engineer building interactive web apps.
      </h1>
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
