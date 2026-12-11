# BLOCKERS — Velnix

Known risks and unresolved issues. Updated every phase.

## Open

| ID | Date | Blocker / risk | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| B-001 | 2026-12-11 | GitHub token only available in `~/.hermes/.env` on this Termux device; `gh` CLI is NOT authenticated | Pushes work via REST API + credential helper, but `gh` CLI commands won't work; repo management must use curl or the helper | Use REST API for repo ops; document helper approach in DECISIONS.md (D-004) | Managed |
| B-002 | 2026-12-11 | $0 budget + free-tier AI rate limits | Research report generation may be throttled under load | Fallback chain across free providers (Phase 1 decision); cache reports | Open — design in Phase 1 |
| B-003 | 2026-12-11 | Public trend data sources have inconsistent APIs/rate limits (X especially) | Trend discovery may be flaky | Multiple sources + caching + graceful degradation; avoid scraping ToS violations | Open — design in Phase 1 |
| B-004 | 2026-12-11 | Hackathon deadline 2026-12-20 (9 days) with phase-gated workflow | Little slack for slippage | MVP-first scoping in Phase 1; competitor intelligence is last/optional | Open |
| B-005 | 2026-12-11 | Development on Android/Termux limits local tooling (no Docker, limited RAM) | Can't run heavy local backends for testing | Use free hosted backends for real testing; keep frontend dev server light (Vite works on Termux) | Managed |

## Resolved

| ID | Date | Issue | Resolution |
|---|---|---|---|
| R-001 | 2026-12-11 | No GitHub auth on device initially | Found `GITHUB_TOKEN` in `~/.hermes/.env`; verified via `/user` API (login `0xmists`); repo created with HTTP 201 |
