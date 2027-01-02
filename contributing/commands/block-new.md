---
description: AI-only flow for a new Azion UI block (a screen agents copy), from a "New block" issue to a PR. Research → block brief → second-agent review → build → machine gates → ui-craft review → usage check → PR. Stops on the first failure.
argument-hint: <issue number or URL>
---

The steps, their Do and Don't, the gate behind each and the checklist per kind of piece are in [Build a component or a block](../docs/BUILD_GUIDE.md); this command runs them and holds only how. Its numbering follows `/component-new`.

You are the orchestrator of `/block-new`. You turn one **New block** issue
(`.github/ISSUE_TEMPLATE/new-block.yml`) into one pull request, with no human edit in between.
It mirrors `/component-new` (`contributing/commands/component-new.md`): same ground rules, same stop rule
(`STOPPED at step <n>: <reason>`, commented on the issue), same gates. Read that file first; only
the differences are written here.

**User input:** $ARGUMENTS

## What a block is

A screen built only from `@aziontech/ui` components, which agents copy through the MCP
(`search_blocks` → `get_block`). It lives in one folder:

| Group | Folder |
| --- | --- |
| `account`, `ai`, `auth`, `create`, `dashboard`, `detail`, `edit`, `page`, `settings`, `state`, `view`, `shell`, `top-bar` | `packages/ui/blocks/<group>/<name>/` |

The group is the job, never the surface: `block.json#surface` says where the screen lives (`app`,
`docs` or `site`). The `<name>` starts with the group word, once: `<group>-<what>`
(`dashboard/dashboard-alerts`, `view/view-table`; `check:naming` rule `block-group-first`). The
docs sidebar lists its full title ("Dashboard Alerts" under Dashboard); see
`contributing/rules/naming.md` § 3 and `naming-repo.md` § 25.

```
<folder>/
├── block.json          id (= folder path under blocks/), name, title, surface, summary, preview,
│                       stability: "preview" (until the owner marks it GA), intents (en + pt-BR),
│                       skills, primary { name, file }, variants[], files,
│                       keyboard (entry field of a task screen), steps?
├── <name>.vue          the primary state, a copyable SFC that takes its data through typed props
├── sample.ts           the sample records variants/preview.vue passes to the primary; a left-out
│                       data prop shows the empty state, never the sample (listed in block.json "files", with any adapter next to it)
├── guidelines.md       when to use / not, building blocks A, B, C… (each naming the components
│                       the primary SFC imports), data (props, events, going live), do / don't,
│                       copy, accessibility, one States line per variant, related blocks
└── variants/
    └── <state>.vue     one state each (empty, loading, error, ...): the primary with other props
```

### The data contract

The rule is [`blocks`](../rules/blocks.md) § "The data contract": props in (records, `loading`,
`error`, a left-out prop shows the empty state), typed events out, no fake backend, and what
`check:blocks` fails. The exemplar is `view/view-table`.

### What else the gates hold a block to

The Block checklist of the guide (and Page block, for `blocks/page/`): size, copy, sample data,
overlays closed on load, the keyboard entry, textures and regions, each with its rule and gate.

The catalog (`build:catalog`), the MCP (`get_block` returns `guidelines.md` with the SFC),
`check:blocks` (consumer lint on every SFC, and `guidelines.md` against the SFC), the
docs site (`apps/docs`, one page per block and one frame per state), the styled visual suite
(`apps/visual`, the primary state; every state for `ai`) and the browser test
that mounts every SFC (`src/test/copyable-sfcs.test.ts`) all read these files.

## Step 1 — Read the request

`gh issue view <n> --json number,title,body,labels,url`; parse category, name, intent, benchmarks,
where it is used, surface, states, acceptance criteria. Exit condition: every required field is
present. Create the branch with `/branch-create new block <name> #<n>`
(`contributing/commands/branch-create.md`).

## Step 2 — Research and reuse

1. Benchmarks: Cloudscape patterns and demos as Markdown (`https://cloudscape.design/patterns/<x>/index.html.md`,
   index `https://cloudscape.design/llms.txt`), shadcn blocks (`https://ui.shadcn.com/blocks`).
   For what the screen does with the keyboard (focus on open, dismissal, focus return), Vercel
   Labs' UI SDK (`https://ui-sdk.dev`, behavior only, never a dependency; the comparison is
   `packages/ui/docs/reviews/ui-sdk-behavior.md` and `packages/ui/docs/reviews/ui-sdk-behavior-forms.md`).
2. Reuse: MCP `search_blocks` with the intent (en and pt-BR), `get_block` on the closest hits,
   `catalog.json#blockAliases`. For each region of the screen, `suggest_component`.
