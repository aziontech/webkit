# Using Azion UI in an app

> Start from a block, find a component, import it tree-shakeably, app-level setup and the quality checklist.

## Overview

`@aziontech/ui` is the Azion design system: a set of themed, accessible Vue 3 components. This project depends on it. Start from what already exists (a demo flow, then a block, then a component), import it with the flat path, and style with `@aziontech/theme` tokens. This page holds what every task needs; open a reference or another skill only for the task in front of you.

## The build order

Build in this order, every time. The `azion-ui` MCP server answers every lookup.

1. **Start from the demos.**
   - The whole console as the demos show it: `npx @aziontech/ui create <name> --template app` (`--template site` for a marketing site, `--template docs` for a documentation site). It copies every demo page of this release and runs `init`.
   - Only some screens (most apps): create a Vue app with TypeScript and Vue Router (`npm create vue@latest <name>`), delete its starter views, components and assets, run `git init`, then `npx @aziontech/ui init`. Step 4 adds one flow per screen, and the first flow brings the console layout; run `npx @aziontech/ui add shell/shell-console` only when no flow fits.
   - An existing Vue app: `git init` if it is not a repository yet, then `npx @aziontech/ui init`, and go on as above.
2. **Read before writing UI:** `AGENTS.md`, this skill, the skill it points to for the task (for a console, `azion-ui-navigation` first) and the rules the index in `AGENTS.md` names for it (`.agents/rules/`, or `node_modules/@aziontech/ui/rules/` for one that is not there).
3. **Import correctly** (Must, below), keep what `create` or `init` already wired, and add only what is missing.
4. **For every screen, in this order:**
   - the demo flow that does it: `search_demos` (or `npx @aziontech/ui add flow` to list them), then `npx @aziontech/ui add flow/<name>`;
   - otherwise the block: `search_blocks`, then `npx @aziontech/ui add <block-id>`;
   - otherwise existing components only, used exactly as `get_component` documents them.

   Never hand-build a control, and never edit a copied block: pass your content and data through its props and handle its events. A block that needs a change gets it upstream, then `add <block-id> --force`.

   Demo flows run on sample data: replace the sample imports and the demo store in your own pages and glue with your data, and pass it to the blocks through their props. Never change the sample in a block copy.

5. **If nothing existing fits, stop and report what is missing.** Do not invent it: no hand-made control, no guessed component, prop or import path. When the person then asks for a component of the app's own, read rule `azion-ui-construction-standards` before writing it: files, props, events, slots, composables and a complete example on one page.
6. **Done** only when every check in Done, below, passes.

## Read next

Open the one that matches what you are about to do:

| You are about to | Read |
| --- | --- |
| Start any screen, or connect a copied block to data | [Screens from flows and blocks](../../skills/azion-ui-usage/references/screens-from-flows-and-blocks.md) |
| Choose between components, or show a value | [Pick the component for the job](../../skills/azion-ui-usage/references/pick-a-component.md) |
| Look up a component, a token, an icon or an artwork name | [Find a component](../../skills/azion-ui-usage/references/find-a-component.md) |
| Wire `App.vue`, a header, a second surface or a bottom bar | [The app layout](../../skills/azion-ui-usage/references/app-layout.md) |
| Set up the entry: styles, toasts, theme, languages, router | [App setup](../../skills/azion-ui-usage/references/app-setup.md) |
| Write imports or tokens, or make a bundle or a list lighter | [Imports, tokens and bundles](../../skills/azion-ui-usage/references/imports-and-bundles.md) |
| Build a documentation site | [Docs pages](../../skills/azion-ui-usage/references/docs-pages.md) |
| Place a logo, a badge, a photo or a clip | [Logos, badges and media](../../skills/azion-ui-usage/references/logos-and-media.md) |

## One app layout, then each screen is a page body

- The chrome is composed **once**, in `App.vue` around `RouterView`: `ConsoleLayout`, `SiteLayout` or `DocLayout`, or the shell block that wraps it (`shell/shell-console`, `shell/shell-site`, `shell/shell-docs`).
- A page never renders its own `<main>`, `AppLayout`, `Sidebar`, `AppHeader`, `SiteHeaderSection`, `SiteFooterSection` or `Command`. The one exception is a screen with no rail (a create flow, a signed-out screen), routed outside the layout.
- Every app header has search. The three layouts already carry it.
- A routed page renders one root element.

