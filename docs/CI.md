# GitHub Actions CI — Velnix

> NOTE (Phase 2, 2026-12-11): this file could not be pushed under `.github/workflows/`
> because the agent's classic PAT has `repo` scope but NOT `workflow` scope — GitHub
> rejects workflow-file pushes without it. **Owner action:** place this file at
> `.github/workflows/ci.yml` via the GitHub web UI (session auth doesn't need the
> scope) or with a fine-grained/workflow-scoped token. Until then CI runs locally:
> `npm ci && npm run typecheck && npm test && npm run build`.

```yaml
name: velnix-ci

on:
  push:
    branches: [main, "phase-*"]
  pull_request:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    name: typecheck + test + build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - name: Install
        run: npm ci
      - name: Typecheck (all workspaces)
        run: npm run typecheck
      - name: Unit tests (shared + functions)
        run: npm test
      - name: Build (shared + web + functions)
        run: npm run build
      - name: Verify build output exists
        run: |
          test -f dist/index.html && echo "dist/index.html OK"
          test -f functions/dist/api/health.js && echo "functions/dist/api/health.js OK"
```

Local equivalent (verified on Termux, node 26):

```bash
npm ci
npm run typecheck   # 3/3 workspaces pass
npm test            # vitest 18/18 pass
npm run build       # dist/index.html + functions/dist OK
```
