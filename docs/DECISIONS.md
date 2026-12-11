# DECISIONS — Velnix

Append-only decision log. Never edit or delete old entries — add revisions as new rows (Rule 5).

| ID | Date | Decision | Rationale | Status | Approved by |
|---|---|---|---|---|---|
| D-001 | 2026-12-11 | Public GitHub repo `0xmists/velnix`, default branch `main`, MIT license | Hackathon requires a public repo; MIT is the simplest permissive license | Active | owner |
| D-002 | 2026-12-11 | Docs-first workflow: architecture plan approved before any product code | Rule 2 of the development protocol; prevents uncontrolled development | Active | owner |
| D-003 | 2026-12-11 | Phase-gated execution with completion reports and owner stop-points | Rules 3–4; keeps roadmap consistent with the architecture reviewer | Active | owner |
| D-004 | 2026-12-11 | Git auth on Termux via credential helper reading `GITHUB_TOKEN` from `~/.hermes/.env` (helper script stored OUTSIDE the repo at `~/bin/git-credential-hermes.py`) | Avoids plaintext tokens in git config or in the repo; `gh` CLI left unauthenticated, raw REST API used instead | Active | owner |
| D-005 | 2026-12-11 | Backend/frontend hosting and AI provider chain to be chosen in Phase 1 from free-tier candidates | $0 budget constraint; trade-offs must be explicit | Pending Phase 1 | owner |
