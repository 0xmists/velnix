# Velnix

**AI-powered Creator Intelligence Platform** — built for **Zura Hack** (deadline: **December 20, 2026**).

> **"What should I create next, and why?"**

Velnix answers that for creators with a dashboard that discovers trending topics from keyless public sources, runs on-demand AI research with **evidence and source links on every claim**, scores content opportunities with a **transparent formula**, and generates angles and outlines — personalized to the creator's niche via a browser-local profile (no auth).

## Run it (once deployed)

```
open https://velnix.pages.dev   # pick a niche → trends → research a topic → see scored opportunities + sourced report + outline
```

Local dev (Termux/Android):

```
git clone https://github.com/0xmists/velnix.git && cd velnix
npm install            # at repo root (workspaces: web + functions tooling)
npm run dev            # Vite dev server for the SPA
npm test               # vitest unit tests (scoring, schemas, source adapters)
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
