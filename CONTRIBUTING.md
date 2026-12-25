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
  such as the mandatory `ui-craft` review, and the process docs `PROCESS.md`, `DOC_LINTS.md`,
  `OVERVIEW_LINT.md`, `OVERVIEW_TESTS.md`, `GOVERNANCE_IMPLEMENTATION.md`), `.specs/`,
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

| Where                           | Preview                  | GA                               |
| ------------------------------- | ------------------------ | -------------------------------- |
| Component: `.specs/<name>.md`   | `stability: preview`     | `stability: ga`, or no field     |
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

1. Keep `status: implemented`. Never set it back to `draft` or `approved` (a `locked` spec is the
   one exception, below).
2. Edit only the sections the change touches (Props, Events, States, Examples…), and write each
   of them to today's template.
3. Bump `spec_version` by one (it is an integer) and set `last_updated` to today.
4. Recompute the `checksum` and write it into the frontmatter:
   ```bash
   node -e "import('./contributing/hooks/lib/spec.mjs').then((m) => console.log(m.bodyChecksum(m.parseSpecFile('.specs/<name>.md').body)))"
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
- A `locked` spec passes CI but blocks edits to its component: bump `spec_version`, set it back
  to `approved`, re-validate, then edit. A shipped component's spec never goes back to `draft`.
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

One local runner prints the table the PR pastes:

```bash
pnpm --filter @aziontech/ui gates -- --profile branch        # on a branch and in pre-push: derived gates only warn
pnpm --filter @aziontech/ui gates -- --profile integration   # the full set, on the base after merge (the default)
pnpm --filter @aziontech/ui run gates -- --only naming,catalog --bail
pnpm --filter @aziontech/ui check:change-scope               # derived files or other components in the diff
```

**Two profiles.** The branch profile skips the full `browser` gate (the browser tests of the files
you touched still run), and its derived gates (catalog, llms, llms-size, js-dts, exports, demos, size and the
advisory change-scope) print a warning instead of failing: `pnpm sync:base` settles them on the base
after merge. Every gate runs with `GATES_PROFILE=branch`, so a ratchet does not ask the branch to
prune an entry that got fixed or to lower an exact count (`MAX_ASSERTIONS`); a new violation or a
count above its limit still fails in both profiles. The integration profile runs everything, on the
base.

The list of gates is `GATES` in
[`packages/ui/scripts/run-gates.mjs`](./packages/ui/scripts/run-gates.mjs); read it there
rather than here. In short: the generated files in sync (catalog, llms, runtime `.d.ts`, typed
exports), the per-page Markdown budget (`llms-size`), naming, migrations and the public API diff, the marketing inventory, blocks, the examples'
consumer lint, cited names, the spec status, integrity and template, the authoring and authoring-docs
ratchets, Do / Don't docs Markdown, a test per component, the bundle budget, `complete` (with the
size ratchet), look-alikes, duplication, maintainability, type assertions, `lint:quality`, the hook
and toolkit tests (`test:toolkit` also builds the icon font and fails when an official Azion product
or Solution has no `az az-<name>` icon, and checks that every locale catalog has every key). The
toolkit tests run as three gates side by side, one per part of `scripts/test-toolkit.mjs`:
`toolkit` (`test:toolkit:checks`), `toolkit-cli` (`test:toolkit:cli`) and `toolkit-types`
(`test:toolkit:types`, the consumer type checks of every block, example and docs snippet);
`test:toolkit` alone still runs them all. From the
repository root, with the same commands as CI, it also runs the MCP, theme and icons package tests and
the icons manifest, `test:docs`, Stylelint, the lint canaries, the tests TypeScript check
(`typecheck:ui:tests`), the Oxfmt check over every workspace (`check:format`), knip (`check:unused`),
`check:versions`, `check:spelling` and the workflow linters. The gates run side by side, longest
first (the order comes from the last run's times in `node_modules/.cache/gates/timings.json`), up to
half the CPU cores and half the memory at once; `--jobs <n>` or `GATES_JOBS` sets the count,
`--serial` runs one at a time, and `--bail` stops the running gates at the first failure. The
`browser` gate, the Vitest browser suite in Chromium and then the load-sensitive suites one file at a
time, runs alone once the others finish, so a dependency update cannot break it unseen; it needs
Chromium (`pnpm --filter @aziontech/ui exec playwright install chromium`), takes minutes, is
cached like the others when `packages/` did not change, and is skipped only with `--no-browser`.
Its time is printed on its own line and is not part of the `gates-total` budget. The two
TypeScript checks keep an incremental cache in `node_modules/.cache`, so a second run checks only
what changed. The Husky `pre-push` hook runs the gates with `--profile branch --bail`, so a push cannot skip them (a
push that only deletes branches skips them). The pre-push run also includes the Vitest browser
tests of the components and blocks the branch touched, so a broken test fails before CI; set `AZION_UI_GATES_DONE=1` for one push when you have
just run them yourself. The `toolkit` job of
`.github/workflows/governance.yml` runs the same commands on **every** PR (pull requests target
`main` or `feat/webkit-ai-ready`, and use the branch profile: derived checks do not block; the pull
request of the base itself runs the integration profile, where they do), except `check:size`, which
runs in the `build` job; the lint and size jobs run when `packages/ui` changes; the Vitest browser
job (including `src/test/copyable-sfcs.test.ts`, which mounts every block and example) runs when
`packages/ui`, `packages/theme` or `packages/icons` changes; the type checks, the docs/demos build
and the styled visual job run when `packages/` or `apps/docs`, `apps/demos`, `apps/visual` change.

What runs only in CI is listed, with the reason, in `CI_ONLY` in
`packages/ui/test/standards/run-gates.test.mjs`: `check:pack`, the audit, the docs and
demos builds, the consumer-app checks, the four browser-suite shards (the `browser` gate runs the same
suite whole) and the visual suites. That test fails when CI
gains a step that is neither a gate nor listed there.

### Usage check

Opt-in and paid. Step 10 of the guide proves an agent that knows nothing about the new piece
finds it:

```bash
pnpm --filter @aziontech/ui run check:usage -- date-picker "Let users pick the start and end of a billing period" --report usage-report.md
pnpm --filter @aziontech/ui run check:usage -- auth/auth-sign-in "A sign-in screen for the console" --dry-run
```

It packs the three packages, creates a clean Vite + Vue app in a temp dir, runs
`npx @aziontech/ui init --yes`, points the app's `.mcp.json` at the packed MCP server (`@aziontech/ui-mcp`), and runs
`claude -p "<prompt>" --permission-mode acceptEdits --allowedTools <list> --max-turns 40
--output-format json --mcp-config .mcp.json --strict-mcp-config` there; the list is
`USAGE_ALLOWED_TOOLS` in `scripts/check-usage.mjs` (the file tools, the `azion-ui` MCP server and
`npx @aziontech/ui`), so the session never runs with permissions skipped. It passes when a generated `src/**/*.vue`
imports the component (for a block: at least 80 % of the components its primary SFC imports),
the page check passes and `azion-ui doctor` passes. For the page check the app also gets
Playwright and a Vite dev server before the session; the prompt asks the agent to use the page it
built with `npx @aziontech/ui page <url> <step>...` (or the MCP tool `check_page`): fill the form,
submit and see the success state, by role and accessible name, then write the passing steps to
`page-check.txt`. After the session the script replays those steps on the running app and fails
when the file is missing, no step uses the page, the last step is not an `expect`, or a step
fails. `--no-page` skips it. It needs the `claude` CLI and an API key and costs one agent session, so
it is not in the PR pipeline: run it locally or through the **Usage check** workflow
(`.github/workflows/usage-check.yml`, manual dispatch, `ANTHROPIC_API_KEY` secret). `--dry-run`
only resolves the target and prints the plan.

**Changing, deprecating or removing a component**: see [Component lifecycle](#component-lifecycle).

## The spec-driven pipeline

Every component starts as a spec at `.specs/<name>.md` from [`.specs/_template.md`](./.specs/_template.md);
the `.vue`, examples and exports follow from it. `/spec-create`, `/component-create` and
`/component-verify` are the commands steps 3 to 5 of the guide call. The Constraints block of the
template is verbatim by design: do not edit it.

### Editing an existing component

Spec first, then code; a shipped spec stays `implemented`. The steps, including the `checksum` and
`spec_version` bump, are in [Component lifecycle, Change](#change). Then re-run
`/component-verify <name>`.

### Legacy components

Components in [`contributing/hooks/lib/legacy-components.json`](./contributing/hooks/lib/legacy-components.json) predate the pipeline. When migrating one under enforcement, rewrite the spec from scratch (see [`migration.md`](./contributing/rules/migration.md)) — do not paste from the legacy file.

## What to update when Azion UI changes

You only write the source. A component or block branch carries only its hand-written source;
derived files and global ratchets are settled once, after merge, on the base branch, by
`pnpm sync:base` (owner decision SRC-1). Nobody rewrites the AI files by hand, and nobody
regenerates them on a component branch.

### What a component or block pull request commits

- **Commit:** the spec, the component or block folder, its examples, its test, its locale keys, and
  for a new component its `package.json#exports` entry and its own `.size-limit.json` entry, and
  its own visual baselines.
