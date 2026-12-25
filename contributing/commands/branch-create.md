---
description: Create a new working branch from the base branch (`node packages/ui/scripts/lib/base-ref.mjs` prints it). Infers the branch type from the diff and prompts for the related issue (optional).
argument-hint: [short description] [ENG-1234]
---

Part of [Build a component or a block](../docs/BUILD_GUIDE.md), step 1 (request): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

You are running `/branch-create`. Cut a fresh branch off the latest base branch, named from the change **type** + related **issue** + a short **slug**.

**User input:** $ARGUMENTS

## Source of truth

- Allowed types and the type→version-bump mapping: [`CONTRIBUTING.md`](../../CONTRIBUTING.md) § Commit convention and [`commitlint.config.js`](../../commitlint.config.js).

## Steps

1. **Sync.** Run `git fetch origin --prune`, then `BASE=$(node packages/ui/scripts/lib/base-ref.mjs)`: the base branch (today `feat/webkit-ai-ready`, `main` after 6.0).
2. **Read the change (if any).** If the working tree already has changes, run `git status` and `git diff` and use them to infer the branch `type` and a slug. If the tree is clean, derive both from `$ARGUMENTS` (ask for a 2–4 word description if none was given).
3. **Type.** Pick from the same enum the repo's commit convention uses: `feat` (default — new component/prop/event/export), `fix`, `chore`, `docs`, `style`, `refactor`, `perf`, `test`, `ci`, `revert`. Only `feat` / `fix` (or a breaking `!`) actually release (see [`release-types.md`](../rules/release-types.md)). A change to the public API is never `fix`: a new component, block or optional prop, event or slot is `feat`.
4. **Related issue (optional).** Ask: "Which issue does this relate to? (`ENG-1234`, or leave blank if none)". A blank answer is fine — treat it as no issue (no tag anywhere; never `[NO-ISSUE]`). Do not block on it.
5. **Create.**
   - With an issue: `git checkout -b <type>/<ISSUE>-<slug> origin/$BASE`
   - Without: `git checkout -b <type>/<slug> origin/$BASE`

   If uncommitted changes would block the checkout, **stop** and tell the user to commit or stash first — never discard their work.

6. **Confirm.** Report the new branch name and that it is based on `origin/<base branch>`.

## Rules

- Always base on `origin/<base branch>`, printed by `node packages/ui/scripts/lib/base-ref.mjs`. Never cut a component branch from `main` while the base is another branch.
- Keep the branch current with `git rebase origin/<base branch>`, never by merging the base into the branch. A conflict in a generated file (`catalog.json`, `catalog/`, `llms/`, a `*-baseline.json`): take the base version and do not regenerate it on the branch; `pnpm sync:base` settles it after merge.
- Branch name: lowercase kebab-case — `<type>/<ISSUE>-<slug>` (or `<type>/<slug>` when there is no issue). Example: `feat/ENG-46315-toast`.
- Do not push or open a PR here — that is `/pr-open`'s job.
