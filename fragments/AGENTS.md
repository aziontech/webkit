## @aziontech/ui design system

This project uses the Azion design system. Any coding agent (Claude Code, Codex, Cursor, …) follows
this block. Read it and the `azion-ui-usage` skill once, before the first screen. After that, open
only the skill and the rules the index below names for the task in hand. Its guidance has four
layers, and only the third is optional:

1. **Invariants (always-on, below)**: the non-negotiables. Follow them in every UI change, whether or
   not you opened the rule behind them.
2. **Enforcement (the machine)**: ESLint blocks the mechanical invariants at lint and in CI; the
   `azion-ui` MCP grounds every screen and component choice; `npx @aziontech/ui check` and the
   `azion-ui-verify` skill check the rest (axe, both themes, states). If lint or the check fails, the
   change is not done.
3. **Skills (guidance per task)**: `.agents/skills/<name>/SKILL.md`. Read the one for the job before
   composing a screen.
4. **Rules (the full standards)**: `.agents/rules/azion-ui-<name>.md`, the depth behind the
   invariants. The folder holds the rules for what this project builds (`app`, `site`, `docs`, kept in
   `.agents/azion-ui.json`; `npx @aziontech/ui sync --surface <types>` changes it). A rule the index
   names that is not there is in `node_modules/@aziontech/ui/rules/`: read it when the task needs it.

### Index: what to open for each task

Names leave out the `azion-ui-` prefix. A dash means the skill is enough.

| Task | Skill | Rules |
| --- | --- | --- |
| Any UI work: imports, components, tokens (read first) | `usage` | `imports`, `prefer-over-custom`, `style-override`, `tokens`, `performance` |
| A whole console screen: which block draws each Azion product | `product-screens` | `navigation-levels`, `page-layout`, `keyboard`, `api-data` |
| Navigation, levels, breadcrumb, drawers | `navigation` (first for a console) | `navigation-levels`, `header-search`, `overlays-closed-on-load` |
| Page width, boundary, rhythm | `layout` | `page-layout` |
| A form, a control, validation | `form` | `accessibility`, `keyboard` |
| Where a create or edit lives: page, drawer, dialog | `create-surface` | `navigation-levels` |
| An index page, search, filters | `lists` | `api-data` |
| A table and its cells | `tables` | `api-data` |
| Records, references and options from an API | `api-data` | `api-data` |
| Calling the Azion API: CORS, proxy, token | `azion-api` | `api-data` |
| A Metrics or Events GraphQL explorer | `query-explorer` | `api-data` |
| A chart or a dashboard | `data-viz` | `tokens` |
| An architecture, attack path or topology | `architecture-maps` | `content-channels` |
| Loading, empty, no match, whole-page states | `states` | `component-states` |
| Where a failure goes | `errors` | `component-states` |
| Help: description, `Hint`, `HelpPanel`, `Tooltip` | `in-product-help` | `overlays-closed-on-load` |
| Product copy | `microcopy` | `strings`, `example-data` |
| Chat, streamed answers, approvals | `ai-surfaces` | `keyboard` |
| A model answers with components | `generative-ui` | `generative-ready`, `content-channels` |
| An Azion web page (SD-01 to SD-25) | `site-pages` | `site-pages`, `sections`, `content-channels` |
| A documentation page, a code sample | `usage` | `code-samples`, `content-channels` |
| Another language, right-to-left | — | `strings`, `direction` |
| The right component per moment | `ux-heuristics` | — |
| Tokens, type hierarchy and spacing off | `quick-cleanup` | `tokens`, `styling` |
| Dark mode | `theming-dark-mode` | `tokens` |
| Motion | `motion-polish` | `motion` |
| Last pass before it ships | `final-polish` | — |
| Prove a screen works: axe, themes, states, keys | `verify` | `accessibility`, `keyboard` |
| Adopt Azion UI, migrate, report a gap | `adoption` | `prefer-over-custom`, `imports` |
| A Nuxt app | — | `nuxt` |
| A lint error you do not understand | — | `lint` |
| A component of your own (when none exists) | — | `construction-standards` first (one page, with a complete example), then `styling`, `component-states`, `accessibility` |

A block is the copyable screen that follows a skill: read the skill (the same text as its
`/patterns/<name>` docs page), then start from its block. Get structure and states right before any
polish.

### Build order: demo flow, then block, then components

