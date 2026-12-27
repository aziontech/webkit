# Release runbook: Azion UI 6.0

Status: **open** (owner, 2026-12-16). This is the one ordered list of what a person must configure,
approve or do for the 6.0 launch. Everything engineering can do on `feat/webkit-ai-ready` is done
or in progress there; what is left needs an account, a repository setting, an approval or a third
party. Each step names who does it, where, and how to check that it is done.

**The agents do not merge to `main`, do not publish to npm and do not merge the
`azion-ai-toolkit` pull request.** Those steps are the owner's. An agent may prepare them (bring the
branch up to date, run the checks, draft the pull request body, prepare the toolkit branch), and
then stops.

Sources: `ROADMAP.md` ("Plan to launch" step 4, items L.1 to L.7, rows 1.8, 2.5, 2.10, 2.19, 2.21,
2.23 and 2.24, M2.11 and M2.13), [`CI.md`](./CI.md) § 7, the publish workflows in `.github/workflows/`, and the
owner decisions of 2026-12-16 in [`DECISIONS.md`](./DECISIONS.md) (OD-1216). This runbook replaces
the order of [`LAUNCH_OPS.md`](./LAUNCH_OPS.md), which keeps the hosting details it links.

## The order at a glance

1. Repository settings (L.1)
2. Secrets and npm rights (L.2)
3. Security Office (2.10)
4. Security headers on the hosted sites (2.19, 2.21)
5. Single sign-on for the team-only templates (2.23)
6. Preview components and blocks: promote or keep (before the merge)
7. Bring the branch up to date with `main`, CI green (L.3)
8. The full cross-browser and visual run (the last step before the merge)
9. Approve and squash-merge #1170 (L.4)
10. The Release PR and the first publish (L.5)
11. Docs site and demos online at `design.azion.run` (2.5, L.6)
12. Verify as a new user (L.6)
13. After the launch (L.7)

Steps 1 to 6 can run in any order and at the same time. Steps 7 to 12 run in order.

## 1. Repository settings (L.1)

Who: a repository admin of `aziontech/webkit`. Where: GitHub, Settings of the repository.

1. Turn on **private vulnerability reporting** (Settings, Advanced Security; audit-6 A6-296).
   Check: `gh api repos/aziontech/webkit/private-vulnerability-reporting` answers
   `{"enabled":true}`.
2. Turn on **Dependabot alerts** and **Dependabot security updates**, so `.github/dependabot.yml`
   can open its security pull requests. Check: `gh api -i repos/aziontech/webkit/vulnerability-alerts`
   answers `204`.
3. Make sure **code scanning accepts uploaded SARIF**. CodeQL default setup stays off; Semgrep,
   osv-scanner and Gitleaks upload from `security-main.yml`. Check: after the first run on `main`,
   `gh api repos/aziontech/webkit/code-scanning/analyses` lists the three tools.
4. Set the **required checks** of the `main` ruleset:
   - `Governance Gate` (the last job of `governance.yml`; the security scan of `security.yml` feeds
     it, so it needs no check of its own);
   - `OSSF Scorecard` (`ossf-scorecard.yml`, blocks below 8);
   - no browser job of its own: `cross-browser.yml` runs whole every night (`nightly.yml`), and a
     failed night blocks the release, not the pull request (TST-1, which replaces row 2.24).
     Devices are covered by emulators only (OD-1204-2), so the night is the whole device gate.

   Both are already required (read 2026-12-27). Keep them reported by the `pull_request` run, the
   only run `governance.yml` has. The rulesets also ask for verified signatures, linear history, an
   up-to-date branch and two approvals with a code-owner review. Check:
   `gh api repos/aziontech/webkit/rules/branches/main` lists the rules that apply to `main`, these two
   checks and `required_signatures` included.

5. Create the **`npm` environment** (audit-6 A6-295) with required reviewers and a deployment policy
   limited to `main` and the `v*` tags. `release-package.yml` runs in it, so every publish waits for
   a reviewer. Check: `gh api repos/aziontech/webkit/environments` lists `npm` with its reviewers.
6. Add a **tag ruleset** so only release-please and admins can create, move or delete the `v*`
   tags. Check: `gh api 'repos/aziontech/webkit/rulesets?targets=tag'` lists one ruleset for
   `refs/tags/v*`.
7. Turn on **Allow auto-merge** (Settings, General), so `sync-base.yml` can merge its own pull
   request once the checks pass (SRC-1). Check:
   `gh api repos/aziontech/webkit --jq .allow_auto_merge` answers `true`.
8. Optional: turn on a **merge queue** for `main` (SRC-1). `governance.yml` has no `merge_group`
   trigger today, so engineering adds it first, or the queue waits for checks that never run.

