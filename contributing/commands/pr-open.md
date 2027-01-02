---
description: Open a PR to the base branch (`node packages/ui/scripts/lib/base-ref.mjs` prints it). Analyzes the diff to pick the Conventional Commit type/scope (drives the release-please bump), prompts for the related issue (optional), commits by context, pushes, and opens the PR.
argument-hint: [PR title or focus]
---

Part of [Build a component or a block](../docs/BUILD_GUIDE.md), step 11 (pull request): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

You are running `/pr-open`. Land the current working changes as a pull request against the base branch (print it with `node packages/ui/scripts/lib/base-ref.mjs`; today `feat/webkit-ai-ready`, `main` after 6.0), following the repo's commit + versioning conventions end to end.

**User input:** $ARGUMENTS

## Source of truth

- Commit format and type→release mapping: [`CONTRIBUTING.md`](../../CONTRIBUTING.md) § Commit convention, [`commitlint.config.js`](../../commitlint.config.js), and [`release-types.md`](../rules/release-types.md).
- Release automation: [`release-please-config.json`](../../release-please-config.json) — merges to `main` update the pending Release PR; merging the Release PR cuts the version. Stock release-please: only `feat` / `fix` / breaking release.

## Steps

### 0. Preflight

- Run `git fetch origin --prune`, `BASE=$(node packages/ui/scripts/lib/base-ref.mjs)` and `git status`. If there is nothing to commit and nothing unpushed → tell the user there is nothing to open a PR for, and stop.

### 1. Analyze the diff (drives the version bump)

Run `git diff` (staged + unstaged) and determine, from the change itself:

- **type** → `feat` (new component / prop / event / slot / public export), `fix` (bug, a11y, visual regression — anything that must ship), `refactor`, `perf`, `docs`, `style`, `chore`, `test`, `ci`, `revert`. Release effect (release-please): `feat`→minor; `fix`→patch; breaking→major; **every other type → no release on its own** (urgent production fixes are `fix` — there is no `hotfix` type).
- **scope** → the package without its namespace (`ui`, `theme`, `icons`), inferred from the changed paths.
- **breaking?** → a removed or renamed public prop, event, slot, value or export, a changed type, default or payload, or a new required prop, on a **GA** part ⇒ major. Mark it with `!` and a `BREAKING CHANGE:` footer, ship the migration entry (a codemod entry in `packages/ui/src/cli/migrations/`, or a line in `packages/ui/MIGRATION_V<N>.md`), and prefer a deprecation cycle. **Confirm with the user before marking a change breaking.**

#### Release rules (pick the type honestly)

The PR title is the commit release-please reads, so its type is the release:

- `fix(ui): …` is a **patch**: a bug fix that leaves the public API as it is. A `fix` must not change the API; `check:api-diff` fails a `fix` whose diff changes a prop, event, slot, model, part or export.
- `feat(ui): …` is a **minor**: a new component or block (it ships as preview), or a new optional prop, event or slot on an existing component.
- A breaking change to a **GA** part is a **major**: `!` in the title (`feat(ui)!: …`) and the migration entry. `check:api-diff` fails a breaking change without `!`.
- A **preview** part (`stability: preview`) may still change its API in a minor (`feat`), with the change named in the commit body and no `!` ([`deprecation.md`](../rules/deprecation.md) § Preview parts).
- `docs(ui): …` or `test(ui): …` releases **nothing**: a change to examples, docs or tests only. Examples ship in the package but are documentation, so an example-only diff is `docs(ui)` and a test-only diff is `test(ui)`; a diff that also changes the component's code is `fix` or `feat`.

When the diff changes the API, the type is `feat` (or `!` for a breaking change to a GA part), never `fix`.

### 1b. Version gate — before any commit or PR

State the bump the change will produce for each touched package (`major` / `minor` / `patch` / `none`), derived from step 1 plus any commit already on the branch (`git log origin/$BASE..HEAD` — a `!` or `BREAKING CHANGE:` anywhere in the branch makes the squash-merged PR a major).

- **`major`:** stop. Ask the user explicitly: "This will release a **major** of `@aziontech/<scope>` (`<current>` → `<next>`). Is that what you want?" Do not commit, push, or open the PR until they answer yes. If they say no, drop the `!`/footer and re-derive the type, or split the breaking part into its own PR the user chooses to open.
- **`minor` / `patch` / `none`:** state it and continue; the plan in step 5 shows it again.

Never infer consent to a major from the task itself — a request to "remove the deprecated prop" still gets the question.

If the diff spans multiple packages, prefer **one commit per scope** (CONTRIBUTING: "one package per commit when possible").

### 2. Related issue (optional)

- Ask: "Which issue does this relate to? (`ENG-1234`, or leave blank if none)". With an issue, the tag goes **in the subject, after the colon** (`fix(ui): [ENG-1234] …`) — never before the type. **No issue → no tag** — never write `[NO-ISSUE]` (dead characters; commitlint rejects it).

### 3. Ensure a feature branch on the base

- If on `main` or on the base branch itself (or on a branch not cut from `origin/$BASE`), run the `/branch-create` flow (`contributing/commands/branch-create.md`) (type from step 1, issue from step 2), carrying the working changes over.
- **Never** open a PR directly from `main` or from the base branch.
- Bring the branch up to date with `git rebase origin/$BASE`, never by merging the base into it. On a conflict in a generated file (`catalog.json`, `catalog/`, `llms/`, a `*-baseline.json`), take the base version and do not regenerate it; `pnpm sync:base` settles it after merge.

