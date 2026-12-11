import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Build output goes to repo-root dist/ so Cloudflare Pages (pages_build_output_dir)
// and local preview both serve web/dist equivalent. See functions/wrangler.toml.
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
      // local dev: proxy /api/* to wrangler pages dev (Phase 2: optional)
      "/api": "http://localhost:8788",
    },
  },
});
