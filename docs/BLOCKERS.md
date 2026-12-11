# BLOCKERS — Velnix

Known risks and unresolved issues. Updated every phase.

## Open

| ID | Date | Blocker / risk | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| B-001 | 2026-12-11 | GitHub token only in `~/.hermes/.env` on this Termux device; `gh` CLI unauthenticated | Repo ops via REST API + credential helper only | Documented (D-003); helper at `~/bin/git-credential-hermes.py` | Managed |
| B-002 | 2026-12-11 | **All free AI providers have hard caps** (Groq 1k RPD on big models, OpenRouter :free 50 RPD, Workers AI 10k neurons/day, NIM ~40 RPM unpublished) and can remove models without notice (observed 2026) | Research generation fails under load or after model removal | 5-deep fallback chain + report caching by topic hash + curated demo fallback (D-005, D-008); runtime `:free` list re-query | Open — mitigated by design |
| B-003 | 2026-12-11 | **GDELT artlist throttled to 1 req/5s** (observed live); GitHub Search unauth 60 req/h per IP; CoinGecko 10k calls/mo | Trend freshness + evidence depth limited | D1 snapshot cache + cron; 6s timeouts; per-source down-flag in KV; demo data | Open — mitigated by design |
| B-004 | 2026-12-11 | Hackathon deadline 2026-12-20 — 9 days, phase-gated workflow | Little slack | Dated roadmap (ROADMAP.md); competitor intel dropped first; demo data guarantees minimum viable demo | Open |
| B-005 | 2026-12-11 | Termux dev constraints: no Docker, limited RAM, node 26 OK | Can't run heavy local backends | All compute on Cloudflare edge; local dev = Vite only; tests = vitest (light) | Managed |
| B-006 | 2026-12-11 | Workers Free limits: 10ms CPU/invocation, 50 subrequests, 100k req/day hard stop | Research endpoint doing many fetches could exceed 50 subrequests or 10ms CPU | Cap evidence fan-out at ≤8 subrequests; do scoring client-side where possible; CPU-heavy work minimized | Open — design constraint accepted |
| B-007 | 2026-12-11 | No auth in MVP → anyone can call `/api/research` and burn AI quota | Quota exhaustion by strangers | Per-IP 30 req/day limit in KV; reports cached publicly read-only; keys server-side only | Open — accepted for MVP |
| B-008 | 2026-12-11 | Free-tier terms change without notice (HF removed free inference 2026; Brave removed free plan Oct 2026; GitHub Models retired Jul 2026) | Stack assumptions can break mid-hackathon | Fallback chain + demo data + DECISIONS log of rejected options; re-verify limits before submission | Open |
| B-009 | 2026-12-11 | Cloudflare account + wrangler token needed for deploy; not yet provisioned on this device | Phase 2 blocked until account exists | Owner creates free Cloudflare account; `wrangler login` or `CLOUDFLARE_API_TOKEN` on Termux | **Action needed from owner** |
| B-010 | 2026-12-11 | AI API keys (Groq/Gemini/OpenRouter/NVIDIA) not yet created | Phase 4 blocked until at least one key exists | Owner signs up (all no-card free tiers); keys go into `wrangler secret`, never the repo | **Action needed from owner** |

## Resolved

| ID | Date | Issue | Resolution |
|---|---|---|---|
| R-001 | 2026-12-11 | No GitHub auth on device | `GITHUB_TOKEN` found in `~/.hermes/.env`; verified login `0xmists`; repo created HTTP 201 |
| R-002 | 2026-12-11 | Which free AI providers actually work in Dec 2026 | Researched + documented; HF/Cerebras/GitHub Models excluded with evidence (TECH_STACK.md) |
| R-003 | 2026-12-11 | Which keyless data sources respond right now | 15 endpoints curl-tested live 2026-12-11; GDELT artlist throttle discovered and designed around (D-012) |
