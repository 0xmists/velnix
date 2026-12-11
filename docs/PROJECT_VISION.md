# PROJECT_VISION — Velnix

> Status: DRAFT (Phase Zero). To be finalized in the Master Architecture Plan (Rule 2) and approved by the owner.

## One-liner

Velnix is an AI-powered Creator Intelligence Platform that answers: **"What should I create next, and why?"**

## Problem

Creators constantly face the blank-page problem: *what do I post about next?* Trend-chasing without evidence leads to low-quality content; ignoring trends misses reach. Creators need a system that combines **what is trending** with **what fits them** and **why it will work** — backed by sources, not vibes.

## Product purpose

Give a creator a single dashboard where they can:

1. See trending topics relevant to their niche.
2. Request on-demand deep research on any topic.
3. Get an AI-generated research report with **evidence and source links**.
4. See **content opportunities scored** (reach potential × fit × effort).
5. Get concrete **content angles and outlines** to start creating immediately.
6. Have all of it **personalized** to their voice, niche, and past content.

Competitor intelligence is a **secondary** feature: understand what similar creators are publishing.

## Scope

### In scope (MVP for Zura Hack, deadline 2026-12-20)

- Creator dashboard (React + Vite frontend)
- Trending topic discovery from public data sources
- On-demand topic research → AI research report (free AI provider with fallback)
- Opportunity scoring model (transparent criteria)
- Evidence + source links attached to every claim in reports
- Angles + outline generation
- Creator personalization profile (niche, tone, platforms)
- Public GitHub repo, $0 budget, Android/Termux development

### Out of scope (for MVP)

- Paid AI providers or paid hosting
- Automated posting/scheduling to platforms
- Video generation
- Multi-tenant SaaS billing
- Mobile native app (Android app) — web-first MVP

## Success criteria (hackathon)

- A working, deployed demo: user signs in (or enters a profile), sees trending topics, picks one, gets a sourced research report + scored opportunities + outline.
- Everything runs on $0 infrastructure.
- Architecture and roadmap documented and approved before coding phases began.

## Target user

Solo content creators (X/Twitter, YouTube, newsletter) who want data-informed content decisions without a research team.