1. **Start from the demos.** The whole console as the demos show it:
   `npx @aziontech/ui create <name> --template app` (`site`, `docs`). Only some screens (most apps):
   `npm create vue@latest <name>` (TypeScript, Vue Router), delete its starter views, components and
   assets, `git init`, `npx @aziontech/ui init`; the first flow brings the console layout
   (`add shell/shell-console` only when no flow fits). Existing Vue app: `git init` if it is not a
   repository yet, then the same `init`.
2. **Every screen, in this order:** the demo flow that does it (`search_demos`, or
   `npx @aziontech/ui add flow` to list them, then `npx @aziontech/ui add flow/<name>`); otherwise the
   block (`search_blocks`, then `npx @aziontech/ui add <block-id>`); otherwise existing components
   only, used exactly as `get_component` documents them. Never hand-build a control; never edit a copied block: pass your
   content and data through its props and handle its events (a block that needs a change gets it
   upstream, then `add <block-id> --force`). A flow
   runs on sample data: replace the sample imports and the demo store in your own pages and glue
   (`src/pages`, `src/lib`), never in the block copies.
3. **Nothing fits? Stop and report what is missing.** Do not invent it.
4. **Imports:** in `src/main.ts`, keep what `create` or `init` already wired; otherwise
   `./azion-ui.css` + `@aziontech/icons` once, one `ConfigProvider`, `.use(ToastPlugin)` unless a
   `<Toaster>` is already mounted; one component per flat path (`@aziontech/ui/icon-button` → `IconButton`),
   compound parts with a dot, `<name>-root` for the root alone; paths from `get_import` /
   `get_component`, never guessed, never `@aziontech/ui` alone, a category path or `src/`; icons
   `az az-<name>`; theme tokens only.
5. **Done** only when `npx @aziontech/ui check --strict`, the type check (`npm run type-check` when the
   app has that script, otherwise `npx vue-tsc --noEmit`) and the build pass, and
   `.github/workflows/azion-ui.yml` (written by `create` and `init`) is committed. Run all three even when the request names only some.

### Compose the app layout once, then every screen is a page body

The chrome of an app is one layout component, composed once, in the app's root (`App.vue`, around
`RouterView`), or in one parent route component around the routes that share it when other routes
(sign-in, a focused create) render without it, as the `create --template app` starter does in
`src/pages/console-shell-page.vue`, and never copied into a page:

| Surface | Layout | What it gives the pages |
| --- | --- | --- |
| Console (signed-in product) | `ConsoleLayout` (`@aziontech/ui/console-layout`) | navigation rail from `navigation` data (`href` on every row: an in-app path is followed with the router; the active row follows the route), header with breadcrumbs + `SearchTrigger` + the ⌘K `Command` palette, account menu, `actions` slot; a page opens the palette with `useConsoleLayout().openSearch()` (`@aziontech/ui/use-console-layout`) |
| Marketing site | `SiteLayout` (`@aziontech/ui/site-layout`) | `SiteHeaderSection` + `SiteFooterSection` from data, the ⌘K palette, the dark canvas painted to the end |
| Documentation | `DocLayout` (`@aziontech/ui/doc-layout`) | sticky header, docs rail (drawer on phones), the "On this page" rail tracking the reading position; the document scrolls |

Start the layout from its shell block (`npx @aziontech/ui add shell/shell-console`,
`shell/shell-site`, `shell/shell-docs`): the block is the `App.vue`, with the real navigation data. Keep the copy
where `add` writes it and as it is: render it once from `App.vue` (or from one parent route
component), pass your navigation and account through its props, and put `<RouterView />` in its
default slot. A demo flow already does this in its `console-shell-page.vue`. Every other block is then **only the page body**
that renders inside the layout's default slot: it renders no `<main>`, `AppLayout`, `Sidebar`,
`AppHeader`, `SiteHeaderSection`, `SiteFooterSection`, `Command` or navigation data of its own. If a block you
copied still carries an inline shell (some platform blocks wrap their body in a `AppHeader` and a
rail), keep only what is inside its `<main>` and drop the rest. The one exception is a screen with
no rail, a create flow (`create/*`, headed by `top-bar/top-bar-creation`) or
a signed-out screen (`auth/auth-sign-in`): route it outside the layout; it keeps its own bar and `<main>`.

### Start every screen from a block

