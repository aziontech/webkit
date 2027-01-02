# Contributing to Azion UI

Thanks for working on Azion UI. This document covers how to propose changes that pass review and ship cleanly.

## Contribute with an AI agent

Hand this prompt to the agent that will do the work. It is the same prompt as the "Start
contributing" card on the docs home page, and it must stay identical to
`apps/docs/src/lib/role-prompts.ts` (a test compares them).

```text
I want to contribute to Azion UI.

1. Set up: clone `https://github.com/aziontech/webkit` and run `pnpm install`, which turns on the commit and push checks. Start every branch from the base branch and target it with the PR: `node packages/ui/scripts/lib/base-ref.mjs` prints it (today `feat/webkit-ai-ready`, `main` after 6.0). Update the branch with `git rebase`, never by merging the base in.
2. Read before anything else, in this order: `AGENTS.md`, `contributing/AGENTS.md`, `contributing/rules/README.md` and `contributing/docs/BUILD_GUIDE.md`. Once you know the change, read every rule in `contributing/rules/` that applies to it.
3. Skills and agents are not optional. Whenever a step names a skill, open `contributing/skills/<name>/SKILL.md` and follow it yourself, even if your tool did not load it. When a step names an agent, use `contributing/agents/<name>.md` as that agent's brief. Never skip a step because a command did not trigger it.
4. Every change starts from a GitHub issue made with its template: New component, New block, New demo flow, Change a component or Visual bug.
5. Follow the flow for the kind of change:
   - New component: `contributing/commands/component-new.md`.
   - New block: `contributing/commands/block-new.md`.
   - Change or bug fix: the same flow from step 2 with the existing spec. Edit the spec first, as the "Change" section of `CONTRIBUTING.md` says (bump `spec_version`, recompute the checksum; only the sections you touch must meet today's template, and older gaps are listed in the PR, not fixed in it), then the code.
   - Demo flow (`apps/demos`): the "Demo flow" section of `contributing/docs/BUILD_GUIDE.md`. Pages are made only from block copies (`npx @aziontech/ui add <block> --dest src/blocks`); never edit a copy: change the block in `packages/ui/blocks/`, run `pnpm --filter @aziontech/ui build:catalog` and copy it again with `--force` (commit the copies, not the catalog). Add the route to `flows.json` and a task to `agent-tasks.json`. If no block draws what a page needs, build that block first with `block-new`.
6. Pick the release type honestly; the PR title is the commit release-please reads.
   - `fix(ui): …` is a patch: a bug fix that leaves the public API as it is.
   - `feat(ui): …` is a minor: a new component or block (it ships as preview), or a new optional prop, event or slot on an existing component.
   - A breaking change to a GA component (a removed or renamed prop, event, slot, value or export; a changed type, default or payload; a new required prop) is a major: put `!` in the title (`feat(ui)!: …`), ship the migration entry, and prefer a deprecation cycle. A preview component may still change its API in a minor.
   - `docs(ui): …` or `test(ui): …` releases nothing on its own: a change to examples, docs or tests only.
   - `check:api-diff` fails a `fix` that changes the API and a breaking change without `!`.
7. A component or block PR commits only hand-written source: the spec, the component or block folder, its examples, its test, its locale keys, and for a new component its exports entry, its own `.size-limit.json` entry and its own visual baselines. Never commit `catalog.json`, `catalog/`, `llms/`, demo copies, `*-baseline.json`, `api-snapshot.json`, another entry's budget, `MAX_ASSERTIONS` or another component's baselines, and never run `--update` or `--prune` on a ratchet: `pnpm sync:base` settles them on the base after merge.
8. Before the PR, all of these pass: `pnpm --filter @aziontech/ui gates -- --profile branch` (the pre-push hook runs it; derived gates there only warn); `pnpm --filter @aziontech/ui check:change-scope`; for a demo flow, `pnpm --filter @aziontech/ui check:demos`; the `ui-craft` review (`contributing/skills/ui-craft/SKILL.md`); and the usage check. If a gate also fails on the merge base, do not fix it: list it in the PR under "Pre-existing failures (not fixed here)".
9. Without Claude Code, run `node contributing/scripts/hooks-on-diff.mjs --base <the branch you started from>` after every write: it runs the same checks the Claude Code hooks run.
10. Open the PR with the `contributing/commands/pr-open.md` flow (signed commits). Never use `--no-verify`. If a gate your change broke fails and you cannot fix it, stop and tell me.
```

## Before you start

- Read the [README](./README.md) for repo layout and the consumer-facing API.
- Owner decisions are tracked in [`contributing/docs/DECISIONS.md`](./contributing/docs/DECISIONS.md), one row each with its status and where it lives; a change that records or implements one adds or updates its row in the same change.
- Skim [`contributing/rules/`](./contributing/rules/) — these are non-negotiable:
  - [`dependencies.md`](./contributing/rules/dependencies.md) — no external positioning or animation libs.
  - [`styling.md`](./contributing/rules/styling.md) — classes on the root, no JS class presets.
  - [`migration.md`](./contributing/rules/migration.md) — never inherit, always rewrite.
  - [`no-invention.md`](./contributing/rules/no-invention.md) — the spec is the contract.

## Where things live

Development material and the material Azion UI ships to apps never mix:

- **Ships to apps** (in the npm package): `packages/*`, plus the AI bundle at the root — `skills/`,
  `rules/` (`scope: general`), `agents/` (the app agents) and `fragments/` (the `AGENTS.md` block).
- **For Azion UI development only**: `contributing/` (agents, commands, hooks, contributor rules and skills
  such as the mandatory `ui-craft` review, and the process docs `PROCESS.md`,
  `CI.md` and `CODE_QUALITY.md`), `.specs/`,
  `apps/docs/` (docs site), `apps/demos/`, `apps/visual/` (styled visual suite), `lint-canaries/`
  and `.github/`.

Agents of any vendor start at the root [`AGENTS.md`](./AGENTS.md).

## Local setup

```bash
# Node >= 24, pnpm 12.x (corepack will install the pinned version)
pnpm install
pnpm build:icons   # once per fresh clone or worktree: the gates read the built icon CSS
pnpm dev:docs      # components, blocks, foundations from the files
pnpm dev:demos     # routed flows assembled from blocks
```

## Component lifecycle

Every Azion UI component goes through the same four stages: **Add**, **Change**, **Deprecate** and
**Remove**. Each stage has one path, and the machine gates make it the only path through CI. The
spec at `.specs/<name>.md` is the contract at every stage: it changes first, and the code follows.

### Add

An issue from **New component** or **New block** runs the eleven steps of
[Build a component or a block](./contributing/docs/BUILD_GUIDE.md): request, research and reuse,
spec, review, build, tests, examples, gates, `ui-craft` review, usage check and PR. Each step names
the gate that checks it and stops the run on failure. When the PR is built, the spec moves to
`implemented`. A new component or block ships as preview, and its PR title is `feat(ui): …` (a
minor).

An issue from **New demo flow** (a routed flow in `apps/demos`) runs the "Demo flow" section of
[Build a component or a block](./contributing/docs/BUILD_GUIDE.md). Its pages are made only from
block copies (`npx @aziontech/ui add <block> --dest src/blocks`). A copy is never edited: change the
block in `packages/ui/blocks/`, run `pnpm --filter @aziontech/ui build:catalog` and copy it again
with `--force` (commit the copies, not the catalog). The flow adds its route to `flows.json` and a task to `agent-tasks.json`, and
`pnpm --filter @aziontech/ui check:demos` passes before the PR. When no block draws what a page
needs, that block is built first with `/block-new`.

### Release type

The PR title is the commit release-please reads, so pick its type honestly:

- `fix(ui): …` is a **patch**: a bug fix that leaves the public API as it is. A fix must not
  change the API: `api-diff` fails a `fix` whose diff changes a prop, event, slot, model, part or
  export.
- `feat(ui): …` is a **minor**: a new component or block (it ships as preview), or a new optional
  prop, event or slot on an existing component.
- A breaking change to a **GA** part (a removed or renamed prop, event, slot, value or export; a
  changed type, default or payload; a new required prop) is a **major**: put `!` in the title
  (`feat(ui)!: …`), ship the migration entry, and prefer a deprecation cycle. `api-diff` fails a
  breaking change without `!`.
- A **preview** part may still change its API in a minor (see [Preview and GA](#preview-and-ga)).
- `docs(ui): …` or `test(ui): …` releases **nothing** on its own: a change to examples, docs or
  tests only. Examples ship in the package, but they are documentation, not API.

### Preview and GA

Every new component and block ships as **preview**; the owner marks it **GA** by hand. The field
is `stability`, separate from the spec `status` (which tracks the authoring pipeline):

| Where | Preview | GA |
| --- | --- | --- |
| Component: `.specs/<name>.md` | `stability: preview` | `stability: ga`, or no field |
| Block: `blocks/<id>/block.json` | `"stability": "preview"` | `"stability": "ga"`, or no field |

- **Preview**: the API (props, events, slots, models, parts, exports) may still change in a minor
  release. Name the change in the commit body; no `!`, no `BREAKING CHANGE:`, no codemod and no
  deprecation cycle. `api-diff` and `check:migrations` exempt the part. The catalog, the llms
  pages, the MCP (`stability: "preview"` with a note) and the docs site (a Preview tag) mark it, so
  agents and readers know the API is not frozen yet.
- **GA**: the API is frozen. Change it under [Change](#change) and remove it only through
  [Deprecate](#deprecate) and [Remove](#remove). Every part that existed before 2026-11-23 is GA.
- **Promote** a part with one PR titled `feat(ui): promote <Name> to GA`: set `stability: ga`
  in its spec (or block.json); `pnpm sync:base` rebuilds the catalog and llms pages after merge. Only the owner approves it.
  A part's sub-components follow their root.
- **Never demote** GA to preview: `api-diff` fails, because it would unfreeze a stable API.

### Change

An issue from **Change a component** (`.github/ISSUE_TEMPLATE/change-component.yml`), or
**Visual bug** (`visual-bug.yml`) for a look that is wrong today. The change runs the same flow
from step 2, with the existing spec.

Only the spec sections the change touches must meet today's template (owner decision RP-7).
Older gaps in sections you do not touch are listed in the PR under "Pre-existing gaps (not fixed
here)", not fixed in it, and the spec review does not fail the change over them. A spec without
`template: 2` keeps its template: do not add `template: 2` on a change unless you fill all four
template-2 sections.

Edit an implemented spec in this order; there is no draft and approve round trip. A fix that
changes no spec section (a code-only bug fix, the spec already describes the right behavior)
leaves the spec untouched: no `spec_version` bump, no new checksum. Go to step 6.

1. Keep `status: implemented`. Never set it back to `draft` or `approved`.
2. Edit only the sections the change touches (Props, Events, States, Examples…), and write each
   of them to today's template.
3. Bump `spec_version` by one (it is an integer).
4. Write the `checksum` and today's `last_updated` into the frontmatter (with no name, every spec
   whose body changed):
   ```bash
   pnpm --filter @aziontech/ui check:spec-integrity --write <name>
   ```
5. Run the [`spec-reviewer`](./contributing/agents/spec-reviewer.md) in change mode on the
   touched sections. It also flags anything the change makes wrong elsewhere in the spec, and
   lists older gaps as pre-existing, not blocking.
6. Change the code yourself: the build sub-agents of `/component-create` (scaffolder, Figma,
   token map, structure, Code Connect) are for a new component and do not run on a change. Then
   re-run `/component-verify <name>`, the branch gates with `PR_TITLE` set to the PR title (unset,
   the runner checks the 6.0 release title) and the `ui-craft` review.
   The usage check needs an API key; without one, run it with `--dry-run`, say so in the PR and
   leave the PR as a draft.

Text you add to the States section that names a `data-*` attribute creates a spec coverage row,
and that row needs a test in the component's `<name>.test.ts`.

- **Non-breaking** (a new optional prop, event, slot or state; a fix). The PR title is
  `feat(ui): …` for an addition (minor) or `fix(ui): …` for a fix (patch). A
  fix must not change the public API: `api-diff` fails a `fix` whose diff adds, removes or
  changes a prop, event, slot, model, part or export, so an API change is always `feat` (or `!`).
- **Docs or tests only** (a new or changed example, a doc page, JSDoc wording, a test). The PR
  title is `docs(ui): …` or `test(ui): …`, which releases nothing on its own. Examples ship in the
  package but they are documentation, so an example-only change is `docs(ui)`.
- **Breaking** (a removed or renamed prop, event, slot, value or export; a changed type, default
  or payload; a new required prop) on a **GA** part. Put `!` in the PR title (`feat(ui)!: …`): merges are squashed, so the title is the
  commit release-please reads, and it cuts a major. Ship a codemod entry in
  `packages/ui/src/cli/migrations/` (the `azion-ui migrate` map), or, when no codemod can do it,
  a new line naming the component in the migration guide (`packages/ui/MIGRATION_V6.md` for
  the current major). Bump `spec_version` too. Prefer a deprecation cycle (below) to a direct
  break.

### Deprecate

Follow [`contributing/rules/deprecation.md`](./contributing/rules/deprecation.md). 6.0 was the one clean
break: it removed every old name outright, and apps migrate once with `MIGRATION_V6.md` and
`azion-ui migrate`. From 6.0 on, a removal goes through this cycle:

1. Mark the part `@deprecated` in its JSDoc (a prop) or on `defineOptions` (a component), naming
   the **replacement** and the **removal version**:
   ```ts
   /** @deprecated since 6.2 — use `variant` instead. Removed in 7.0. */
   ```
2. For a whole component, set `deprecated: true` and `replaced_by: <name>` in the spec frontmatter.
   `build:catalog` carries the flag to `catalog.json`, the MCP steers agents off it, and the
   `azion-ui/no-deprecated-component` lint flags consumers that still import it.
3. Keep the part working, unchanged, for at least one major cycle. Marking is a `feat` or `fix`,
   never a major.

### Remove

Only after one major cycle in the deprecated state. Removal is a major: `!` in the PR title and a
`BREAKING CHANGE:` footer. Remove everything together in one PR: the spec, the `.vue` and its
test, the examples, the `package.json#exports` entries (and `-root`), the `.size-limit.json`
entry and the visual baselines; ship the codemod entry or the migration note that moves consumers
to the replacement. The catalog and the llms pages are regenerated on the base by `pnpm sync:base`
after merge.

### What must ship with a component

The checklist of each kind of piece (component, composition component, content component, page
section, docs component, block and page block), each item with its rule and gate, is in
[Build a component or a block](./contributing/docs/BUILD_GUIDE.md#checklists).

Two more gates hold the Change and Remove stages to their rules:

- `api-diff` compares the public API (exports, props, events, slots, models, sub-components)
  with the PR's base branch. A `fix` title fails when the API changes at all (a fix must not
  change the API). A breaking change fails without `!` in the PR title and a
  migration: a codemod entry, or a new line naming the component in
  `packages/ui/MIGRATION_V<N>.md`. Any API change, breaking or not, fails without a
  `spec_version` bump in that component's spec. A preview part is exempt from the `!` and the
  migration (see [Preview and GA](#preview-and-ga)); GA → preview fails. Run it locally with
  `PR_TITLE='feat(ui)!: …' pnpm --filter @aziontech/ui run check:api-diff`.
- The PR title must pass commitlint; CI checks it.
- A shipped component's spec never goes back to `draft`.
- The bundle budget only goes down. A PR that raises its own component's limit in `.size-limit.json`
  needs a `Budget-raise: <entry> <old> → <new> (measured <n>): <reason>` line in its body; it never
  raises another entry, and the integrator copies the line into
  `packages/ui/docs/reviews/size-budgets-*.md` after merge.

### For designers

You do not need to write code or run anything. You file an issue, and you review images.

1. **File the right form** (GitHub, **New issue**):
   - **New component**: a component that does not exist yet. Paste the Figma frame in the
     **Figma URL** field when there is one; the spec is then drafted from the design.
   - **Change a component**: a new option, state or look for an existing component. Say whether
     current screens would change without being edited (breaking); "unsure" is fine.
   - **Visual bug**: a component that does not look the way it was designed. Give the page, the
     theme, the window width and a screenshot.
2. **What happens next.** An agent picks up the issue, writes or updates the spec, builds the
   change, runs every gate and opens a pull request that links the issue. If it cannot go on, it
   asks its question on the issue.
3. **Where to review.**
   - The **Screenshots** section of the PR: light, dark, right to left, 320 px and 1920 px.
   - The docs site of the branch: the component page and each example, in light and dark. Run
     `pnpm dev:docs` on the branch, or ask on the PR for the pages you want to see; a hosted
     preview per PR is not set up yet.
   - The visual baselines. When the PR changes them, its checks include **Visual baseline
     review**: open the job summary and download `visual-baseline-review`, a page with every
     changed screenshot before and after, side by side. When a comparison fails, the summary of
     the failed shard links the Playwright report with the expected, actual and diff images.
4. **What approval means.** Approving the PR says the change matches the design in both themes and
   at every width the screenshots cover, and that every changed screenshot is intended. Ask for
   changes in a PR comment; the agent fixes them and pushes. Nobody edits the code by hand.

## Adding a component or block (AI flow)

Every component and block is built by agents through one flow, from a request to a pull request:
[Build a component or a block](./contributing/docs/BUILD_GUIDE.md). The steps, their Do and Don't,
the gate behind each and the checklist per kind of piece live there and nowhere else. An agent
runs it with `/component-new <issue>` or `/block-new <issue>`, or hands-off with
`node contributing/scripts/component-new.mjs <issue> --agent <name>`
([`contributing/README.md`](./contributing/README.md), "Contributing with any agent"). The head of
design opens the request and approves the merge; nobody edits the code by hand in between. This
section is the reference for the tools the steps call.

### Fixed usage tasks

`packages/ui/scripts/usage-tasks.json` holds intent-only tasks a product
team would write (a token with an expiry time, a maintenance window, a phone number, cache settings,
resource tags, a deployments list, a sign-in code) and the component a fresh agent must reach for.
Run each before a release with `node scripts/check-usage.mjs --task <id>` (or the Usage check
workflow with `task`); `--list-tasks` prints them. Each run is a paid agent session, so they are
not part of CI. A task that fails means a skill, the search or a block does not lead to the
component: fix that, not the prompt.

### Machine gates

One local runner, `pnpm --filter @aziontech/ui gates -- --profile branch`, prints the table the pull request
pastes. Profiles, the list and the times: [`GATES.md`](./contributing/docs/GATES.md#machine-gates).

### Usage check

Opt-in and paid: a fresh agent must find and use the new piece. How it runs and what passes:
[`GATES.md`](./contributing/docs/GATES.md#usage-check).

**Changing, deprecating or removing a component**: see [Component lifecycle](#component-lifecycle).

## The spec-driven pipeline

Every component starts as a spec at `.specs/<name>.md` from [`.specs/_template.md`](./.specs/_template.md);
the `.vue`, examples and exports follow from it. `/spec-create`, `/component-create` and
`/component-verify` are the commands steps 3 to 5 of the guide call. The constraints
every component obeys are one file, [`.specs/_constraints.md`](./.specs/_constraints.md): each spec links it, none copies it.
A spec says what the component is; the reason for a choice goes in
[`DECISIONS.md`](./contributing/docs/DECISIONS.md), and `check:spec-integrity` fails a spec with a decision section or code.

### Editing an existing component

Spec first, then code; a shipped spec stays `implemented`. The steps, including the `checksum` and
`spec_version` bump, are in [Component lifecycle, Change](#change). Then re-run
`/component-verify <name>`.

## What to update when Azion UI changes

You only write the source. A component or block branch commits its hand-written files, and
`pnpm sync:base` settles the derived files on the base branch after the merge. The list of what to
commit, the table of what regenerates what, the integration steps and the translated messages:
[`contributing/docs/AFTER_A_CHANGE.md`](./contributing/docs/AFTER_A_CHANGE.md).

## Quality gates

Before you open a pull request, run the branch profile of the gates, the same checks CI runs:

```bash
pnpm --filter @aziontech/ui gates -- --profile branch
```

What each gate checks, the two profiles, single commands and the `complete` gate:
[`contributing/docs/GATES.md`](./contributing/docs/GATES.md). Read it when a gate fails or when you add one.

## Testing

Each component ships a co-located `<name>.test.ts`, run in Vitest browser mode in real Chromium
([`testing.md`](./contributing/rules/testing.md)):

```bash
pnpm test:ui                              # the whole suite, headless Chromium
```

The other suites (every engine, real phones and tablets, the styled pictures) and the one Playwright
version: [`contributing/docs/TESTING.md`](./contributing/docs/TESTING.md). Read it before you run or change a
suite or refresh a picture.

## Commit convention

We use [Conventional Commits](https://www.conventionalcommits.org/). Merges to `main` are **squash merges**, and [release-please](https://github.com/googleapis/release-please) parses the squashed commit — the **PR title** — to compute version bumps and changelogs through its Release PR, so the scope and type matter.

| Type | When | Release |
| --- | --- | --- |
| `feat` | New component or block (ships as preview), new optional prop/event/slot, new public export | minor |
| `fix` | Bug fix, a11y correction, visual regression that leaves the public API as it is (incl. urgent fixes) | patch |
| `chore` | Tooling, dependency bumps, internal cleanup | none |
| `docs` | README, spec body, JSDoc, examples only (`docs(ui)`) | none |
| `style` | Formatting / whitespace only | none |
| `refactor` | Internal restructure with no API change | none |
| `perf` | Performance improvement (use `fix` if it must ship on its own) | none |
| `test` | Test additions or changes only (`test(ui)`) | none |
| `ci` | CI/CD pipeline changes | none |
| `revert` | Reverting a prior commit | none |
| `!` after type or `BREAKING CHANGE:` footer | Removed/renamed prop, event, slot, or export | major |

A `fix` must not change the public API: `check:api-diff` fails a `fix` that does, and a breaking change to a GA part without `!` (see [Release type](#release-type)). Types marked **none** never release on their own — they ride along in the next release cut by a `feat`/`fix`. Release-please cannot be configured to change this mapping; the full contract is [`contributing/rules/release-types.md`](./contributing/rules/release-types.md).

### Message shape

The commit parser accepts these forms:

```text
fix(ui): [ENG-1231] commit message
fix(ui): commit message
fix: commit message
```

- **The header starts with the bare type.** A leading ticket tag (`[NO-ISSUE] fix(ui): …` — the pre-2026-07 convention) is unparseable by release-please, so the merge would silently release **nothing**; commitlint rejects it (`header-no-leading-ticket`).
- **Ticket tag** — only when a tracking ticket exists: `[<PROJECT>-<NUMBER>]` (e.g. `[ENG-1231]`) at the start of the **subject**, right after the colon. **No ticket → no tag** — never write `[NO-ISSUE]`; it is dead characters in the 100-char budget and in changelogs, and commitlint rejects it (`subject-ticket-tag`, which also rejects malformed tags like `[eng-123]`). The tag is part of the subject, so it appears in changelogs.
- **Scope** is the package name without the namespace: `ui`, `theme`, `icons`.
- **Breaking changes** use either the `!` marker (`feat(ui)!: …`) or a `BREAKING CHANGE:` footer.

Examples:

- `feat(ui): [ENG-1231] add DropdownMenu component`
- `fix(theme): correct --ring-color for dark mode`
- `chore(icons): regenerate after source update`
- `feat(ui)!: drop deprecated tone prop on Button`

Stay scoped: one package per commit when possible. Mixed-scope commits should use the broadest affected scope.

> Note: release-please also gates by file path. A commit must touch files under `packages/<scope>/` to count toward that package's release. A `fix(ui): …` commit that only edits theme files will not trigger an Azion UI release.

### Local enforcement

A husky `commit-msg` hook runs `@commitlint/cli` against [`commitlint.config.js`](./commitlint.config.js). A malformed message is rejected at commit time with a pointer to the failing rule. Because merges are squashed, keep the **PR title** commitlint-valid too — it is the commit release-please actually parses.

The config also enforces:

- The header **starts with the bare type** — its pattern now matches release-please's parser exactly. A leading `[TICKET]` tag is rejected with a pointer to the new form (`header-no-leading-ticket`), and a subject-leading tag must be a well-formed real ticket (`[ABC-123]` + space + text); `[NO-ISSUE]` is rejected — omit the tag instead (`subject-ticket-tag`).
- `type` must be one of: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`, `perf`, `test`, `ci`, `revert`. Only `feat` (minor) and `fix` (patch) produce a release; every other type is accepted for hygiene and produces **no** version bump on its own. Breaking changes use the `!` marker or `BREAKING CHANGE:` footer and produce a `major` release on any type. (`hotfix` was removed 2026-07-26 — release-please never released it; use `fix`.)
- `type` and `scope` must be lower-case.
- `subject` cannot be empty.
- Header (full first line) cannot exceed 100 characters.

### Signed commits

Every commit that lands on `main` must carry a **verified signature**. The repository ruleset (`Protected branchs`) enforces it server-side, so an unsigned commit makes a PR unmergeable even when it is approved and every check is green — GitHub reports the merge as blocked with no failing gate to point at.

Commits **GitHub** creates for you are already signed with its own key: web-UI edits, the **Update branch** button, and the squash commit produced on merge. Commits you create locally are signed only if you configure signing, so this is a one-time setup on every machine you commit from.

#### One-time setup (SSH signing)

SSH signing reuses the key you already push with, so it is the shortest path. It needs **git 2.34+** (`git --version`):

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```

Then register that **same public key a second time** on GitHub, under [SSH and GPG keys](https://github.com/settings/keys) → **New SSH key** → **Key type: `Signing Key`**. An authentication key does not verify signatures: without the signing-key entry your commits are signed but arrive as _Unverified_, which the ruleset rejects exactly like an unsigned one. Registering the key re-verifies existing commits retroactively, so a branch you pushed before adding it does not need to be re-signed. The commit e-mail (`git config user.email`) must be a verified e-mail on your GitHub account.

> **macOS:** on git < 2.34, `gpg.format ssh` fails hard — `error: unsupported value for gpg.format: ssh` on _every_ git command, including `git status`. The usual cause is a stale `/usr/local/bin/git` (from the git-scm installer) shadowing the newer `/usr/bin/git` in `PATH`. Diagnose with `git --version` and `which -a git`; fix by installing a current git (`brew install git`) or removing the stale symlink.

#### Checking your own signatures locally

Verifying locally is a separate concern from GitHub's verification: `git log --show-signature` needs to be told which keys to trust, or it reports `gpg.ssh.allowedSignersFile needs to be configured and exist` and prints `No signature` for a commit that is in fact signed. GitHub never reads this file (it verifies against the key you registered), so the step is optional — but without it you cannot inspect your own signatures:

```bash
mkdir -p ~/.config/git
echo "$(git config user.email) $(cat ~/.ssh/id_ed25519.pub)" >> ~/.config/git/allowed_signers
git config --global gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers
```

The check that needs no configuration at all is the commit object itself — a signed commit carries a `gpgsig` header:

```bash
git cat-file commit HEAD | head -6
```

Pushed commits show a **Verified** badge on GitHub once the signing key is registered.

#### Recovering a branch that already has unsigned commits

A signature is part of the commit object, so an existing branch has to be rewritten. Closing and reopening the PR, or opening a new PR from the same commits, changes nothing.

```bash
# one commit
git commit --amend --no-edit -S

# several commits: re-signs every commit on top of the base branch
git rebase --exec 'git commit --amend --no-edit -S' "origin/$(node packages/ui/scripts/lib/base-ref.mjs)"

git push --force-with-lease
```

Two consequences worth planning for: the rewrite **dismisses existing approvals** (the ruleset sets `dismiss_stale_reviews_on_push`), so the PR needs review again; and `--no-verify` does not help here — it skips commitlint without producing a signature.

## Pull requests

- Start the branch from the base branch and open the PR against it: `node packages/ui/scripts/lib/base-ref.mjs` prints it (today `feat/webkit-ai-ready`, `main` after 6.0). Update the branch with `git rebase`, never by merging the base in.
- A component or block PR carries only its hand-written source (see [What a component or block pull request commits](./contributing/docs/AFTER_A_CHANGE.md#what-a-component-or-block-pull-request-commits)); failures the base already has go under "Pre-existing failures (not fixed here)".
- Title mirrors the lead commit (Conventional Commits). Merges are squashed, so the **PR title is the commit** release-please parses — its type decides the release.
- Body explains the **why** — screenshots for visual changes, before/after for behavior changes.
- Link the spec (`.specs/<name>.md`) for component PRs.
- One feature per PR. Refactors and cleanups go in their own PRs.
- All CI checks green before requesting review.

## Code review expectations

Reviewers will look for:

1. **Spec compliance.** Every prop/event/slot in the `.vue` is in the spec. Nothing extra.
2. **Token usage.** No HEX literals, no raw Tailwind palette (`bg-blue-500`), no inline `@keyframes`. Tokens only — see [`contributing/rules/styling.md`](./contributing/rules/styling.md).
3. **No invented dependencies.** Imports resolve; no `floating-ui`, `popper`, `gsap`, `framer-motion`, etc.
4. **Accessibility.** Keyboard paths, focus rings, `motion-reduce:*` fallbacks for any motion.
5. **Example coverage.** The states listed in the spec each appear in an example.

## Reporting bugs

Open an [issue](https://github.com/aziontech/webkit/issues/new) with:

- Affected package and version (`@aziontech/ui@x.y.z`).
- Vue version and bundler (Vite/webpack/etc.).
- Minimal reproduction — an example SFC (like those in `packages/ui/examples/`) or a CodeSandbox is ideal.
- Expected vs. actual behavior.

## Releasing

Releases are automated: merging a `feat`, a `fix` or a breaking commit to `main` updates a pending Release
pull request, and merging that one publishes to npm. A pull request that ships one adds a note in
[`release-notes/`](./release-notes/README.md). The workflows, the approval and the release notes:
[`contributing/docs/RELEASING.md`](./contributing/docs/RELEASING.md).

## Questions

Open a draft PR or a GitHub issue; tag a code owner from [`CODEOWNERS`](./CODEOWNERS).
