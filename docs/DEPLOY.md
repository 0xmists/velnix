# Velnix — deploy notes (Phase 2+)

> **Credential safety:** authenticate LOCALLY on your own machine only — either
> `npx wrangler login` (opens a browser, nothing is typed anywhere) or set
> `CLOUDFLARE_API_TOKEN` in your own shell env. **Never paste API tokens into
> chat, into this repo, or into any AI tool.** Tokens are used only by wrangler
> from your local environment; they are never committed (`.wrangler/` and
> `.env*` are git-ignored).

## Repo layout (Pages conventions)

```
velnix/
├── wrangler.toml            # Pages config at REPO ROOT: pages_build_output_dir = "dist"
├── functions/               # Pages Functions — discovered automatically at ./functions
│   └── api/*.ts             #   api/health.ts -> /api/health, etc.
├── web/                     # Vite SPA; build output → repo-root dist/
│   └── public/_routes.json  # copied to dist/_routes.json: Functions only for /api/*
└── dist/                    # build output (git-ignored), deployed as static assets
```

## Local development (Termux)

```bash
npm ci                # install all workspaces
npm test              # vitest: shared + functions
npm run typecheck     # tsc across workspaces
npm run build         # shared -> web (dist/) + functions (functions/dist)
npm run dev           # vite dev server on :5173 (proxies /api to :8788)
npx wrangler pages dev dist   # local Pages emulation: dist/ + functions/ (from repo root)
```

## Cloudflare Pages deploy (B-009: needs the owner's own Cloudflare account)

Prereqs (owner, one-time, no card, done locally):
1. Create free Cloudflare account at dash.cloudflare.com.
2. Authenticate wrangler locally: `npx wrangler login` — **or** create an API token
   in the dashboard (scopes: `Account:Cloudflare Pages:Edit`, `Account:D1:Edit`,
   `Account:Workers KV Storage:Edit`) and export it in YOUR shell:
   `export CLOUDFLARE_API_TOKEN=...` — never write it to any file or chat.
3. Create bindings and put the REAL ids into repo-root `wrangler.toml`:

```bash
npx wrangler d1 create velnix-db        # -> database_id
npx wrangler kv namespace create KV     # -> id   (binding name "KV")
```

4. Set AI provider secrets (optional per provider, B-010) — local only:

```bash
npx wrangler secret put GROQ_API_KEY        # optional
npx wrangler secret put GEMINI_API_KEY      # optional
npx wrangler secret put OPENROUTER_API_KEY  # optional
npx wrangler secret put NVIDIA_API_KEY      # optional
npx wrangler secret put COINGECKO_API_KEY   # optional (D-016b)
```

## Exact deployment command (run from the REPOSITORY ROOT)

```bash
npm run build                                        # produces dist/ (incl. _routes.json)
npx wrangler pages deploy dist --project-name=velnix --branch=main
```

Production URL: `https://velnix.pages.dev`. Preview deploys: `--branch=<branch>`.

Alternative (recommended for CI later): connect the GitHub repo in the Pages
dashboard (Build system v2, build command `npm run build`, output dir `dist`),
which auto-deploys on push to `main` — uses GitHub↔Cloudflare OAuth, no tokens
in either repo. For GitHub Actions instead, the owner adds `CLOUDFLARE_API_TOKEN`
as a repo secret (never in files) and uses `cloudflare/wrangler-action`.

## Routing / static-asset bypass

`web/public/_routes.json` → `dist/_routes.json`:

```json
{ "version": 1, "include": ["/api/*"], "exclude": ["/*"] }
```

So ONLY `/api/*` invokes Functions; every static asset bypasses Functions
(unlimited static requests on the free plan; Functions limited to 100k req/day).

## Secrets rule (D-003/D-005)

- Never commit secrets. `wrangler secret put` only; GitHub Actions uses repo secrets.
- `.gitignore` blocks `.env*`, `.wrangler/`, `dist/`, `node_modules/`.
- `wrangler.toml` contains placeholder zero-ids only until step 3 fills real ids.