- **Never commit:** `catalog.json`, `catalog/`, `llms/`, demo copies and
  `apps/demos/azion-ui.blocks.json`, `azion-ui.sources.css`, any `packages/ui/scripts/*-baseline.json`,
  `api-snapshot.json`, the budget of another entry, `size-budgets-v6.md`, `MAX_ASSERTIONS`,
  `DECISIONS.md` and `ROADMAP.md` (unless the change is that decision), and the baselines of other
  components. The list is `DERIVED_PATHS` and `RATCHET_PATHS` in
  `packages/ui/scripts/lib/derived-paths.mjs`, and `pnpm --filter @aziontech/ui check:change-scope`
  reports a branch that changes one of them, or that spreads over more than one component or block
  (a `Scope-wide: <reason>` commit trailer silences the spread warning). It fetches the base
  first and, when your local base branch is ahead of `origin`, compares against it, so commits
  that are only on your local base are not reported as yours (`--no-fetch` to work offline).
- **Never run on a component branch:** `--update` or `--prune` on a ratchet, `pnpm format` or
  `lint:fix` over the whole tree (format only the files you changed), the root `pnpm gates` (it
  runs the audit), an audit fix, or a raise of another entry's budget. A raise of the component's
  own entry goes in the PR body as a `Budget-raise:` line; the integrator records it.
