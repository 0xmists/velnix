# DECISIONS — Velnix

Append-only decision log. Never edit or delete old entries — add revisions as new rows (Rule 5).

| ID | Date | Decision | Rationale | Status | Approved by |
|---|---|---|---|---|---|
| D-001 | 2026-12-11 | Public GitHub repo `0xmists/velnix`, branch `main`, MIT | Hackathon requires public repo | Active | owner |
| D-002 | 2026-12-11 | Docs-first, phase-gated workflow with completion reports | Rules 2–4 of protocol | Active | owner |
| D-003 | 2026-12-11 | Git auth via credential helper reading `GITHUB_TOKEN` from `~/.hermes/.env`; helper at `~/bin/git-credential-hermes.py` outside repo | No plaintext tokens in repo/config | Active | owner |
| D-004 | 2026-12-11 | **Frontend: Cloudflare Pages (static) + Pages Functions API; D1 + KV; Workers cron** | Static requests unlimited on free; 100k Worker req/day; D1 has no inactivity pause (unlike Supabase/Neon free) which would break demos; single-vendor = fewer failure domains. Vercel Hobby kept as backup host | Active (Phase 1) | owner |
| D-005 | 2026-12-11 | **AI: server-side fallback chain Groq → Google AI Studio → OpenRouter :free → Workers AI → NVIDIA NIM → curated demo**; keys only in Worker secrets | Every provider has hard free caps or can remove models (observed 2026); chain + demo guarantees the demo works. HF Inference (free tier removed), Cerebras (trial expires), GitHub Models (retired 2026-07), Together/Fireworks (paid min) rejected | Active (Phase 1) | owner |
| D-006 | 2026-12-11 | **No auth in MVP; creator profile in browser localStorage**, sent as JSON with API calls | ChatGPT constraint; removes a whole phase; fine for single-user demo | Active (Phase 1) | owner |
| D-007 | 2026-12-11 | **Data sources: keyless only** — HN Algolia/Firebase/RSS, GDELT DOC 2.0, CoinGecko demo (10k/mo), RSS feeds, GitHub Search unauth (60/h), Wikimedia, arXiv, OpenAlex, StackExchange, Dev.to, DDG instant answers. **No X/Reddit/YouTube APIs; no Google Trends scraping** | ChatGPT constraints; X/Reddit/YouTube APIs are paid or restricted; pytrends 429-prone. All chosen sources verified live with curl on 2026-12-11 (see ARCHITECTURE.md §7) | Active (Phase 1) | owner |
| D-008 | 2026-12-11 | **Curated demo dataset bundled in repo** (`web/src/data/demo-trends.json` + demo reports), served flagged `demo:true` when sources/AI fail | Guarantees a working demo even offline / on rate-limited day | Active (Phase 1) | owner |
| D-009 | 2026-12-11 | **Scoring is deterministic and transparent**: weighted formula over velocity/audienceFit/sourceDiversity/saturation/effort, breakdown returned and rendered; NOT an AI opinion | Verifiability + user trust ("and why?"); unit-testable | Active (Phase 1) | owner |
| D-010 | 2026-12-11 | **Evidence-first reports**: AI output validated with zod; every claim must reference a URL from fetched evidence; invalid claims dropped; `providerUsed` recorded | Prevents hallucinated sources; core product promise | Active (Phase 1) | owner |
| D-011 | 2026-12-11 | **Google Search grounding (500 RPD free on Gemini Flash) used as an evidence source**, not only generation | Free, keyless-ish (Gemini key), gives real-time web evidence | Active (Phase 1) | owner |
| D-012 | 2026-12-11 | **GDELT artlist throttled to 1 req/5s** (observed live); use tonechart/timeline modes + D1 caching + 6s timeouts | Avoids 429; cache amortizes | Active (Phase 1) | owner |
| D-013 | 2026-12-11 | **Competitor intelligence = secondary**, implemented as GitHub-trending + HN signals inside trends, no dedicated phase; dropped first if time runs out | ChatGPT constraint + Rule 6 MVP-first | Active (Phase 1) | owner |
| D-014 | 2026-12-11 | **No local AI inference on Android**; all inference server-side via free providers | ChatGPT constraint; Termux can't run useful LLMs anyway | Active (Phase 1) | owner |
| D-015 | 2026-12-11 | Roadmap re-phased for 9 remaining days: Phases 2–7 as in ROADMAP.md (scaffold→trends→AI engine→scoring→report UI→polish) | Deadline 2026-12-20 | Active (Phase 1) | owner |
