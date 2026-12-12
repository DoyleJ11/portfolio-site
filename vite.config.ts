import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  // Discover lazy scene and transition imports before serving the first page.
  optimizeDeps: { entries: ["app/root.tsx", "app/routes/*.tsx"] },
});
