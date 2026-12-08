import { useLayoutEffect, useState } from "react";
import { href, Link, useLocation, useNavigationType } from "react-router";
import bracket from "../assets/workbench-bracket.svg";
import coast from "../assets/workbench-coast.webp";
import pulseCover from "../assets/pulse-cover.png";
import loveCover from "../assets/lovecapsule-cover.svg";
import { useReducedMotion } from "../preferences/motion-preference";
import { RetroMedia } from "../effects/retro/retro-media";
import { WorkbenchPowerOn } from "../intro/workbench-power-on";
import { transitionPreference } from "../effects/transitions/transition-style";
import { WorkbenchName } from "../workbench/workbench-name";
import { WorkbenchAbout } from "../workbench/workbench-about";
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
      {transition === "luma-dissolve" && !reducedMotion && <link rel="preload" as="image" href={loveCover} />}
      <h1>
        <WorkbenchName showPlain={phase !== "idle"} play={phase === "name"} onFinish={() => setIntro("idle")} />
        a software engineer building interactive web apps.
      </h1>
      <Link
        id="case-studies"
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
      <Link
        className="featured-project"
        to={href("/projects/lovecapsule")}
        aria-labelledby="featured-love-action featured-love-title"
        data-project-smear
        prefetch="intent"
      >
        <RetroMedia className="workbench-love-media">
          <img
            src={loveCover}
            alt="An illustrated love letter in an envelope, saved to open on an anniversary."
            width={2112}
            height={1080}
          />
        </RetroMedia>
        <div className="project-caption workbench-caption">
          <div>
            <h2 id="featured-love-title">LoveCapsule</h2>
            <p>A couples diary that saves everyday moments for a future reveal.</p>
          </div>
          <span id="featured-love-action" className="text-link">
            Read case study <span aria-hidden="true">↗</span>
          </span>
        </div>
      </Link>
      <WorkbenchAbout />
    </main>
  );
}
