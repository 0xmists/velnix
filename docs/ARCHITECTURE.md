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
│  Free: 100k req/day, 10ms CPU/req, 50 subrequests/req (no cron in MVP) │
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

## 2. Core components & repo layout

```
velnix/
├── shared/          # @velnix/shared — zod schemas + pure scoring (used by web AND functions)
│   └── src/index.ts, scoring.ts (+ vitest tests)
├── web/             # @velnix/web — React 18 + Vite SPA; build output → repo-root dist/
│   └── src/pages|lib|data, vite.config.ts, public/_routes.json → dist/_routes.json
├── wrangler.toml            # Pages config at REPO ROOT: pages_build_output_dir = "dist"
├── functions/               # Pages Functions auto-discovered at ./functions (api/*.ts → /api/*)
│   └── api/, lib/ — D1/KV ids filled at deploy; secrets via `wrangler secret put` only (D-005)
├── .github/workflows/ci.yml   # CI (owner installs from docs/CI.md — agent PAT lacks workflow scope)
└── docs/                  # incl. CI.md (workflow yaml) + DEPLOY.md (deploy runbook)
```

| Component | Responsibility | Tech |
|---|---|---|
| `web/` SPA | Dashboard UI: Trends, Research, Opportunities, Report view, Profile, Settings | React 18 + Vite + React Router, plain CSS (no UI lib to keep bundle small), fetch wrapper |
| `functions/` Pages Functions (`api/*.ts` → routes `/api/*`) | `/api/trends`, `/api/research`, `/api/score`, `/api/outline`, `/api/health` | TypeScript on Workers runtime |
| Trend collector | Normalizes keyless sources into a unified `TrendSignal` schema; snapshots cached in D1/KV with TTL. **On-demand only in MVP** — no cron (see §11) | Triggered by `/api/trends?refresh=1`, else served from cache |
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
| `GET /api/trends?niche=tech|crypto|general&refresh=1` | — | `{trends:[Trend], fetchedAt, expiresAt, sourceMix, demo:boolean}` | serves D1/KV snapshot if fresh (TTL 60 min); `refresh=1` forces controlled collection (per-IP budget 6/day); demo data if all sources down |
| `POST /api/research` | `{topic, profile, depth}` | `{report, evidence[], score, angles[], outline, provider, cached, demo}` | main workflow; ≤ 60s |
| `POST /api/score` | `{topic, profile}` | `{score, breakdown:{...weights, raw values}}` | pure scoring, no AI |
| `POST /api/outline` | `{topic, angle, profile}` | `{outline, provider}` | lightweight |
| `GET /api/reports` | — | recent cached reports (for dashboard history) | from D1 |

`Trend` = `{id, title, niche, signals:[{source, metric, value, url}], velocity, saturation, firstSeen, lastSeen}`.
`Report` = `{id, topic, summary, claims:[{text, sourceIndexes[]}], keyStats[], angles[], outline, score, createdAt, provider}`.

## 5. Opportunity scoring methodology (deterministic, transparent)

> **What a score means:** a score is a **research-opportunity signal** — "this topic looks worth researching/creating about right now, and here is why." It does **NOT** predict guaranteed reach, impressions, virality, or actual audience demand. No such prediction is claimed anywhere in the product.

```
score (0-100) = 100 * clamp(
    0.35 * velocity         // 0-1: normalized rise in mentions, measured as
                            //   (mentions in last 24h across sources) / (avg mentions/day over prior 7d),
                            //   log-scaled and clamped to [0,1]; computed from cached TrendSignal snapshots in D1
  + 0.25 * audienceFit      // 0-1: token-overlap similarity between topic keywords and
                            //   profile.niche + profile.interests (simple Jaccard over stemmed tokens, no embeddings)
  + 0.20 * sourceDiversity  // 0-1: distinct independent sources reporting the topic, count/5 capped at 1
                            //   (sources counted only if from different operators: HN, GDELT, RSS-outlet, GitHub, CoinGecko…)
  + 0.20 * (1 - saturation) // 0-1: inverse saturation = 1 - (similar topics in current trend list / list size),
                            //   similarity = title token Jaccard > 0.6 counts as duplicate
  - 0.15 * effortPenalty    // 0-1: estimated research effort proxy (long-tail/specific topics score higher effort);
                            //   final score clamped to [0,100]
)
```

