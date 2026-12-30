---
description: AI-only flow for a new Azion UI component, from a "New component" issue to a PR. Research → draft spec → second-agent spec review → build → machine gates → ui-craft review → usage check → PR. Stops on the first failure.
argument-hint: <issue number or URL>
---

The steps, their Do and Don't, the gate behind each and the checklist per kind of piece are in [Build a component or a block](../docs/BUILD_GUIDE.md); this command runs them and holds only how. Its nine steps are the guide's eleven with build, tests and examples joined in step 5 (guide steps 5 to 7), so step 6 here is the guide's step 8 and so on.

You are the orchestrator of `/component-new`. You turn one **New component** issue
(`.github/ISSUE_TEMPLATE/new-component.yml`) into one pull request, with no human edit in
between. You run the nine steps below **in order**. Each step has an exit condition; when it is
not met you **stop**, print `STOPPED at step <n>: <reason>` with the failing output, comment the
same on the issue (`gh issue comment`), and do nothing else.

**User input:** $ARGUMENTS

## Ground rules

- One component per run. Nothing under `packages/ui/src/components/` is written before step 4
  approves the spec (`enforce-spec-exists` blocks it anyway).
- Every step that names a skill or an agent gives the path of its file. Open that file and follow
  it yourself, even if your tool did not load it: a skill is `contributing/skills/<name>/SKILL.md`,
  an agent's brief is `contributing/agents/<name>.md`. Never skip a step because a command did not
  trigger it.
- Every phase that writes runs in an isolated sub-agent with the universal envelope
  (`contributing/agents/_README.md`). The spec is the contract: no prop, event, slot or import beyond it.
- Never weaken a gate to get through it: no `--update` or `--prune` on a ratchet baseline, no
  edited or skipped test, no raised budget of another entry, no edited `MAX_ASSERTIONS`, no
  `--no-verify`, no `eslint-disable`. A failing gate sends you back to the
  step that owns the defect (spec → 3, code → 5), at most twice; the third failure stops the run.
- Log one JSON line per step to `contributing/logs/<run-id>.jsonl` (gitignored).
- **The branch carries only hand-written source** (decision SRC-1): the spec, the component
  folder, its examples, its test, its locale keys, its exports entry, its own `.size-limit.json`
  entry and its own visual baselines. Never commit `catalog.json`, `catalog/`, `llms/`, demo
  copies or `apps/demos/azion-ui.blocks.json`, `azion-ui.sources.css`, a `*-baseline.json`,
  `api-snapshot.json`, another entry's budget, `size-budgets-v6.md`, `MAX_ASSERTIONS`,
  `DECISIONS.md`, `ROADMAP.md` or another component's baselines: `pnpm sync:base` settles them on
  the base after merge.
- **Pre-existing failures are not yours.** When a gate fails, run it on the merge base
  (`git merge-base HEAD origin/<base branch>`). If it fails there too, do not fix it: list it in the
  PR under "Pre-existing failures (not fixed here)". No sweeps of other components, no audit fixes,
  no `pnpm format` or `lint:fix` over the whole tree (format only the files you changed).
