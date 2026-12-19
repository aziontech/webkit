# Launch operations — publication and infrastructure handoff

Status: **open** (owner, 2026-12-04). Since 2026-12-16 the order of the launch steps lives in
[`RELEASE_RUNBOOK.md`](./RELEASE_RUNBOOK.md); this page keeps the details it links (hosting, headers). It lists what the person who takes over
publication and infrastructure has to do for the Azion UI 6.0 launch. Every engineering item of
"Plan to launch" step 1 is done on `feat/webkit-ai-ready`; what is left needs an account, a repo
setting, a budget or a third party, so it is listed here instead of in code. Each step names who
can do it and the command that proves it is done. Sources: `ROADMAP.md` ("Pending before the merge
to `main`", "Last step of the 6.0 release", "Roadmap 2", rows 2.5, 2.19, 2.21, 2.24),
`contributing/docs/CI.md` § 7, `SECURITY.md`.

## 1. GitHub repository settings (a repo admin of `aziontech/webkit`)

| #   | Step                                                                                                                                                                                                                                                                                                                                                                                    | Check                                                                                                                              |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1.1 | Turn on **private vulnerability reporting** (Settings, Advanced Security). Audit-6 A6-296.                                                                                                                                                                                                                                                                                              | `gh api repos/aziontech/webkit/private-vulnerability-reporting` answers `{"enabled":true}`                                         |
| 1.2 | Turn on **Dependabot alerts** and **Dependabot security updates**, so `.github/dependabot.yml` can open its security pull requests.                                                                                                                                                                                                                                                     | `gh api -i repos/aziontech/webkit/vulnerability-alerts` answers `204`                                                              |
| 1.3 | Make sure **code scanning** accepts uploaded SARIF (CodeQL default setup stays off; Semgrep, osv-scanner and Gitleaks upload from `security-main.yml`).                                                                                                                                                                                                                                 | After the first run on `main`, `gh api repos/aziontech/webkit/code-scanning/analyses` lists the three tools                        |
| 1.4 | Keep **"Governance Gate"** and **"OSSF Scorecard"** as the required checks of the `main` ruleset, and add the **cross-browser jobs** as required checks (Firefox and Safari-engine component shards, the page suite on 8 desktop, phone and tablet profiles; `cross-browser.yml`). Device coverage is emulators only (OD-1204-2, ROADMAP 1.8), so these jobs are the whole device gate. | `gh api repos/aziontech/webkit/rulesets` → the `main` ruleset lists the checks                                                     |
| 1.5 | **npm publish gate** (audit-4, A6-295): create the `npm` environment with required reviewers and a deployment policy limited to `main` and the release tags; add a tag ruleset so only release-please and admins can create or move the `v*` tags.                                                                                                                                      | `gh api repos/aziontech/webkit/environments` lists `npm`; `gh api 'repos/aziontech/webkit/rulesets?targets=tag'` lists one ruleset |
| 1.6 | Add the secret **`AZION_PERSONAL_TOKEN`** (a personal token of the Azion account that owns the docs workload) so `deploy-docs.yml` can deploy the docs site on every push to `main` (§ 4).                                                                                                                                                                                              | the `Deploy docs` workflow run on `main` is green                                                                                  |

## 2. Azion Security Office

Confirm the three points of `contributing/docs/CI.md` § 7: running the same tools here is how Azion
UI complies; the 40 Gitleaks findings in the history need no rotation; `security@azion.com` is the
address `SECURITY.md` publishes.

## 3. npm and the release

1. Publish rights on npm for `@aziontech/ui` and `@aziontech/ui-mcp` (the two new names), and
   confirm the CI npm token may **create** `@aziontech/ui-mcp` (first publish).
2. Bring `feat/webkit-ai-ready` up to date with `main`; get the CI green (Governance Gate, OSSF
   Scorecard, cross-browser); two code-owner approvals; squash-merge #1170 as
   `feat(ui)!: Azion UI 6.0`, pasting the `Budget-raise:` lines of
   `packages/ui/docs/reviews/size-budgets-v6.md` into the PR body (`check-size-ratchet.mjs` reads
   them there; at a merge base from before the rename it compares against
   `packages/webkit/.size-limit.json`, matching each entry by path, then by name: F12-LO-12).
3. Merge the release-please PR (expected: Azion UI and Theme 6.0.0, Icons 5.0.0, azion-ui-mcp
   6.0.0) and publish the four packages through the gated `npm` environment.
4. Verify as a new user: `npx @aziontech/ui init` in an empty Vite app, the MCP server starts,
   `doctor` is clean; re-run the AI build test on the published packages.
5. Announce `MIGRATION_V6.md` and `npx @aziontech/ui migrate v6`; deprecate the old package on npm
   once 6.0.0 is out.

## 4. Hosting

| Site          | Where                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Left                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Docs site     | <https://design.azion.run/>, deployed 2026-12-04 with Azion CLI 4.28.0 from `apps/docs/dist` (`apps/docs/azion.config.cjs`, preset `html`: each route is served from its prerendered `<route>/index.html`, hashed `/_app/` files are cached for a year). The workload is `azion-design-docs` on the owner's Azion account; `design.azion.run` is a CNAME to `zone.azionedge.net` in the `azion.run` zone (another account).                                                                                | Add the `AZION_PERSONAL_TOKEN` secret (§ 1.6) so `deploy-docs.yml` redeploys on `main`. Each deploy is a version with its own storage folder, ten kept per major; list them and roll back with `apps/docs/scripts/deploy.mjs` (`apps/docs/README.md` § Deploy). The first deploy with that script uploads every file; the folders of older deploys (a bare date, no `v`) stay until someone deletes them. `design.azion.run` is the canonical host, one constant in `build-llms.mjs` and the MCP server (decision LEAN-6); if `design.azion.com` is later pointed at the same workload (ROADMAP 2.5, M2.10 row 48), change that constant in the same PR. The agent Markdown is served at the root (`/llms.txt`, `/components/<name>.md`), never under `/llms/` (LEAN-5). Per-page `script-src` hashes (§ 5). |
| Demos         | Prepared, not deployed: `pnpm build:demos:docs` builds `apps/demos` with base `/demos/` into `apps/demos/dist-docs`, the docs build copies it to `apps/docs/dist/demos` (`apps/docs/plugins/demos.ts`), and `deploy-docs.yml` runs both, so the demos ship with the docs workload at <https://design.azion.run/demos/>. The rule `Serve the demos app` in `apps/docs/azion.config.cjs` loads `/demos/index.html` for every route that is not a file. Block pages link to their demo route (Open the demo). | The integrator's next docs deploy publishes them. The demos' own CSP (script hash of the inline theme script) is not sent by the docs workload, which sends the docs headers.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Icons gallery | `deploy-icons-gallery.yml` (Azion CLI, on `main`).                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Nothing.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## 5. Security headers on the deployed hosts (A6-299, A5P3-L12-12)

The repo servers (`apps/docs/scripts/serve.mjs`, the demos server) already send the headers both
READMEs list. On Azion, the docs workload sends the static ones from a response rule
(`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
`Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'`). Left: the
per-page `script-src 'self' 'sha256-…'` that `serve.mjs` computes from each page's inline scripts
cannot be a static rule; either emit it as a `<meta http-equiv="Content-Security-Policy">` at build
time, or add a small edge function that reads the hash list the build writes. Check:
`curl -sI https://design.azion.run/ | grep -i -E 'content-security|nosniff|referrer'`.

## 6. Budgets and paid runs (owner)

- The paid usage-check run (M2.7, the AI build test on real agents) and the AI pull-request review
  budget.
- Upstream report: Vite 8 / rolldown keeps the finished client build alive through a logger callback
  (about 1.2 GB during `build:docs`, ROADMAP 2.25).

## 7. After 6.0 is live

- Clean `azioncorp/azion-ai-toolkit` (the design content now owned by Azion UI; prepare the branch
  and diff, open the PR only after the owner's OK).
- The UXE manager names the design team's GitHub handle; add it to `CODEOWNERS` for the specs,
  examples and visual baselines.