A whole screen (login, signup, settings, a list, a create flow, a detail page) is never built from
scratch. First look for the demo flow that runs it (`search_demos`, then
`npx @aziontech/ui add flow/<name>`). Otherwise, for an Azion console screen, take its block and variant from the map in the
`azion-ui-product-screens` skill (`references/console-screens.md`): block names are generic (`Service`, `Policy`, `DeployableSettings`)
and the map says which Azion product each draws, and which products have no block yet. For any
other screen, find its block with `npx @aziontech/ui search <the screen in plain words>` (or the
`azion-ui` MCP: `search_blocks`). A detail page is several blocks, one per tab. Search each tab.
Read the block with `npx @aziontech/ui view <block-id>` (or
`get_block`), then copy it with `npx @aziontech/ui add <block-id>`: it writes the SFC into the
views directory, checks its imports, records it in `azion-ui.blocks.json` and prints the route to add.
A set of screens wired together (support, sign-in, onboarding) installs as one flow with
`npx @aziontech/ui add flow/<name>` (`add flow` lists them; `--page <name>` takes only some of its
pages). It writes the routes: import `src/router/flows` once in the app router, for every flow.
A block takes its records, `loading` and `error` as props and emits its actions: feed it from the
routed page that owns the request instead of rewriting it, and pass every data prop: one you
leave out shows its empty state. Change only its content through its props and events; keep the components, their
order and the classes. `check --strict` fails a copy that differs from the canonical block. Block ids are grouped by job (`create/…`, `view/…`,
`detail/…`, `edit/…`, `settings/…`,
`state/…`, `dashboard/…`, `account/…`, `ai/…`, `auth/auth-sign-in`); each is one job
whose states are its variants (`add --variant <state>`, or `variant` on `get_block`). Use `suggest_component` / `get_component` only for pieces the block does
not cover. A marketing band is a page section: `suggest_component` returns it (rule `azion-ui-sections`).
Every export and block carries a `surface`: `app` (console and apps), `site` (the azion.com site) or
`docs` (the documentation site). A console screen uses `app` only (`list_components`,
`search_blocks` and `suggest_component` take `surface`). The search tools understand English,
Portuguese and Spanish ("cadastro", "crear cuenta"). Without the MCP, read
`node_modules/@aziontech/ui/llms/llms.txt`: one Markdown page per block, component and
foundation, a JSON API per component, and `llms-full.txt` with the foundations, blocks and
product components in one file (`llms-full-site.txt` for the site and docs components).

### Many similar resources, and Nuxt

- **One engine, many resources.** A console over a whole API may share one engine: it owns the data
  (service, cache, typed records, routes), and its pages are still the blocks, copied once and
  parameterized by a typed definition a person writes per resource. A resource with a block of its own
  leaves the engine. When a request covers more resources than fit at that depth, ask which come
  first. Read
  `azion-ui-product-screens/references/one-engine.md` before building one.
- **Nuxt.** This block names a Vite single-page app. In a Nuxt app the same contract lands in other
  files (`app.vue`, `layouts/`, `error.vue`, `plugins/`, `nuxt.config`): rule `azion-ui-nuxt`.

### Invariants — always follow

- **One layout, composed once.** `ConsoleLayout`, `SiteLayout` or `DocLayout` in `App.vue` or in
  the one parent route around the routes that share it; pages
  are bodies in its slot, never a second shell, `<main>` or ⌘K palette (above).
- **The rail navigates; a page has only tabs.** The rail holds two levels at most (a product's
  resources on level 1 when it has 3 or fewer, a drill level when it has more); a page has only its
  `PageTabs` and no menu; a destination appears once per screen; the rail never routes into a resource (rule `azion-ui-navigation-levels`).
- **A drawer is never the way in.** Opening, configuring or editing a product or a resource goes to
  its page (Configure opens the resource page on its Settings tab, which stays the last tab after
  Overview); a drawer opens only over the screen
  that owns its item (a tab of that page). The first drawer is `size="large"`, at most one
  `size="medium"` drawer stacks on it, never a third (skill `azion-ui-navigation`, `references/drawers.md`).
- **An edit is never a dialog.** A resource edits on its page, an item inside it in a drawer, even a
  one-field rename. A dialog holds only a delete, a confirmation or a secret shown once
  (`/azion-ui-create-surface`).
- **A form creates what it is missing.** A field that needs a resource that does not exist yet (the
  certificate of a new workload) offers `Create <noun>`, which opens that resource's create form in a
  drawer over the form and selects it on save. Never send the reader away to create it.
- **An OpenAPI schema is not a form design.** A resource's create page, settings tab or rule drawer
  starts from its block, with each field written by hand on the control its value takes
  (`azion-ui-form`, "From an API schema to controls"). `SchemaForm` is only for a schema the app
  learns at run time (a function's arguments, a template's inputs). A JSON textarea is never the
  fallback for a shape with no control, and an API description is never help text.
