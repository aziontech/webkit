# Using Azion UI in an app

> Start from a block, find a component, import it tree-shakeably, app-level setup and the quality checklist.

## Overview

`@aziontech/ui` is the Azion design system: a set of themed, accessible Vue 3 components. This project depends on it. When you build or review UI here, start from what already exists (a demo flow, then a block, then a component), import it with the flat path, and style with `@aziontech/theme` tokens. This skill is the paste-safe reference for doing that right.

## The build order

Build in this order, every time. The `azion-ui` MCP server answers every lookup.

1. **Start from the demos.**
   - The whole console as the demos show it: `npx @aziontech/ui create <name> --template app` (`--template site` for a marketing site, `--template docs` for a documentation site). It copies every demo page of this release and runs `init`.
   - Only some screens (most apps): create a Vue app with TypeScript and Vue Router (`npm create vue@latest <name>`), delete its starter views, components and assets, run `git init`, then `npx @aziontech/ui init`. Step 4 adds one flow per screen, and the first flow brings the console layout; run `npx @aziontech/ui add shell/shell-console` only when no flow fits.
   - An existing Vue app: `git init` if it is not a repository yet, then `npx @aziontech/ui init`, and go on as above.
2. **Read before writing UI:** `AGENTS.md`, this skill, the skill it points to for the task (for a console, `azion-ui-navigation` first) and the rules in `.agents/rules/`.
3. **Import correctly** (§ Imports below), keep what `create` or `init` already wired; otherwise add `./azion-ui.css` and `@aziontech/icons` once, one `ConfigProvider` at the app root and `.use(ToastPlugin)` unless a `<Toaster>` is already mounted. One component per import from its own flat path, never guessed.
4. **For every screen, in this order:**
   - the demo flow that does it: `search_demos` (or `npx @aziontech/ui add flow` to list them), then `npx @aziontech/ui add flow/<name>`;
   - otherwise the block: `search_blocks`, then `npx @aziontech/ui add <block-id>`;
   - otherwise existing components only, used exactly as `get_component` documents them.

   Never hand-build a control, and never edit a copied block: pass your content and data through its props and handle its events. A block that needs a change gets it upstream, then `add <block-id> --force`.

   Demo flows run on sample data: replace the sample imports and the demo store in your own pages and glue with your data, and pass it to the blocks through their props. Never change the sample in a block copy.

5. **If nothing existing fits, stop and report what is missing.** Do not invent it: no hand-made control, no guessed component, prop or import path.
6. **Done** only when `npx @aziontech/ui check --strict`, the type check (`npm run type-check` when the app has that script, otherwise `npx vue-tsc --noEmit`) and the build pass, and `.github/workflows/azion-ui.yml` (written by `create` and `init`) is committed, so every pull request runs the same checks (§ Done below).

## Start here: one app layout, then each screen is a page body

On its own page: [usage/start-here-one-app-layout-then-each-screen-is-a-page-body.md](usage/start-here-one-app-layout-then-each-screen-is-a-page-body.md).

## A screen begins from a demo flow or a block

On its own page: [usage/a-screen-begins-from-a-demo-flow-or-a-block.md](usage/a-screen-begins-from-a-demo-flow-or-a-block.md).

## Headers and the docs home — never hand-build these

- **Every app header has search.** A console, demo, docs or site header puts `SearchTrigger` (`@aziontech/ui/search-trigger`) first in `AppHeader.End`, opening a `Command` palette; it draws `Search … ⌘K` (`Ctrl K` off macOS) on a wide bar and the magnifier on a narrow one, and binds the shortcut. `ConsoleLayout`, `SiteLayout` and `DocLayout` already carry it, wired to their palette (rule `azion-ui-header-search`, lint `azion-ui/require-header-search`).
- **A docs home is `shell/shell-docs --variant Landing`.** It opens on `DocHero` (display title with air above it, deck, `Get started` then `CopyPromptButton`: the outline "Copy prompt" chip carrying the Claude, ChatGPT, Gemini and Cursor marks, and a note), then the first section opens on `DocAgentCard` ("Your AI agent, fluent in Azion" with the inline Copy prompt; "Prefer the guided route?" with the orange Agent setup over a halftone) above the Console, CLI and API `DocCard`s (`az az-azion`, `az az-azion-cli`, `az az-azion-api`). Framework templates use the brand-colour icons (`az-color az-react`). Do not substitute `DocPageHeader`, a `DocPrompt` or a `DocCard` with an overline for these.

