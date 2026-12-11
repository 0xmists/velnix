# PROJECT_VISION — Velnix

> Status: FINALIZED in Phase 1 (2026-12-11). Approved scope for the Zura Hack MVP. Changes require a logged revision in DECISIONS.md with owner approval.

## One-liner

Velnix is an AI-powered Creator Intelligence Platform that answers: **"What should I create next, and why?"**

## Problem

Creators constantly face the blank-page problem: *what do I post about next?* Trend-chasing without evidence produces low-quality content; ignoring trends misses reach. Creators need one place that combines **what is trending** with **what fits them** and **why it will work** — backed by sources, not vibes.

## Product purpose

A single dashboard where a creator can:

1. See trending topics relevant to their niche (sourced from public, keyless data).
2. Request on-demand deep research on any topic.
3. Get an AI-generated research report in which **every claim carries evidence and source links**.
4. See **content opportunities scored** by a transparent, deterministic formula (not a black-box AI opinion).
5. Get concrete **content angles and an outline** to start creating immediately.
6. Have all of it **personalized** to their niche, tone, and platforms — stored in browser localStorage (no auth in MVP).

Competitor intelligence is a **secondary** feature: see what similar creators/repos are publishing (GitHub trending, HN front page), not a full competitor analytics suite.

## Scope

### In scope (MVP for Zura Hack, deadline 2026-12-20)

- Creator dashboard (React + Vite, deployed as a static site)
- Trending topic discovery from **keyless public sources**: Hacker News (Algolia HN Search API + Firebase API + RSS), GDELT DOC 2.0 (global news, ~15 min freshness), CoinGecko (keyless Public API; optional free Demo key for stable 100/min + 10k calls/mo) for crypto niches, Wikipedia/Wikimedia APIs, RSS feeds (BBC, Cointelegraph, CoinDesk, Dev.to), GitHub Search API (unauthenticated, 60 req/h core), arXiv, OpenAlex, StackExchange API
- On-demand topic research → AI research report via a **fallback chain of free providers** (Groq → Google AI Studio → OpenRouter :free → Cloudflare Workers AI → NVIDIA NIM), with **structured JSON output** and per-claim source links
- Opportunity scoring: transparent weighted formula — `score = w1·trendVelocity + w2·audienceFit + w3·sourceDiversity + w4·effortInverse − w5·saturation`, all inputs visible in the UI
- Angles + outline generation per opportunity
- Creator profile (niche, tone, platforms, interests) in **localStorage**, no auth
- **Curated demo dataset** bundled in the repo as fallback when all live sources fail
- Public GitHub repo, $0 budget, Android/Termux development

### Out of scope (MVP)

- **No X/Twitter API, no Reddit API, no YouTube API** (per ChatGPT review constraints)
- No authentication / accounts (browser-local profile only)
- No paid APIs or infrastructure of any kind
- No local AI inference on Android
- No automated posting/scheduling, no video generation, no billing
- Competitor intelligence limited to public repo/news signals, not per-account analytics

## Success criteria (hackathon)

- A working deployed demo: open the app → pick a niche → see trending topics (live or curated) → pick one → get a sourced research report → see scored opportunities → get angles + outline.
- Every AI-generated claim in a report links to a real source URL.
- Everything runs on $0 infrastructure end-to-end.
- Architecture approved before coding began (this document + ARCHITECTURE.md + ROADMAP.md).

## Target user

Solo content creators (tech/crypto/AI writers, newsletter authors, dev-tool makers) who want data-informed content decisions without a research team. First niche focus: **tech + crypto creators** (matches available keyless sources).
