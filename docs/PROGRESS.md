# PROGRESS — Velnix

Living status document. Updated at the end of every phase (Rule 4).

## Current status (2026-12-11, Phase 2 corrections applied)

**Phase 0 ✅ · Phase 1 ✅ (final, `c65845e` on main) · Phase 2 🟡 code complete on branch `phase-2-scaffold`, pending sign-off — NOT merged to main.**
Deploy to `velnix.pages.dev` and GitHub Actions CI are **NOT done** (owner actions B-009 + CI install from docs/CI.md). Phase 3+ not started.

## Completed

| Date | Phase | What was done | Evidence |
|---|---|---|---|
| 2026-12-11 | 0 | Public repo `0xmists/velnix` created (REST API HTTP 201, id 1492392864), cloned to `~/velnix`, docs skeleton committed | commit `166fb9b`, verified via `git ls-remote` + REST contents API |
| 2026-12-11 | 1 | Researched free AI providers (Groq, Google AI Studio, OpenRouter, Cloudflare Workers AI, NVIDIA NIM; rejected HF/Cerebras/GitHub Models/Together/Brave with reasons), free hosting/DB (Cloudflare Pages+Workers+D1+KV chosen; Vercel/Supabase/Neon/Turso/Render evaluated), keyless data sources (15 endpoints **live-verified with curl**: HN Algolia, HN Firebase, HN RSS, GDELT tonechart, CoinGecko ping+trending+simple/price keyless 200, Wikimedia pageviews+Action API, DDG, arXiv, OpenAlex, Crossref, StackExchange, Dev.to, GitHub search, crypto/BBC RSS) | test outputs in Phase 1 session; limits in TECH_STACK.md register |
| 2026-12-11 | 1 | Finalized all 7 docs | commit `ce0538f` |
| 2026-12-11 | 1-rev | ChatGPT review corrections applied to ARCHITECTURE/TECH_STACK/BLOCKERS/DECISIONS/ROADMAP (D-016): Cron trigger count, CoinGecko keyless-primary + optional key, Gemini grounding model+quota+evidence mapping, KV best-effort rate limiting with backstops, scoring reframed as signal-not-prediction with metric definitions, MVP loop pinned (Discover→Research→Evidence→Score→Angles). No product code | commit `5ab33ed` |
| 2026-12-11 | 1-rev2 | Final Phase 1 correction (D-017): cron removed from MVP — Pages Functions don't support cron, no separate scheduled Worker; on-demand `/api/trends` + D1/KV cache TTL 60 min + per-IP refresh budget + demo fallback. No product code | commit `c65845e` |
| 2026-12-11 | 2 | **Phase 2 (branch `phase-2-scaffold`)**: Vite+React SPA skeleton (`web/`), Pages Functions skeleton (`functions/api/{health,trends,score}.ts` + `lib/{http,demo}.ts`), shared zod schemas + pure scoring (`shared/`), curated demo fallback wired server + client side. Local verification: typecheck 3/3 workspaces pass; vitest 18/18 pass (shared 12, functions 6); vite build OK (dist/ 229kB js); functions handlers executed in Node: health 200 (no secret leak), trends 200 demo:true w/ expiresAt, score 200 with disclaimer note, 400s on bad input. CI workflow authored but NOT installed (PAT lacks workflow scope) — preserved at `docs/CI.md`. Deploy NOT done — BLOCKED on B-009 (no Cloudflare creds on device) | branch `phase-2-scaffold` HEAD `7026ea8` |
| 2026-12-11 | 2-fix | **Phase 2 review corrections (ChatGPT review of 7026ea8):** wrangler.toml moved to repo root with `pages_build_output_dir = "dist"` (Pages discovers `functions/` at root; deploy command runs from repo root); `web/public/_routes.json` added → `dist/_routes.json` so Functions fire only for `/api/*` and static assets bypass them; DEPLOY.md rewritten (exact root-level deploy command, local-only credential auth — tokens never pasted into chat); PROGRESS/README status corrected (no deploy, no CI claimed). Re-verified: typecheck 3/3, vitest 18/18, vite build includes dist/_routes.json | this commit (see below) |

## Phase completion report template (used from Phase 2 on)

1. Original objective
2. What was actually implemented
3. Files created/modified
4. Tests performed + results
5. What works
6. What remains incomplete
7. Problems / technical blockers
8. Deviations from plan
9. Recommended changes to upcoming phases
10. Commit reference + evidence

## Metrics

- Product code files: 0 (by design — Phase 1 was planning-only)
- Docs files: 7 (+README, LICENSE, .gitignore)
- External sources live-verified: 15 endpoints
- AI providers evaluated: 10 (5 selected into chain, 5 rejected with reasons)
- Hosting/DB options evaluated: 7 (1 stack chosen)