## Read the pattern first

On its own page: [usage/read-the-pattern-first.md](usage/read-the-pattern-first.md).

## Pick the component for the job

One page per group:

- [Showing a value](usage/pick-the-component-for-the-job-showing-a-value.md)
- [Look-alikes: which one](usage/pick-the-component-for-the-job-look-alikes-which-one.md)

## Imports

- Once, keep what `create` or `init` already wired; otherwise add `import './azion-ui.css'` (the file `init` writes) and `import '@aziontech/icons'`, mount one `ConfigProvider` at the app root, and wire toasts with `.use(ToastPlugin)` unless a `<Toaster>` is already mounted (§ App-level setup).
- One component per import, from its own path: `import Button from '@aziontech/ui/button'`. The binding is the last path segment in PascalCase (`@aziontech/ui/icon-button` is `IconButton`).
- A component made of parts (Dialog, Table, Tabs): import the root once and use its parts with a dot (`<Dialog.Header>`). Import `@aziontech/ui/<name>-root` when you only need the root.
- Never guess a path: get it from `get_import` or `get_component`.
- Icons are `<i class="az az-<name>" />`. Colours, spacing and type come from `@aziontech/theme` tokens only: no hex values, no Tailwind colour names.

## How to find a component

Do not guess a component name or import path. Look it up.

1. Ask the Azion UI MCP. The server exposes tools grounded in the exact Azion UI version this project installed. Arguments are JSON fields of the call; required ones are in bold, and `surface` is `app`, `site` or `docs` (console screens: `app`):
   - `search_demos`: **`query`** (the page or flow in plain words), `area` (`app`, `site` or `docs`): the demo pages with the blocks they use. Start every screen here, then `add flow/<name>`.
   - `search_blocks`: **`query`** (the screen in plain words), `surface`, `fragments` (boolean). The next stop when no flow does the screen.
   - `get_block`: **`id`**, `variant`, `sections` (`["guidelines"]` or `["sfc"]`).
   - `suggest_component`: **`need`** (what you are building, e.g. `"a ranked top list"`), `surface`; the block, section or component that fits, with alternatives.
   - `search_components`: **`query`**, `surface`.
   - `get_component`, `get_import`, `get_usage_example`, `get_best_practices`: **`name`** (kebab-case, e.g. `"bar-list"`).
   - `list_components`: `category`, `surface`, `cursor`, `limit`; `list_categories`: none; `list_tokens`: `category` (a group such as `bg`, or one token name such as `--bg-surface`; each semantic token comes with its light and dark value and its purpose); `list_assets`: `kind`, `query`.
   - `validate_usage`: `import`, `classes`, `component`: confirm a subpath is real and a class string is allowed.
2. No MCP? Read `node_modules/@aziontech/ui/llms/llms.txt`. It links one Markdown page per block (`llms/blocks/<id>.md`: guidelines, variants and the path of each file the block ships under `blocks/`), per component (`llms/components/<name>.md`: props, events, slots, examples, accessibility, do and don't, with the same data as JSON in `<name>.json`) and per foundation (`llms/foundations/`: tokens, color, typography, spacing, motion, i18n, RTL, devices). `llms-full.txt` is every page in one compact file (purpose, API tables, do and don't, first example; long notes cut to their first sentence), and each page holds the rest.
3. Read the catalog directly. `node_modules/@aziontech/ui/catalog.json` has an `imports` object; every key is a real published subpath (`button`, `empty-state`, `table`, ...). If a subpath is not a key there, it does not exist.

## App-level setup (`setup` in the catalog)

A few components need **one-time wiring in the app entry before first use**: the catalog entry (and `get_component` on the MCP) carries it in a `setup` field. When `setup` is non-null, apply it BEFORE emitting code that uses the component, and check whether the project already has it (do not duplicate).

On its own page: [usage/app-level-setup-setup-in-the-catalog.md](usage/app-level-setup-setup-in-the-catalog.md).

## Must Have

On its own page: [usage/must-have.md](usage/must-have.md).

## Must Not Have