## 2. Secrets and npm rights (L.2)

Who: a repository admin for the secrets; an owner of the `@aziontech` npm scope for npm. Names
only here; never paste a value into an issue, a pull request or a chat.

1. Repository secrets:
   - `AZION_PERSONAL_TOKEN`: a personal token of the Azion account that owns the docs workload
     (`azion-design-docs`). `deploy-docs.yml` and `deploy-icons-gallery.yml` use it on every push
     to `main`. Check: the `Deploy docs` run on `main` is green.
   - `ANTHROPIC_API_KEY`: for the manual `usage-check.yml` (the AI build test),
     `component-new.yml` and `release-notes.yml`, which writes the release notes of each
     version on Product UI › Releases (OD-1217-11). Not needed to merge or publish; without it
     the release-notes run after each release fails and the page shows no notes. Needed for the
     check in step 12. Check: after a release, the `Release notes` run is green and opened a
     pull request titled `docs(ui): release notes for <version>`. That pull request is opened
     with the workflow token, so GitHub starts no checks on it: close and reopen it (or push an
     edit) to run them, read the notes, and merge.
2. The **sync-base GitHub App** (SRC-1), needed before the merge: after it, `sync-base.yml`
   regenerates the derived files on `main` after every merge, and it needs the App to open that pull
   request with a signed commit and auto-merge. An organization admin creates the App
   with the repository permissions Contents and Pull requests (read and write) and installs it on
   `aziontech/webkit` only. A repository admin then adds two secrets:
   - `SYNC_BASE_APP_ID`: the App's Client ID;
   - `SYNC_BASE_APP_PRIVATE_KEY`: the App's private key.

   Without them the workflow opens an issue with the patch instead of a pull request. Check:
   `gh api repos/aziontech/webkit/actions/secrets --jq '.secrets[].name'` lists both names.

3. npm publishes with **trusted publishing** (OpenID Connect from GitHub Actions, provenance on),
   so there is no npm token secret. A scope owner sets a trusted publisher on each of the four
   packages: repository `aziontech/webkit`, the workflow file (`publish-ui.yml`,
   `publish-theme.yml`, `publish-icons.yml`, `publish-ui-mcp.yml`) and the environment `npm`.
4. **`@aziontech/ui` and `@aziontech/ui-mcp` are new names.** The scope owner confirms who owns the
   `@aziontech` scope, creates the two packages (or confirms the first publish from the workflow
   may create them) and sets their trusted publishers. Check: `npm access list packages @aziontech`
   shows both names, and each package's settings page on npmjs.com shows its trusted publisher.

## 3. Security Office (2.10)

Who: the Azion Security Office, asked by the owner. Resolved (owner, 2026-12-16): the
confirmations of [`CI.md`](./CI.md) § 7 are settled, so nothing blocks the merge here. Two dated
points stay on the calendar:

1. After the merge, run the Azion compliance checker (`aziontech/azion-action-compliance`) on
   `main` again. Check: the report is compliant, with only the waiver below.
2. The old-tags waiver in `.azion-compliance.yml` ends on 2027-05-31.

## 4. Security headers on the hosted sites (2.19, 2.21)

Who: the person who runs the Azion workloads (the owner today). Where: the response rules (or an
edge function) of each workload in Azion Console. Audits A5P3-L12-12 and A6-299 asked for the
headers the repository's own servers already send (`apps/docs/scripts/serve.mjs`, the demos
server; listed in `apps/docs/README.md` and `apps/demos/README.md`).

**Done:** the docs workload sends the three static headers below on every response, the demos under
`/demos/` included, from the `Security Headers` response rule of `apps/docs/azion.config.cjs`.
**Left:** the same three on the icons gallery workload, the per-page `script-src`, and `/.vite/`.

On every response of the docs site, the demos and the icons gallery:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'`

On each HTML page, the same `Content-Security-Policy` also carries `script-src 'self'` plus the
`'sha256-…'` hash of each inline script of that page, and `worker-src 'self' blob:`. No
`'unsafe-inline'` and no `default-src`. A static rule cannot hold a per-page hash: emit the policy
as a `<meta http-equiv="Content-Security-Policy">` at build time, or add a small edge function that
reads the hash list the build writes. The demos have their own inline theme script, so their pages
need its hash, not the docs hashes.

The hosts must not serve `/.vite/`.

Check, for each host:
`curl -sI https://design.azion.run/ | grep -i -E 'content-security|nosniff|referrer'`, then the
same for `/demos/` and the icons gallery, and `curl -sI https://design.azion.run/.vite/` answers
`404`.

## 5. Single sign-on for the team-only templates (2.23)

Who: Azion Corporate IT creates the app; the owner requests it and passes the details to
engineering. Where: JumpCloud.

