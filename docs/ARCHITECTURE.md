# ARCHITECTURE — Velnix

> Status: DRAFT (Phase Zero). Full architecture to be designed in Rule 2 (Master Architecture Plan) and approved by the owner before implementation.

## High-level overview (to be detailed)

```
┌─────────────────────────┐     ┌──────────────────────────┐     ┌─────────────────────────┐
│  Frontend (React+Vite)  │────▶│  Backend API (free host) │────▶│  AI providers (free,    │
│  Creator dashboard      │◀────│  - topics, research,     │◀────│  with fallback chain)   │
│  - trends, reports,     │     │    scoring, outlines     │     │                         │
│    opportunities        │     │  - personalization store │     │  Public data sources    │
└─────────────────────────┘     └──────────────────────────┘     │  (trends, search, etc.)│
                                ┌──────────────┐                └─────────────────────────┘
                                │  Free DB     │
                                │  (hosted)    │
                                └──────────────┘
```

## Layers (planned)

1. **Frontend** — React + Vite, deployed on a free static host (e.g. Vercel/GitHub Pages/Cloudflare Pages). Dashboard views: Trends, Research, Reports, Opportunities, Angles, Profile, Competitors.
2. **Backend API** — serverless or free-tier hosted service (e.g. Vercel Edge Functions / Cloudflare Workers / Render free tier / Supabase). Endpoints for topics, research jobs, reports, scoring, outlines, profiles.
3. **AI layer** — free model providers with a fallback chain (e.g. Groq free tier → HuggingFace Inference → OpenRouter free models → local). Every report cites sources; AI output is structured (JSON schema) and validated.
4. **Data layer** — public data sources for trends (e.g. X trends, Google Trends, Hacker News, Reddit public JSON, YouTube). Cached in a free hosted DB.
5. **Personalization** — creator profile (niche, tone, platforms, past content) stored per user; used to weight scoring and style of outlines.

## Key principles

- **Evidence-first**: every claim in a research report carries source links.
- **Deterministic scoring**: opportunity score = transparent weighted formula (reach, fit, effort, trend velocity), not a black-box AI opinion.
- **$0 budget**: every component must have a free tier that covers hackathon-scale usage.
- **Fallbacks everywhere**: AI provider chain, data source chain, hosting redundancy.
- **Phase-gated development**: no phase starts without owner approval (see ROADMAP.md).

## Detailed decisions

To be filled in during the Master Architecture Plan phase. See DECISIONS.md for the append-only decision log.
