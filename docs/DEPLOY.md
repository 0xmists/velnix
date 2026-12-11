# Velnix — deploy notes (Phase 2+)

## Local development (Termux)

```bash
npm ci                # install all workspaces
npm test              # vitest: shared + functions
npm run typecheck     # tsc across workspaces
npm run build         # shared -> web (dist/) + functions (functions/dist)
npm run dev           # vite dev server on :5173 (proxies /api to :8788)
```

## Cloudflare Pages deploy (B-009: needs owner's Cloudflare account + API token)

Prereqs (owner, one-time, no card):
1. Create free Cloudflare account.
2. Create API token with `Account:Cloudflare Pages:Edit` + `Account:D1:Edit` + `Account:Workers KV Storage:Edit` (or `wrangler login` interactively).
3. Provide `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` to the agent (NOT in the repo) or as GitHub secrets for CI.

Then:

```bash
cd functions
npx wrangler d1 create velnix-db          # put real id into wrangler.toml
npx wrangler kv namespace create KV       # put real id into wrangler.toml
npx wrangler secret put GROQ_API_KEY      # optional per provider (B-010); never committed
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put NVIDIA_API_KEY
npx wrangler secret put COINGECKO_API_KEY # optional (D-016b)
```

Connect GitHub repo in Pages (Build system v2) OR deploy manually:

```bash
npm run build
npx wrangler pages deploy dist --project-name=velnix --branch=main
```

Production URL: `https://velnix.pages.dev`. Preview deploys per branch/PR.

## Secrets rule (D-003/D-005)

- Never commit secrets. `wrangler secret put` only; GitHub Actions uses repo secrets.
- `.gitignore` blocks `.env*` and `.wrangler/`.
