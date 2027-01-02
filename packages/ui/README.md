# @aziontech/ui

Azion's design system for Vue 3 — more than 250 accessible, token-driven components, plus the
tooling that keeps every project using them on-pattern: an ESLint plugin (every rule an
`error`, except the heuristics, which warn), a Stylelint config, an MCP server that guides AI coding tools, and a CLI that
wires it all in one command.

- **Docs site:** every component with its examples live beside their source, every block in every state, and the foundations.
- **Surfaces:** [where a component renders: a Vue app, Generative UI, a docs page and a site page](./docs/SURFACES.md).
- **Guidelines:** the short guide to how to use Azion UI on-pattern ships in the package, at `node_modules/@aziontech/ui/docs/GUIDELINES.md`.

Install it and render a first component with the first three steps below. Using Claude Code, Cursor or
another AI coding tool? Do step 1, then read "Using Azion UI with an AI agent" further down.

## Building with Azion UI (consume)

### 1 · Install

```bash
npm install @aziontech/ui @aziontech/theme @aziontech/icons
```

Then wire the project (lint presets, MCP, pre-commit, agent docs) in one command:

```bash
npx @aziontech/ui init
```

`init` reads your project first and never clobbers existing files — run with `--dry-run`
to preview the plan. Every command is described in `node_modules/@aziontech/ui/docs/toolkit/CLI.md`.

Want the whole console as the demos show it? `create` writes a new app from every demo page of
this release and runs `init` in it, so it starts with the agent files and the MCP server:

```bash
npx @aziontech/ui create my-app --template app   # or site, docs
```

