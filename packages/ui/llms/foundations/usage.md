# Using Azion UI in an app

> Start from a block, find a component, import it tree-shakeably, app-level setup and the quality checklist.

On this page: [Overview](#overview) · [The build order](#the-build-order) · [Start here: one app layout, then each screen is a page body](#start-here-one-app-layout-then-each-screen-is-a-page-body) · [A screen begins from a demo flow or a block](#a-screen-begins-from-a-demo-flow-or-a-block) · [Headers and the docs home — never hand-build these](#headers-and-the-docs-home-never-hand-build-these) · [Read the pattern first](#read-the-pattern-first) · [Pick the component for the job](#pick-the-component-for-the-job) · [Imports](#imports) · [How to find a component](#how-to-find-a-component) · [App-level setup (`setup` in the catalog)](#app-level-setup-setup-in-the-catalog) · [Must Have](#must-have) · [Must Not Have](#must-not-have) · [Common Patterns](#common-patterns) · [Done](#done) · [Part B — using an Azion UI component in your project](#part-b-using-an-azion-ui-component-in-your-project)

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

The chrome is composed **once**, in `App.vue` around `RouterView` (or in the one parent route component around the routes that share it, when sign-in or a focused create renders without it, as the `create --template app` starter's `console-shell-page.vue` does), from the layout of the surface:

```vue App.vue
<script setup>
  import ConsoleLayoutRoot from '@aziontech/ui/console-layout-root'
  import { navigation } from './navigation'
</script>

<template>
  <ConsoleLayoutRoot
    :navigation="navigation"
    :breadcrumbs="$route.meta.breadcrumbs ?? []"
    :account="{ name: 'Jane Doe', email: 'jane.doe@example.com' }"
  >
    <RouterView />
  </ConsoleLayoutRoot>
</template>
```

- **Console:** `ConsoleLayout`: navigation rows `{ id, label, icon, href }` (an in-app `href` is followed with the app's router, no `@navigate` wiring needed) and the active row follows the route; `actions`, `account-menu`, `search`, `header-leading`, `breadcrumbs`, `notifications` and `tools` slots. A page opens the shared palette with `useConsoleLayout().openSearch()` (`@aziontech/ui/use-console-layout`); a body that also renders on its own calls `useConsoleLayout({ optional: true })`, which returns `null` outside a layout. Bind `v-model:navigation-open` to persist the rail or to offer `Collapse sidebar` in the palette (`search` slot + `@search-select`). A page sets its own trail, control crumb included, with `ConsoleLayout.Breadcrumb`, and a full-height workspace puts `data-layout-fill` on its root (never `calc(100dvh - …)`).
- **Site:** `SiteLayout`: `navigation` and `footer` are the `SiteHeaderSection` and `SiteFooterSection` data. The site is dark: `<html data-theme="dark">`. `SiteFooterSection` binds its language select (the compact `LanguageSelect`, round flag and language tag; `languages` are BCP 47 tags) with `v-model:language`; switch the locale from that value.
- **Docs:** `DocLayout`: the docs tree, section links, `outline-groups`, and `actions`, `navigation-footer`, `aside`, `footer` slots. The document scrolls. The page feeds the "On this page" rail by itself: every `DocHeading` with an `anchor` (level 2 or 3) and every `DocChangelogEntry` registers with the layout, in document order, so App.vue passes nothing per page and a page never renders `DocLayout`; a page with no anchored heading (the docs home) shows no outline rail and no `aside`. A drill row (`type: 'drill'`) opens in place and the rail's Back reads `Back to Docs` (`rootLabel` renames it); never add a hand-made Back row.

The shell blocks (`shell/shell-console`, `shell/shell-site`, `shell/shell-docs`) are these layouts with the real navigation. Keep the copy where `npx @aziontech/ui add shell/shell-console` writes it, and as it is (`check --strict` fails a moved or edited copy): render it once from `App.vue` (or from one parent route component), pass your navigation and account through its props, and put `<RouterView />` in its default slot. A demo flow already does this in its `console-shell-page.vue`. A page never renders its own `<main>`, `AppLayout`, `Sidebar`, `AppHeader`, `SiteHeaderSection`, `SiteFooterSection` or `Command`. Every platform block is a page body; the one exception is a screen with no rail: a create flow (`create/*`, headed by the `top-bar/top-bar-creation` bar) or a signed-out screen (`auth/auth-sign-in`): route it outside the layout (a route meta `App.vue` reads), and it keeps its own bar and `<main>` (`azion-ui-navigation`). An app with two surfaces (a marketing site and its docs) does the same: `App.vue` picks `SiteLayout` or `DocLayout` from a route meta (`meta: { layout: 'docs' }`) around one `RouterView`, and every page stays a body. The `shell/shell-docs` variants are such bodies: `azion-ui add shell/shell-docs --variant Article` copies the shell (your App.vue or docs layout) and the page side by side.

## A screen begins from a demo flow or a block

Before composing anything, check whether the screen already runs in a demo flow: a set of screens wired together (onboarding, support, sign-in, the resources list to delete). Find it with the MCP `search_demos` (`npx @aziontech/ui add flow` lists the flows, `catalog/demos.json` holds them) and install it with `npx @aziontech/ui add flow/<name>`: its pages, block copies and glue, exactly as the demo runs them, and its routes (import it in the app router and spread it into `routes`; console pages sit inside the console shell with its 404). Take only some of its pages with `--page <route name>`; do not delete pages by hand. Files the app already has are kept, never overwritten without `--force`. The flow runs on sample data until you replace it: swap the sample imports and the demo store in the pages and glue for your own data, and leave the block copies as `add` wrote them.

When no flow does it, check whether the screen exists as a block: `npx @aziontech/ui search <the screen in plain words>` ("login", "account settings", "delete confirmation"), or the `azion-ui` MCP `search_blocks`. Read the best one with `npx @aziontech/ui view <block-id>` (or `get_block`), then start the screen with `npx @aziontech/ui add <block-id>` (`--variant <state>` for another state, with only the files that state reaches): it copies the SFC into the views directory, checks its imports, records it in `azion-ui.blocks.json` and prints the route entry. `npx @aziontech/ui diff <block-id>` later shows what you changed against the canonical block (`--rehash` records a reviewed upstream change, so `check` stops reporting it), and `npx @aziontech/ui remove <block-id>` (`--dry-run` first) deletes a copy you no longer need with its `azion-ui.blocks.json` entry, then lists the imports left to remove. Before adapting it, read the guidelines (`view`, or the `guidelines` field `get_block` returns): when to use the screen and when another block fits better, what each building block (A, B, C…) is for, do and don't, the copy rules and the accessibility rules. If "When not to use" matches your case, switch to the block it names. Then change only its content, keeping to the guidelines: pass your data through its props and handle its events; never edit its markup or classes. Only when no block fits, compose from existing components, exactly as `get_component` documents them (below). When no component fits either, stop and report the missing piece.

A block takes its data through props and emits its actions; it fetches nothing. `add` copies its data files beside it (`<name>.sample.ts`, and an API adapter when the block ships one) and its parts as kebab SFCs (`<name>-<part>.vue`). To go live, do not rewrite the block: render it from the routed page that owns the request and pass what the request returns (its `## Data` guidelines list the props and events): `<TableView :resources="rows" :loading="pending" :error="message" @refresh="load" @retry="load" />`. A data prop left out renders the sample; pass `[]` for none. Once real data flows, pass every data prop the `## Data` table lists from the page, so the sample never renders; the copy itself stays as `add` wrote it. `check --strict` fails a copy that differs from the canonical block: a change the block needs goes upstream, then `npx @aziontech/ui add <block-id> --force` copies it again. A state variant (`--variant Empty`) is the same block with other props, so it imports the primary instead of copying it. A marketing band is a page section, not a block (rule `azion-ui-sections`).

## Headers and the docs home — never hand-build these

- **Every app header has search.** A console, demo, docs or site header puts `SearchTrigger` (`@aziontech/ui/search-trigger`) first in `AppHeader.End`, opening a `Command` palette; it draws `Search … ⌘K` (`Ctrl K` off macOS) on a wide bar and the magnifier on a narrow one, and binds the shortcut. `ConsoleLayout`, `SiteLayout` and `DocLayout` already carry it, wired to their palette (rule `azion-ui-header-search`, lint `azion-ui/require-header-search`).
- **A docs home is `shell/shell-docs --variant Landing`.** It opens on `DocHero` (display title with air above it, deck, `Get started` then `CopyPromptButton`: the outline "Copy prompt" chip carrying the Claude, ChatGPT, Gemini and Cursor marks, and a note), then the first section opens on `DocAgentCard` ("Your AI agent, fluent in Azion" with the inline Copy prompt; "Prefer the guided route?" with the orange Agent setup over a halftone) above the Console, CLI and API `DocCard`s (`az az-azion`, `az az-azion-cli`, `az az-azion-api`). Framework templates use the brand-colour icons (`az-color az-react`). Do not substitute `DocPageHeader`, a `DocPrompt` or a `DocCard` with an overline for these.

## Read the pattern first

On its own page: [usage/read-the-pattern-first.md](usage/read-the-pattern-first.md).

## Pick the component for the job

On its own page: [usage/pick-the-component-for-the-job.md](usage/pick-the-component-for-the-job.md). It covers: Showing a value; Look-alikes: which one.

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

- **Toast**: fire-from-anywhere (`toast.success('Saved')`) only renders if a region is mounted. Wire the service once in the entry: `import { ToastPlugin } from '@aziontech/ui/toast'` and chain `.use(ToastPlugin)` onto `createApp()`; the plugin mounts the region automatically (options: `app.use(ToastPlugin, { duration: 6000 })`; leave `position` at its `bottom-end` default, where every app puts toasts). A manually mounted Toaster also counts: never add both blindly (the store keeps only the first region active, but one wiring is enough). `npx azion-ui doctor` flags toast usage with no wired region.

- **Theme (light or dark)**: with no `data-theme` the theme follows the device (`prefers-color-scheme`). An app that is always dark sets `data-theme="dark"` on `<html>` in `index.html` (`<html lang="en" data-theme="dark">`), so the first paint is dark, and an app that is always light sets `data-theme="light"`; a toggle writes `document.documentElement.dataset.theme` (`'dark'` / `'light'`), and a `.dark` class on an ancestor works too. Every token switches with it: never add per-theme classes (`/azion-ui-theming-dark-mode`).

- **ConfigProvider (languages)**: mount it once at the app root; pass `locale` when the user chose one, or leave it unset to follow the device locale (`en-US` on the server and until mount, then `navigator.language`). Every built-in string a component ships (close buttons, pagination, empty states, assistive labels) then reads from the locale's catalog, and dates, numbers, file sizes and plurals format with `Intl` for that locale; `dir` follows the locale (`ar`, `he`, `fa`, `ur` are right-to-left). English is built in; Portuguese and Spanish are opt-in: import them from `@aziontech/ui/locales/pt-BR` and `@aziontech/ui/locales/es` and pass them through `catalogs` (`{ 'pt-BR': ptBR, es }`), or the provider falls back to English and warns in development. With no provider every component formats for the device locale and reads English text. Only what people read follows the locale: send the `v-model` value to your server (DatePicker a `Date`, DateRangePicker ISO 8601 instants, TagEditor `key`/`value` pairs), never a printed label. A label prop you pass still wins over the catalog; `messages` renames a built-in string for the whole app. Import it as `import ConfigProvider from '@aziontech/ui/config-provider'`.

```vue App.vue
<!-- App.vue -->
<script setup>
  import { es } from '@aziontech/ui/locales/es'
  import { ptBR } from '@aziontech/ui/locales/pt-BR'
  import ConfigProvider from '@aziontech/ui/config-provider'

  const catalogs = { 'pt-BR': ptBR, es }
</script>

<template>
  <ConfigProvider
    :locale="user.locale"
    :catalogs="catalogs"
  >
    <RouterView />
  </ConfigProvider>
</template>
```

In your own components, `useLocale()` from `@aziontech/ui/use-locale` returns the active `locale`, `dir`, `t(key, params)` and the `Intl` helpers (`formatNumber`, `formatDate`, `formatRelativeTime`, `formatList`, `formatFileSize`, `plural`), so your numbers and dates match Azion UI's. `t` reads the provider's catalog; pass the English messages it should fall back to when no provider is mounted (`useLocale(en)`, with `en` from the same import).

## Must Have

- ✅ Flat import: `import Button from '@aziontech/ui/button'`.
- ✅ PascalCase binding matching the last path segment: `@aziontech/ui/icon-button` > `IconButton`.
- ✅ One `ConfigProvider` at the app root with the user's locale and the catalogs of every language the app offers.
- ✅ Color, spacing, radius, and typography from `@aziontech/theme` tokens (`var(--primary)`, `var(--spacing-md)`, `text-button-lg`).
- ✅ `import './azion-ui.css'` (the theme, the fonts and `./azion-ui.sources.css`, as `azion-ui init` writes it) and `import '@aziontech/icons'` once near the app entry.
- Without Vite, run `npx @aziontech/ui css` after adding or removing an Azion UI import.
- ✅ The tree-shakeable `<name>-root` path (or specific sub-components) when you only need the root.
- ✅ Icons via the `@aziontech/icons` font: side-effect import once (`import '@aziontech/icons'`) + the icon CSS classes.
- ✅ Colour logos (`az-color az-<name>`) need no import: `./azion-ui.css` compiles the ones your sources name, so write the whole class in the code (`'az-color az-react'`, never `` `az-color az-${name}` ``). A logo named only in fetched data goes in `@source inline("az-react");` in `azion-ui.css`; the whole set (`import '@aziontech/icons/azionicons-color'`, about 85 KB gzip) is only for a page that shows every logo.
- ✅ Artwork and icon names from the published lists: `node_modules/@aziontech/ui/llms/foundations/` (`illustrations.md`, `diagrams.md`, `brand-marks.md`, `icons.md`) or the MCP `list_assets` (`variant`, plus a `query` such as "ddos" or "delete"). Icon classes are `az az-<name>`, and `az-color az-<name>` for a colour logo; pick one by what it stands for (`list_assets` gives each icon's group, category and meaning, and a product icon names only that product). Azion UI 6 uses only the Azion set: write `az az-check`, never the removed `pi pi-check` set (the default `@aziontech/icons` entry no longer loads it; `azion-ui migrate v6` rewrites old classes).
- ✅ An Azion UI component reused instead of a hand-rolled or third-party equivalent.
- ✅ A control that matches the value's type: `DatePicker` (`show-time` for an instant) or `DateRangePicker` for dates and periods, a searchable picker for a reference to another resource, a `Select` or `RadioGroup` for an enum (`/azion-ui-form`, Pick the control from the kind of value; the lint rule `prefer-value-control` fails a typed date, and `prefer-date-picker` and `no-raw-id-input` warn on the text fields it cannot see).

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
