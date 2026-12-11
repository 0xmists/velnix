# TECH_STACK — Velnix

> Status: DRAFT (Phase Zero). Binding constraints from the hackathon brief; final selections during Phase 1 (Master Architecture Plan).

## Hard constraints (fixed)

| Constraint | Decision |
|---|---|
| Budget | **$0** — free tiers only |
| Frontend | **React + Vite** |
| Backend hosting | **Free** (candidates: Vercel Edge Functions, Cloudflare Workers, Supabase, Render free tier) |
| AI models | **Free providers with fallback chain** (candidates: Groq free tier, HuggingFace Inference API, OpenRouter free models) |
| Data sources | **Public only** (X public endpoints, Google Trends, Hacker News API, Reddit public JSON, YouTube public data) |
| Dev environment | **Android + Termux** with Hermes coding agent |
| Repo | **Public GitHub** — https://github.com/0xmists/velnix |
| Deadline | **2026-12-20** (Zura Hack) |

## Planned stack (to confirm in Phase 1)

- **Frontend**: React 18+, Vite, React Router, Chart.js or lightweight charts, plain CSS or Tailwind (decide in Phase 1 based on bundle/time budget).
- **Frontend hosting**: Vercel (branch previews match our branch → preview → approve → merge workflow) or GitHub Pages / Cloudflare Pages.
- **Backend**: Serverless functions on the same host as frontend (Vercel/Cloudflare) OR a small REST service on a free tier; decision in Phase 1 with trade-offs logged in DECISIONS.md.
- **Database**: Free hosted — Supabase (Postgres) or Cloudflare D1 or Turso (SQLite). Decision in Phase 1.
- **AI**: Fallback chain, e.g. `Groq (free) → HuggingFace Inference (free) → OpenRouter free models`. Structured JSON output enforced via schema validation. Decision in Phase 1.
- **Auth (if needed for MVP)**: Simple profile-by-name or lightweight magic-link via Supabase auth (free) — decision in Phase 1; MVP may skip auth entirely and use local profiles.
- **CI**: GitHub Actions (free for public repos) — lint + build check on PRs.
- **Tests**: Vitest + React Testing Library (frontend), node test runner or vitest (backend). Free.

## Non-goals for the stack

- No paid APIs, no self-hosted servers requiring money, no native Android app in MVP.

## Change policy

Any technology change must be explained in DECISIONS.md and approved by the owner before adoption (Rule 6).
