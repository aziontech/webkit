<h1 align="center">Azion UI Monorepo</h1>

<p align="center">
  <a href="https://github.com/aziontech/webkit/actions/workflows/governance.yml?query=event%3Apull_request"><img src="https://github.com/aziontech/webkit/actions/workflows/governance.yml/badge.svg?event=pull_request" alt="Governance"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-yellow.svg" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/node-%3E%3D24-brightgreen" alt="Node >=24">
  <img src="https://img.shields.io/badge/pnpm-12.x-orange" alt="pnpm 12.x">
  <img src="https://img.shields.io/badge/Vue-3.5%2B-42b883" alt="Vue 3.5+">
</p>

The shared front-end foundation for Azion products. Azion UI ships the Vue components, design tokens, and icon fonts that keep Console, Marketplace, and partner surfaces visually and behaviorally consistent.

> Upgrading a 5.x app? The package is now `@aziontech/ui` and its MCP server `@aziontech/ui-mcp`: run `npx @aziontech/ui migrate v6` ([MIGRATION_V6.md § 0](./packages/ui/MIGRATION_V6.md#0-the-package-is-now-aziontechui)).

## The goal: an agentic AI Azion UI

Azion UI is built so that **AI agents build Azion screens, and people review them**. Every part of
the package exists to make an agent's first attempt correct:

- **Agents find the right piece instead of guessing.** The `azion-ui` MCP server, `catalog.json` and
  `azion-ui search` answer "which component or screen fits this job" from the real package.
- **Agents start from reviewed screens, not from scratch.** Blocks (`azion-ui add <block-id>`) are
  finished, accessible screens an agent copies and only changes the content of.
- **Machines check the result, not reviewers' memory.** Lint rules, `azion-ui check`, type checks
  and browser tests reject off-standard code in the agent's own loop, before a person looks at it.
- **One way to do each thing.** Same prop names, event shapes and file layout everywhere, so what
  an agent learns from one component holds for all of them.

Old or unused parts are removed rather than kept for compatibility. Breaking changes ship as a new
major version (v6), with `azion-ui migrate` to move existing apps across.

Every component follows one [component lifecycle](./CONTRIBUTING.md#component-lifecycle) — Add, Change, Deprecate, Remove — spec first, enforced by CI gates.

## For AI agents: start here

Two doors, one prompt each. Copy the prompt for what you are doing into your agent (Claude Code,
Codex, Cursor, Copilot, Gemini); it works the same in any of them.

### Build with Azion UI

This is the same prompt as the Start building card on [design.azion.run](https://design.azion.run/).

```text
Build my app with Azion UI (Vue 3). Follow these steps in order.

1. Start from the demos.
   - The whole console as the demos show it: run `npx @aziontech/ui create <name> --template app` (use `--template site` for a marketing site, `--template docs` for a documentation site). It copies every demo page of this release and runs `init`.
   - Only some screens (most apps): create a Vue app with TypeScript and Vue Router (`npm create vue@latest <name>`), delete its starter views, components and assets, run `git init`, then `npx @aziontech/ui init`. Step 4 adds one flow per screen, and the first flow brings the console layout; run `npx @aziontech/ui add shell/shell-console` only when no flow fits.
   - An existing Vue app: run `git init` if it is not a repository yet, then `npx @aziontech/ui init`, and go on as above.
2. Before writing any UI, read `AGENTS.md`, the `azion-ui-usage` skill in `.agents/skills/` and the skill it points to for each task (for a console, `azion-ui-navigation` first), and the rules in `.agents/rules/`. Use the `azion-ui` MCP server for every lookup.
3. Import correctly.
   - Once, in `src/main.ts`, keep what `create` or `init` already wired; otherwise add `import './azion-ui.css'` (the file `init` writes) and `import '@aziontech/icons'`, mount one `ConfigProvider` at the app root, and wire toasts with `.use(ToastPlugin)` unless a `<Toaster>` is already mounted.
   - One component per import, from its own path: `import Button from '@aziontech/ui/button'`. The binding is the last path segment in PascalCase (`@aziontech/ui/icon-button` is `IconButton`).
   - A component made of parts (Dialog, Table, Tabs): import the root once and use its parts with a dot (`<Dialog.Header>`). Import `@aziontech/ui/<name>-root` when you only need the root.
   - Never guess a path: get it from `get_import` or `get_component`. Never import from `@aziontech/ui` alone, from a category path (`@aziontech/ui/action/button`) or from `src/`.
   - Icons are `<i class="az az-<name>" />`. Colours, spacing and type come from `@aziontech/theme` tokens only: no hex values, no Tailwind colour names.
4. For every screen, in this order:
   - the demo flow that does it (`search_demos`, or `npx @aziontech/ui add flow` to list them, then `npx @aziontech/ui add flow/<name>`);
   - otherwise the block (`search_blocks`, then `npx @aziontech/ui add <block-id>`);
   - otherwise existing components only, used exactly as `get_component` documents them.
   Never hand-build a control, and never edit a copied block: pass your content and data through its props and handle its events. A block that needs a change gets it upstream, then `add <block-id> --force`.
   Demo flows run on sample data: replace the sample imports and the demo store in your own pages and glue (`src/pages`, `src/lib`) with your data, and pass it to the blocks through their props.
5. If nothing existing fits, stop and tell me what is missing. Do not invent it.
6. It is done only when `npx @aziontech/ui check --strict`, the type check (`npm run type-check` when the app has that script, otherwise `npx vue-tsc --noEmit`) and the build pass, and `.github/workflows/azion-ui.yml` (written by `create` and `init`) is committed, so every pull request runs the same checks.
```

### Contribute to Azion UI

This is the same prompt as the Start contributing card on [design.azion.run](https://design.azion.run/).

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

Building an app? Use [`skills/`](./skills/) and [`rules/`](./rules/) (`init` copies them into the
app's `.agents/`). `contributing/`, `.specs/` and `apps/` belong to the people who maintain Azion
UI; do not build screens from them.

## Building with Azion UI (consume)

The path for apps and screens that use the packages, in the order of the
[build prompt](#build-with-azion-ui). Agents without the `azion-ui` MCP read
`node_modules/@aziontech/ui/llms/llms.txt`, a page per block, component and foundation.

### Use in your app

The `ui` CLI ships inside the `@aziontech/ui` package — there is no separate CLI to install.

There are three starts, all from the demos.

**The whole console as the demos show it.** `create` writes a Vite + Vue app from every demo page
of this release and runs `init` in it:

```bash
npx @aziontech/ui create my-app --template app   # --template site (marketing site), --template docs (documentation site)
```

**Only some screens (most apps).** Create a Vue app with TypeScript and Vue Router, make it a
repository, then adopt the design system; each screen then comes in as one demo flow, and the
first flow brings the console layout (`add shell/shell-console` only when no flow fits). Delete the
starter views, components and assets first: the lint-on-commit hook `init` adds rejects them.

```bash
npm create vue@latest my-app
cd my-app && git init
npx @aziontech/ui init
```

**An existing Vue app** runs `git init` if it is not a repository yet, then the same `init`.

`init` reads the project before it writes anything, never clobbers a file, and is safe to re-run. It records `@aziontech/ui`, `@aziontech/theme` and `@aziontech/icons` (plus the lint peers) in `package.json`, writes the ESLint, Stylelint and PostCSS configs, creates `src/azion-ui.css` as the single CSS entry (with `src/azion-ui.sources.css`, the Azion UI files the app imports, so the stylesheet holds only their classes; init adds the `@aziontech/ui/vite-plugin` plugin to `vite.config` to keep that list current), registers the Azion UI MCP server in `.mcp.json` so AI tools get the component catalog, writes the skills and rules to `.agents/` and the Azion UI block to `AGENTS.md`, adds a lint-on-commit hook, writes `.github/workflows/azion-ui.yml` (the same checks on every pull request; an existing file is never overwritten, `--no-ci` skips it), and prepends the entry imports to `src/main.*`. Preview the whole plan with `--dry-run`, and use `-y` for CI or scripted runs.

`init` records the dependencies but does not install them — run your package manager afterwards, then confirm the wiring:

```bash
pnpm install
npx @aziontech/ui doctor
```

`doctor` writes nothing and exits non-zero on a broken setup. To pull in a newer Azion UI's agent files (`.agents/` and the `AGENTS.md` block) later, run `npx @aziontech/ui sync` (`--check` reports drift without writing). Full flag reference: [`packages/ui/docs/toolkit/CLI.md`](./packages/ui/docs/toolkit/CLI.md).

### Build each screen in this order

1. **A demo flow** that does the job: `search_demos` in the MCP (or `npx @aziontech/ui add flow` to list them), then `npx @aziontech/ui add flow/<name>` (the pages, block copies and glue the demo runs, and the routes in `src/router/flows/<name>.ts` to import in your router; `--page <name>` takes only some of its pages). A flow runs on sample data: replace the sample imports and the demo store in your own pages and glue (`src/pages`, `src/lib`) with your data, and pass it to the blocks through their props.
2. **Otherwise a block**: `npx @aziontech/ui search <the screen in plain words>` (or `search_blocks`), then `npx @aziontech/ui add <block-id>` (`--variant <state>` for another state). It copies the reviewed SFC into your views and records it in `azion-ui.blocks.json`. Never edit the copy: pass your content and data through its props and handle its events. A block that needs a change gets it upstream, then `add <block-id> --force` (`check --strict` fails an edited copy).
3. **Otherwise existing components**, used exactly as `get_component` documents them (`suggest_component` finds one). Never hand-build a control.
4. **Nothing fits?** Stop and report what is missing. Do not invent it.

Building a console: read the [`azion-ui-navigation`](./skills/azion-ui-navigation/SKILL.md) skill before the first screen. Every case starts from the [`azion-ui-usage`](./skills/azion-ui-usage/SKILL.md) skill.

A screen is done when `npx @aziontech/ui check --strict`, the type check (`npm run type-check` when the app has that script, otherwise `npx vue-tsc --noEmit`) and the build pass, and `.github/workflows/azion-ui.yml` is committed.

### Import components

Once, in `src/main.ts`, keep what `create` or `init` already wired; otherwise add `import './azion-ui.css'` and `import '@aziontech/icons'`, one `ConfigProvider` at the app root and `.use(ToastPlugin)` unless a `<Toaster>` is already mounted. Then one component per import, from its own path; take the path from `get_import` or `get_component`, never guess it:

```vue App.vue
<script setup>
  import Button from '@aziontech/ui/button'
</script>

<template>
  <Button
    variant="primary"
    label="Button"
    icon="az az-arrow-right"
  />
  <Button
    variant="secondary"
    label="Button"
    icon="az az-arrow-right"
  />
  <Button
    variant="outline"
    label="Button"
    icon="az az-arrow-right"
  />
  <Button
    variant="ghost"
    label="Button"
    icon="az az-arrow-right"
  />
  <Button
    variant="danger"
    label="Button"
    icon="az az-trash"
  />

  <!-- state buttons -->
  <Button
    variant="outline"
    label="Button"
    disabled
  />
  <Button
    variant="outline"
    label="Button"
    loading
  />
</template>
```

**Peer requirements**

- Vue `^3.5.x`
- A Tailwind-aware build (the design tokens compile to CSS variables and Tailwind utilities)

### Live previews

- **Docs site** — `apps/docs` (`pnpm dev:docs`) — every component's API and examples beside their source, every block in every state, the foundations. Live at <https://design.azion.run/> (the demos at <https://design.azion.run/demos/>).
- **Icon catalog** — <https://icons-gallery.azion.app/> — Searchable browser for the icon sets of `@aziontech/icons`.

Run them locally with `pnpm dev:docs`, `pnpm dev:demos` and `pnpm dev:icons-gallery`.

## Changing Azion UI (contribute)

The path for people and agents who maintain the design system itself, in the order of the
[contribute prompt](#contribute-to-azion-ui) (also at the top of [CONTRIBUTING.md](./CONTRIBUTING.md#contribute-with-an-ai-agent)).

1. Clone the repo and run `pnpm install` (it turns on the commit and push checks).
2. Read [`AGENTS.md`](./AGENTS.md), [`contributing/AGENTS.md`](./contributing/AGENTS.md),
   [`contributing/rules/README.md`](./contributing/rules/README.md) and
   [`contributing/docs/BUILD_GUIDE.md`](./contributing/docs/BUILD_GUIDE.md); once you know the
   change, read every rule in `contributing/rules/` that applies to it. Any agent reads the
   rules in `contributing/rules/` and the skills in `contributing/skills/<name>/SKILL.md` itself: a
   command names the skill, and the agent opens and follows it even when its tool did not load it.
3. Every change starts from an issue made with its template: New component, New block, New demo
   flow, Change a component or Visual bug.
4. The flow by kind: a new component runs
   [`contributing/commands/component-new.md`](./contributing/commands/component-new.md), a new block
   [`contributing/commands/block-new.md`](./contributing/commands/block-new.md), a change or a fix the
   same flow with the existing spec (spec first: bump `spec_version`, recompute the checksum, and
   only the sections you touch must meet today's template), and a demo flow in `apps/demos` the
   "Demo flow" section of the build guide (pages only from block copies; never edit a copy).
5. The release type is honest, because the PR title is the commit release-please reads: `fix(ui):`
   is a patch and leaves the public API as it is; `feat(ui):` is a minor (a new component or block,
   which ships as preview, or a new optional prop, event or slot); a breaking change to a GA
   component is a major with `!` in the title and a migration entry. A preview component may still
   change its API in a minor. `docs(ui):` or `test(ui):` (examples, docs or tests only) releases
   nothing on its own. `check:api-diff` fails a `fix` that changes the API and a breaking
   change without `!`.
6. Before the PR: `pnpm --filter @aziontech/ui run gates` (it also runs the browser tests of the
   components and blocks you touched), `pnpm --filter @aziontech/ui check:demos` for a demo flow,
   the `ui-craft` review and the usage check. Without Claude Code, run
   `node contributing/scripts/hooks-on-diff.mjs --base <the branch you started from>` after every
   write. Open the PR with
   [`contributing/commands/pr-open.md`](./contributing/commands/pr-open.md) (signed commits, never
   `--no-verify`); a gate you cannot fix stops the work.

Every component moves through one [component lifecycle](./CONTRIBUTING.md#component-lifecycle):
Add, Change, Deprecate, Remove. Designers file the issue forms and review screenshots: see
[For designers](./CONTRIBUTING.md#for-designers). What to regenerate when a block or an example
changes: "What to update when Azion UI changes", in [CONTRIBUTING.md](./CONTRIBUTING.md).

### What is in this repository

- `@aziontech/ui`: Vue component library and UI building blocks.
- `@aziontech/theme`: design token system, CSS variables, and Tailwind integration.
- `@aziontech/icons`: the Azion icon font and colored brand icons as CSS/woff2 assets.
- `@aziontech/ui-mcp`: the MCP server that gives AI tools the Azion UI catalog (`npx -y @aziontech/ui-mcp@^6`).
- Docs site (`apps/docs`), demos (`apps/demos`) and the styled visual suite (`apps/visual`).
- Icons Gallery app for icon exploration and QA.

### Workspace structure

```text
azion-ui/
├── apps/
│   ├── docs/           # Docs site: components, blocks, foundations (static pages)
│   ├── demos/          # Routed flows assembled from blocks with `azion-ui add`
│   ├── visual/         # Playwright visual suite with the real theme CSS
│   └── icons-gallery/  # Interactive icon browser
├── packages/
│   ├── ui/             # Reusable Vue components
│   ├── ui-mcp/         # MCP server for AI tools
│   ├── theme/          # Tokens and theme styles
│   └── icons/          # Icon generation and distribution
├── .specs/             # Component specs (source of truth for the API)
├── package.json        # Root workspace scripts
└── pnpm-workspace.yaml
```

**Internal dependencies:** `icons` is standalone. `theme` has no internal deps. `ui` depends on `theme`. Apps depend on all three.

### How to read this repo

If you are new (human or AI), open these in order — together they describe the entire shape of a component:

1. [`.specs/_template.md`](./.specs/_template.md) — the spec format every component conforms to.
2. [`.specs/button.md`](./.specs/button.md) — canonical filled-in spec.
3. [`packages/ui/src/components/action/button/button.vue`](./packages/ui/src/components/action/button/button.vue) — canonical implementation matching that spec.
4. [`contributing/rules/`](./contributing/rules/) — the constraints every component must respect.

### Packages

| Package                                                              | Description                                                    | CI                                                                                                                                                                                                                      | Version                                                                                                               |
| -------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [@aziontech/icons](https://www.npmjs.com/package/@aziontech/icons)   | The Azion icon font used across products.                      | [![Publish Icons](https://github.com/aziontech/webkit/actions/workflows/publish-icons.yml/badge.svg?branch=main)](https://github.com/aziontech/webkit/actions/workflows/publish-icons.yml?query=branch%3Amain)          | [![npm version](https://img.shields.io/npm/v/@aziontech/icons.svg)](https://www.npmjs.com/package/@aziontech/icons)   |
| [@aziontech/theme](https://www.npmjs.com/package/@aziontech/theme)   | Theme configuration, semantic tokens, and styling foundations. | [![Publish Theme](https://github.com/aziontech/webkit/actions/workflows/publish-theme.yml/badge.svg?branch=main)](https://github.com/aziontech/webkit/actions/workflows/publish-theme.yml?query=branch%3Amain)          | [![npm version](https://img.shields.io/npm/v/@aziontech/theme.svg)](https://www.npmjs.com/package/@aziontech/theme)   |
| [@aziontech/ui](https://www.npmjs.com/package/@aziontech/ui)         | Reusable UI components and design system utilities.            | [![Publish Azion UI](https://github.com/aziontech/webkit/actions/workflows/publish-ui.yml/badge.svg?branch=main)](https://github.com/aziontech/webkit/actions/workflows/publish-ui.yml?query=branch%3Amain)             | [![npm version](https://img.shields.io/npm/v/@aziontech/ui.svg)](https://www.npmjs.com/package/@aziontech/ui)         |
| [@aziontech/ui-mcp](https://www.npmjs.com/package/@aziontech/ui-mcp) | MCP server that gives AI tools the Azion UI catalog.           | [![Publish Azion UI MCP](https://github.com/aziontech/webkit/actions/workflows/publish-ui-mcp.yml/badge.svg?branch=main)](https://github.com/aziontech/webkit/actions/workflows/publish-ui-mcp.yml?query=branch%3Amain) | [![npm version](https://img.shields.io/npm/v/@aziontech/ui-mcp.svg)](https://www.npmjs.com/package/@aziontech/ui-mcp) |

### Apps

| App                                   | Description                                                                       | CI                                                                                                                                                                                                                                  |
| ------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [docs](./apps/docs)                   | Docs site for `@aziontech/ui`: components, blocks and foundations from the files. | [![Governance](https://github.com/aziontech/webkit/actions/workflows/governance.yml/badge.svg?branch=main)](https://github.com/aziontech/webkit/actions/workflows/governance.yml?query=branch%3Amain)                               |
| [demos](./apps/demos)                 | Routed console flows on mock data, assembled from blocks with `azion-ui add`.     | [![Governance](https://github.com/aziontech/webkit/actions/workflows/governance.yml/badge.svg?branch=main)](https://github.com/aziontech/webkit/actions/workflows/governance.yml?query=branch%3Amain)                               |
| [visual](./apps/visual)               | Styled visual regression (Playwright) over examples, blocks and demos.            | [![Visual baselines](https://github.com/aziontech/webkit/actions/workflows/visual-baselines.yml/badge.svg)](https://github.com/aziontech/webkit/actions/workflows/visual-baselines.yml)                                             |
| [icons-gallery](./apps/icons-gallery) | Interactive gallery for Azion icons. Live: <https://icons-gallery.azion.app/>     | [![Deploy icons gallery](https://github.com/aziontech/webkit/actions/workflows/deploy-icons-gallery.yml/badge.svg?branch=main)](https://github.com/aziontech/webkit/actions/workflows/deploy-icons-gallery.yml?query=branch%3Amain) |

### Getting started (contributors)

#### Prerequisites

- **Node.js `>= 24`** — the version lives in [`.nvmrc`](./.nvmrc) and is enforced by `engines` in the root `package.json`. With a version manager, `nvm use` (or `fnm use`) picks it up.
- **pnpm `12.x`** — the root `packageManager` field pins the exact version. Enable Corepack once and it installs that version for you:

```bash
corepack enable
```

#### Clone and install

```bash
git clone https://github.com/aziontech/webkit.git azion-ui
cd azion-ui
pnpm install
```

Always install from the repository root: it links the workspace packages to each other and installs the Husky hooks (`commit-msg` and `pre-commit`) that guard every commit.

#### Run the docs site and the demos

The docs site in [`apps/docs`](./apps/docs) is the development playground: every component page
renders its examples (`packages/ui/examples/<name>/`) live beside the exact source file, every
block page shows each state in a resizable frame, and the foundations pages read the theme.

```bash
pnpm dev:docs      # http://localhost:5173
pnpm dev:demos     # the routed demos (apps/demos)
```

A static build (`pnpm build:docs`, every route prerendered) lands in `apps/docs/dist`; preview it
with `pnpm preview:docs`. How pages are generated and how to deploy is in the
[docs site README](./apps/docs/README.md); the demos are described in
[`apps/demos/README.md`](./apps/demos/README.md).

#### Run the tests

Components ship a co-located `*.test.ts` run by **Vitest in browser mode** (real Chromium, never jsdom). The first run needs the browser installed:

```bash
pnpm --filter @aziontech/ui exec playwright install chromium
pnpm test:ui
```

Pixels are covered by a separate layer, with the real theme CSS: `apps/visual` (Playwright) serves the built docs site and demos and compares screenshots of the examples, blocks and demo routes, in light and dark at 390 and 1280 px, against the committed baselines.

```bash
pnpm build:docs && pnpm build:demos
pnpm test:visual
```

Baselines come only from the `mcr.microsoft.com/playwright:v1.66.0-noble` image (the CI job runs in it), so never commit screenshots taken outside it. The full testing contract — coverage, the matrix, regenerating baselines — is in [CONTRIBUTING.md](./CONTRIBUTING.md#testing).

#### Most used commands

```bash
# Docs site and demos
pnpm dev:docs               # Docs dev server
pnpm build:docs             # Static build, every route prerendered
pnpm preview:docs           # Preview the static build
pnpm dev:demos              # Demos dev server
pnpm build:demos            # Demos static build

# Icons
pnpm build:icons            # Generate icon artifacts
pnpm check:icons         # Validate icon source
pnpm dev:icons-gallery    # Icons Gallery dev server

# Tests
pnpm test:ui                # Unit suite (headless Chromium)
pnpm test:ui:watch      # Unit suite in watch mode
pnpm test:ui:ui         # Vitest UI (headed browser)
pnpm test:ui:coverage   # v8 coverage report
pnpm test:visual            # Styled visual regression against the baselines

# Azion UI quality gates
pnpm lint:ui            # ESLint (max-warnings 0)
pnpm lint:ui:style      # Stylelint
pnpm typecheck:ui      # vue-tsc --noEmit
pnpm check:ui:type-coverage   # type-coverage >= 95%
pnpm check:format       # Oxfmt check, every workspace

# Aggregate
pnpm gates             # Lint + type-check + format + audit
```

#### Troubleshooting

- **Stale or half-installed dependencies** — `pnpm clean:install` deletes `pnpm-lock.yaml` and `node_modules/`, then reinstalls from scratch.
- **pnpm aborts a script with a deps-verify error** (common when `node_modules` is symlinked, e.g. in a git worktree) — prefix the command with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

### Development flow

The steps are the ones in [Changing Azion UI](#changing-azion-ui-contribute). The commands in
[`contributing/commands/`](./contributing/commands/) are documented procedures, not black boxes:
Claude Code runs them as slash commands (`/component-new`, `/block-new`, `/pr-open`), and any other
agent reads the `.md` file and follows it, opening each skill in
[`contributing/skills/`](./contributing/skills/) and each agent brief in
[`contributing/agents/`](./contributing/agents/) it names. Commit types, scopes and the review
checklist: [CONTRIBUTING.md](./CONTRIBUTING.md). The rules in
[`contributing/rules/`](./contributing/rules/) apply whatever tool runs them.

## Related docs

- [Docs site guide](./apps/docs/README.md)
- [Demos guide](./apps/demos/README.md)
- [Theme package guide](./packages/theme/README.md)
- [Icons package guide](./packages/icons/README.md)
- [Azion UI package guide](./packages/ui/README.md)
- [Azion UI CLI reference](./packages/ui/docs/toolkit/CLI.md) — `init`, `doctor`, `report`, `canary`, `sync`
- [Contributing guide](./CONTRIBUTING.md) — workflow, commit conventions, review checklist
- [Contribution rules](./contributing/rules/) — dependencies, migration, styling, no-invention
- [Component specs](./.specs/) — source of truth for every component API

## License

MIT © Azion Technologies