## Read the pattern first

A **pattern** is the written guidance for one kind of screen or problem: how a form, a table, a state or an error is built here. A **block** is the copyable screen that already follows it. Before composing a screen, read the pattern for the job, then start from its block. Each pattern is the `SKILL.md` of the skill named below (in `node_modules/@aziontech/ui/skills/`):

- **A whole product screen, end to end** (the routing table): `azion-ui-product-screens`. Which block and variant draws each Azion console screen, and many resources on one engine: its `references/console-screens.md`.
- **An Azion web page:** `azion-ui-site-pages` (rule `azion-ui-site-pages`, SD-01 to SD-25).
- **A form, and the control each value takes** (dates in `DatePicker`, periods in `DateRangePicker`, references in a searchable picker, never an ID or ISO date typed as text): `azion-ui-form`.
- **Where a create lives** (page, drawer or dialog): `azion-ui-create-surface`.
- **A data table** (columns, toolbar, scroll, cell recipes): `azion-ui-tables`.
- **The list page around a table** (filters, collection, selection): `azion-ui-lists`.
- **A chart, a stat or a figure:** `azion-ui-data-viz`.
- **A whole architecture, an attack path or a topology:** `azion-ui-architecture-maps`.
- **API data** (references by name, remote pickers, fresh lookups, typed records): `azion-ui-api-data`.
- **Loading, empty, error and success; async behaviour:** `azion-ui-states`.
- **Where a failure goes** (field, section, toast, signed-out screen): `azion-ui-errors`.
- **Explaining a field, section or page in place:** `azion-ui-in-product-help`.
- **Shells, levels, breadcrumb and drawers** (never the way into a resource; `large`, then at most one `medium`): `azion-ui-navigation`.
- **Page width, inset and rhythm:** `azion-ui-layout`.
- **Every interface string:** `azion-ui-microcopy`.
- **AI chat, streamed answers and actions the reader approves:** `azion-ui-ai-surfaces`.
- **A model that answers with Azion UI components** (generative UI): `azion-ui-generative-ui`.
- **Calling the Azion API** (CORS, the dev and edge proxy, the token): `azion-ui-azion-api`.
- **A Metrics or Events GraphQL explorer:** `azion-ui-query-explorer`.

The same files are pages on the docs site, at `/patterns/<skill name without azion-ui->`; three differ: `azion-ui-states` is `/patterns/ui-states`, `azion-ui-site-pages` is `/marketing/website` and `azion-ui-microcopy` is `/brand/interface-text`.

The working steps are skills you run, not pages to read. Structure and states first, polish last:

- **Right component per moment:** `/azion-ui-ux-heuristics`
- **Foundation:** `/azion-ui-quick-cleanup` (tokens, typography, spacing rhythm) · `/azion-ui-theming-dark-mode`
- **Polish:** `/azion-ui-motion-polish`, then `/azion-ui-final-polish`
- **Verify:** `/azion-ui-verify` (real browser, both themes, several widths, axe), and use the page you built the way a person does: `npx @aziontech/ui page <url> 'type textbox "Name" "x"' 'click button "Save"' 'expect text "was created"'` (or the MCP tool `check_page`) fills the form by role and accessible name and prints the accessibility tree
- **Adopting Azion UI in an existing app:** `/azion-ui-adoption`
- **A component of the app's own, when nothing fits:** rule `azion-ui-construction-standards`

## Pick the component for the job

Name the job first, then take the component made for it. A plain `Input`, a string in a `<span>` or a `Button` with extra markup is the answer only when nothing made for the job fits. The tables are in [Pick the component for the job](../../skills/azion-ui-usage/references/pick-a-component.md): what shows each kind of value (a date, a state, an ID, a log, a secret), and which of two look-alikes to use. The ones most often mixed up:

- Rows that come from data are a `DataTable` (`data` + `columns`); `Table` is composed by hand, for a small static table.
- A state is a `StatusIndicator`, a category or a result is a `Tag`, a count is a `Badge`, a removable or selectable value is a `Chip`.
- A form or a detail opens in a `Drawer`; a short question is a `Dialog`; confirming one action is a `ConfirmDialog`.
- A list that is loading, failed, empty or matches nothing is a `ListState`; a region that is not a list is an `EmptyState`.

## Must

