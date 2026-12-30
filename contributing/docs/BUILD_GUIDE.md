# Build a component or a block

The one guide to adding a component or a block to Azion UI, from the request to the pull request.
People read it on the docs site at `/product-ui/build`; agents read this file. The commands
([`/component-new`](../commands/component-new.md), [`/block-new`](../commands/block-new.md),
[`/component-create`](../commands/component-create.md)) run these steps and link here instead of
repeating them. A demo flow in `apps/demos` runs the same request-to-PR flow with its own steps:
see [Demo flow](#demo-flow).

The guide copies no rule. Each step and each checklist item names the rule that holds it and the
gate that checks it, so a rule change never leaves the guide behind. The rules are the 29
construction standards in [`contributing/rules/`](../rules/README.md), registered with what
enforces them in [`standards.mjs`](../hooks/lib/standards.mjs), and the consumer rules in
`rules/` (`azion-ui-*`) that ship to apps. The gates are `GATES` in
[`run-gates.mjs`](../../packages/ui/scripts/run-gates.mjs); `guide-coverage.test.mjs` fails when a
standard is not linked from this page.

## Who does what

An agent builds; a person asks and approves. The head of design opens the request and approves the
pull request, and nobody edits the code by hand in between: a rejection goes back to the spec or
the build with its comments. Any coding agent runs the same steps
([`contributing/README.md`](../README.md), "Contributing with any agent"):
`node contributing/scripts/component-new.mjs <issue> --agent <name>` runs them hands-off to a draft
pull request, and `node contributing/scripts/hooks-on-diff.mjs` replays the write-time hooks for an
agent that has none.

## The steps

Each step stops the run when its check fails. A failing gate sends the work back to the step that
owns the defect (spec to step 3, code to step 5), at most twice; the third failure stops the run.

### 1. Request

Open an issue from **New component** or **New block** (`.github/ISSUE_TEMPLATE/new-component.yml`,
`new-block.yml`): the intent, benchmark links, where it is used, the surface (`app`, `site` or
`docs`) and the acceptance criteria. The name follows [`naming`](../rules/naming.md): kebab-case
English, the shadcn and Radix word when one exists, modifier first and noun last, `doc-` first for
a docs piece, `-section` last for a page section, `<group>-<what>` for a block.

A request that arrives outside an issue (a chat, a task text) gets its issue first: open it from
the template with `gh issue create`. When that is not possible, write the same fields as an issue
JSON (`{ "number": 0, "title", "body", "url": null }`, the body under the template's `### `
headings) and run `component-new.mjs --issue-file <file>`; the brief or spec carries the fields,
and the pull request names where the request came from instead of `Closes #<n>`.

- **Do:** name the job in plain words and link the Cloudscape and shadcn pages it resembles.
- **Don't:** use a market alias or a retired name (`modal`, `sheet`, `divider`, `kind`).

**Checked by:** the issue check of `component-new.mjs` (every required field) and the `naming`
gate with the `validate-naming` hook.

### 2. Research and reuse

Read the benchmarks for anatomy, props, states and the keyboard map (Cloudscape
`index.html.md`, shadcn, the UI SDK behaviour notes in `packages/ui/docs/reviews/ui-sdk-behavior.md`).
Then look for what already does the job: the [`reuse-audit`](../skills/reuse-audit/SKILL.md) skill
(here on the issue's intent and acceptance criteria; `/component-create` runs it again on the spec),
the shared composables in `packages/ui/src/composables/` (a formatter such as `useLocale().formatFileSize`
is a reason to wrap, not to write again), the MCP `search_components`, `suggest_component` and `search_blocks`, and `catalog.json#aliases`.
From a shell with no MCP client the CLI reads the same catalog:
`node packages/ui/src/cli/cli.js search "<words>"` (blocks, components and examples) and
`node packages/ui/src/cli/cli.js view <id>` (a block or a component, as `get_block` and
`get_component` return it).
Benchmarks inform and are never copied ([`migration`](../rules/migration.md)); nothing new depends
on an outside positioning or animation library ([`dependencies`](../rules/dependencies.md)).

- **Do:** answer the issue with the existing export, a new prop on it or a block variant when one
  nearly fits.
- **Don't:** add a near-twin of an export: a pair that scores 35 % or more is a prop or a shared part.

**Checked by:** the `look-alikes` and `duplication` gates, and the second-agent review in step 4.

### 3. Spec

A component starts as `.specs/<name>.md` in `status: draft` and `stability: preview`, written by
[`spec-create`](../skills/spec-create/SKILL.md) from [`.specs/_template.md`](../../.specs/_template.md)
(template 2: Internationalization, Right-to-left, Responsive and Performance are required). The
spec is the contract ([`no-invention`](../rules/no-invention.md)): its Props, Events, Slots, States
and Accessibility tables are what the code and the tests must match. Its `## Examples` section holds
the example list and nothing else: `check:complete` counts every bullet there as an example. Its Purpose, When to use and
When not to use feed the catalog. A block starts as a brief instead, written to
`contributing/logs/<block-id>-brief.md` (gitignored; [`/block-new`](../commands/block-new.md)
step 3): the draft `block.json`, one line per region naming its components, the variant list, the
data props it takes under the data contract of [`blocks`](../rules/blocks.md), and the draft
`guidelines.md`.

- **Do:** write `BLOCKED:` on a section nobody can answer yet, and ask on the issue.
- **Don't:** leave `TBD`, or plan a prop, event, slot or import the spec does not list.

**Checked by:** the `spec-template` and `spec-status` gates and the `enforce-spec-exists` hook (no
component file is written before the spec is approved).

### 4. Review

A second agent, [`spec-reviewer`](../agents/spec-reviewer.md), runs its fixed checklist on the
spec, the issue and the research notes, never on the author's conversation (block mode for a
brief). On `approve`, [`spec-validate`](../skills/spec-validate/SKILL.md) writes the checksum and
moves the spec to `approved`; a brief has no checksum, so `spec-validate` does not run on it. Do not
reformat a spec after its checksum (running Oxfmt on `.specs/` by hand realigns its tables, and neither the
`format` gate nor the commit hook touches the folder): any byte of the body changed fails
`spec-integrity`. A change to an approved
spec (a review finding, a measured budget) bumps `spec_version`, goes back to a fresh reviewer when it
changes the API, and gets a new checksum with
`pnpm --filter @aziontech/ui check:spec-integrity --write <name>`. The
third `return` on the same spec or brief stops the run; an `approve` on the third review passes.
A change to an implemented spec skips this draft and approve round: the reviewer runs in change
mode on the touched sections only (see [Change an existing component](#change-an-existing-component)).

- **Do:** spawn a fresh reviewer after each revision.
- **Don't:** approve your own spec, or edit it after approval without bumping `spec_version`.

**Checked by:** the `spec-integrity` gate (status, checksum, the link to
[`_constraints.md`](../../.specs/_constraints.md) and no decision history in the spec) and the reviewer's verdict in the
pull request.

### 5. Build

[`/component-create`](../commands/component-create.md) writes the component from the approved
spec, phase by phase, through isolated sub-agents; for a block, write `block.json`, `sample.ts`
(it may import its record types from the page before the page exists), `parts/`, the page SFC,
`variants/` and `guidelines.md`, in that order ([`blocks`](../rules/blocks.md)). Write the root `.vue` first
and its `<name>.test.ts` right after: `validate-references` blocks a test whose import does not exist
yet, and `enforce-test-exists` reports the `.vue` until its test is there. Built-in strings go in
their own `src/locales/en/<component>.ts` (one group), which `en.ts` imports, re-exports and adds
to its catalog object, and once in `pt-BR.ts` and `es.ts`. When the component is written, the spec moves from
`approved` to `implemented` (`spec-integrity` fails a shipped component whose spec is still
`approved`). The write-time
hooks do not type-check a prop value (`<Input type="url">` passes them), so run
`pnpm typecheck:ui:tests` (the `types-tests` gate) on a block before step 8. The code follows the
checklist of its kind below. Tokens come from [`TOKENS.md`](./TOKENS.md) and
[`azion-ui-tokens`](../../rules/azion-ui-tokens.md); a focus ring is the `focus-ring` utility
(`focus-ring-offset`, `focus-ring-inset`) and a popup entrance is `popup-enter` / `popup-leave`
([`styling`](../rules/styling.md)). Sizes stay inside [`CODE_QUALITY.md`](./CODE_QUALITY.md) § 3.1
(400-line `.vue`, 200-line script, 60-line functions, 20 props and 5 models per root). A picture
the piece needs is an asset built with the [`asset-create`](../skills/asset-create/SKILL.md) skill.

- **Do:** reuse a composable, a shared part or a theme utility before writing a new one.
- **Don't:** hard-code a color, a type size or a spacing value, write a prose comment
  ([`comments`](../rules/comments.md)), or draw an illustration inline in the component.

**Checked by:** the write-time hooks (`validate-tokens`, `validate-references`,
`validate-authoring`, `validate-naming`, `validate-spec-compliance`) and the `authoring`, `naming`,
`exports`, `extension`, `maintainability` and `quality-lint` gates.

### 6. Tests

One `<name>.test.ts` next to the root `.vue` ([`testing`](../rules/testing.md)); a block's test
is `src/test/blocks/<group>/<block>.test.ts` and every block has one (`check:blocks`). A variant
is a wrapper, so `emitted()` on it sees nothing: render the page with the variant's props to
assert its events. Vitest in the
browser, every state, the keyboard map, axe, focus trap and return for an overlay, and the
`dir="rtl"` case. A test in another language renders under `ConfigProvider` with
`catalogs: LOCALES` (from `src/test/locales`); without the catalogs every locale falls back to
English. Every row of the spec's Props, v-model, Events, Slots, the `data-*` attributes of
its States and the keys of its Accessibility section is named by a test. Adding text that
names a `data-*` attribute to a spec's States section creates a new `spec-coverage` row, so a
spec edit there needs a test that names that attribute in the same change.

- **Do:** query by role and accessible name, and run the shared WAI-ARIA pattern check where the
  pattern exists.
- **Don't:** skip, loosen or delete a test to pass, or put a row in `spec-coverage-exempt.json`
  without a reason no test can reach.

**Checked by:** the `tests` and `spec-coverage` gates, the `enforce-test-exists` hook, and the
Vitest browser job in CI.

### 7. Examples

`packages/ui/examples/<name>/`: `examples.json` (`component`, `title`
`Components/<Category>/<Pascal>`, one entry per example) and one copyable `.vue` per example the
spec lists, the first `default.vue`. Each example is one card on the component page, and one card
is one thing a person or an agent would copy (the example standard, decision F12-GAL-2; the model is
Button and Tag):

1. **One value of a meaning axis per card** (`variant`, `severity`, `status`, `type`):
   `outline.vue`, `danger.vue`, `success.vue`. Never one card with every value side by side.
2. **An ordered scale is one comparison card** with the whole scale side by side: `sizes.vue`.
3. **No crossing cards** (`variant` × `size`, `variant` × `icon`) unless the combination behaves or
   looks different in a way the separate cards do not show; say such a fact in a summary ("size
   does not apply to link").
4. **One card per state** the component has (`loading.vue`, `disabled.vue`,
   `disabled-reason.vue`, `error.vue`, `empty.vue`, `readonly.vue`).
5. **One card per real use case** for a composition, named by the job; it may hold several
   controls.
6. **The file name is the id**: kebab, in the [`naming`](../rules/naming.md) vocabulary
   (`with-trailing-icon.vue`, never `icon-right.vue`). `default.vue` stays first, and a file whose
   content you keep keeps its name (the page anchor, the MCP `example` argument and the visual
   baseline read it).
7. **Every `examples.json` entry** has `name` (PascalCase, `WithIcon`), `group`, `summary` and
   `file` (and `json` for page JSON). Groups come from the closed list, in this order: Variants,
   Severities, Statuses, Types, Sizes, States, Icons, Content, Layout, Behavior, Compositions, and
   the file lists them in that order. `Default` joins Variants when the component has a variant
   axis; otherwise it has no group and stays first. One or two examples may stay ungrouped.
8. **Every summary says when to use the example** in short plain sentences (sentence case, no em
   dashes, inline code allowed). When a card is split, every fact of its old summary moves to the
   card it belongs to.
9. **The test checks every card against its name**: `<name>.test.ts` renders the example and
   asserts the look or state the name says (`data-variant`, `data-severity`, `data-size`,
   `disabled`, `aria-busy`).
10. **About 20 cards per component**; over that, merge or drop the least useful crossings.

Each example imports only `@aziontech/ui/*`, `@aziontech/icons` and `vue`, uses the sample data of
[`example-data`](../rules/example-data.md), and starts closed when the component opens and closes
([`azion-ui-overlays-closed-on-load`](../../rules/azion-ui-overlays-closed-on-load.md)). The docs
page (the example gallery at `/components/<name>`), the catalog, the MCP and the visual test of the
first example all follow from these files; the visual baseline of the first example does not: it
comes from the Visual baselines workflow on the pushed branch
([`/baselines-regenerate`](../commands/baselines-regenerate.md)), so `complete` stays red on a branch
that was never pushed.

- **Do:** show the component in its resting state and let the reader open it; give each card the
  one value, state or job its name says.
- **Don't:** add a Figma link, a docs-only helper, a card with a whole meaning axis
  (`variants.vue`, `severities.vue`, `statuses.vue`, `types.vue`) or a crossing the separate cards
  already show.

**Checked by:** the `complete` gate (one file per listed example, the first baseline committed),
the `examples-lint` gate (with the `examples.json` group check, `EXAMPLE_GROUPS_BLOCK` in
`packages/ui/scripts/lib/example-groups.mjs`), the `naming` gate (the aggregate files,
`EXAMPLE_STANDARD_BLOCKS` in `packages/ui/scripts/lib/naming-rules.mjs`), the component test and
the `overlays-closed-on-load` test.

### 8. Gates

Run `pnpm --filter @aziontech/ui build:exports` for a new export, add the `.size-limit.json` entry
([`bundle-budget`](../rules/bundle-budget.md)) at the measured size plus about 10 % (measure one
entry with `node scripts/check-size.mjs <name>`; it counts every shared module the entry imports,
`useLocale` and `cn` included) and run the branch gate profile:
`pnpm --filter @aziontech/ui gates -- --profile branch`, with lint, types, format, the server render
and the Vitest browser run of the new files (the Husky `pre-push` hook runs the same profile). Its
derived gates (catalog, llms, js-dts, exports, demos, size, change-scope) only warn: the branch
carries only hand-written source, and `pnpm sync:base` regenerates `catalog.json`, `catalog/`,
`llms/`, the demo copies and the ratchet baselines on the base after merge (decision SRC-1). The
full set (`--profile integration`) runs on the base, not on the branch. Before the pull request run
`pnpm --filter @aziontech/ui check:change-scope`: it reports derived or ratchet files in the diff
and changes spread over other components or blocks. When a gate fails, run it on the merge base
(`git merge-base HEAD origin/<base branch>`; `node packages/ui/scripts/lib/base-ref.mjs` prints the
base branch): a failure there too is pre-existing, so list it under "Pre-existing failures (not
fixed here)" in the pull request and do not fix it. To replay the write-time hooks on this change only, pass the
base: `node contributing/scripts/hooks-on-diff.mjs --base HEAD` (uncommitted work) or
`--base <first commit>^`, or `--base <the branch you started from>` for the whole branch. Without
`--base` it uses its default and prints which base it used (`--help` lists the options). Add `--pipeline` for a
new component: outside a Claude Code session `enforce-component-create` has no transcript to read
and blocks every new `.vue` without it. A new block adds
about 100 KB to the npm package (its files, `llms/blocks/` and the catalog), which the `toolkit`
gate holds to `scripts/package-size-budget.json`; the branch asks for the raise with a
`Budget-raise:` line in the pull request body, and the integrator records it in
`packages/ui/docs/reviews/size-budgets-v6.md` after merge ([`bundle-budget`](../rules/bundle-budget.md)).
A raise of up to 120 KB that names the new block needs no owner approval; a larger one, or a
raise of a JS entry in `.size-limit.json`, does (DECISIONS R4-OD-3). The full list and what runs only in CI are in
[CONTRIBUTING, Machine gates](../../CONTRIBUTING.md#machine-gates).

- **Do:** paste the table the runner prints into the pull request, and commit only the spec, the
  component or block folder, its examples, its test, its locale keys, its exports entry, its own
  `.size-limit.json` entry and its own visual baselines.
- **Don't:** commit `catalog.json`, `catalog/`, `llms/`, demo copies, `azion-ui.sources.css`, a
  `*-baseline.json` or `api-snapshot.json`; run `--update` or `--prune` on a ratchet; raise another
  entry's budget or edit `MAX_ASSERTIONS`; run `pnpm format`, `lint:fix` or the root `pnpm gates`
  over the whole tree; fix a failure the base already has; add an `eslint-disable`; or push with
  `--no-verify`.

**Checked by:** `run-gates.mjs` (every gate in `GATES`, `--profile branch`), `check:change-scope`,
the Husky `pre-push` hook, the pull request run of `governance.yml`, and `pnpm sync:base` with the
full gates on the base after merge.

### 9. `ui-craft` review

Run [`ui-craft`](../skills/ui-craft/SKILL.md) on the component, each example and every block that
imports it (on a block: the page SFC and every variant).

You do not read every skill. What to read depends on the kind of piece: a chart needs the chart
skill, a menu needs the navigation skill. One table holds that:
[`reading-list.json`](../skills/ui-craft/reading-list.json), shown as a page in
[`reading-list.md`](../skills/ui-craft/reading-list.md). Each component category, each block group,
examples, demos and docs pages have a row with the 3 to 6 skills to read (consumer skills in
`skills/` at the repo root) and the questions the review answers. The steps:

1. `pnpm --filter @aziontech/ui check:reading-list --changed` prints the row of every kind of piece your branch
   changed. For one kind, before you start, run
   `node packages/ui/scripts/check-reading-list.mjs --kind block/view`.
2. Read those skills, then answer each question on the piece, its examples and its variants.
3. Put the findings in the pull request, one heading per skill, and paste the lines that
   `pnpm --filter @aziontech/ui check:reading-list --changed --pr` prints (`Read for block/view: ...`).

The skills a kind does not read are listed with the reason in the same page. Their rules still hold:
the gates check them, and the questions every kind answers cover themes, keyboard, names, direction,
widths, motion and strings. A new category or block group gets its row in the same pull request, or
the `reading-list` gate fails ([`review-reading`](../rules/review-reading.md)).

- **Do:** fix every finding you can in the piece and its examples, then run steps 5 to 8 again.
  The blocks that import a changed component are read-only here: fix only a regression this
  change caused, and list the other findings with their reason.
- **Don't:** open the pull request with an open blocker, or drop a finding without its reason.

**Checked by:** the `reading-list` gate (every kind has a row, every skill in it exists, every visual
skill has a reader), `check:review-record` on the pull request text (a missing line is a
warning until 2027-01-29 and blocks from that day), and review: the report is a required section of
the pull request template.

### 10. Usage check

A fresh agent that knows nothing about the new piece must find it through the MCP, use the page it
built by role and name (`azion-ui page`), and pass `azion-ui doctor`:
`pnpm --filter @aziontech/ui run check:usage -- <name> "<task>" --report usage-report.md`, or the
**Usage check** workflow. The prompt is the product task, never the name.

- **Do:** fix the catalog text, intents or name when the check fails.
- **Don't:** rewrite the prompt, or raise `--max-turns` above its default of 40, until it passes:
  a session that runs out of turns is a failed check.

**Checked by:** `check-usage.mjs`; the pull request stays draft until it passes.

### 11. Pull request

Commit by context ([`git-workflow`](../rules/git-workflow.md), [`release-types`](../rules/release-types.md)),
write the release note of a `feat`, a `fix` or a breaking change
([`release-notes/`](../../release-notes/README.md): one small file with what changed, who it affects
and what to do), then open the pull request against the base branch (`node packages/ui/scripts/lib/base-ref.mjs`
prints it; today `feat/webkit-ai-ready`, `main` after 6.0) with [`/pr-open`](../commands/pr-open.md) from
`.github/pull_request_template.md`: `Closes #<n>`, the spec, the reviewer verdict, the gate table,
the `ui-craft` report, the usage report, the pre-existing failures and the screenshots (light,
dark, right to left, 320 px and 1920 px). Keep the branch current with `git rebase origin/<base
branch>`, never a merge; a conflict in a generated file takes the base version and is not
regenerated on the branch. A change to a shipped API follows the [component lifecycle](../../CONTRIBUTING.md#component-lifecycle)
and [`deprecation`](../rules/deprecation.md).

- **Do:** title the pull request as the commit release-please reads (`feat(ui): <name>`).
- **Don't:** mark a breaking change without `!` and its migration.

**Checked by:** commitlint on the title, the `api-diff`, `migrations` and `release-note` gates, and the head of
design's approval.

## Change an existing component

A change to a shipped component (an issue from **Change a component** or **Visual bug**) runs the
steps above from step 2, with the existing spec edited in place. Owner decision RP-7: only the
spec sections the change touches must meet today's template. Older gaps in the sections it does
not touch are listed in the pull request under "Pre-existing gaps (not fixed here)", not fixed in
it, and the spec review does not fail the change over them. The same holds for code, blocks and
gates: a failure the merge base already has goes under "Pre-existing failures (not fixed here)". The spec keeps its template version: a
spec without `template: 2` is not moved to it on a change.

The exact steps (status stays `implemented`, edit the touched sections, bump `spec_version`,
recompute the `checksum`, `spec-reviewer` in change mode, then the code) are in
[CONTRIBUTING, Change](../../CONTRIBUTING.md#change). There is no draft and approve round trip,
and `spec-validate` writes nothing on an implemented spec.

- **Do:** write every section you touch to today's template, and list the older gaps you saw in
  the pull request.
- **Don't:** set the spec back to `draft`, add `template: 2` without filling its four sections, or
  fix untouched sections in the same change.

**Checked by:** the `spec-integrity` gate (status and checksum), `api-diff` (a `spec_version`
bump on any API change), `spec-coverage` (a test for every new States row) and the reviewer's
change-mode verdict in the pull request.

## Demo flow

A demo flow is a set of routes in `apps/demos` that shows blocks working together as a product, on
mock data, and that an app installs with `npx @aziontech/ui add flow/<name>`. It goes from the
request to the pull request like a block; only the build differs. The app itself is described in
[`apps/demos/README.md`](../../apps/demos/README.md).

1. **Request.** Open an issue from **New demo flow** (`.github/ISSUE_TEMPLATE/new-demo-flow.yml`):
   the flow in plain words, its routes, the blocks it is expected to use, its agent task and the
   pieces no block draws yet.
2. **Research and reuse.** Find a block for every page with the MCP `search_blocks` (or
   `node packages/ui/src/cli/cli.js search "<words>"`), and check `search_demos` for a flow that
   already does the job. A page no block draws becomes a block first: open a **New block** issue and
   run [`/block-new`](../commands/block-new.md) before the flow goes on.
3. **Copy the blocks.** Pages are made only from block copies. From `apps/demos`, as in its README
   ("How it was built"):
   `node ../../packages/ui/src/cli/cli.js add <block> --dest src/blocks` (outside this repository,
   `npx @aziontech/ui add <block> --dest src/blocks`). Never edit a copy: when a page needs more
   from a block, change the block in `packages/ui/blocks/` (a prop, a slot, a `labels` entry or an
   event, through the block flow), run `pnpm --filter @aziontech/ui build:catalog`, and copy it again
   with `--force`.
4. **Wire the pages.** Each route in `src/routes/*.ts` renders a page in `src/pages/` that passes
   the block its data and handles its events. Glue is pure data, the router or a store (`src/lib/`):
   no `.vue`, no Azion UI component and no `h()`. A screen that is demo chrome (the demo bar) is
   allowed only through `apps/demos/demos-allowed.json` under `chrome`, with its reason; glue and
   seed ids are listed there too.
5. **Register the flow.** Add the flow and its routes to `apps/demos/flows.json` (every route belongs
   to exactly one flow; `labels` names a route whose title is set at run time) and one task to
   `apps/demos/agent-tasks.json`: steps by ARIA role and accessible name, as `npx @aziontech/ui page`
   runs them. When a flow changes, change its task in the same commit.
6. **Links.** Every `to`, `href`, `router.push`, route `example` and path constant must resolve to a
   real route, and a param must be an id the seed lookups in `demos-allowed.json` know. A link to a
   missing page gets a real page with seeded data, never an exception.
7. **Gates.** `pnpm --filter @aziontech/ui check:demos` and
   `pnpm --filter @aziontech/ui gates -- --profile branch`. The new pages and the block copies the
   flow adds are its source; `catalog/demos.json` is derived and `pnpm sync:base` regenerates it on
   the base after merge. In CI the
   `visual` job runs the agent tasks (`apps/visual/tests/agent-tasks.spec.ts`), crawls every demo
   link (`demo-links.spec.ts`) and screenshots every route (`demos.spec.ts`); new routes need their
   baselines from [`/baselines-regenerate`](../commands/baselines-regenerate.md).
8. **`ui-craft` review.** Run [`ui-craft`](../skills/ui-craft/SKILL.md) on every new page with the
   `demo` row of the reading list, as in step 9 above.
9. **Pull request.** As in step 11 above, with `Closes #<n>`, the gate table, the `ui-craft` report
   and the agent task's result.

- **Do:** add a missing option to the block upstream, then copy the block again.
- **Don't:** edit a file in `src/blocks`, put markup or components in glue, or add an exception
  list: the `demos` gate takes none.

**Checked by:** the `demos` gate (`check-demos.mjs`: copies byte for byte, chrome and glue listed,
no stale `catalog/demos.json`, every route in one flow, every link resolving), the agent tasks, demo
links and demo screenshots in the `visual` job, and review.

## Checklists

Each kind lists only what applies to it. A composition component, a content component, a page
section and a docs component are components too: run the component list first, then theirs. A page
block is a block.

### Component

- Spec approved before the build and `implemented` once the component is written, template 2,
  `stability: preview` ([`no-invention`](../rules/no-invention.md); `spec-integrity`, `spec-template`).
- Name, part words and file names ([`naming`](../rules/naming.md); `naming`), prop names and
  values from [`prop-vocabulary`](../rules/prop-vocabulary.md) (`naming`, `authoring`).
- Folder and script order ([`component-structure`](../rules/component-structure.md)); flat
  `./<name>` export in the typed shape ([`imports`](../rules/imports.md); `exports`).
- Typed props with JSDoc ([`props`](../rules/props.md)), the primary value as `defineModel`
  ([`v-model`](../rules/v-model.md)), typed events ([`emits`](../rules/emits.md)) with
  `(event, item)` payloads ([`event-payloads`](../rules/event-payloads.md)), typed slots
  ([`slots`](../rules/slots.md)), composables that return `readonly`
  ([`composables`](../rules/composables.md)); `validate-spec-compliance`, `authoring`.
- Own root, `href` switches link and button, `$attrs` on the root (merged with `cn` only when a
  consumer class must override a utility of the root: `cn` adds tailwind-merge, about 10 KB, to the
  entry), the `data-testid` fallback read with a `typeof` check, not an `as` cast (`assertions`), no
  `as` prop
  ([`root-element`](../rules/root-element.md)); state on `data-*`
  ([`component-states`](../rules/component-states.md)); `data-testid` is its own name
  ([`testid`](../rules/testid.md)).
- Classes inline on the root, variants on `data-*`, never a doubled line, two filled rows never
  touch, one orange, a container query never on its own container
  ([`styling`](../rules/styling.md) and the three rules it names; `validate-tokens`, `stylelint`, visual suite).
- Accessibility: WCAG 2.2 AA and APCA together, the accepted exceptions in `a11y-accepted.json`,
  visible focus, touch targets on a coarse pointer, `aria-*` attributes written kebab, no zoom on a
  phone input, required on the label and invalid only after a failed submit
  ([`accessibility`](../rules/accessibility.md), [`azion-ui-accessibility`](../../rules/azion-ui-accessibility.md);
  axe in `tests`).
- Keyboard: its own keys, `Esc` closes the top layer, keycaps only on a fine pointer
  ([`azion-ui-keyboard`](../../rules/azion-ui-keyboard.md); the keyboard sweep in `apps/visual`,
  whose baseline only shrinks).
- Motion from the theme with `motion-reduce:`, a decorative loop that settles
  ([`azion-ui-motion`](../../rules/azion-ui-motion.md); `validate-spec-compliance`); logical sides
  and no double flip under `dir="rtl"` ([`azion-ui-direction`](../../rules/azion-ui-direction.md)).
- Every built-in string in `src/locales/en/<component>.ts` (listed in `en.ts`), `pt-BR.ts` and `es.ts`
  ([`azion-ui-strings`](../../rules/azion-ui-strings.md); `toolkit`).
- An owner in `src/eslint-plugin/owners.json` for each native control or widget role it renders
  (`quality-lint`).
- A test ([`testing`](../rules/testing.md); `tests`, `spec-coverage`), examples
  ([`example-data`](../rules/example-data.md); `complete`), a budget
  ([`bundle-budget`](../rules/bundle-budget.md); `size`, `complete`), no prose comments
  ([`comments`](../rules/comments.md); `authoring`).
- Files, functions and props inside the [`CODE_QUALITY.md`](./CODE_QUALITY.md) § 3.1 limits and no
  new look-alike pair (`maintainability`, `look-alikes`, `duplication`, `assertions`).
- No derived file on the branch: `catalog.json`, `catalog/` and `llms/` are regenerated on the base
  by `pnpm sync:base` after merge (`catalog`, `llms`, warnings in the branch profile;
  `check:change-scope`). The visual baseline of the first example is committed from the Visual baselines workflow
  ([`/baselines-regenerate`](../commands/baselines-regenerate.md); `complete`; the `visual` job
  compares light and dark).

### Composition component

Only when the reader must reorder or leave out parts; otherwise stay one component.

- `index.ts` attaches the parts and a `./<name>-root` export points at the root `.vue`
  ([`compound-api`](../rules/compound-api.md); `complete`, `extension`).
- The whole anatomy: Root, Trigger, Content, Header, Title, Description, Body, Footer, Close as they
  apply. Content renders the overlay and the teleport, so there is no separate overlay or portal
  part; part words come from the closed list of [`naming`](../rules/naming.md) § 2.
- One folder per part (`<name>-<part>/<name>-<part>.vue`), the shared context in
  `injection-key.ts` beside the root; `data-state` on the root and Content.
- `index.ts` exports its context composable and type (`extension`).

### Content component

A diagram, table, callout, card, stats, quote, logos, code or chart is used in three channels. The
word means the channel registry, not the `content` folder: every component in `chart/`, `code/`,
`docs/` and `marketing/` and each entry of `CONTENT_CHANNELS` in
`packages/ui/scripts/lib/content-channels.mjs`. An inline atom in `content/` (a size, an amount, a
timestamp) is not one; its spec says so in Purpose or Best practices.

- Works through `app` (Vue import), `docs` (a `DocMarkdown` tag) and `site` (a page JSON entry),
  unless the channel registry in `packages/ui/scripts/lib/content-channels.mjs` records why not
  ([`azion-ui-content-channels`](../../rules/azion-ui-content-channels.md); `content-channels` test).
- Its docs page shows all three ways in, from the catalog `channels`.
- Props a JSON can carry; in the `chat` channel it also follows
  [`azion-ui-generative-ready`](../../rules/azion-ui-generative-ready.md) (`generative`).

#### Add a component to the chat channel

1. Check the [`azion-ui-generative-ready`](../../rules/azion-ui-generative-ready.md) contract against the component's spec: its props carry JSON, its content goes
   in the default slot, and it has an empty and an error state.
2. Add its entry, and its parts' entries, to `CHAT_COMPONENTS` in
   `packages/ui/scripts/lib/content-channels.mjs`: the folder, a `description`, the props a model
   may set, its `children` and any tighter `caps`.
3. Run `pnpm --filter @aziontech/ui build:catalog`; it derives the schema from the spec and writes
   `catalog/generative.json`.
4. Run `pnpm --filter @aziontech/ui check:generative` and the browser test
   `src/test/generative-ready.test.ts`; both must pass before the component ships in the channel.

#### What checks the chat channel

- `packages/ui/scripts/check-generative.mjs` (`check:generative`, the `generative` gate and the
  `toolkit` CI job) fails a chat component without a spec, a prop typed as a function or a
  component, a string or an array without its cap, an open object, an entry without a
  description, an actionable entry other than `Button` without a reason, a root that takes
  children with no default slot, and a component folder that builds markup from a string.
- `packages/ui/src/test/generative-ready.test.ts` (the browser suite) renders every catalog
  component from data with only its required props (and axe), with two streaming partial values,
  and with model-hostile strings, and fails on a throw, a console error, a Vue warning or an
  element built from a string.
- `packages/ui/test/generative/evals.test.mjs` (the `toolkit` tests) validates a set of model
  answers for the Azion console, valid and hostile, against the shipped catalog.

#### Why the chat channel is strict

Generative UI (decision GU-15) lets a model answer with the same components the console
uses. That only holds if a component cannot be broken by what a model sends: a half-streamed
array, a missing prop or a string with markup in it must still draw a readable, accessible view,
and nothing a model writes may run code in the page.

### Page section

A marketing band the site places from JSON ([`SECTIONS.md`](./SECTIONS.md)).

- Lives in `section/`, its name ends in `-section` and equals its `_id` in the site JSON
  ([`azion-ui-sections`](../../rules/azion-ui-sections.md); `naming`).
- Its props are the whole API and a JSON can carry them; a form emits `submit` and never posts.
- Fits the page column and the Web Design Guide
  ([`azion-ui-site-pages`](../../rules/azion-ui-site-pages.md),
  [`azion-ui-page-layout`](../../rules/azion-ui-page-layout.md)): regions never stacked flush,
  texture only behind text, one height for heading actions.
- Its picture is an illustration, a product visual or a scene from the bank
  ([`asset-create`](../skills/asset-create/SKILL.md)).
- Counted by the marketing inventory (`marketing-inventory`).

### Docs component

A piece readers see on the docs site.

- Lives in `docs/`, its name starts with `doc-` ([`naming`](../rules/naming.md); `naming`).
- Renders from a `DocMarkdown` tag in a Markdown page, so its props are plain values.
- Guidance it shows uses Do and Don't ([`authoring-docs`](../rules/authoring-docs.md);
  `docs-markdown`).

### Block

A screen an agent copies with `azion-ui add` ([`blocks`](../rules/blocks.md)).

- `packages/ui/blocks/<group>/<group>-<what>/` with `block.json` (intents in English and pt-BR,
  skills, `stability: "preview"`, the official Azion `products` the block and each variant draw,
  and `aliases` for a generic variant named after a product, such as `Workload` for `Service`), the page SFC, `sample.ts`, `variants/` and `guidelines.md`
  (`blocks`, `naming`).
- 3 to 10 variants, one per real state, each with a line that says when to use it; a `summary` of at
  most 320 characters; guideline tables that match the page (`blocks`).
- The page takes its data through typed props, a left-out prop shows the empty state, and it
  fakes no backend; `variants/preview.vue` passes `sample.ts`; a variant imports the page and passes props (`blocks`, `duplication`).
- Built only from `@aziontech/ui` components, which own every native control (`quality-lint`), and
  inside [`CODE_QUALITY.md`](./CODE_QUALITY.md) § 3.12 (`maintainability`); only layout utilities on
  an Azion UI tag, never `gap-*` on `Field.Set` or `text-*` on `Field.Legend`
  (`azion-ui/no-style-override`, the consumer lint of `blocks`).
- Sample data from [`example-data`](../rules/example-data.md); overlays start closed; a task screen
  declares its keyboard entry in `block.json`
  ([`azion-ui-keyboard`](../../rules/azion-ui-keyboard.md)).
- The page layout and navigation levels ([`azion-ui-page-layout`](../../rules/azion-ui-page-layout.md),
  [`azion-ui-navigation-levels`](../../rules/azion-ui-navigation-levels.md),
  [`azion-ui-header-search`](../../rules/azion-ui-header-search.md)).
- A test at `src/test/blocks/<group>/<block>.test.ts` ([`testing`](../rules/testing.md); `blocks`).
- A docs thumbnail in both themes (`docs-tests`), made from the block's visual baselines: a new
  block has none until the Visual baselines workflow runs on the branch
  ([`/baselines-regenerate`](../commands/baselines-regenerate.md)), so `docs-tests` stays red until
  then; and every SFC mounted by `copyable-sfcs` in CI.
- The npm package budget (`toolkit`, `scripts/package-size-budget.json`): a raise needs its
  `Budget-raise:` line.

### Page block

A whole site page, at `blocks/page/page-<type>/` with `surface: "site"`.

- One `SitePage` over the page JSON in `sample.ts`, each entry `{ _id, props }` seeded from its
  section's site JSON ([`azion-ui-site-pages`](../../rules/azion-ui-site-pages.md); `blocks`).
- Lists the `azion-ui-site-pages` skill and is composed inside the `shell/shell-site` layout.

### Demo flow

A set of routes in `apps/demos` ([Demo flow](#demo-flow)).

- An issue from **New demo flow**; every piece no block drew went through `block-new` first.
- Pages made only from block copies in `src/blocks`, each its canonical block byte for byte and
  recorded in `azion-ui.blocks.json` (`demos`).
- Glue is pure data, the router or a store; chrome only through `demos-allowed.json` with its reason
  (`demos`).
- The routes in `flows.json`, one flow each, and `catalog/demos.json` left to `pnpm sync:base`
  on the base after merge (`demos`).
- One task in `agent-tasks.json` that an agent finishes by role and name (`visual`).
- Every link resolves to a real route with seeded ids (`demos`, `demo-links.spec.ts`).
- The `ui-craft` review on every new page, and the route baselines from the Visual baselines
  workflow (`visual`).

The lifecycle of a shipped component (change, deprecate, remove, preview and GA) is in
[CONTRIBUTING, Component lifecycle](../../CONTRIBUTING.md#component-lifecycle).