- **Every app ships a catch-all and an error boundary.** An unknown route, a record that does not
  exist, a 403, a 429 and a 5xx each render `state/state-error-page` (its variant per status) inside
  the shell, on the address the person asked for; a page that is still arriving renders
  `state/state-page-skeleton` (`azion-ui-states`, "Whole-page states").
- **API data shows its meaning.** A reference renders the referenced resource's name, never its bare
  ID (embedded name, then the loaded options, then one batched fetch, then `Unknown <noun> (ID n)`);
  a selected value is always listed in its picker; options loaded from an API are revalidated when a
  form opens, after a save and on focus; records are typed from the API contract, with one formatter
  per shape; codes become text through the API or one typed map (rule `azion-ui-api-data`).
- **Demo flow, then block, then components.** Screens start from a demo flow or a block (above).
  Pieces use an existing `@aziontech/ui` component; when none fits, stop and report the missing
  piece instead of writing custom UI: find one via the `azion-ui` MCP
  (`suggest_component`), `node_modules/@aziontech/ui/llms/llms.txt` or
  `node_modules/@aziontech/ui/catalog.json`.
- **The component follows the kind of value.** A plain `Input` is for free text only. A date or a
  date and time is `DatePicker` (`show-time`), a range `DateRangePicker`, a number `NumberInput`, a
  phone `PhoneInput`, a secret `PasswordInput`, a one-time code `OtpInput`; no field asks the person
  to type a format such as ISO 8601. To show a value: a moment in time is `Timestamp`, money
  `CurrencyAmount`, a resource state `StatusIndicator`, a copyable value `CopyText`; a number or a
  file size goes through the `useLocale()` formatters. The tables are in the `azion-ui-form` skill
  ("Pick the control from the kind of value") and the `azion-ui-usage` skill ("Pick the component
  for the job").
- **Flat imports.** `import Button from '@aziontech/ui/button'` (PascalCase binding = the subpath);
  page sections too (`@aziontech/ui/pricing-plans-section`). Never category-prefixed, `/src/`,
  deep-internal, or a bare-package barrel.
- **Tokens only.** Color, typography, shape, spacing come from `@aziontech/theme`
  (`var(--primary)`, `var(--spacing-md)`, `text-button-lg`), never hex, `rgb`, `hsl`, or Tailwind palette.
- **Never restyle an Azion UI component.** No `class`/`:class`/`style` on its tag: compose inside its
  slots or use its props. The only exception is a static `class` of layout utilities (where the
  box sits: size, flex and grid placement, order, logical margins; a `sm:`…`2xl:` prefix is fine):
  `w-full`, `h-full`, `max-w-*`, `min-w-*`, `max-h-*`, `min-h-*`, `flex-1`, `flex-auto`, `flex-initial`, `flex-none`, `grow`, `grow-*`, `basis-*`, `shrink-0`, `self-*`, `justify-self-*`, `place-self-*`, `order-*`, `col-span-*`, `col-start-*`, `col-end-*`, `row-span-*`, `row-start-*`, `row-end-*`, `m-*`, `mx-*`, `my-*`, `mt-*`, `mb-*`, `ms-*`, `me-*`.
- **Styles + theme.** Load `src/azion-ui.css` once at the app entry: it `@import`s the theme's
  Tailwind v4 stylesheet (tokens + `@import "tailwindcss"`), the fonts, and `./azion-ui.sources.css`,
  the list of Azion UI files this app imports, so Tailwind compiles only their classes. Import
  `azion-ui.css`, not `@aziontech/theme` bare (without the list no component class compiles). Keep
  `azionUi()` from `@aziontech/ui/vite-plugin` in `vite.config` (it rewrites the list when imports
  change); without Vite run `npx @aziontech/ui css` after adding an Azion UI import. With no
  `data-theme` the theme follows the device; pin it with `<html data-theme="light">` or
  `<html data-theme="dark">`.
- **Accessible & keyboard-operable.** Label every field, keep a visible focus ring, mirror state in
  ARIA, no click handler without a key handler. Every console screen answers the same keys: focus in the first
  field of a task and on the `h1` of a browse page, `Esc` closes the top layer, `⌘ S` saves a
  `SaveBar` page, `/` searches, `?` lists the shortcuts, and no single-key shortcut fires while
  typing (rule `azion-ui-keyboard`).
- **Right-to-left ready.** Logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`,
  `text-start`, `border-s`, `rounded-s`); Azion UI `icon` props already mirror directional glyphs, and
  only an `<i>` glyph you draw yourself takes `rtl:-scale-x-100` (never a class on an Azion UI tag); arrow-key
  and drag logic reads `useDirection` (`@aziontech/ui/use-direction`); code, URLs and IDs
  inside text sit in `dir="ltr"` or `<bdi>` (rule `azion-ui-direction`).
- **Built-in strings stay built in.** Never re-type a string an Azion UI component already ships
  (close, pagination, calendar, keycaps, wizard steps): set `locale` on `ConfigProvider` and rename
  one with its `messages` prop. Product copy follows `/azion-ui-microcopy` (rule `azion-ui-strings`).
- **Small bundles.** A composition component is imported as its compound
  (`import Select from '@aziontech/ui/select'`, then `<Select.Trigger>`). Only when you render the
  root alone, import the `-root` path and bind it as `<Name>Root`
  (`import TableRoot from '@aziontech/ui/table-root'`): it has no dot-notation parts. Import icons
  individually and lazy-load heavy overlays.
- **App-level setup at first use.** A few components declare a one-time wiring in their catalog
  `setup` field (via the MCP's `get_component`). Toast: before the first `toast(...)` call, wire
  `import { ToastPlugin } from '@aziontech/ui/toast'` + `.use(ToastPlugin)` on `createApp()`
  in the entry (the plugin mounts the region automatically); skip if already wired. `azion-ui doctor`
  flags usage with missing setup.
- **Search in every app header.** A header that navigates (console, demo, docs, site) puts
  `SearchTrigger` first in `AppHeader.End`, wired to a `Command` palette (`⌘K` / `Ctrl K`);
  never a hand-rolled field or a bare magnifier button. Lint: `azion-ui/require-header-search`
  (rule `azion-ui-header-search`).
- **Docs home.** Start from `shell/shell-docs` variant `Landing`: `DocHero` with `Get started`
  and `CopyPromptButton` (the "Copy prompt" chip with the AI-agent marks), then `DocAgentCard`
  above the Console / CLI / API cards, never `DocPageHeader` + `DocPrompt` on the home.
- **Page layout.** One container class per band (`.layout-column`, `-form`, `-focused`,
  `.layout-form-create`, `-content`, `-site`) and two rhythm steps (`--layout-section-gap`,
  `--layout-group-gap`), never a hand-rolled `max-w-*` page cap (rule `azion-ui-page-layout`).
- **Code samples in docs.** `DocCodeGroup` with a `language` on every sample (the label header
  names it: Shell, JavaScript); a command block holds only what the reader runs, and what it prints
  goes in the sample's `output` (a muted "Output" block), never as a `# HTTP/2 200` comment (rule
  `azion-ui-code-samples`).