- Import each component from its own flat path, bound to the PascalCase of its last segment: `import Button from '@aziontech/ui/button'`, `@aziontech/ui/icon-button` is `IconButton`. Get the path from `get_import`, `get_component` or `catalog.json`.
- A component made of parts (Dialog, Table, Tabs): import the root once and use its parts with a dot (`<Dialog.Header>`). Import `@aziontech/ui/<name>-root`, or one part, when that is all you render.
- `import './azion-ui.css'` (the theme, the fonts and `./azion-ui.sources.css`, as `azion-ui init` writes it) and `import '@aziontech/icons'` once, in the app entry.
- Without Vite, run `npx @aziontech/ui css` after adding or removing an Azion UI import.
- One `ConfigProvider` at the app root with the user's locale and the catalogs of every non-English language the app offers, and `.use(ToastPlugin)` once unless a `<Toaster>` is already mounted. When a catalog entry has a `setup` field, apply it before using the component.
- With no `data-theme` the app follows the device; an app that is always dark sets `<html lang="en" data-theme="dark">`. Never add per-theme classes.
- Colour, spacing, radius and typography come from `@aziontech/theme` tokens (`bg-(--primary)`, `gap-(--spacing-md)`, `text-button-lg`), on your own markup.
- Icons are `<i class="az az-<name>" />`, a colour logo `az-color az-<name>` with the whole class written in the code. Icon and artwork names come from the published lists.
- A control matches the value's type: `DatePicker` (`show-time` for an instant) or `DateRangePicker` for dates and periods, a searchable picker for a reference to another resource, a `Select` or `RadioGroup` for an enum (`/azion-ui-form`, Pick the control from the kind of value; the lint rule `prefer-value-control` fails a typed date, and `prefer-date-picker` and `no-raw-id-input` warn on the text fields it cannot see).
- Lazy-load a heavy overlay with `defineAsyncComponent`.
- Pass every data prop of a block, `[]` for none: a data prop left out may render the block's sample.

## Must not

- No hardcoded colour: `#fff`, `rgb(...)`, `hsl(...)`, `text-[#1e40af]` or the raw Tailwind palette (`bg-blue-600`).
- No custom Button, Modal, Table or Tooltip, and no third-party one, when Azion UI ships it.
- No edit to a copied block, and no hand-built header, search, docs home or control.
- No old icon class (`ai ai-<name>`, `ai-cor`, `ai-color`, `pi pi-<name>`), and no default or namespace binding of `@aziontech/icons`.
- No translated label passed to every instance: set the locale on `ConfigProvider`.
- No restyling of an Azion UI component: `<Button class="bg-(--primary)">`, `:class` or `style` on its tag. Use its props; put your classes on your own wrapper or in its slots. Only layout utilities (size, flex and grid placement, order, logical margins) may sit on the tag, each optionally behind a breakpoint prefix (`sm:` to `2xl:`): `w-full`, `h-full`, `max-w-*`, `min-w-*`, `max-h-*`, `min-h-*`, `flex-1`, `flex-auto`, `flex-initial`, `flex-none`, `grow`, `grow-*`, `basis-*`, `shrink-0`, `self-*`, `justify-self-*`, `place-self-*`, `order-*`, `col-span-*`, `col-start-*`, `col-end-*`, `row-span-*`, `row-start-*`, `row-end-*`, `m-*`, `mx-*`, `my-*`, `mt-*`, `mb-*`, `ms-*`, `me-*`.

## Done

UI work is done only when all of these hold:

1. `npx @aziontech/ui check --strict` passes: lint, the built-in scans, and every copied block identical to its canonical block.
2. The type check passes: `npm run type-check` when the app has that script, otherwise `npx vue-tsc --noEmit`.
3. The app's build passes.
4. `.github/workflows/azion-ui.yml` (written by `create` and `init`) is committed, so every pull request runs the same checks.
5. `npx @aziontech/ui css --check` passes (the Vite plugin keeps it so).
6. The page's primary flow passes `npx @aziontech/ui page <url> <steps>` by role and name: fill, submit, see the success state.

## Part B — using an Azion UI component in your project

`npx @aziontech/ui init` wires the ESLint plugin with the `strict` preset; `recommended` leaves out only `no-unowned-element` (hand-written native controls). In both, every rule is an error except the heuristics, which warn, so off-pattern usage fails your lint.

```js
// eslint.config.js
import azionUi from '@aziontech/ui/eslint-plugin'
export default [...azionUi.configs.strict]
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