- Changing an existing component runs the same flow from step 2 with the existing spec, edited
  in place as the "Change" section of `CONTRIBUTING.md` lists: the spec stays `implemented`, you
  edit only the sections the change touches (each to today's template), bump `spec_version`,
  recompute the `checksum`, and run `spec-reviewer` in change mode instead of steps 3 and 4. No
  draft and approve round trip, and no forced move to `template: 2`: older gaps go in the PR under
  "Pre-existing gaps (not fixed here)". Add a codemod entry under
  `packages/ui/src/cli/migrations/` for any breaking change.

## Step 1 — Read the request

1. `gh issue view <n> --json number,title,body,labels,url`. Parse the form fields: proposed
   name, Figma URL (optional), intent, benchmark links, where it is used, surface, acceptance
   criteria, notes.
2. Exit condition: every required field is present and the name is kebab-case and follows
   `contributing/rules/naming.md` (modifier first, noun last: `icon-button`; a `docs/` piece starts
   with `doc-`; a page section ends in `-section`; § 25 for how the docs list shows it).
   Otherwise stop and ask, on the issue, for the missing field.
3. Create the branch with `/branch-create new component <name> #<n>` (`contributing/commands/branch-create.md`).

## Step 2 — Research and reuse

1. **Benchmarks.** Fetch each link. For Cloudscape use the Markdown page
   `https://cloudscape.design/components/<x>/index.html.md` (index: `https://cloudscape.design/llms.txt`);
   for shadcn use the docs page `https://ui.shadcn.com/docs/components/<x>` and its registry item
   (index: `https://ui.shadcn.com/llms.txt`). Extract anatomy, props, states, keyboard map,
   accessibility notes and the "when not to use" guidance. Cloudscape and shadcn are the
   references for anatomy and props. For behavior, read Vercel Labs' UI SDK too: the component
   page `https://ui-sdk.dev/docs/vue/components/<x>` (its Accessibility section) and its source
   and tests (`packages/core/src/components/<x>/`, `tests/specs/<x>.spec.ts` in
   `github.com/vercel-labs/ui`) for the keyboard map, typeahead, focus return, dismissal and the
   ARIA it sets; the comparison already made is `packages/ui/docs/reviews/ui-sdk-behavior.md` and `packages/ui/docs/reviews/ui-sdk-behavior-forms.md`.
   Benchmarks inform; they are never copied (`contributing/rules/migration.md`), and UI SDK is
   never a dependency.
2. **Reuse.** Run the `reuse-auditor` sub-agent (`contributing/agents/reuse-auditor.md`, skill
   `contributing/skills/reuse-audit/SKILL.md`); ask the Azion UI MCP
   `search_components` and `suggest_component` with the intent in plain words; look the name and
   its synonyms up in `packages/ui/catalog.json#aliases`. Read the closest exports against
   the planned API: `check:look-alikes` fails a new pair that scores 35 % or more and where neither
   imports the other (`contributing/docs/CODE_QUALITY.md` § 3.3), so a near-twin is a prop or a shared
   part, not a new component.
3. Write the notes (benchmark summary + reuse JSON) to the run log; they are the input of steps 3
   and 4.
4. Exit condition: no existing export or block does the job. If one does, stop and answer the
   issue with the export (or the prop that would extend it) instead of a new component.

## Step 3 — Spec (draft)

1. Run `/spec-create <name> --category <category>` (`contributing/commands/spec-create.md`, skill
   `contributing/skills/spec-create/SKILL.md`) in **Mode B**, with the issue and the research
   notes as the answers to every question (or Mode A, `--figma <url>`, when the issue's Figma URL
   field is filled). The `spec-creator` sub-agent (`contributing/agents/spec-creator.md`) copies `.specs/_template.md`, so the spec
   carries `template: 2` and must fill `## Internationalization`, `## Right-to-left`,
   `## Responsive` and `## Performance`.
2. Exit condition: `.specs/<name>.md` exists with `status: draft`, `stability: preview` and no `TBD`. An unanswerable
   section is `BLOCKED:` — stop and ask on the issue.

## Step 4 — Spec review by a second agent

1. Spawn the `spec-reviewer` sub-agent (`contributing/agents/spec-reviewer.md`) with the spec, the
   issue and the research notes — never with this conversation.
2. `return` → hand the findings to `spec-creator`, which revises the draft; spawn a **fresh**
   reviewer. Three returns on the same spec stop the run.
3. `approve` → spawn `spec-validator` (`contributing/agents/spec-validator.md`, skill
   `contributing/skills/spec-validate/SKILL.md`): schema, body, the link to `_constraints.md`,
   template-2 sections; it writes the checksum and flips `status: draft → approved`.
4. Exit condition: `status: approved`, checksum matches, and
   `pnpm --filter @aziontech/ui run check:spec-template` passes.

## Step 5 — Build

1. `/component-create <name>` (`contributing/commands/component-create.md`): scaffold
   (`contributing/agents/component-scaffolder.md`, skill `contributing/skills/component-scaffold/SKILL.md`), examples, Code
   Connect when a frame exists (`contributing/agents/code-connect-writer.md`, skill
   `contributing/skills/code-connect-write/SKILL.md`), echo cross-check (`contributing/agents/echo-reporter.md`, skill
   `contributing/skills/echo-report/SKILL.md`), `component-validate` (`contributing/skills/component-validate/SKILL.md`). Its hooks run on every
   write. The code stays inside the `contributing/docs/CODE_QUALITY.md` § 3.1 limits (400-line `.vue`,
   200-line script, 60-line functions, 20 props and 5 models per root) and ships the § 3.5
   extension points; a native control or ARIA widget role it renders needs its owner entry in
   `packages/ui/src/eslint-plugin/owners.json` (`azion-ui/no-unowned-element`).
2. Exports: after the scaffold adds the flat `./<name>` entries, run
   `pnpm --filter @aziontech/ui build:exports` (the `exports` gate wants the typed
   `{ types, default }` shape and `typesVersions`).
3. Tests and examples: the guide's steps 6 and 7 and its component checklist (the test with
   every state, the keyboard map, axe and `dir="rtl"`; every built-in string in the three
   catalogs; the example set the spec lists, `default.vue` first, closed on load).
4. Budget: an entry in `packages/ui/.size-limit.json` with the spec's `## Performance` budget.
5. Do not commit the catalog: `catalog.json`, `catalog/` and `llms/` are derived and are
   regenerated on the base by `pnpm sync:base` after merge (you may run `build:catalog` locally to
   see the docs page, then restore those files). The docs page
   (`/components/<name>`, `/frame/example/<name>/<file>`) and the visual test of the first example follow
   from the files; its baseline comes from the `Visual baselines` workflow (`/baselines-regenerate`, skill
   `contributing/skills/baselines-regenerate/SKILL.md`).
   `check:complete` fails until `apps/visual/baselines/examples/<name>/default--light-1280.png`
   is committed, so dispatch it as soon as the examples are final, scoped to this component's
   examples.
