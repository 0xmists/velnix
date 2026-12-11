/**
 * Demo/curated fallback data (D-008, D-017).
 * Served with demo:true when live sources are unavailable.
 * Shape matches shared TrendsResponseSchema / ReportSchema.
 */
import type { TrendsResponse, Report, Evidence } from "@velnix/shared";

const NOW = "2026-12-11T00:00:00.000Z";
const EXPIRES = "2026-12-11T01:00:00.000Z";

export const DEMO_TRENDS: TrendsResponse = {
  trends: [
    {
      id: "demo-ai-agents",
      title: "AI agents for onchain automation",
      niche: "tech",
      signals: [
        { source: "hn-algolia", metric: "front_page", value: 1, url: "https://news.ycombinator.com/" },
        { source: "gdelt", metric: "article_count_24h", value: 42, url: "https://gdeltproject.org/" },
        { source: "rss-cointelegraph", metric: "headline_mentions", value: 7, url: "https://cointelegraph.com/rss" },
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
      signals: [
        { source: "coingecko", metric: "trending_search", value: 1, url: "https://www.coingecko.com/" },
        { source: "gdelt", metric: "article_count_24h", value: 31, url: "https://gdeltproject.org/" },
      ],
      velocity: 0.71,
      saturation: 0.35,
      firstSeen: NOW,
      lastSeen: NOW,
    },
    {
      id: "demo-devtools",
      title: "Local-first developer tools",
      niche: "tech",
      signals: [
        { source: "github-search", metric: "stars_delta_7d", value: 12000, url: "https://github.com/trending" },
        { source: "devto", metric: "article_mentions", value: 18, url: "https://dev.to/" },
      ],
      velocity: 0.58,
      saturation: 0.25,
      firstSeen: NOW,
      lastSeen: NOW,
    },
  ],
  fetchedAt: NOW,
  expiresAt: EXPIRES,
  sourceMix: { demo: 3 },
  demo: true,
};

export const DEMO_EVIDENCE: Evidence[] = [
  {
    sourceUrl: "https://news.ycombinator.com/",
    sourceTitle: "Hacker News (front page)",
    source: "hn-algolia",
    snippet: "Demo evidence — live source fetch happens in Phase 3.",
    fetchedAt: NOW,
  },
  {
    sourceUrl: "https://gdeltproject.org/",
    sourceTitle: "GDELT Project — global news index",
    source: "gdelt",
    snippet: "Demo evidence — live source fetch happens in Phase 3.",
    fetchedAt: NOW,
  },
];

export const DEMO_REPORT: Report = {
  id: "demo-report",
  topic: "AI agents for onchain automation",
  summary:
    "Curated demo report (sources unavailable or demo mode). Shows the exact report shape: summary, evidence-bound claims, key stats, angles, outline.",
  claims: [
    { text: "AI-agent tooling is a recurring front-page theme on Hacker News (demo evidence).", sourceIndexes: [0] },
    { text: "Global news coverage of onchain automation is rising (demo evidence).", sourceIndexes: [1] },
  ],
  keyStats: [
    { label: "HN front page", value: "yes (demo)" },
    { label: "News articles (24h)", value: "42 (demo)" },
  ],
  angles: [
    "Why every onchain agent still needs a human in the loop",
    "The unglamorous infra behind 'autonomous' trading agents",
    "What AI agents actually do onchain today vs. the marketing",
  ],
  outline: [
    "Hook: the agent that lost $X because nobody watched the logs",
    "What onchain agents can actually do now (with sources)",
    "The three failure modes nobody tweets about",
    "Where this goes in 6 months",
    "CTA: what to build/watch next",
  ],
  score: 74,
  createdAt: NOW,
  provider: "curated-demo",
};
