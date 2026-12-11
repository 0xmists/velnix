# ARCHITECTURE — Velnix

> Status: FINALIZED in Phase 1 (2026-12-11). See DECISIONS.md for rationale and alternatives rejected.

## 1. High-level design

Velnix MVP is a **static-first SPA with a thin serverless API layer**:

```
┌────────────────────────────────────────────────────────────────────┐
│  Frontend: React 18 + Vite SPA (static build)                      │
│  Hosted: Cloudflare Pages (free, unlimited static requests)       │
│  State: localStorage (creator profile, cached reports, history)    │
└───────────────┬────────────────────────────────────────────────────┘
                │ HTTPS (same-origin /api/*)
┌───────────────▼────────────────────────────────────────────────────┐
│  Backend: Cloudflare Pages Functions (Workers runtime)             │
│  Free: 100k req/day, 10ms CPU/req, 50 subrequests/req, 5 cron/day  │
│  Endpoints: /api/trends, /api/research, /api/score, /api/outline   │
│  Storage: Cloudflare D1 (SQLite, 5M reads/day, 100k writes/day,    │
│           500MB/db, 10 DBs) for report cache + trend snapshots;   │
│           KV (100k reads/day, 1k writes/day) for rate-limit       │
│           counters + short cache                                   │
└──────┬──────────────────────────┬──────────────────────────────────┘
       │ fetch (subrequests)       │ fetch
       ▼                          ▼
┌──────────────────┐   ┌─────────────────────────────────────────────┐
│ Public keyless   │   │ AI providers (fallback chain, server-side   │
│ data sources:    │   │ only — keys never shipped to the browser):  │
│  • HN Algolia    │   │  1. Groq (gpt-oss-20b/120b, 30RPM, 1k/day)  │
│    hn.algolia…   │   │  2. Google AI Studio (Gemini Flash, free,   │
│  • HN Firebase   │   │     500 RPD grounding w/ Google Search)     │
│  • HN RSS        │   │  3. OpenRouter :free (20RPM, 50/day)        │
│  • GDELT DOC 2.0 │   │  4. Cloudflare Workers AI (10k neurons/day) │
│  • CoinGecko     │   │  5. NVIDIA NIM (build.nvidia.com, ~40RPM)   │
│    (10k/mo)      │   │  Final fallback: curated demo dataset       │
│  • RSS feeds     │   │  (bundled in repo)                          │
│  • Wikimedia     │   └─────────────────────────────────────────────┘
│  • GitHub Search │
│    (60/h unauth) │
│  • arXiv/OpenAlex│
│  • StackExchange │
└──────────────────┘
```

**Why static-first + Pages Functions:** the frontend needs no server (works offline with curated data), the only dynamic work is research generation, and Cloudflare's free tier covers static hosting (unlimited requests) plus 100k API calls/day — far beyond hackathon demo scale. D1 gives persistence without managing a Postgres (Neon/Supabase free tiers pause after inactivity, which would break a demo; D1 has no cold-pause).

## 2. Core components

| Component | Responsibility | Tech |
|---|---|---|
| `web/` SPA | Dashboard UI: Trends, Research, Opportunities, Report view, Profile, Settings | React 18 + Vite + React Router, plain CSS (no UI lib to keep bundle small), fetch wrapper |
| `api/` Pages Functions | `/api/trends`, `/api/research`, `/api/score`, `/api/outline`, `/api/health` | TypeScript on Workers runtime |
| Trend collector | Normalizes keyless sources into a unified `TrendSignal` schema; caches snapshots in D1 (hourly cron) | Worker cron (5/day free) + on-demand |
| Research engine | Given a topic: gathers evidence (source fetches), calls AI with structured-output prompt, validates JSON, attaches source links per claim | Worker + AI fallback chain |
| Scoring engine | Deterministic formula over trend signals + profile fit; pure function, unit-tested | TS module shared web/api |
| Evidence store | Every report claim → `{claim, sourceUrl, sourceTitle, fetchedAt, snippet}`; reports cached in D1 | D1 |
| Profile store | Creator profile in localStorage; sent with requests as JSON (no auth) | Browser |
| Curated fallback | `web/src/data/demo-trends.json` + demo reports, used when sources/AI unavailable | Static bundle |

## 3. Data flow (research workflow — the core)