- **Pre-existing failures:** when a gate fails, run it on the merge base
  (`git merge-base HEAD origin/<base branch>`). If it fails there too, do not fix it: list it in the
  PR under "Pre-existing failures (not fixed here)". This is the "Pre-existing gaps" rule of the
  spec review, applied to code, blocks and gates.
- **Conflicts on rebase:** in a generated file, take the base version and do not regenerate it on
  the branch; `pnpm sync:base` does it after merge.

### What regenerates what

The table says what you write and what is generated from it. The generated column is regenerated
by the integrator on the base, after merge, with `pnpm sync:base`; on a branch the matching gates
only warn (`--profile branch`).

| When you…                                         | You write                                                                                                               | Generated (by `pnpm sync:base`, after merge)   | CI gate                                                                |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| Create or change a component or a section         | `.specs/<name>.md` (with Purpose, When to use, When NOT to use), the `.vue` and its examples                            | `catalog.json` imports, with docs and examples | `check:catalog` (fails on a missing doc section), hooks                |
| Create or change a block in `packages/ui/blocks/` | `block.json` (`intents` in English and pt-BR, `skills`, `files`), the `.vue`, `sample.ts`, `variants/`, `guidelines.md` | `catalog.json` `blocks`, the demo copies       | `check:blocks` (G1), `check:demos`                                     |
| Rename, deprecate or remove a component           | The spec, with `deprecated: true` / `replaced_by`                                                                       | The catalog                                    | `cited-names` (G2)                                                     |
| Create or change a skill or a rule                | `skills/<name>/SKILL.md` or `rules/<name>.md` at the repo root                                                          | The copy in the package (`prepack`)            | `cited-names` (G2), `authoring-docs`, `docs-markdown`, invariant tests |
| Change a token                                    | `packages/theme`                                                                                                        | Tokens in the catalog                          | `validate-tokens`                                                      |
| Add or move an export                             | The flat entry in `packages/ui/package.json#exports` (`build:exports` writes its typed shape on the branch)             | `typesVersions`, the runtime `.d.ts`           | `exports`, `js-dts`                                                    |
| Open a new spec                                   | The spec in `status: draft`, `template: 2`, only on your branch                                                         | —                                              | `spec-status` (G3): no draft lands on `main`; `check:spec-template`    |
| Release a version                                 | Nothing                                                                                                                 | The release, by release-please                 | —                                                                      |