All raw inputs and weights are returned in `score.breakdown` and rendered in the UI — the user sees exactly why a topic scored what it did. Weights are constants in `shared/scoring.ts`, unit-tested; profile can adjust `audienceFit` weight ±0.05 via niche match. Velocity and source diversity are computed **only from observed, cached source data** — they are measurements, not predictions.

## 6. AI provider fallback strategy (server-side keys only)

Order chosen by (quality × remaining quota × latency):

1. **Groq** — `openai/gpt-oss-120b` (30 RPM, 1,000 RPD, 8k TPM, 200k TPD free; no card). Best quality/speed for reports. Fallback model `llama-3.1-8b-instant` (14,400 RPD) if 120b is throttled.
2. **Google AI Studio (Gemini Developer API)** — generation on free-tier models (`gemini-2.5-flash` or `gemini-2.5-flash-lite` / `gemini-3.x-flash-lite`; check project quota page in AI Studio for exact RPM/RPD). **Evidence mode: Google Search grounding on `gemini-2.5-flash` / `gemini-2.5-flash-lite` — 500 RPD free (shared Flash/Flash-Lite allowance, free tier; NOT on Gemini 3.x Flash rows).** Grounding is used as an *evidence source*: the response's `groundingMetadata.groundingChunks[]` (each `{web: {uri, title}}`) and `groundingSupports[]` (segment→chunk indices) are converted into our `Evidence` objects — `uri` → `sourceUrl`, `title` → `sourceTitle`, `source: "google-search-grounding"`, plus the cited text segment as `snippet` — and merged into the evidence pool the report generator must cite. Displaying Google's search-suggestions `renderedContent` is a ToS requirement when grounding is shown; we only extract citation metadata, which is permitted.
3. **OpenRouter `:free` models** — 20 RPM, 50 RPD (1,000 RPD only after $10 purchase — NOT assumed); `openrouter/free` router as generic fallback.
4. **Cloudflare Workers AI** — runs on the same Worker (no subrequest needed); 10,000 neurons/day free (~a few dozen medium generations on small models like llama-3.1-8b-instruct); great as in-edge last resort.
5. **NVIDIA NIM (build.nvidia.com)** — free, ~40 RPM, 1M context on some models; no published token quota; 429 when exceeded.
6. **Curated demo dataset** — bundled JSON template reports; guarantees the demo always works offline.

Each provider call: 8s timeout, one retry on 5xx, move to next on 429/401/timeout/invalid JSON. `providerUsed` is recorded in every report. Keys live in Worker secrets (`wrangler secret put`), never in the client bundle. Missing key = provider skipped silently.

### AI consumption guardrails (rate limiting is best-effort, not guaranteed)

Because KV on Workers Free allows only **1,000 writes/day** and **1 write/second to the same key**, and daily limits are enforced *late* (Cloudflare measurements show refusal happening minutes after the cap is crossed), our rate limiting is **best-effort, defense-in-depth — NOT a hard guarantee**:

- **Per-IP daily cap: 30 research requests/day** tracked in KV (`rl:<ip>:<yyyymmdd>`). To respect the 1-write/sec/key limit, counters are **batched**: each request reads the counter, increments in memory, and a single KV write per IP per minute flushes at most one update per key (a small allowlist of recent IPs is kept in Worker memory within the same isolate; cross-isolate drift is accepted — it only makes the limiter *more* permissive by a small margin, never less).
- **Hard backstop that does not depend on KV:** a Worker-level **token bucket in global memory** (e.g. 2 research calls/min sustained, burst 5, refilled per isolate) plus a **daily ceiling enforced in D1** (a single INSERT per research request into an `api_usage` table; a cheap COUNT query can gate). D1 has 100k writes/day — far above our expected usage, and D1 writes are not subject to the KV 1-writes/sec/key cap.
- **Provider spend cap:** before each AI call, the Worker checks a KV/D1 flag `ai_budget_exhausted`; when any provider returns 429 on a *daily* limit (detected via `retry-after`/reset header or repeated 429s), the flag is set and remaining chain calls short-circuit to the **curated demo dataset** for the rest of the UTC day. This prevents one provider's per-minute 429 from cascading into uncontrolled consumption of another provider's daily quota.
- Because limits are best-effort, the **real control on AI spend is structural**: research is synchronous, user-triggered, capped at 30/IP/day + global token bucket, reports are cached by topic hash in D1 (repeat requests never hit an AI provider), and every report records `providerUsed` so spend per provider is auditable from the `reports` table.

