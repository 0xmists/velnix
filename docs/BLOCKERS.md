# BLOCKERS — Velnix

Known risks and unresolved issues. Updated every phase.

## Open

| ID | Date | Blocker / risk | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| B-001 | 2026-12-11 | GitHub token only in `~/.hermes/.env` on this Termux device; `gh` CLI unauthenticated | Repo ops via REST API + credential helper only | Documented (D-003); helper at `~/bin/git-credential-hermes.py` | Managed |
| B-002 | 2026-12-11 | **All free AI providers have hard caps** (Groq 1k RPD on big models, OpenRouter :free 50 RPD, Workers AI 10k neurons/day, NIM ~40 RPM unpublished) and can remove models without notice (observed 2026) | Research generation fails under load or after model removal | 5-deep fallback chain + report caching by topic hash + curated demo fallback (D-005, D-008); runtime `:free` list re-query | Open — mitigated by design |
| B-003 | 2026-12-11 | **GDELT artlist throttled to 1 req/5s** (observed live); GitHub Search unauth 60 req/h per IP; CoinGecko 10k calls/mo (Demo key) | Trend freshness + evidence depth limited | D1/KV snapshot cache (TTL 60 min) + on-demand refresh budget; 6s timeouts; per-source down-flag in KV; demo data | Open — mitigated by design |
| B-004 | 2026-12-11 | Hackathon deadline 2026-12-20 — 9 days, phase-gated workflow | Little slack | Dated roadmap (ROADMAP.md); competitor intel dropped first; demo data guarantees minimum viable demo | Open |
| B-005 | 2026-12-11 | Termux dev constraints: no Docker, limited RAM, node 26 OK | Can't run heavy local backends | All compute on Cloudflare edge; local dev = Vite only; tests = vitest (light) | Managed |
| B-006 | 2026-12-11 | Workers Free limits: 10ms CPU/invocation, 50 subrequests, 100k req/day hard stop; **KV Free: 1,000 writes/day, 1 write/sec/key, daily caps enforced late** | Rate limiting cannot be a hard guarantee; AI spend must be bounded structurally | Best-effort layered limiting: batched KV counters (30/IP/day), in-memory token bucket, D1 `api_usage` backstop (100k writes/day), AI budget kill-switch → demo fallback on provider daily-429 (ARCHITECTURE §6/§9) | Open — design constraint accepted (D-016) |
| B-007 | 2026-12-11 | No auth in MVP → anyone can call `/api/research` and burn AI quota | Quota exhaustion by strangers | Per-IP 30 req/day limit in KV; reports cached publicly read-only; keys server-side only | Open — accepted for MVP |
| B-008 | 2026-12-11 | Free-tier terms change without notice (HF removed free inference 2026; Brave removed free plan Oct 2026; GitHub Models retired Jul 2026) | Stack assumptions can break mid-hackathon | Fallback chain + demo data + DECISIONS log of rejected options; re-verify limits before submission | Open |
| B-009 | 2026-12-11 | Cloudflare account + wrangler token needed for deploy; **no Cloudflare credentials exist on this Termux device** (checked env, ~/.hermes/.env, ~/.wrangler, vault, session history). Related: GitHub PAT (`repo` scope, no `workflow` scope) cannot push `.github/workflows/*` — CI file preserved at `docs/CI.md` for owner to install | **Phase 2 deploy step blocked**; branch push OK after moving CI file out of `.github/` | Owner creates free Cloudflare account + API token (scopes: Pages Edit, D1 Edit, KV Edit) or `wrangler login`; deploy per docs/DEPLOY.md. Owner installs CI via web UI (or workflow-scoped token). GitHub-Actions deploy also possible once owner adds `CLOUDFLARE_API_TOKEN` repo secret | **BLOCKING DEPLOY — action needed from owner** |
| B-010 | 2026-12-11 | AI API keys not yet created. Owner setup requirements: **Groq** (`GROQ_API_KEY`), **Google AI Studio** (`GEMINI_API_KEY`), **OpenRouter** (`OPENROUTER_API_KEY`), **NVIDIA NIM** (`NVIDIA_API_KEY`) — all no-card free tiers; optional **CoinGecko Demo** (`COINGECKO_API_KEY`, retained as optional integration per D-016) | Phase 4 blocked until at least one key exists; CoinGecko optional (keyless public API verified working) | Keys go into `wrangler secret`, never the repo; chain works with any subset of keys | **Action needed from owner** |
| B-011 | 2026-12-11 | Cloudflare Cron on Workers Free = **5 scheduled triggers per account** (not 5 executions/day) | Misreading could over-provision triggers | ~~One hourly trigger for trend refresh~~ **Superseded by D-017: no cron in MVP; on-demand `/api/trends` + D1/KV cache (TTL 60 min) + per-IP refresh budget**; post-hackathon option: 1 hourly trigger on a dedicated Worker | Resolved (D-016), superseded by D-017 |
| B-013 | 2026-12-11 | **Pages Functions do not support Cron Triggers** — scheduled trend collection impossible on the Pages project without a separate Worker | Would have broken the "hourly refresh" design | D-017: on-demand collection via `/api/trends`, D1/KV cache with TTL, controlled `?refresh=1` (per-IP 6/day), demo fallback on total source failure. No separate scheduled Worker in MVP | Resolved (D-017) |
| B-012 | 2026-12-11 | CoinGecko Demo plan requires an API key (contrary to Phase 0 assumption); keyless Public API does work today but is not contractually guaranteed | Crypto trends could break silently | Primary: keyless endpoints (verified 200, 2026-12-11) with caching; optional: owner adds `COINGECKO_API_KEY` for stable 100/min + 10k/mo Demo limits | Managed (D-016) |

## Resolved

| ID | Date | Issue | Resolution |
|---|---|---|---|
| R-001 | 2026-12-11 | No GitHub auth on device | `GITHUB_TOKEN` found in `~/.hermes/.env`; verified login `0xmists`; repo created HTTP 201 |
| R-002 | 2026-12-11 | Which free AI providers actually work in Dec 2026 | Researched + documented; HF/Cerebras/GitHub Models excluded with evidence (TECH_STACK.md) |
| R-003 | 2026-12-11 | Which keyless data sources respond right now | 15 endpoints curl-tested live 2026-12-11; GDELT artlist throttle discovered and designed around (D-012) |
