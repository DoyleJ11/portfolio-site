import type { Route } from "./+types/scaffold";

export const meta: Route.MetaFunction = () => [
  { title: "Jackson Doyle | Portfolio" },
];

export default function Scaffold() {
  return (
    <main>
      <h1>Portfolio scaffold</h1>
    </main>
  );
}
