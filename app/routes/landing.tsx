import { href, Link } from "react-router";
import { MotionToggle } from "../motion-preference";
import { RetroEffectSelect } from "../retro-preference";
import type { Route } from "./+types/landing";

export const meta: Route.MetaFunction = () => [
  { title: "Jackson Doyle | Portfolio" },
];

export default function Landing() {
  return (
    <main className="page-width landing">
      <div>
        <h1>Jackson Doyle</h1>
        <p>Software engineer building interactive web apps.</p>
        <div className="landing-links">
          <Link className="primary-link" to={href("/workbench")}>
            Enter Workbench <span aria-hidden="true">→</span>
          </Link>
          <Link className="text-link" to={href("/projects/pulse")}>
            View Pulse
          </Link>
        </div>
        <div className="landing-motion site-settings">
          <RetroEffectSelect />
          <MotionToggle />
        </div>
      </div>
    </main>
  );
}