```
User picks topic ──► POST /api/research {topic, profile}
   │ 1. Rate-limit check (KV counter per IP/day)
   │ 2. Evidence gathering (≤ 8 subrequests): query 2-3 keyless sources
   │    (HN search, GDELT artlist, RSS headline match, CoinGecko if crypto)
   │    → evidence[] {url, title, snippet, source, fetchedAt}
   │ 3. AI call with fallback chain:
   │    prompt = system(research-report JSON schema) + topic + profile + evidence
   │    try provider 1 → on 429/5xx/timeout → provider 2 → … → demo template
   │    validate output against schema (zod); retry once on invalid JSON
   │ 4. Score the topic with scoring engine (also computed for trend list)
   │ 5. Generate angles+outline (same or next AI call, shorter)
   │ 6. Persist report in D1 (dedup by topic hash), return report JSON
   └─► Response: {report, evidence, score, angles, outline, providerUsed, cached}
Frontend renders report; every claim shows its source link(s).
```

**Evidence-first rule:** the AI may only make claims grounded in the provided evidence; the prompt instructs it to attach `sourceIndex` per claim, and the validator drops/repairs claims with no valid source. URLs are the source of truth; the AI never invents URLs (validator checks each URL appears in evidence[]).

## 4. API structure

All JSON. Same-origin under the Pages deployment. No auth (MVP); per-IP daily quota via KV.

| Method & path | Body | Response | Notes |
|---|---|---|---|
| `GET /api/health` | — | `{ok:true, providers:[...]}` | lists which AI providers have keys configured |
| `GET /api/trends?niche=tech|crypto|general&refresh=1` | — | `{trends:[Trend], fetchedAt, sourceMix, demo:boolean}` | cached snapshot (D1, 1h TTL) unless refresh |
| `POST /api/research` | `{topic, profile, depth}` | `{report, evidence[], score, angles[], outline, provider, cached, demo}` | main workflow; ≤ 60s |
| `POST /api/score` | `{topic, profile}` | `{score, breakdown:{...weights, raw values}}` | pure scoring, no AI |
| `POST /api/outline` | `{topic, angle, profile}` | `{outline, provider}` | lightweight |
| `GET /api/reports` | — | recent cached reports (for dashboard history) | from D1 |

`Trend` = `{id, title, niche, signals:[{source, metric, value, url}], velocity, saturation, firstSeen, lastSeen}`.
`Report` = `{id, topic, summary, claims:[{text, sourceIndexes[]}], keyStats[], angles[], outline, score, createdAt, provider}`.

## 5. Opportunity scoring methodology (deterministic, transparent)

```
score (0-100) = 100 * clamp(
    0.35 * velocity      // normalized 0-1: rise in mentions across sources over 24h vs 7d baseline
  + 0.25 * audienceFit   // 0-1: cosine-ish keyword overlap between topic and profile.niche/interests (computed with simple token overlap, no embeddings)
  + 0.20 * sourceDiversity // 0-1: number of distinct independent sources reporting it (cap 5)
  + 0.20 * (1 - saturation) // 0-1: inverse of how many similar topics already exist (dedup by title similarity)
  - 0.15 * effortPenalty   // 0-1: estimated research effort (long-tail topics = higher effort); clamped so score >= 0
)
```

All raw inputs and weights are returned in `score.breakdown` and rendered in the UI — the user sees exactly why a topic scored what it did. Weights are constants in `api/src/scoring.ts`, unit-tested; profile can adjust `audienceFit` weight ±0.05 via niche match.

## 6. AI provider fallback strategy (server-side keys only)

Order chosen by (quality × remaining quota × latency):

1. **Groq** — `openai/gpt-oss-120b` (30 RPM, 1,000 RPD, 8k TPM, 200k TPD free; no card). Best quality/speed for reports. Fallback model `llama-3.1-8b-instant` (14,400 RPD) if 120b is throttled.
2. **Google AI Studio (Gemini Developer API)** — free tier, Gemini Flash models; **bonus: free Google Search grounding up to 500 RPD** — used as an *evidence source* too, not just generation. Requires Google account; free-tier data may be used for training (acceptable for public topics).
3. **OpenRouter `:free` models** — 20 RPM, 50 RPD (1,000 RPD only after $10 purchase — NOT assumed); `openrouter/free` router as generic fallback.
4. **Cloudflare Workers AI** — runs on the same Worker (no subrequest needed); 10,000 neurons/day free (~a few dozen medium generations on small models like llama-3.1-8b-instruct); great as in-edge last resort.
5. **NVIDIA NIM (build.nvidia.com)** — free, ~40 RPM, 1M context on some models; no published token quota; 429 when exceeded.
6. **Curated demo dataset** — bundled JSON template reports; guarantees the demo always works offline.