`pnpm --filter @aziontech/ui build:catalog` writes `catalog.json`, `catalog/` and `llms/`; you may
run it on a branch to see the docs page, then restore those files before you commit. After adding
or moving an export, run `pnpm --filter @aziontech/ui build:exports`: it writes the typed
`{ "types", "default" }` shape the `exports` gate checks.
A block's SFC must pass the consumer lint; legacy findings are frozen in
`packages/ui/scripts/blocks-baseline.json` and can only go down. A block also
follows the data contract (`contributing/commands/block-new.md`, "The data contract"): typed props in,
events out, sample records in `sample.ts` (listed in `block.json` `files`), and variants that
import the primary instead of copying it. Blocks not yet on it are frozen in
`packages/ui/scripts/blocks-data-baseline.json`. A ratchet baseline that a fix shrinks is pruned on
the base by `pnpm sync:base`, not on the branch (in the branch profile a stale entry does not fail).

### Integrate a pull request into the base

The base branch is the one `node packages/ui/scripts/lib/base-ref.mjs` prints (today
`feat/webkit-ai-ready`, `main` after 6.0). After merging a pull request into it, the integrator
settles the derived files and ratchets once:

1. On the base, run `pnpm sync:base` (or `pnpm sync:base -- --check` to see first whether anything
   changed; `--patch <file>` writes the diff).
2. Commit the result with `pnpm sync:base -- --commit` (the fixed message), and record any
   `Budget-raise:` line of the merged PR in `packages/ui/docs/reviews/size-budgets-v6.md`.
3. Push the merge and the sync commit together, so the base is never left out of sync.

The full gates (`pnpm --filter @aziontech/ui gates -- --profile integration`) run on the base, not
on the branch. The `sync-base` workflow runs `pnpm sync:base -- --check --patch` on every push to the
base and opens one issue, "Base branch needs pnpm sync:base", when it is out of sync. Once the
sync-base GitHub App exists, it opens a pull request "chore(ui): sync the base after <sha>" instead
and merges it on its own.

### Translated messages

Opt-in message catalogs are ICU JSON (MessageFormat 1, Format.js "simple" format: one
`"<group>.<key>": "message"` per line) in `packages/ui/messages/<locale>/<catalog>.json`, with
English as the source and pt-BR and es beside it (decisions OD-1201-12, R4-I18N-1). The runtime
fills only plain `{name}` arguments. You edit `messages/en/*.json` and the pt-BR and es files in the
same change, then run `pnpm --filter @aziontech/ui build:messages`, which writes the TypeScript
modules in `src/locales/<catalog>/`; `test/standards/i18n-messages.test.mjs` fails when they drift,
when a locale misses a key or changes a placeholder, or when a message uses ICU syntax the runtime
cannot fill.

