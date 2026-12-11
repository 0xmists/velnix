# ROADMAP — Velnix

> Status: FINALIZED in Phase 1 (2026-12-11). Hackathon deadline: **2026-12-20** (9 days). Phases execute strictly one at a time; each ends with a completion report and an owner stop-point (Rules 3–4).

## Workflow rules (binding — unchanged from Phase 0)

- **Rule 1** ✅ Public repo + docs structure (done, Phase 0, commit `166fb9b`).
- **Rule 2** ✅ Master Architecture Plan finalized and committed (this phase).
- **Rule 3** — ONE phase at a time: implement → test → verify → document → commit → completion report → STOP.
- **Rule 4** — Completion report with 10 fixed sections (see PROGRESS.md template).
- **Rule 5** — Owner syncs with ChatGPT; revisions logged in DECISIONS.md, never silently replaced.
- **Rule 6** — No uncontrolled development; MVP first; no untested features marked complete.

## Phase plan (remaining time: 2026-12-11 → 2026-12-20)

| Phase | Name | Objective | Target date | Status |
|---|---|---|---|---|
| 0 | Repository & docs skeleton | Public repo, README, docs structure, git verified | 2026-12-11 | ✅ `166fb9b` |
| 1 | Master Architecture Plan | This document set finalized + committed | 2026-12-11 | ✅ (this commit) |
| 2 | Project scaffolding + CI + deploy pipeline | Vite SPA skeleton, Pages Functions skeleton, shared schemas, GitHub Actions CI, first deploy to `velnix.pages.dev` (hello-world + `/api/health`), demo-data fallback wired | 2026-12-12 | 🟡 Code complete on `phase-2-scaffold`, locally verified; **deploy blocked on B-009** (no Cloudflare creds on this device) |
| 3 | Data layer: trend collectors | Keyless source adapters (HN Algolia+Firebase, GDELT, RSS, CoinGecko, GitHub search, Wikimedia), normalization to `TrendSignal`, **on-demand `/api/trends` with D1/KV snapshot cache (TTL 60 min) + per-IP refresh budget, no cron (D-017)**, curated demo trends as fallback | 2026-12-13–14 | Not started |
| 4 | AI research engine | Provider fallback chain (Groq→Gemini→OpenRouter→Workers AI→NIM→demo), structured JSON schema + zod validation, evidence attachment (claims must reference evidence URLs), `/api/research`, report persistence in D1 | 2026-12-15–16 | Not started |
| 5 | Scoring + opportunities UI | Deterministic scoring engine (unit tests required), `/api/score`, Opportunities view with visible breakdown, profile (localStorage) editor influencing audienceFit | 2026-12-17 | Not started |
| 6 | Angles, outlines, report view | `/api/outline`, report page with per-claim source links, angles list, dashboard home tying it together | 2026-12-18 | Not started |
| 7 | Polish, tests, demo package | Vitest suite green, CI green, E2E smoke (script hits deployed API), README quickstart, demo walkthrough (screenshots or short video), BLOCKERS cleared or documented | 2026-12-19–20 | Not started |

Competitor intelligence: folded into Phase 3 as GitHub-trending + HN signals (secondary, no dedicated phase). Dropped entirely if time runs out (Rule 6).

## Day-by-day sketch

- **Dec 11 (today):** Phase 1 plan committed. STOP for owner/ChatGPT review.
- **Dec 12:** Phase 2 scaffolding + first deploy.
- **Dec 13–14:** Phase 3 trends (highest risk: GDELT 5s throttle — mitigate with cache + demo data).
- **Dec 15–16:** Phase 4 AI engine (highest risk: provider 429s — mitigate with chain + demo fallback + caching reports by topic hash).
- **Dec 17:** Phase 5 scoring + profile.
- **Dec 18:** Phase 6 report/outline UI.
- **Dec 19:** Phase 7 tests + polish.
- **Dec 20:** Buffer + submission.

## Revision log

| Date | Change | Reason | Approved by |
|---|---|---|---|
| 2026-12-11 | Initial roadmap (Phase 0) | Kickoff | owner |
| 2026-12-11 | Phase 1 revision: detailed phase table with dates, competitor intel folded into Phase 3, constraints from ChatGPT review applied (no X/Reddit/YouTube API, no auth, localStorage profile, curated demo fallback, no local inference) | Phase 1 architecture planning | owner (pending review) |
| 2026-12-11 | **Phase 1 revision (ChatGPT review)** — corrections only, no product code: Cron = 5 triggers/account (one hourly trigger registered); CoinGecko keyless primary + optional Demo key `COINGECKO_API_KEY`; Gemini grounding pinned to `gemini-2.5-flash`/`-lite` at 500 RPD free with groundingChunks→Evidence mapping; KV rate limiting documented best-effort (1k writes/day, 1 write/sec/key, late enforcement) with layered backstops + AI budget kill-switch; scoring = research-opportunity signal (not reach prediction) with velocity/sourceDiversity definitions; core MVP workflow pinned as Discover → Research → Evidence → Score → Angles | ChatGPT review of Phase 1; details in DECISIONS.md D-016 | owner + ChatGPT |
| 2026-12-11 | **Phase 1 FINAL revision (ChatGPT review of 5ab33ed)** — no cron in MVP: Pages Functions don't support cron and no separate scheduled Worker; trend collection is on-demand via `/api/trends` with D1/KV cache (TTL 60 min), controlled `?refresh=1` (per-IP 6/day), per-source down-flags, and curated demo fallback on total failure. Post-hackathon: single hourly cron trigger on a dedicated Worker. Details in DECISIONS.md D-017, BLOCKERS B-013 | ChatGPT final Phase 1 review (Cloudflare compatibility) | owner + ChatGPT |