Need only some screens (most apps)? Start a Vue app with TypeScript and Vue Router
(`npm create vue@latest my-app`), run `git init` and `npx @aziontech/ui init`, then add one demo flow
per screen (`npx @aziontech/ui add flow` lists them; `--page <name>` takes some of a flow's pages).
The first flow brings the console layout; run `npx @aziontech/ui add shell/shell-console` only when no
flow fits. A flow
writes its routes: import `./flows` once in `src/router/index.ts` and spread it into `routes`; later
flows need no new line. A flow runs on sample data: replace it in your own pages and glue (`src/pages`,
`src/lib`), never in the block copies.

### 2 · Add the theme CSS

`init` does this step for you. By hand: create `src/azion-ui.css` with the theme, the Azion UI base
rules and the list of Azion UI files your app imports, and import it once at your app entry (e.g.
`src/main.ts`) with the icon font:

```css azion-ui.css
/* src/azion-ui.css */
@import '@aziontech/theme';
@import '@aziontech/theme/fonts.css'; /* skip it if your app hosts its own font files */
@import '@aziontech/ui/styles';
@import './azion-ui.sources.css';
@source not '../.agents';
@source not '../AGENTS.md';
@source not '../.claude';
@source not '../CLAUDE.md';
```

```js main.js
import './azion-ui.css'
import '@aziontech/icons'
```

```ts vite.config.ts
// vite.config.ts
import vue from '@vitejs/plugin-vue'
import azionUi from '@aziontech/ui/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [azionUi(), vue()] })
```

`@aziontech/theme` brings the design tokens and Tailwind v4 (4.1 or later); the fonts are
`@aziontech/theme/fonts.css`. Azion UI ships its components as source, and Tailwind only compiles the
classes of the files it scans, so `src/azion-ui.sources.css` lists the Azion UI files your app imports
(each component plus what it imports itself), one `@source` per file. The Vite plugin
`@aziontech/ui/vite-plugin` writes it on every dev start and build and rewrites it when you
add or remove an Azion UI import (it waits for a changed file to settle, so a formatter rewriting the
file never drops its components, and re-scans the whole app when a build starts); without Vite, run `npx @aziontech/ui css` after the change
(`azion-ui doctor` and `azion-ui check` fail while the list is stale). Your stylesheet then holds only
the classes of what you use: about 10 KB gzipped for a Button-only app, about 23 KB for a console
screen with a table, dialog, select, tabs and chart, instead of 77 KB for the whole library. An app
that renders every component (a catalogue, a playground) imports `@aziontech/ui/styles/all`
instead of `./azion-ui.sources.css`. The `@source not` lines keep the AI guidance files `init` copies
out of the scan: their examples are not your UI. Tailwind has to run in your build:
`@tailwindcss/postcss` in `postcss.config.mjs` (what `init` writes) or `@tailwindcss/vite`.

Azion UI does not depend on `vee-validate`. An app that uses `vee-validate` puts
`optimizeDeps: { include: ['vee-validate'] }` in its own Vite config.

**Dark mode.** With no `data-theme` the theme **follows the device** (`prefers-color-scheme`): light
on a light device, dark on a dark one. To pin it, set the attribute in `index.html`, so the first
paint is already right; an app that is always dark sets:

```html index.html
<html lang="en" data-theme="dark">
```

and an app that is always light sets `data-theme="light"`. To switch at runtime, write the same
attribute (`document.documentElement.dataset.theme = 'dark'` or `'light'`); a `.dark` class on an
ancestor works too. Every token changes with it, so nothing else needs a dark variant.

### 3 · Add your first component

Every component is a flat, tree-shakeable import — `@aziontech/ui/<name>`:

```vue App.vue
<script setup>
import Button from '@aziontech/ui/button'
import Field from '@aziontech/ui/field'
import Input from '@aziontech/ui/input'
</script>

<template>
  <Field>
    <Field.Label>Email</Field.Label>
    <Input name="email" type="email" autocomplete="email" />
  </Field>
  <Button variant="primary" @click="submit">Create account</Button>
</template>
```

Composition components expose a compound API (`Table.Row`, `Table.Cell`) and a
tree-shakeable root (`@aziontech/ui/table-root`) when you only need the root.

### 4 · Try it in the playground

The docs site is the playground: every component page renders its examples live beside the
exact source file, which runs as-is when pasted into your app, and every block page shows each
state in a resizable frame. Copy a block into your app with `npx @aziontech/ui add <block-id>`
(step 6) and change only its content.

### 5 · Stay on-pattern (the lint does the remembering)

`init` enables the Azion UI ESLint preset. Wrong imports, deep or internal paths, style overrides
on components, hardcoded colors and deprecated components are **errors**: they fail your lint instead
of shipping. The rules that guess from names, comments or the template only warn. The rule
`azion-ui-lint` (in `.agents/rules/`) lists each one with its level and its reason:

```js eslint.config.js
// eslint.config.js
import azionUi from '@aziontech/ui/eslint-plugin'
export default [...azionUi.configs.recommended]
```

The full pattern catalog, how to build a component by hand and how to use ours, is in
`node_modules/@aziontech/ui/docs/GUIDELINES.md`.

### 6 · Explore from the terminal

```bash
npx @aziontech/ui search delete confirmation   # blocks, components and examples
npx @aziontech/ui view button                   # a component's API, or a block's guidelines + SFC
npx @aziontech/ui add edit/edit-delete-dialog   # copy a block into src/views
npx @aziontech/ui add flow          # list the demo flows
npx @aziontech/ui add flow/support # install a demo flow: its pages, block copies, glue and routes
npx @aziontech/ui add flow/settings --page settings # only some pages of a flow
npx @aziontech/ui diff delete-dialog # your copy vs the canonical block
npx @aziontech/ui remove delete-dialog # delete the copy and its azion-ui.blocks.json entry
npx @aziontech/ui check    # CI gate: doctor + v5 names + imports + lint + block drift
                           # (--strict: a drifted copy is an error)
npx @aziontech/ui doctor   # verify the wiring is healthy (lint, MCP, theme)
npx @aziontech/ui page http://localhost:5173/new 'type textbox "Name" "x"' 'click button "Save"' 'expect text "was created"'
                           # use a running page by role and name; prints its accessibility tree
npx -y @aziontech/ui-mcp@^6   # the MCP server your AI tools connect to (its own package)
```

## Using Azion UI with an AI agent

### The build prompt

Using Claude Code, Codex, Cursor, Copilot or another AI coding tool? Paste this into your agent. It
is the same prompt as the Start building card on [design.azion.run](https://design.azion.run/) and
in the repository's README.

```text
Build my app with Azion UI (Vue 3). Follow these steps in order.

1. Start from the demos.
   - The whole console as the demos show it: run `npx @aziontech/ui create <name> --template app` (use `--template site` for a marketing site, `--template docs` for a documentation site). It copies every demo page of this release and runs `init`.
   - Only some screens (most apps): create a Vue app with TypeScript and Vue Router (`npm create vue@latest <name>`), delete its starter views, components and assets, run `git init`, then `npx @aziontech/ui init`. Step 4 adds one flow per screen, and the first flow brings the console layout; run `npx @aziontech/ui add shell/shell-console` only when no flow fits.
   - An existing Vue app: run `git init` if it is not a repository yet, then `npx @aziontech/ui init`, and go on as above.
2. Before writing any UI, read `AGENTS.md` and the `azion-ui-usage` skill in `.agents/skills/`. Then, for each task, open only the skill and the rules the index in `AGENTS.md` names for it (for a console, `azion-ui-navigation` first). The invariants in `AGENTS.md` always apply. Use the `azion-ui` MCP server for every lookup.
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

`create` and `init` write `.github/workflows/azion-ui.yml`, which runs `azion-ui check --strict`,
the type check (the app's `type-check` script, else `vue-tsc --noEmit`) and the build on every
pull request. They never overwrite an existing file;
`--no-ci` skips it.

### What the agent gets

The MCP server `init` wires gives your AI the demo flows (`search_demos`), the screen blocks
(`search_blocks`, `get_block`) and the full component catalog (`list_components`, `get_component`,
`get_import`, `list_tokens`, `list_assets`, `suggest_component`, `get_best_practices`,
`validate_usage`), so it starts each screen from a reviewed flow or layout and writes the right
import, prop and token on the first try.

No MCP? The package ships the same content as plain files for any agent or reader:
`node_modules/@aziontech/ui/llms/llms.txt` (in the [llms.txt](https://llmstxt.org) format)
links one Markdown page per block, component and foundation (a block or component page names
the shipped `blocks/` and `examples/` files that hold its code), a JSON API per component
(`llms/components/<name>.json`), `llms-full.txt` holds the foundations, blocks and product
components in one file and `llms-full-site.txt` the site and docs components. The docs site serves the same
tree at its root, with each example's code inlined: <https://design.azion.run/llms.txt>,
`/components/<name>.md`, `/blocks/<group>/<id>.md`, `/foundations/<slug>.md`.

The app's chrome is one layout, composed once in `App.vue` around `RouterView`: `ConsoleLayout`
(console), `SiteLayout` (marketing site) or `DocLayout` (docs), started from its shell block
(`shell/shell-console`, `shell/shell-site`, `shell/shell-docs`; `create` already does it). Every
screen is a page body in that layout's slot: no `<main>`, sidebar, header, footer or ⌘K palette of
its own. Only a screen with no rail (a create, edit or deploy flow, sign-in) is routed outside the
layout. Check a page's primary flow by role and accessible name with
`npx @aziontech/ui page <url> <steps>` (or the MCP tool `check_page`) and the `azion-ui-verify` skill.

The skills and rules ship in the package (`node_modules/@aziontech/ui/skills` and `rules`), and
`init` copies them into `.agents/`.

## Changing Azion UI

Azion UI is open source in the [`aziontech/webkit`](https://github.com/aziontech/webkit)
repository. How to propose a change is in its
[CONTRIBUTING.md](https://github.com/aziontech/webkit/blob/main/CONTRIBUTING.md).

## Packages

| Package             | What it is                                                       |
| ------------------- | ---------------------------------------------------------------- |
| `@aziontech/ui`     | The components, the ESLint plugin, the Stylelint config, the CLI |
| `@aziontech/ui-mcp` | The MCP server that answers from the installed catalog           |
| `@aziontech/theme`  | Design tokens, Tailwind v4 theme, fonts (`@import`)              |
| `@aziontech/icons`  | The icon font (CSS/woff2) + catalog                              |

## Requirements

- Vue 3.5+ (components use `defineModel` and `useId`)
- TypeScript 6.0.2 or later, on 6.x. A JavaScript app needs it installed too, because Vue's compiler loads it to build the components whose props extend an imported type; `azion-ui init` adds it and `azion-ui doctor` warns when it is missing. It is an optional peer dependency, so on an app that has 5.x or 7.x npm stops the install and pnpm warns: move a 5.x app with `npm i -D typescript@^6.0.3`, and stay off 7 for now: `vue-tsc` does not start on it and Vue's compiler cannot build the components with it. TypeScript 7 is supported when `vue-tsc` supports it.
- Types: every export carries a `types` condition that points at a declaration in `types/` (built at pack time), so a fresh Vite `vue-ts` app type-checks Azion UI with its default `vue-tsc -b`, under `strict`, without reading Azion UI's sources; bundlers load the `.vue` and `.ts` sources. CSS entries (`@aziontech/theme`, `@aziontech/ui/styles`, `@aziontech/icons`) declare an empty module, so side-effect imports pass `noUncheckedSideEffectImports`. Name an `IconButton` or `ButtonGroup` with the `aria-label` (or `aria-labelledby`) attribute, as in the examples; it type-checks with no `vueCompilerOptions` override, and the `azion-ui/require-accessible-name` lint keeps the name required. Use `vue-tsc` 3.4.1 or later, and keep it off 3.3.12 to 3.3.14: in those releases a static attribute containing `//` on a component (`href="https://…"`, `eyebrow-prefix="//"`) inside a `v-for` drops the loop variable from type-checking (TS2304), and 3.3.14 also types later template expressions as refs ("Property 'value' does not exist"). `azion-ui init` leaves your `vue-tsc` version as it is and prints the upgrade when your range admits an affected release, and `azion-ui doctor` warns when one is installed.

## License

MIT
