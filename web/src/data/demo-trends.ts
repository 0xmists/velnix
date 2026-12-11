/**
 * Curated demo trends — client-side fallback when /api is unreachable (D-008/D-017).
 * Mirrors functions/lib/demo.ts DEMO_TRENDS.
 */
import type { TrendsResponse } from "@velnix/shared";

const NOW = "2026-12-11T00:00:00.000Z";

const demoTrends: TrendsResponse = {
  trends: [
    {
      id: "demo-ai-agents",
      title: "AI agents for onchain automation",
      niche: "tech",
      signals: [
        { source: "demo", metric: "front_page", value: 1, url: "https://news.ycombinator.com/" },
        { source: "demo", metric: "article_count_24h", value: 42, url: "https://gdeltproject.org/" },
      ],
      velocity: 0.82,
      saturation: 0.2,
      firstSeen: NOW,
      lastSeen: NOW,
    },
    {
      id: "demo-defi-yield",
      title: "Real-world asset (RWA) yield strategies",
      niche: "crypto",
      signals: [{ source: "demo", metric: "trending_search", value: 1, url: "https://www.coingecko.com/" }],
      velocity: 0.71,
      saturation: 0.35,
      firstSeen: NOW,
      lastSeen: NOW,
    },
    {
      id: "demo-devtools",
      title: "Local-first developer tools",
      niche: "tech",
      signals: [{ source: "demo", metric: "stars_delta_7d", value: 12000, url: "https://github.com/trending" }],
      velocity: 0.58,
      saturation: 0.25,
      firstSeen: NOW,
      lastSeen: NOW,
    },
  ],
  fetchedAt: NOW,
  expiresAt: "2026-12-11T01:00:00.000Z",
  sourceMix: { demo: 3 },
  demo: true,
};

export default demoTrends;