1. Request a **JumpCloud OIDC application** for the docs site, the same setup as
   `azioncorp/azion-intranet-v2`: redirect URI `https://<docs host>/oauth/callback` (one per host:
   `design.azion.run` and later `design.azion.com`).
2. Hand engineering the issuer URL, the client ID, the allowed email domains, the claims the site
   reads and the sign-out URL. The client secret goes into the workload's secret store, never the
   repository.
3. Engineering then builds the gate: an edge function for `/oauth/*` and a firewall function in
   front of the cache that also covers the `/_app/` Markdown chunks.

Until the gate exists, the slide decks, documents, spreadsheets and their master files are not
deployed (TPL-1, TPL-2). Check: a signed-out request to a template page redirects to JumpCloud, and
a signed-in Azion account sees the page.

## 6. Preview components and blocks: promote or keep

Who: the owner, with a design review. When: before the merge (step 9).

Every component and block marked `stability: preview` gets a decision: promote it to GA with its
own `feat(ui): promote <Name> to GA` pull request, or keep it as preview in 6.0 (its API may still
change in a minor release). The four preview blocks of F12-OC-1 (`view/view-revocation-lists`,
`detail/detail-environment`, `view/view-connectors`, `view/view-custom-pages`) are in this list.
Check: `grep -rl 'stability: preview' .specs packages/ui/blocks` lists only the parts the owner
chose to keep as preview.

## 7. Bring the branch up to date with `main`, CI green (L.3)

Who: engineering (an agent may do it). Where: `feat/webkit-ai-ready` and PR #1170.

1. Merge `origin/main` into `feat/webkit-ai-ready` (the one branch that takes merges from `main`;
   every other branch rebases). In a conflict the branch's version wins; from
   `main` take only a fix the branch lacks, rewritten to 6.0 (M2.11).