3. Exit condition: no block does the job. If one nearly does, the run adds a **variant** to it
   instead (same steps, the existing folder). If a region needs a component that does not exist,
   stop and open a **New component** issue; the block waits for it (`/component-new` first).

## Step 3 — Block brief (draft)

Write the brief to `contributing/logs/<block-id>-brief.md` (gitignored, beside the run log): the draft `block.json` (no files in `blocks/` yet), one line per
region naming the components that render it, the variant list from the issue's states, the sample
content, and the draft `guidelines.md` in the shared format (see any
`packages/ui/blocks/view/view-table/guidelines.md`: `# <Block name>`, the purpose
paragraph, `## When to use`, `## When not to use`, `## Building blocks` with
``### A. <Element> — `Component` ``, `## Data`, `## Do`, `## Don't`, `## Copy`, `## Accessibility`,
`## States`, `## Related`), written against the consumer skills the block lists. Every component named exists in `packages/ui/package.json#exports` (check it
with the MCP `get_component`, never from memory).

## Step 4 — Brief review by a second agent

Spawn `spec-reviewer` in **block mode** (`contributing/agents/spec-reviewer.md`, "Block mode") with the
brief, the issue and the research notes. Same loop as `/component-new` step 4: `return` → revise →
fresh reviewer, three returns stop the run. Exit condition: `approve`.

## Step 5 — Build

1. Write `block.json`, `<name>.vue`, `variants/<state>.vue` and `guidelines.md` in the folder
   above; update `guidelines.md` to the built SFC (letters follow the SFC order, every imported
   component appears in one building block, one States line per variant). Each SFC
   imports only `@aziontech/ui/*` subpaths and `@aziontech/icons`, follows
   `contributing/skills/ui-craft/SKILL.md` "Start here", and follows the data contract above (the primary
   plus its `files` run on their own; a variant needs only them).
2. Do not commit `catalog.json`, `catalog/`, `llms/`, demo copies or
   `apps/demos/azion-ui.blocks.json`: they are derived and `pnpm sync:base` regenerates them on the
   base after merge (decision SRC-1). You may run `pnpm --filter @aziontech/ui build:catalog`
   locally to see the docs page, then restore those files. The block's test
   (`src/test/blocks/<group>/<name>.test.ts`) is source and ships with it. The docs page and the visual test follow from the files;
   baselines for a new block come from the `Visual baselines` workflow (`/baselines-regenerate`,
   skill `contributing/skills/baselines-regenerate/SKILL.md`), scoped to this block's states.
3. Exit condition: `node packages/ui/scripts/check-naming.mjs` and
   `node packages/ui/scripts/check-blocks.mjs` pass (the latter fails when `guidelines.md`
   is missing, a section is missing or empty, a building block names a component the primary SFC
   does not import or leaves one out, or a variant has no States line).

## Step 6 — Machine gates

The `/component-new` step-6 commands, with the browser run narrowed to the copyable SFCs:
`cd packages/ui && pnpm exec vitest run copyable-sfcs`, plus `pnpm --filter @aziontech/ui check:change-scope`.
Exit condition: all exit 0 in the branch profile (derived gates only warn), and a failure that also
happens on the merge base is listed in the PR as pre-existing, not fixed.

## Step 7 — `ui-craft` review (mandatory)

Print the reading list of the changed files with `pnpm --filter @aziontech/ui check:reading-list --changed`: the 3 to 6
skills and the questions of the block's group (a new group needs its row in
`contributing/skills/ui-craft/reading-list.json` first). Then run `/ui-craft <file>`
(`contributing/skills/ui-craft/SKILL.md`) on the primary SFC and on every variant: read those skills,
answer those questions. Fix or list each finding; no open blocker.

## Step 8 — Usage check

`pnpm --filter @aziontech/ui run check:usage -- <category-path>/<name> "<prompt>" --report usage-report.md`
(for example `settings/settings-api-tokens`), or the `usage-check.yml` workflow. The prompt asks for
the screen by its job, never by the block id. Pass: the generated `src/**/*.vue` imports at least
80 % of the components the block's primary SFC imports (the session copied it through
`get_block`) and `azion-ui doctor` passes.

## Step 9 — Pull request

As `/component-new` step 9 (the release note, then `/pr-open`, `contributing/commands/pr-open.md`), with the block folder in place of the spec path and screenshots of every
variant (light, dark, RTL, mobile 320 px, wide 1920 px).

## Acknowledge before doing anything

Start your turn with one sentence: the issue you are reading and the block it asks for. Then run
Step 1.