The pt-BR and es text is written by AI and has no human reviewer and no translation platform
(owner, 2026-12-16): whoever adds an English string writes its pt-BR and es translations in the same
change, in the product's voice (`skills/azion-ui-microcopy`). A language ships only when it is
complete (OD-1201-13).

## Quality gates

Before opening a PR, run the branch profile of the gates
(`pnpm --filter @aziontech/ui gates -- --profile branch`; see [Machine gates](#machine-gates)). The
commands below are what it runs for the code:

```bash
pnpm lint:ui            # ESLint, max-warnings 0
pnpm lint:ui:style      # Stylelint
pnpm typecheck:ui      # vue-tsc --noEmit
pnpm check:ui:type-coverage   # type-coverage >= 95%
pnpm check:format       # Oxfmt, every workspace
pnpm --filter @aziontech/ui test:ssr   # renders every block and example (SFC compile errors invisible to vue-tsc)
pnpm build:docs             # the docs site, every route prerendered
```

Or the aggregate, for the base branch and the integrator only (it runs the audit, whose failures
are never fixed in a component PR):

```bash
pnpm gates             # lint + Stylelint + format check + every typecheck + type coverage + audit
```

The `governance` workflow runs on every push to `main` — its status is the badge at the top of the README.

The `complete` gate (`pnpm --filter @aziontech/ui run check:complete`) fails when a root component lacks an export (or a `-root` export for an `index.ts` compound), a `.size-limit.json` entry, its examples, a visual baseline for its first example, or still has a spec in `status: approved`; current debt lives in `packages/ui/scripts/complete-baseline.json`, which only shrinks. `check:size-ratchet` fails a PR that raises a size limit unless each raised entry has its own `Budget-raise: <name> <old> → <new> (measured <n>): <reason>` line, in the PR body or in `packages/ui/docs/reviews/size-budgets-*.md`.

## Testing

Azion UI ships a co-located `*.test.ts` per component, run in **Vitest browser mode** (real Chromium — never jsdom). See [`contributing/rules/testing.md`](./contributing/rules/testing.md).

```bash
pnpm test:ui                              # whole suite (headless Chromium)
pnpm --filter @aziontech/ui test:ui       # interactive UI (headed browser)
pnpm --filter @aziontech/ui test:coverage # v8 coverage report
```

The first run installs the browser: `pnpm --filter @aziontech/ui exec playwright install chromium`.

The `browser` gate of `pnpm --filter @aziontech/ui run gates` runs this suite on Chromium too
(skip it with `--no-browser`).

The real mobile browsers run in [`devices.yml`](./.github/workflows/devices.yml) (every night, never on a pull request): Chrome on an Android emulator, Safari on an iPhone and an iPad simulator. `pnpm test:devices` runs the Android part locally in a container; it needs `/dev/kvm` and the built site (`pnpm build:demos:docs && pnpm build:docs`). The Apple simulators need a Mac. Details: [`apps/visual/README.md`](./apps/visual/README.md), "Real mobile browsers".

Every engine runs in CI too ([`cross-browser.yml`](./.github/workflows/cross-browser.yml), everything every night, and on a pull request only Firefox and WebKit on what changed; the stages and their time limits are in [`contributing/docs/CI.md`](./contributing/docs/CI.md)): the component suite on Firefox and WebKit, and a page suite that opens every example and every block state on Chromium, Edge, Firefox, WebKit and on a phone and a tablet of each mobile engine with touch. `pnpm test:engines` runs the same locally, one engine at a time so memory stays low, and prints a summary:

```bash
pnpm test:engines --dry-run                            # what would run, which browsers are missing
pnpm test:engines --install --build                    # install the missing browsers, build the docs site, run everything
pnpm test:engines --engine webkit                      # the WebKit component suite and the three WebKit page projects
pnpm test:engines --engine firefox --suite components  # one suite on one engine
pnpm test:engines --engine chromium,edge --suite pages --scope first   # first example of each component only
```

`--engine` takes `chromium`, `edge`, `firefox` and `webkit` (all by default); `--suite` takes
`components` (Vitest with `vitest.matrix.config.ts`, then its load-sensitive suites one file at a
time; Firefox and WebKit, as in CI, plus Chromium when you name it) and `pages`
(`apps/visual/tests/engines.spec.ts` against `apps/docs/dist`). A missing browser is reported with
the command that installs it (`--install` runs it; on Linux the browsers also need
`sudo pnpm --filter @aziontech/ui exec playwright install-deps`, and Edge installs system-wide), and
its runs show as not run. WebKit does not run on every Linux host; there, run the command inside the
Playwright image:

```bash
docker run --rm --ipc=host -v "$PWD":/w -w /w mcr.microsoft.com/playwright:v1.66.0-noble \
  node scripts/test-engines.mjs --engine webkit
```

The single-engine scripts stay: `pnpm --filter @aziontech/ui test:browser-firefox` and
`test:browser-webkit` run the component suite on one engine.

If pnpm aborts with a deps-verify error (common when `node_modules` is symlinked, e.g. a git worktree), prefix the command:

```bash
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm test:ui
```

Tests never ship to npm — `packages/ui/package.json#files` excludes them, asserted in CI by `pnpm check:pack`.

A test that fails for a known reason (a pre-existing failure, or a flake that passes alone) is
listed in [`contributing/docs/KNOWN_FAILURES.md`](./contributing/docs/KNOWN_FAILURES.md) with how to re-run
it. Check there before treating a red test as your regression, and add or remove the row in the
commit that finds or fixes it.

### Visual regression (styled, Playwright)

The unit suite above runs on an **unstyled** DOM (no Tailwind) and owns behavior/structure/ARIA.
Pixels are owned by [`apps/visual`](./apps/visual/README.md): Playwright serves the built docs
site and demos and screenshots them **with the real theme CSS** — the first example of every
component (`/frame/example/<dir>/<file>`) in light and dark at 1280 px and light at 390 px, the primary
state of every block (`/frame/block/<id>/<state>`) in light and dark at 1280 px and dark at 390 px, every
state of the AI blocks (light, dark, 320 px, right to left), every demo route (plus the demo flows
end to end) and the geometry checks in `tests/geometry.spec.ts`.

```bash
pnpm build:docs && pnpm build:demos
pnpm test:visual             # compare with apps/visual/baselines
```

**Add an example and you are done**: the docs page and its visual test follow from
`packages/ui/examples/<name>/`, and a new block from `packages/ui/blocks/`. The only manual
step is the baseline. Baselines are committed and are valid only when taken in
`mcr.microsoft.com/playwright:v1.66.0-noble` (the image the CI `visual` job runs in): dispatch
`.github/workflows/visual-baselines.yml` with `update_baselines=true`
(`pnpm update:baselines`), review the `visual-baselines` artifact and commit it
(`/baselines-regenerate`). Failed comparisons upload the Playwright report (with diffs) as an artifact.

### Playwright version (one pin)

Every browser test in this repo runs on **one Playwright version**, written in one place:
[`playwright-version.json`](./playwright-version.json) at the repo root.

| What                | Today                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| npm packages        | `playwright` and `@playwright/test` `1.66.0`, exact (no `^`)                                     |
| Container image     | `mcr.microsoft.com/playwright:v1.66.0-noble`                                                     |
| Image digest        | `sha256:34fd38488e4367bb217f88795119f8f07eb2822ee8684d7f24d3430945319bbe` (the multi-arch index) |
| Where it is checked | `pnpm check:playwright` (also in the `toolkit` job and the `toolkit` gate)                       |

- **Why the image matters.** A screenshot depends on the browser build, the fonts and the
  rasterizer, so the visual baselines are valid only when taken in that exact image. The CI
  `visual` job, the baselines workflow, the cross-browser jobs and the starter apps job run in it,
  pinned by digest, so a tag that is pushed again cannot change the pixels. Never commit baselines taken on your own
  machine or in another image.
- **What the check fails on.** A `package.json` whose `playwright`, `playwright-core` or
  `@playwright/test` is not exactly the pinned version; a lockfile that resolves another version;
  a workflow whose image tag or digest differs; a doc, script or skill that names another image
  tag or another "Playwright X.Y" version. History (`ROADMAP.md`, changelogs, `DECISIONS.md`,
  `packages/ui/docs/reviews/`) is not checked.

**To upgrade:**

1. Pick the newest release that has a `vX.Y.Z-noble` tag on `mcr.microsoft.com/playwright`, and
   read its digest:
   `curl -sI -H 'Accept: application/vnd.oci.image.index.v1+json' https://mcr.microsoft.com/v2/playwright/manifests/vX.Y.Z-noble | grep -i docker-content-digest`.
2. Write the version, image and digest in `playwright-version.json`.
3. Run `pnpm check:playwright`. It lists every `package.json`, workflow and doc that still names
   the old version; update each, then `pnpm install` for the lockfile, and run it again until it
   passes.
4. Rebuild the docs and demos and regenerate every baseline in the new image
   (`/baselines-regenerate`); commit them on their own, as
   `test(visual): regenerate baselines for Playwright X.Y.Z`.
5. Run the component suite on Chromium, and the Firefox and Safari engine shards, in the new
   image before you open the PR.

## Commit convention

We use [Conventional Commits](https://www.conventionalcommits.org/). Merges to `main` are **squash merges**, and [release-please](https://github.com/googleapis/release-please) parses the squashed commit — the **PR title** — to compute version bumps and changelogs through its Release PR, so the scope and type matter.

| Type                                        | When                                                                                                 | Release |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------- |
| `feat`                                      | New component or block (ships as preview), new optional prop/event/slot, new public export           | minor   |
| `fix`                                       | Bug fix, a11y correction, visual regression that leaves the public API as it is (incl. urgent fixes) | patch   |
| `chore`                                     | Tooling, dependency bumps, internal cleanup                                                          | none    |
| `docs`                                      | README, spec body, JSDoc, examples only (`docs(ui)`)                                                 | none    |
| `style`                                     | Formatting / whitespace only                                                                         | none    |
| `refactor`                                  | Internal restructure with no API change                                                              | none    |
| `perf`                                      | Performance improvement (use `fix` if it must ship on its own)                                       | none    |
| `test`                                      | Test additions or changes only (`test(ui)`)                                                          | none    |
| `ci`                                        | CI/CD pipeline changes                                                                               | none    |
| `revert`                                    | Reverting a prior commit                                                                             | none    |
| `!` after type or `BREAKING CHANGE:` footer | Removed/renamed prop, event, slot, or export                                                         | major   |

A `fix` must not change the public API: `check:api-diff` fails a `fix` that does, and a breaking change to a GA part without `!` (see [Release type](#release-type)). Types marked **none** never release on their own — they ride along in the next release cut by a `feat`/`fix`. Release-please cannot be configured to change this mapping; the full contract is [`contributing/rules/release-types.md`](./contributing/rules/release-types.md).

### Alert shape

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
- A component or block PR carries only its hand-written source (see [What a component or block pull request commits](#what-a-component-or-block-pull-request-commits)); failures the base already has go under "Pre-existing failures (not fixed here)".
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

Releases are automated by [release-please](https://github.com/googleapis/release-please) ([`release-please.yml`](./.github/workflows/release-please.yml)) — the Release PR model. Merging `feat` / `fix` / breaking commits to `main` creates or updates a pending **Release PR** (version bumps + changelogs); merging that Release PR creates the release. The four packages share one version: one Release PR bumps all four `package.json` files and the root [`CHANGELOG.md`](./CHANGELOG.md) together, and merging it creates one `vX.Y.Z` tag and one GitHub Release. The same job then dispatches the four publish workflows from `main` with that tag (a release published by hand fires them through `release: published`):

- [`publish-icons.yml`](./.github/workflows/publish-icons.yml) → `@aziontech/icons`
- [`publish-theme.yml`](./.github/workflows/publish-theme.yml) → `@aziontech/theme`
- [`publish-ui.yml`](./.github/workflows/publish-ui.yml) → `@aziontech/ui`
- [`publish-ui-mcp.yml`](./.github/workflows/publish-ui-mcp.yml) → `@aziontech/ui-mcp`

Each of them calls one shared workflow, [`release-package.yml`](./.github/workflows/release-package.yml), which runs in the `npm` GitHub environment, so it waits for a required reviewer to approve the deployment before it gets an npm token. A publish run only starts from `main` or from a release tag of its own package, and it refuses a tag whose commit is not on `main`. It packs the tarball once, writes an SBOM of what a consumer installs (Syft, SPDX and CycloneDX), stops on a high or critical vulnerability (Grype), signs the tarball (Cosign, keyless), publishes that exact tarball with npm provenance, and attaches the SBOM, the signature bundle and `SHA256SUMS` to the GitHub Release.

[`security.yml`](./.github/workflows/security.yml) runs the Azion security scan on every pull request to `main`, on `main` and every week: Gitleaks over the full history, osv-scanner over the lockfiles and Semgrep. A reviewed Gitleaks finding goes in `.gitleaksignore`, which `@aziontech/security-office` owns. The repository follows the Azion Engineering Playbook compliance checks. The one waiver, in `.azion-compliance.yml`, covers the per-package tags made before the switch to one version (`@aziontech/ui@5.13.0` and older), which stay as they are; every new tag is `vX.Y.Z`. `release-please-config.json` sets `last-release-sha` to the 5.13.0 release commit so the first shared changelog starts there: move it to the last 5.x release commit if `main` releases again before 6.0 merges, and delete it once `v6.0.0` is out. Report a vulnerability as described in [`SECURITY.md`](./SECURITY.md).

### Release notes

Every published version of `@aziontech/ui` gets release notes on the docs site, at [Product UI › Releases](https://design.azion.run/product-ui/releases). After release-please cuts a release, it dispatches [`release-notes.yml`](./.github/workflows/release-notes.yml), which runs [`scripts/release-notes.mjs`](./scripts/release-notes.mjs): it reads the pull requests merged since the previous tag, keeps the ones that touch a component, a block, a demo or a pattern, and asks Claude to write notes for the people who build with Azion UI, grouped Breaking, New, Improved and Fixed. Tooling, CI, tests, the docs site, tokens and dependencies are left out unless they change one of those four. The file lands in `apps/docs/content/releases/<version>.md` through a pull request titled `docs(ui): release notes for <version>`; review it, edit a wrong line, and merge. To write the notes of one version by hand, run the workflow with its `version` input, or `ANTHROPIC_API_KEY=… pnpm release:notes v6.1.0` locally (install the SDK first with `npm ci --prefix .github/tools/release-notes`). The workflow needs the `ANTHROPIC_API_KEY` repository secret.

The 6.0 launch is the exception: its one-time settings, approvals and first publish are listed in order in [`contributing/docs/RELEASE_RUNBOOK.md`](./contributing/docs/RELEASE_RUNBOOK.md). Otherwise there is no manual release step. If you need a merge that does not produce a release, use `chore:` or `docs:` (no version bump).

## Questions

Open a draft PR or a GitHub issue; tag a code owner from [`CODEOWNERS`](./CODEOWNERS).