### 4. Commit by context

- **Source only.** A component or block PR commits only its spec, its component or block folder, its examples, its test, its locale keys, and for a new component its exports entry, its own `.size-limit.json` entry and its own visual baselines. Unstage any derived or ratchet file (`catalog.json`, `catalog/`, `llms/`, demo copies, `apps/demos/azion-ui.blocks.json`, `azion-ui.sources.css`, `*-baseline.json`, `api-snapshot.json`, other entries' budgets, `size-budgets-v6.md`, `MAX_ASSERTIONS`, `DECISIONS.md`, `ROADMAP.md`, other components' baselines): `pnpm sync:base` settles them on the base after merge.
- **Split shared docs/rules from code.** If the diff mixes code with shared docs/rules/templates (`contributing/rules/*`, `contributing/skills/*`, `.specs/_template.md`, …), tell the user those belong in a **separate PR** and offer to split them out. A component's own new `.specs/<name>.md` stays with the component.
- Header (commitlint-valid, ≤100 chars): `<type>(<scope>): [<ISSUE>] <subject>` — the `[<ISSUE>]` tag only when an issue exists; with none, plain `<type>(<scope>): <subject>`.
  - Breaking: `<type>(<scope>)!: [<ISSUE>] <subject>` plus a `BREAKING CHANGE: <what + migration>` footer.
  - The header **starts with the bare type**. A leading ticket tag (`[ENG-1234] fix: …`) is unparseable by release-please — the merge would release **nothing** — and commitlint now rejects it (as it rejects `[NO-ISSUE]` anywhere).
- **Never** add a `Co-Authored-By` trailer or any "Generated with Claude" / attribution footer.
- Let the hooks run — `commit-msg` runs commitlint and the header must pass. **Do not** use `--no-verify` to skip commitlint. If `pre-commit` (lint-staged) fails for an environmental reason, report it and ask the user before retrying.

### 4b. Release note

- A `feat`, a `fix` or a breaking change that touches what a published package ships adds one file,
  `release-notes/<short-name>.md` ([format](../../release-notes/README.md)): what changed, who it
  affects and what to do, in words for a person who uses the package.
- When nobody can notice the change, write `Release-note: none, <reason>` in the commit message or in the PR body instead. A breaking change always has a note.
- `pnpm --filter @aziontech/ui check:release-note` checks it (the `release-note` gate, also in the pull request run).

### 5. Show the plan and confirm

- Show the planned commit header(s), the implied version bump (minor/patch/major/none), and the target base (`$BASE`). Before pushing, `pnpm --filter @aziontech/ui gates -- --profile branch` passes (the pre-push hook runs it; derived gates there only warn, and it also runs the browser tests of the components and blocks the branch touched), `pnpm --filter @aziontech/ui check:change-scope` reports no derived file and no spread over other components, and the `ui-craft` review (`contributing/skills/ui-craft/SKILL.md`) passes for a component or block change. Confirm with the user before pushing. A `major` here must already have been confirmed in step 1b — if it was not, go back and ask.

### 6. Push and open the PR

- `git push -u origin <branch>`.
- If a PR already exists for the branch, update it; otherwise `gh pr create --base $BASE --head <branch>`.
- **Title:** the conventional commit header (normalize `$ARGUMENTS` into that form when given). Merges are **squash merges**, so the PR title is the commit release-please parses — it must **start with the bare type**, with the ticket tag after the colon only when an issue exists (`<type>(<scope>): [<ISSUE>] <subject>`), and put `!` in the title for a breaking change.
- **Body — fixed structure.** These sections, in this order (the same skeleton as [`pull_request_template.md`](../../.github/pull_request_template.md)). A component or block PR from the AI flow (`/component-new`, `/block-new`) also fills the template's AI-flow sections (request and spec, gates, `ui-craft` review, usage check, screenshots):

  ```md
  ## Summary
  - <1–3 bullets: what changed and why>

  ## How to test
  1. <numbered, concrete steps to verify THIS PR: the command to run (`pnpm dev:docs`, `pnpm dev:demos`, `pnpm test:ui`, `pnpm test:visual`, …), where to look (docs page / demo route / component), and the expected result>

  ## Notes
  - <breaking change (what + migration), new dependency, related issue, `Budget-raise:` line for this component's own entry — `None` when there is nothing>

  ## Release note
  - <the file added in `release-notes/`, or `Release-note: none, <reason>`; `None` for a docs, test, ci or chore PR>

  ## Pre-existing failures (not fixed here)
  - <each gate or test that fails on the merge base too, with the command; `None` when there is nothing>
  ```

  Keep the sections terse: Summary never restates the diff (max 3 bullets); "How to test" is the minimum end-to-end path a reviewer can follow, each step with its expected result; no intro prose. No Figma links, no attribution footer.

- Report the PR URL.

## Rules

- The base branch is the one `node packages/ui/scripts/lib/base-ref.mjs` prints; never `main` while it prints another branch.
- A gate that fails on the merge base too is not fixed here: list it under "Pre-existing failures (not fixed here)".
- A major bump is never decided by the command. Every commit and PR passes the version gate (step 1b); a `major` needs the user's explicit yes first.
- Commit and push only as part of this command (running it is the authorization). Do not commit unrelated changes.
- Keep imports/exports in the public flat form per [`contributing/rules/imports.md`](../rules/imports.md) when the diff touches `package.json#exports` or examples.
