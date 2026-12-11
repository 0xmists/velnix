# TECH_STACK — Velnix

> Status: FINALIZED in Phase 1 (2026-12-11). All selections are $0-budget, verified against provider docs on 2026-12-11 (sources in DECISIONS.md). Changes require owner approval (Rule 6).

## Locked decisions

| Layer | Choice | Why (one line) |
|---|---|---|
| Frontend | **React 18 + Vite + React Router, plain CSS** | Required by brief; no UI-lib to keep bundle tiny on Termux builds |
| Frontend hosting | **Cloudflare Pages** | Static requests unlimited + 500 builds/mo free; integrates with Functions/D1/KV |
| Backend | **Cloudflare Pages Functions (Workers runtime, TypeScript)** | 100k req/day free, same-origin API, no server to manage |
| Database | **Cloudflare D1 (SQLite)** | 5M reads/day + 100k writes/day + 500MB free, no inactivity pause (unlike Supabase/Neon free) |
| Cache/rate-limit | **Cloudflare KV** | 100k reads/day, 1k writes/day, 1 write/sec/key free |
| Trend freshness | **On-demand collection via `/api/trends` + D1/KV cache (TTL 60 min) + per-IP refresh budget — NO cron in MVP** | Pages Functions don't support cron; avoids a separate scheduled Worker (D-017) |
| AI inference | **Fallback chain: Groq → Google AI Studio → OpenRouter :free → Workers AI → NVIDIA NIM → curated demo** | All free; chain absorbs per-provider 429s and model removals |
| Validation | **Zod** | Shared schemas web↔api; validates AI JSON output |
| Tests | **Vitest** (unit: scoring, validators, source adapters) + `node --test` for API handlers | Free, runs on Termux/node 26 |
| CI | **GitHub Actions** (public repo = free): lint + typecheck + vitest + build on PRs | Free for public repos |
| Language | **TypeScript** everywhere (web + functions) | One schema language; Workers runtime is native TS |
| Package manager | **npm** (lockfile committed) | Node 26.13 / npm 12.2 present on Termux |
| Dev environment | **Android + Termux** (`~/velnix`), Hermes agent | Per brief; Vite dev server works on Termux |

## External services register (free tier, limits, config, failure, backup)