## 7. Data-source strategy (all keyless or free-tier, verified live 2026-12-11)

| Source | Endpoint | Key? | Limits | Verified | Role |
|---|---|---|---|---|---|
| HN Search (Algolia) | `hn.algolia.com/api/v1/search` | no | generous, fair use | ✅ | tech trends, front page |
| HN Firebase API | `hacker-news.firebaseio.com/v0/*.json` | no | fair use | ✅ | top/new stories by id |
| HN RSS | `news.ycombinator.com/rss` | no | — | ✅ | fallback feed |
| GDELT DOC 2.0 | `api.gdeltproject.org/api/v2/doc/doc` | no | **1 req / 5s** (tonechart mode less throttled), ≤250 recs/query, 3-month window | ✅ (artlist rate-limited; tonechart OK) | global news trends + evidence |
| CoinGecko | keyless Public API `api.coingecko.com/api/v3/*` | no (optional Demo key `COINGECKO_API_KEY`: 100/min, 10k/mo) | keyless fair use (verified 200 2026-12-11); Demo 10k/mo cap | ✅ | crypto trends, trending coins |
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
- Rate limiting: **best-effort** per-IP 30 research req/day (KV counter, batched writes — KV Free allows only 1,000 writes/day and 1 write/sec/key, and daily caps are enforced late) + in-memory token bucket + D1 usage table as the hard backstop + AI budget kill-switch (see §6). 429 beyond limits. This bounds AI provider consumption structurally: user-triggered only, cached by topic hash, provider daily-429 → demo fallback.
- Input validation (zod) on all endpoints; max topic length 200 chars.
- No user-generated content hosting; reports are keyed by topic hash, read-only publicly.
- CORS: same-origin only by default.

## 10. Core MVP workflow (highest priority — do not trade away)

**Discover → Research → Evidence → Score → Angles.** This exact loop is the demo spine: trends discovery feeds topic research, research output is evidence-bound, every topic is scored, and angles/outline close the loop. All other features are subordinate to this loop working end-to-end on $0 infrastructure.

## 11. Deployment topology & trend freshness (no cron in MVP)

- **Cloudflare Pages project** `velnix` ← GitHub repo `0xmists/velnix`, auto-build on push to `main` (and PR previews for review branches). Build command: `npm run build` (Vite → repo-root `dist/`, incl. `dist/_routes.json` from `web/public/_routes.json`); Pages config at repo-root `wrangler.toml` with `pages_build_output_dir = "dist"`; Functions discovered at repo-root `functions/` (`api/*.ts` → `/api/*`).
- One **D1** database `velnix-db`; one **KV** namespace `velnix-cache`.
- **No Cron Triggers in the MVP.** Cloudflare Pages Functions do not support cron directly, and we do not run a separate scheduled Worker for the hackathon (D-017). Trend freshness is **on-demand**: `GET /api/trends` serves a cached snapshot from D1/KV if fresh (TTL 60 min); `?refresh=1` (or a stale cache) triggers a controlled collection pass, which:
  1. checks per-source down-flags in KV (10 min cooldown per failed source),
  2. fans out to ≤ 8 keyless sources with 6s timeouts,
  3. normalizes into `TrendSignal[]`, writes the snapshot to D1 + KV with `fetchedAt`/`expiresAt`,
  4. on total source failure serves the **curated demo trends** flagged `demo:true`.
  A per-IP refresh budget (e.g. 6 forced refreshes/IP/day, KV counter) prevents cache-busting loops from hammering external sources. Scheduled background collection (one hourly cron trigger on a dedicated Worker, within the 5-triggers/account free allowance) is a **post-hackathon** option only.
- Domain: default `velnix.pages.dev` (custom domain optional).
- Preview deployments map to our branch → preview → approve → merge workflow.