- ❌ Category-prefixed import: `@aziontech/ui/feedback/skeleton`.
- ❌ Barrel import: `import { Button } from '@aziontech/ui'` (no barrel exists).
- ❌ Binding that disagrees with the path: `import Chip from '@aziontech/ui/chips'`.
- ❌ Hardcoded color: `#fff`, `rgb(...)`, `hsl(...)`, `text-[#1e40af]`, or raw Tailwind palette (`bg-blue-600`).
- ❌ Restyling an Azion UI component: `<Button class="bg-(--primary)">`, `:class`, `style` on its tag. Use its props; put your classes on your own wrapper or in its slots. Only layout utilities (size, flex and grid placement, order, logical margins) may sit on the tag, each optionally behind a breakpoint prefix (`sm:` to `2xl:`): `w-full`, `h-full`, `max-w-*`, `min-w-*`, `max-h-*`, `min-h-*`, `flex-1`, `flex-auto`, `flex-initial`, `flex-none`, `grow`, `grow-*`, `basis-*`, `shrink-0`, `self-*`, `justify-self-*`, `place-self-*`, `order-*`, `col-span-*`, `col-start-*`, `col-end-*`, `row-span-*`, `row-start-*`, `row-end-*`, `m-*`, `mx-*`, `my-*`, `mt-*`, `mb-*`, `ms-*`, `me-*`.
- ❌ `ai ai-<name>`, `ai-cor ai-<name>` or `ai-color ai-<name>`: the old base classes are gone in Azion UI 6. Use `az az-<name>` and, for a colour logo, `az-color az-<name>` (never `az-<name>-color`).
- ❌ A default/namespace binding of `@aziontech/icons` (`import Icons from '@aziontech/icons'`): it is a font; import it for side effects only.
- ❌ A custom Button, Modal, Table, Tooltip, etc. when Azion UI ships one.
- ❌ Passing a translated label to every instance (`aria-label="Fechar"` on each close button) instead of setting the locale on `ConfigProvider`.

## Common Patterns

On its own page: [usage/common-patterns.md](usage/common-patterns.md). It covers: Import + tokens; Compound vs tree-shakeable root; Lazy-load a heavy overlay; Docs pages: code samples and diagrams; Logos, badges and photos; Large data and server rendering; App entry (styles + icons).

## Done

UI work is done only when all of these hold:

1. `npx @aziontech/ui check --strict` passes: lint, the built-in scans, and every copied block identical to its canonical block.
2. `npx vue-tsc --noEmit` passes.
3. The app's build passes.
4. `.github/workflows/azion-ui.yml` (written by `create` and `init`) is committed, so every pull request runs the same checks.

What those checks hold you to:

- No hardcoded colours: colour, spacing and typography come from `@aziontech/theme` tokens.
- Root-only usage takes the `-root` path; heavy overlays are lazy-loaded.
- No custom control reinvents something Azion UI already provides (checked via the MCP or `catalog.json`).
- `./azion-ui.css` and `@aziontech/icons` are imported once at the app entry, and `npx @aziontech/ui css --check` passes (the Vite plugin keeps it so).
- The page's primary flow passes `npx @aziontech/ui page <url> <steps>` by role and name: fill, submit, see the success state.
- `ConfigProvider` wraps the app once with the user's locale, and `catalogs` registers every non-English language the app offers.

## Part B — using an Azion UI component in your project

Install the ESLint plugin and enable the `recommended` preset: **every rule is `error`**, so off-pattern usage fails your lint.

```js
// eslint.config.js
import azionUi from '@aziontech/ui/eslint-plugin'
export default [...ui.configs.recommended]
```

| Do this | ❌ Avoid | ✅ Do |
| --- | --- | --- |
| **Import** | `import { Button } from '@aziontech/ui'` | `import Button from '@aziontech/ui/button'` |
| **No internal / typo** | `@aziontech/ui/src/…` · `…/buton` | `@aziontech/ui/button` |
| **Tree-shaking** | `import Table` (compound) when you only render the root | `import TableRoot from '@aziontech/ui/table-root'` |
| **Don't override styles** | `<Button class="p-8" />` | compose inside its slots, or use a `styleSeam` component |
| **No deprecated** | importing a deprecated component | the suggested replacement |
| **Tokens, not colors** | `class="text-[#fff]"` | `class="text-(--text-default)"` |
| **Icons** | `import Icons from '@aziontech/icons'` | `import '@aziontech/icons'` (side-effect) |

**Discover the API before you write it:** the Azion UI MCP server (`npx -y @aziontech/ui-mcp@^6`, wired into `.mcp.json` by `init`) answers `list_components`, `get_component`, `list_tokens`, `suggest_component`, `get_best_practices`, and `validate_usage`, so an AI (or you) gets the right import / token / prop _before_ the lint has to reject the wrong one.

---