2. `main` released 5.14.0 after the branch was cut (#1222): move `last-release-sha` in
   `release-please-config.json` to the last 5.x release commit of `main`, so the first shared
   changelog starts there.
3. Regenerate the visual baselines in the Playwright image (`/baselines-regenerate`) and commit
   them.
4. Change `DEPLOY_BRANCH` in `apps/docs/scripts/lib/deploy-guard.mjs` to `main`, as the last code
   change before the merge. Without it every docs deploy after the merge is refused; with it, no
   deploy runs from the branch any more. Check:
   `grep DEPLOY_BRANCH apps/docs/scripts/lib/deploy-guard.mjs` prints `'main'`.
5. **Sign the commits.** Most commits of the branch are unsigned, and `main` requires verified
   signatures. GitHub signs the squash commit, but a pull request that holds unsigned commits stays
   blocked ([`git-workflow`](../rules/git-workflow.md#signed-commits), F16-17). Someone with a signing
   key rewrites them as [`CONTRIBUTING.md`](../../CONTRIBUTING.md#signed-commits) describes and
   force-pushes. The branch holds thousands of commits and merges, so the owner may prefer one signed
   commit with the same files on top of `main`: the squash merge gives `main` the same result. Do it
   before step 8, because it makes a new head commit and dismisses approvals. Check: this prints `0`:

   ```bash
   git rev-list origin/main..origin/feat/webkit-ai-ready |
     while read -r c; do git cat-file commit "$c" | grep -q '^gpgsig' || echo "$c"; done | wc -l
   ```

6. Take PR #1170 out of draft.

Check: `gh pr view 1170 --json mergeable,mergeStateStatus` answers `MERGEABLE` and the checks of
the head commit are green, `Governance Gate` and `OSSF Scorecard` included.

## 8. The full cross-browser and visual run

Who: engineering runs it; the owner reads the result. When: last, right before the merge, on the
exact head that will merge.

Run `cross-browser.yml` (the component suite on Firefox and the Safari engine, the page suite on the
eight profiles) and the styled visual suite (`apps/visual`) on the final head, in CI or with the
local cross-browser command that mirrors it (roadmap 1.8). Check: every job is green on that head
commit, and nothing lands on the branch after it. A later commit means running it again.

## 9. Approve and squash-merge #1170 (L.4)

Who: two code owners approve; the owner merges. Where: PR #1170 on GitHub.

1. Title: `feat(ui)!: Azion UI 6.0`. The `!` is what makes release-please cut the major. GitHub
   signs the squash commit; the commits of the branch are signed in step 7.
2. Body: the `Budget-raise:` lines of
   [`packages/ui/docs/reviews/size-budgets-v6.md`](../../packages/ui/docs/reviews/size-budgets-v6.md),
   as the bundle budget rule asks. The file is over 1 MB and GitHub caps a pull
   request body at 65,536 characters, so paste what fits and link the file for the rest:
   `check-size-ratchet.mjs` reads the file as well as the body, so the check passes either way.
   Keep the "Site JSON changes" text and the link to `MIGRATION_V6.md`.
3. Squash-merge.
4. Delete `feat/webkit-ai-ready` on GitHub. A squash leaves the branch unmerged for git, so
   `base-ref.mjs` keeps naming it as the base until it is gone. Check, after `git fetch --prune`:
   `node packages/ui/scripts/lib/base-ref.mjs` prints `main`.

Check: `main` has one new commit titled `feat(ui)!: Azion UI 6.0`, release-please opens or
updates its Release PR within minutes, and the `Sync the base branch` run on `main` is green.

## 10. The Release PR and the first publish (L.5)

Who: the owner, and the `npm` environment reviewers. **This cannot be undone**: a published npm
version can be deprecated but never reused.

1. Read the Release PR: one version for the four packages, one root `CHANGELOG.md`. Expected:
   6.0.0 for all four, `@aziontech/icons` included (CMP-4). A different number means a commit type is
   wrong; stop and fix it.
2. Merge the Release PR. release-please creates the `v6.0.0` tag and the GitHub Release, then
   dispatches the four publish workflows.
3. Approve the four `npm` environment deployments. Each run builds from the tag, writes the SBOM,
   stops on a high or critical vulnerability (Grype), signs the tarball (Cosign) and publishes it
   with provenance.

Check: `npm view @aziontech/ui@6.0.0 version`, and the same for the other three packages, answer
`6.0.0`; the GitHub Release carries the SBOMs, signature bundles and `SHA256SUMS`.

## 11. Docs site and demos online at `design.azion.run` (2.5, L.6)

Who: CI deploys; the owner points the domain. Where: `deploy-docs.yml`, Azion Console, the
`azion.com` DNS zone.

1. The push to `main` runs `deploy-docs.yml` (needs `AZION_PERSONAL_TOKEN`, step 2, and
   `DEPLOY_BRANCH` set to `main`, step 7). The demos ship
   inside the docs workload at `/demos/`; the icons gallery deploys from
   `deploy-icons-gallery.yml`.
2. `https://design.azion.run` is the canonical host (decision LEAN-6): the package Markdown, the
   MCP server and `llms.txt` link it from one constant (`SITE_URL` in
   `packages/ui/scripts/build-llms.mjs` and the MCP server). If the owner later points
   `design.azion.com` at the `azion-design-docs` workload (row 2.5), change that constant in the
   same PR. The fonts ship inside `@aziontech/theme`; nothing to host.

Check: `https://design.azion.run/` shows 6.0, `https://design.azion.run/demos/` lists the demos,
and the agent Markdown answers at the root, with no `/llms/` prefix (decision LEAN-5):
`curl -sf https://design.azion.run/llms.txt`, `/components/button.md`, `/components/button.json`
and `/catalog.json` answer `200`.

## 12. Verify as a new user (L.6)

Who: the owner, or an agent on the owner's request. Where: a clean folder, outside the repository.

1. `npm create vite@latest app -- --template vue-ts`, then in `app`:
   `npx @aziontech/ui init`. Check: it writes the agent files and the stylesheet, and the app builds.
2. Start the MCP server: `npx @aziontech/ui-mcp`. Check: it starts and lists its tools to an MCP
   client.
3. `npx @aziontech/ui doctor`. Check: no FAIL.
4. Run the AI build test on the published packages (`usage-check.yml`, or
   `node scripts/check-usage.mjs --task <id>` per task). Check: every task passes.
5. Announce `MIGRATION_V6.md` and `npx @aziontech/ui migrate v6`, and deprecate the old
   `@aziontech/webkit` package on npm with a pointer to `@aziontech/ui`.

## 13. After the launch (L.7)

- **`azioncorp/azion-ai-toolkit` cleanup.** An agent prepares the branch and the pull request that
  remove the design content Azion UI now owns (list in ROADMAP M2.13). The owner merges it, and
  only for the 6.0 release.
- The console migration (M2.10 row 1) and the marketing site migration (M2.8).
- Delete `last-release-sha` from `release-please-config.json` once the `v6.0.0` tag exists.
- Remove the `push` trigger on the `nightly` branch from `nightly.yml`, and stop the server job that
  moves that branch: from `main`, GitHub runs the schedule itself.
- The UXE manager names the design team's GitHub handle; add it to `CODEOWNERS` for the specs,
  examples and visual baselines.

## Do and Don't

- **Do:** record each finished step with its date in `ROADMAP.md` ("Plan to launch" step 4) and,
  when it settles a decision, in `DECISIONS.md`.
- **Don't:** let an agent merge to `main`, publish to npm, or merge the `azion-ai-toolkit` pull
  request. Those three steps wait for the owner every time.