Each provider call: 8s timeout, one retry on 5xx, move to next on 429/401/timeout/invalid JSON. `providerUsed` is recorded in every report. Keys live in Worker secrets (`wrangler secret put`), never in the client bundle. Missing key = provider skipped silently.

## 7. Data-source strategy (all keyless or free-tier, verified live 2026-12-11)

| Source | Endpoint | Key? | Limits | Verified | Role |
|---|---|---|---|---|---|
| HN Search (Algolia) | `hn.algolia.com/api/v1/search` | no | generous, fair use | ✅ | tech trends, front page |
| HN Firebase API | `hacker-news.firebaseio.com/v0/*.json` | no | fair use | ✅ | top/new stories by id |
| HN RSS | `news.ycombinator.com/rss` | no | — | ✅ | fallback feed |
| GDELT DOC 2.0 | `api.gdeltproject.org/api/v2/doc/doc` | no | **1 req / 5s** (tonechart mode less throttled), ≤250 recs/query, 3-month window | ✅ (artlist rate-limited; tonechart OK) | global news trends + evidence |
| CoinGecko Demo | `api.coingecko.com/api/v3/*` | no | **100 calls/min, 10,000 calls/mo** | ✅ | crypto trends, trending coins |
| RSS (BBC tech, Cointelegraph, CoinDesk arc, Decrypt) | public feeds | no | — | ✅ 200 | news headlines crypto/tech |
| Dev.to API | `dev.to/api/articles` | no | ~10 req/s fair use | ✅ | dev content trends |
| GitHub Search API | `api.github.com/search/*` | no | **60 req/h core unauth** (search 10/min) | ✅ | repo/topic trends |
| Wikimedia Action API + pageviews | `en.wikipedia.org/w/api.php`, `wikimedia.org/api/rest_v1/metrics/pageviews` | no | per-IP limits w/ UA policy; high | ✅ | evergreen topic popularity + definitions |
| arXiv API | `export.arxiv.org/api/query` | no | ~1 req/3s recommended | ✅ | research/AI papers |
| OpenAlex | `api.openalex.org/works` | no (mailto polite pool) | shared IP budget; free key raises it | ✅ | research landscape |
| StackExchange API | `api.stackexchange.com/2.3/*` | no | 300/day per IP, 10k/day with key | ✅ | Q&A demand signals |
| DuckDuckGo Instant Answer | `api.duckduckgo.com` | no | no web SERP, only instant answers | ✅ | quick definitions/abstracts |

**Explicitly NOT used:** X API, Reddit API, YouTube Data API (per constraints). Google Trends official API is alpha/apply-only — pytrends-style unofficial scraping is fragile (429s) so it's excluded; GDELT+HN+RSS cover trend discovery instead.

**Failure handling per source:** timeout 6s → mark source down for 10 min (KV flag) → serve from other sources → if all down, serve curated demo trends flagged `demo:true`.

## 8. Creator personalization (no auth)

Profile `{niche, interests[], tone, platforms[], avoid[]}` lives in **localStorage** under `velnix:profile`. Sent as JSON body with research/score calls. Used for: audienceFit scoring, prompt personalization (angles in the creator's tone), topic filtering. Export/import via JSON file. No server-side identity in MVP.

## 9. Security & abuse notes (MVP-appropriate)

- API keys only in Worker secrets. Frontend bundle contains zero secrets.
- Per-IP rate limit: 30 research requests/day (KV counter), 429 beyond.
- Input validation (zod) on all endpoints; max topic length 200 chars.
- No user-generated content hosting; reports are keyed by topic hash, read-only publicly.
- CORS: same-origin only by default.

## 10. Deployment topology

- **Cloudflare Pages project** `velnix` ← GitHub repo `0xmists/velnix`, auto-build on push to `main` (and PR previews for review branches). Build command: `npm run build` (Vite → `web/dist`), Functions in `api/` (Pages Functions dir `functions/`).
- One **D1** database `velnix-db`; one **KV** namespace `velnix-cache`.
- **Cron trigger** hourly: refresh trend snapshots (5 cron/day free allows e.g. 4 refreshes + 1 cleanup).
- Domain: default `velnix.pages.dev` (custom domain optional).
- Preview deployments map to our branch → preview → approve → merge workflow.
