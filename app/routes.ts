import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  layout("routes/portfolio-layout.tsx", [
    route("workbench", "routes/workbench.tsx"),
    route("projects/pulse", "routes/pulse.tsx"),
    route("projects/lovecapsule", "routes/lovecapsule.tsx"),
  ]),
] satisfies RouteConfig;