- **Overlays open on the reader's action.** A popover, tooltip, menu, hover card, select list,
  dialog or drawer starts closed on page load and opens on click, hover or focus; never
  `:open="true"` or `default-open` on its root (rule `azion-ui-overlays-closed-on-load`).
- **Forms that browsers understand.** E-mail fields set `type="email"` and `autocomplete`
  (`username` to sign in, `email` to sign up); passwords `current-password` / `new-password`; paste is
  never blocked. Auth screens never toast: every outcome is one `Alert` inside the card.

### Blocked by lint

ESLint (`@aziontech/ui/eslint-plugin` + `vuejs-accessibility`, wired by `init`) fails the build on:
category-prefixed, deep-internal and barrel imports · hardcoded color · restyling an Azion UI
component · a physical left or right utility (`ml-`, `pr-`, `left-`, `text-right`…) · a custom element
where an Azion UI component exists · a hand-rolled `modelValue` + `update` instead of `defineModel` · a
deprecated component · a whole-icon-set import · a prose comment in the code · an app header without `SearchTrigger` or a hand-rolled
⌘K field · missing the tree-shakeable root · and the static a11y set (alt-text, aria-props, aria-role,
click-without-key, label-has-for, no-autofocus). Rule `azion-ui-lint` lists every rule, what it
catches and where the reason is written. The rules that read intent from names, comments or the
template only warn; treat a warning as a question to answer, not as noise.

The rest (states, motion-reduce, contrast and behavioral a11y, both themes, microcopy) is verified at
runtime by `/azion-ui-verify` (the `azion-ui-verifier` agent runs axe and screenshots), and taste is a
review concern.

### Agents — delegate a whole task

`azion-ui-advisor` (which component + how) · `azion-ui-adopter` (the init/adoption flow) · `azion-ui-reviewer`
(review a diff for correct/performant usage) · `azion-ui-verifier` (drive the screen: both themes,
widths, console, axe, states) · `azion-ui-adoption-auditor` (coverage scorecard: custom against Azion UI).
Each is a Markdown role file in `.agents/agents/`; a tool with subagents can run it as one, any other
agent reads it as instructions.
