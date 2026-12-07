import { MonitorPreview } from "../intro/monitor-preview";
import type { Route } from "./+types/landing";

export const meta: Route.MetaFunction = () => [
  { title: "Jackson Doyle" },
];

export default function Landing() {
  return (
    <main className="page-width landing">
      <div className="landing-intro">
        <h1>Jackson Doyle</h1>
        <p>a software engineer building interactive web apps.</p>
      </div>
      <MonitorPreview />
    </main>
  );
}