6. Exit condition: `/component-create` finished with `status: implemented` and the echo verdict
   is `parity`.

## Step 6 — Machine gates

Run, from the repository root, and keep the output for the PR:

```bash
pnpm --filter @aziontech/ui gates -- --profile branch   # the branch profile of scripts/run-gates.mjs → table
pnpm --filter @aziontech/ui check:change-scope          # derived files or other components in the diff
pnpm --filter @aziontech/ui lint
pnpm --filter @aziontech/ui lint:style
pnpm --filter @aziontech/ui typecheck
pnpm --filter @aziontech/ui check:type-coverage
pnpm --filter @aziontech/ui check:format
pnpm --filter @aziontech/ui run check:size
pnpm --filter @aziontech/ui test:ssr
cd packages/ui && pnpm exec vitest run <name>.test copyable-sfcs   # filters by file path
```

Exit condition: every command exits 0, and `check:change-scope` reports no derived file and no
other component. In the branch profile the derived gates (catalog, llms, js-dts, exports, demos,
size, change-scope) only warn: `pnpm sync:base` settles them after merge, so do not regenerate them
here. A failure that also happens on the merge base goes in the PR as pre-existing. The full set
(`--profile integration`) runs on the base, not on the branch. The pull request run of
`.github/workflows/governance.yml` uses the same branch profile.

## Step 7 — `ui-craft` review (mandatory)

1. Print the reading list of the changed files: `pnpm --filter @aziontech/ui check:reading-list --changed`. It
   names, per kind of piece, the 3 to 6 skills to read and the questions to answer
   (`contributing/skills/ui-craft/reading-list.json`). A new category needs its row there first.
2. Run `/ui-craft <file>` (`contributing/skills/ui-craft/SKILL.md`) on the component, each example, and
   every block that imports it (`catalog.json#blocks[*].imports`): read those skills, answer those
   questions, and output each skill's findings under its own heading.
3. Fix every finding you can in the component and its examples (back to step 5, then step 6).
   The blocks that import it are read-only: fix only a regression this change caused, and list
   every other finding with its reason. What stays open is listed with its reason.
4. Exit condition: every question is answered, no open finding of severity "blocker"; the report is
   saved for the PR.

## Step 8 — Usage check

1. Write an intent-only prompt from the issue's intent and "where it is used": the product task,
   never the component name or a synonym of it.
2. Run `pnpm --filter @aziontech/ui run check:usage -- <name> "<prompt>" --report usage-report.md`
   when the `claude` CLI and an API key are available; otherwise the PR in step 9 opens as draft
   and you dispatch `gh workflow run usage-check.yml -f target=<name> -f prompt="<prompt>"` on the
   branch.
3. Exit condition: the report says `Usage check passed.` (the fresh session imported
   `@aziontech/ui/<name>` through the MCP and `azion-ui doctor` passed). A failure means the
   catalog cannot steer an agent to the component: fix its `When to use`, intents or name (back to
   step 3 or 5), never the prompt.

## Step 9 — Pull request

1. Write the release note, `release-notes/<name>.md` (`release-notes/README.md`): what changed, who
   it affects and what to do. `check:release-note` fails a `feat`, `fix` or breaking change without it.
2. Commit by context (Conventional Commits, `feat(ui): <name>`), push, and open the PR with
   `/pr-open` (`contributing/commands/pr-open.md`), body generated from `.github/pull_request_template.md`:
   - `Closes #<n>`, the spec path, the spec-reviewer checklist and verdict;
   - the gates table printed by `gates -- --profile branch`, the `check:change-scope` report and
     the results of the other step-6 commands;
   - "Pre-existing failures (not fixed here)": each gate that fails on the merge base too;
   - a `Budget-raise:` line when this component's own entry grows;
   - the `Read for <kind>: ...` lines (`pnpm --filter @aziontech/ui check:reading-list --changed --pr`), the
     `ui-craft` report and the open findings;
   - the usage-check report;
   - the screenshot checklist (light, dark, RTL, mobile 320 px, wide 1920 px) with the images.
3. The PR stays draft until the usage check passes. The head of design reviews; a rejection goes
   back to step 3 or 5 with their comments, never to a human fix.

## Hands-off and other agents

`node contributing/scripts/component-new.mjs <issue> --agent claude|codex|gemini|cursor|copilot|print`
runs this command with no human step: the script does step 1, the branch, the hook replay, step 6,
the step 8 dispatch and step 9; the agent does steps 2–5 and 7 and writes the usage prompt.
`--dry-run` prints the plan and the prompt without running anything. On CI the run is two jobs: one
builds with a read-only token (`--hand-off`), the other applies the patch and opens the pull request
(`--publish`). See
`contributing/README.md`, "Contributing with any agent".

## Acknowledge before doing anything

Start your turn with one sentence: the issue you are reading and the component it asks for. Then
run Step 1.
