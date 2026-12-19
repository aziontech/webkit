# Rule: git workflow — branches and PRs always via `/branch-create` and `/pr-open`

When the user asks to **create a branch** or **open/make a PR** (in any phrasing, slash command, or natural language: "open a PR", "send it to a PR", "create a branch for this"), follow the canonical flows. **Do not improvise** the git/PR steps.

| User intent             | Flow to follow                                   |
| ----------------------- | ------------------------------------------------ |
| Create a new branch     | [`/branch-create`](../commands/branch-create.md) |
| Commit + push + open PR | [`/pr-open`](../commands/pr-open.md)             |

These commands are the **source of truth** for the process. This rule exists only to ensure they are triggered even when the user does not type the slash explicitly.

## Conventions (already embedded in the flows — repeated here because they are non-negotiable)

- **Always start from the base branch.** The branch comes off `origin/<base branch>` and the PR targets it. Print it with `node packages/ui/scripts/lib/base-ref.mjs` (today `feat/webkit-ai-ready`, `main` after 6.0).
- **Rebase, never merge the base in.** Update the branch with `git rebase origin/<base branch>`. On a conflict in a generated file, take the base version and do not regenerate it on the branch.
- **The branch carries only hand-written source.** A component or block branch commits its spec, its folder, its examples, its test, its locale keys, and for a new component its exports entry, its own `.size-limit.json` entry and its own baselines. Derived files (`catalog.json`, `catalog/`, `llms/`, demo copies, `azion-ui.sources.css`, `*-baseline.json`, `api-snapshot.json`) and global ratchets (other entries' budgets, `size-budgets-v6.md`, `MAX_ASSERTIONS`) are settled once, after merge, on the base by `pnpm sync:base` (decision SRC-1). `check:change-scope` reports a branch that commits them.
- **Branch name:** kebab-case `<type>/<ISSUE>-<slug>` (or `<type>/<slug>` without an issue). `type` comes from the same Conventional Commits enum ([`CONTRIBUTING.md`](../../CONTRIBUTING.md) § Commit convention / [`commitlint.config.js`](../../commitlint.config.js)). That enum must match the release-please mapping (only `feat`/`fix`/breaking release); see [`release-types.md`](./release-types.md).
- **Commit:** Conventional Commits, commitlint-valid header. **Never** add `Co-Authored-By` or an attribution footer ("Generated with Claude"). **Never** `--no-verify` to skip commitlint.
- **Every commit is signed** and lands **verified**; see [Signed commits](#signed-commits) below.
- **Commit/push only as part of `/pr-open`**: running the command is the authorization. Do not commit unrelated changes.
- **Owner decisions go in the register.** A change whose subject is an owner decision adds or updates its row in [`contributing/docs/DECISIONS.md`](../docs/DECISIONS.md) (date, decision, status, where it lives) in the same change, so no decision lives only in a chat. A component or block PR does not edit `DECISIONS.md` or `ROADMAP.md` otherwise; the integrator records what it needs after merge.
- **Shared docs/rules in a separate PR from code.** If the diff mixes code with `contributing/rules/*`, `contributing/skills/*`, `.specs/_template.md`, etc., split them into another PR. A component's own `.specs/<name>.md` stays with the component.

## Signed commits

Every commit that reaches `main` carries a **verified signature**. This is enforced server-side by the `main` ruleset (`Protected branchs` → `required_signatures`), which is why an unsigned commit surfaces as an unmergeable PR with **every check green and no failing gate to point at**; the only symptom is a blocked merge state.

A signature is part of the commit object, and signing is configured per machine. So:

- **Closing and reopening the PR does not help**, and neither does opening a new PR from the same commits, or re-pushing them under a different author. The commit has to be rewritten (`--amend` / `rebase --exec`, then `--force-with-lease`).
- **Fixing one PR does not fix the next one.** Each contributor configures signing once on each machine they commit from.
- **Commits GitHub itself creates are already signed** with its own key (web-UI edits, the **Update branch** button, the squash commit on merge), so only locally-authored commits need the setup.
- **Rewriting to sign dismisses existing approvals** (`dismiss_stale_reviews_on_push`); expect to request review again.

Setup and recovery steps: [`CONTRIBUTING.md`](../../CONTRIBUTING.md) § Signed commits.

## What not to do

- Don't run `git checkout -b`, `git commit`, `git push`, or `gh pr create` "by hand" outside these flows when the request is to create a branch / open a PR.
- Don't open a PR directly from `main` or the base branch; feature branches are still required.
- Don't cut a component branch from `main` while the base branch is another one, and don't merge the base into your branch.
- Don't commit derived files or edit global ratchets on a component branch (no `--update` or `--prune` on a ratchet, no other entry's budget, no `MAX_ASSERTIONS`); `pnpm sync:base` settles them after merge.
- Don't mark a change as breaking without confirming with the user first.
- Don't try to work around an unsigned commit by reopening the PR, re-authoring it, or merging via the web UI as the PR author. Sign the commit instead.
- Don't reach for `--no-verify` when a signature is missing; it skips commitlint and produces no signature.