| Service | Free tier (verified 2026-12-11) | Config required | Failure scenario | Backup |
|---|---|---|---|---|
| **Groq** `api.groq.com` | `openai/gpt-oss-120b` & `gpt-oss-20b`: 30 RPM, 1,000 RPD, 8k TPM, 200k TPD; `llama-3.1-8b-instant`: 14,400 RPD, 6k TPM; org-level limits; no card | API key in Worker secret `GROQ_API_KEY` | 429 on RPM/RPD/TPM; model removed (happened to others in 2026) | next in chain; switch model via env `GROQ_MODEL` |
| **Google AI Studio** `generativelanguage.googleapis.com` | Free tier per project/model. Generation on free-tier models (e.g. `gemini-2.5-flash` ~5 RPM / 20 RPD observed; `gemini-2.5-flash-lite` and `gemini-3.x-flash-lite` ~15 RPM / 500 RPD; always check your project's quota page in AI Studio). **Google Search grounding: 500 RPD free on `gemini-2.5-flash` / `gemini-2.5-flash-lite`** (shared Flash/Flash-Lite allowance; NOT available on Gemini 3.x Flash rows — verified against ai.google.dev pricing 2026-12). Paid tier would be 1,500 RPD free, but we do NOT assume paid. | `GEMINI_API_KEY` secret (Google account, no card) | 429 per-project; region restrictions; free-tier data may be used for training | next in chain |
| **OpenRouter** `openrouter.ai/api/v1` | `:free` models: 20 RPM, **50 RPD** without purchase (1,000 RPD only after $10 — not assumed); `openrouter/free` router | `OPENROUTER_API_KEY` secret (no card) | 50 RPD exhausted fast; upstream provider 429; free list changes (models dropped in Nov 2026) | next in chain; re-query `GET /models` for current `:free` list at runtime |
| **Cloudflare Workers AI** `@cf/*` | **10,000 neurons/day** free (e.g. llama-3.1-8b-instruct ≈ 25.6k neurons/M input → only a few big generations/day; small models more); included in Workers Free | none (same account) | neuron budget exhausted → hard stop till 00:00 UTC | next in chain (NIM) or demo data |
| **NVIDIA NIM** `integrate.api.nvidia.com` | Free, ~40 RPM, no published token quota; 1M ctx on some models; account + key | `NVIDIA_API_KEY` secret | 429 at ~40 RPM; unpublished limits change | demo data |
| **HN Algolia** `hn.algolia.com/api/v1` | No key, fair use | none | occasional 429/5xx | HN Firebase API + RSS |
| **HN Firebase** `hacker-news.firebaseio.com` | No key, fair use | none | 5xx | Algolia + RSS |
| **GDELT DOC 2.0** `api.gdeltproject.org` | No key; **1 req/5s on artlist** (throttles), tonechart OK; ≤250 recs; 3-month rolling window | none | 429 "limit requests to one every 5 seconds" (observed live) | cache in D1; HN/RSS; demo data |
| **CoinGecko** `api.coingecko.com/api/v3` | **Keyless Public API works today with no key** (verified 2026-12-11: `/ping`, `/search/trending`, `/simple/price` all return 200 without a key, unthrottled-ish). **Optional Demo API plan** (free account + key, header `x-cg-demo-api-key`): stable **100 calls/min, 10,000 calls/mo** cap, attribution required | Optional `COINGECKO_API_KEY` secret (owner setup item if retained, BLOCKERS B-010) | Keyless endpoints may be rate-limited/reshaped without notice; Demo plan: monthly cap 10k exhausted → 429 | cache in D1; RSS crypto news |
| **RSS feeds** (BBC tech, Cointelegraph `cointelegraph.com/rss`, CoinDesk `coindesk.com/arc/outboundfeeds/rss/?outputType=xml`, Decrypt `/feed`, HN rss) | Unlimited-ish | none | feed dies (some outlets killed feeds 2020-2026 — verified which still 200) | other feeds; GDELT |
| **GitHub Search API** (unauth) | core 60 req/h per IP; search 10 req/min per IP | none (token optional, raises to 5k/h) | rate limit 60/h shared per IP → 403 | cached snapshots; demo data |
| **Wikimedia** Action API + pageviews REST | High per-IP limits with descriptive UA; new global limits 2026 still generous for low volume | descriptive User-Agent required | 429 without UA; occasional 5xx | DDG instant answers; demo |
| **arXiv / OpenAlex / Crossref / StackExchange / Dev.to** | keyless; arXiv ~1 req/3s polite; OpenAlex shared-IP polite pool (free key optional via mailto); SE 300/day/IP; Dev.to fair use | none | 429s; OpenAlex shared budget | each other; demo |
| **Cloudflare Pages/Workers/D1/KV** | Pages: unlimited static req, 500 builds/mo; Workers: 100k req/day, 10ms CPU, 50 subreq; D1: 5M reads/day, 100k writes/day, 500MB/db; KV: 100k reads/day, 1k writes/day, 1 write/sec/key. **No cron in MVP** (Pages Functions don't support cron; D-017) | account + `wrangler` login (token) | Error 1027 past 100k req/day (hard stop till UTC reset); CPU 10ms kills heavy handlers; D1 500MB cap; KV write caps enforced late | Vercel Hobby (1M invocations/mo, 100GB) as alternate host; demo mode client-side |

## Explicitly rejected (with reason)

- **HuggingFace Inference API** — free serverless inference was removed in 2026 (credits required, HTTP 402 on free accounts).
- **Cerebras** — only a time/credit-bounded $5 free trial expiring in 30 days; no permanent free tier.
- **GitHub Models** — fully retired 2026-07-30.
- **Together AI / Fireworks** — require minimum credit purchase; no true free tier.
- **Brave Search API** — free plan removed Oct 2026; now card + $5/1k.
- **NewsAPI.org / GNews / Mediastack free tiers** — dev-only/non-commercial with 12-24h delays; not usable for a demo product. **Currents API** 250 req/day is evaluation-only. GDELT chosen instead.
- **Supabase free** — pauses after 7 days inactivity (breaks hackathon demos); 2 active projects. D1 preferred.
- **Neon free** — 100 CU-hours/mo suspends compute; fine but D1 is simpler (same account as Workers, no driver complexity).
- **Turso free** — 500M rows read is generous but Supabase acquisition (Oct 2026) adds uncertainty; D1 keeps the whole stack on one vendor (fewer failure domains).
- **Render free** — 15-min spin-down + 750 h/mo + DB expires in 30 days: bad for demos.
- **Vercel Hobby as primary** — viable (1M invocations, 100GB, 100 dep/day) but kept as **backup host**; Cloudflare chosen for unlimited static + D1/KV integration. Note: Vercel Hobby function timeout 10s (node) — research jobs can exceed that; Workers allows longer wall-clock with subrequests.
- **Google Trends official API** — alpha, application-based, no self-serve key. pytrends scraping — 429-prone, excluded.
- **X / Reddit / YouTube APIs** — excluded by constraints.
- **Local AI on Android** — excluded by constraints (no local inference requirement).

## Repo layout (planned for Phase 2)

```
velnix/
├── web/                  # Vite + React SPA
│   ├── src/{components,pages,lib,hooks,data/demo-trends.json}
│   └── vite.config.ts    # build out to ../dist-web (Pages static dir)
├── functions/            # Pages Functions (api/*)
│   └── api/{trends,research,score,outline,health,reports}.ts
├── shared/               # TS types + zod schemas + scoring engine (imported by web & functions)
├── scripts/              # dev utilities, seed demo data
├── docs/                 # this documentation set
└── .github/workflows/    # CI: lint, typecheck, test, build
```
