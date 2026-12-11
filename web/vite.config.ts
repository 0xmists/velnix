/**
 * Vite build: SPA output → repo-root dist/ (this is the Pages build output dir,
 * see repo-root wrangler.toml `pages_build_output_dir = "dist"`).
 * `public/` is copied into dist/, so `public/_routes.json` lands at dist/_routes.json
 * and tells Cloudflare Pages to invoke Functions ONLY for /api/* — all static
 * assets bypass Functions (unlimited static requests on the free plan).
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@velnix/shared": path.resolve(__dirname, "../shared/src/index.ts"),
    },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      // local dev: proxy /api/* to wrangler pages dev (optional in Phase 2)
      "/api": "http://localhost:8788",
    },
  },
});
