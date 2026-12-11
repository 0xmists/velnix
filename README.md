# Velnix

**AI-powered Creator Intelligence Platform** — built for **Zura Hack** (deadline: **December 20, 2026**).

> **"What should I create next, and why?"**

Velnix answers that for creators with a dashboard that discovers trending topics from keyless public sources, runs on-demand AI research with **evidence and source links on every claim**, scores content opportunities with a **transparent formula**, and generates angles and outlines — personalized to the creator's niche via a browser-local profile (no auth).

## Run it

**Deployed (once owner completes B-009):** open https://velnix.pages.dev — pick a niche → trends → research a topic → scored opportunities + sourced report + outline.

**Status: Phase 2 code is complete on branch `phase-2-scaffold` (not yet merged to `main`); the live URL above is not deployed yet.**

Local dev (Termux/Android), from the repo root:

```
git clone https://github.com/0xmists/velnix.git && cd velnix
npm install            # workspaces: shared + web + functions
npm run typecheck      # tsc across all workspaces
npm test               # vitest unit tests (scoring, schemas, function handlers)
npm run build          # shared + web (-> dist/, incl. _routes.json) + functions
npm run dev            # Vite dev server for the SPA (proxies /api to :8788)
npx wrangler pages dev dist   # local Pages emulation: dist/ + functions/
```

Deploy (owner-only, from repo root, after local `wrangler login` — see docs/DEPLOY.md):

```
npm run build
npx wrangler pages deploy dist --project-name=velnix --branch=main
```

## Architecture in one picture

```
React+Vite SPA (Cloudflare Pages, static) ──/api/*──► Pages Functions (Workers)
                                                        ├─► D1 (reports, trend snapshots) + KV (cache, rate limits)
                                                        ├─► keyless public sources (HN, GDELT, CoinGecko, RSS, GitHub, Wikimedia…)
                                                        └─► AI fallback chain: Groq → Gemini → OpenRouter :free → Workers AI → NVIDIA NIM → curated demo
```

## Documentation

| Doc | Purpose |
|---|---|
| [docs/PROJECT_VISION.md](docs/PROJECT_VISION.md) | Product purpose, scope, success criteria |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Components, API spec, data flow, scoring formula, evidence workflow, provider chain |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Phases 0–7 with dates, workflow rules, revision log |
| [docs/TECH_STACK.md](docs/TECH_STACK.md) | Locked stack + external-service register (limits, config, failure, backup) |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Append-only decision log D-001…D-015 |
| [docs/PROGRESS.md](docs/PROGRESS.md) | Phase-by-phase status + report template |
| [docs/BLOCKERS.md](docs/BLOCKERS.md) | Risks, mitigations, owner action items |

## Constraints (honored)

$0 budget · React+Vite · free hosting (Cloudflare) · free AI providers with fallback · keyless public data only (no X/Reddit/YouTube APIs) · no auth in MVP (localStorage profile) · curated demo data fallback · Android/Termux development · public repo.

## Development workflow

Phase-gated with owner approval: architecture approved before coding; each phase ends with a completion report and a stop for review (see [docs/ROADMAP.md](docs/ROADMAP.md)). Branch → preview deploy → explicit approval → merge `main`.

## Status

Phase 1 (Master Architecture Plan) complete — see [docs/PROGRESS.md](docs/PROGRESS.md). Product code starts in Phase 2 after owner review.

## License

MIT
