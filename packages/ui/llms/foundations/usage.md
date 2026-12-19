# Using Azion UI in an app

> Start from a block, find a component, import it tree-shakeably, app-level setup and the quality checklist.

## Overview

`@aziontech/ui` is the Azion design system: a set of themed, accessible Vue 3 components. This project depends on it. When you build or review UI here, start from what already exists (a demo flow, then a block, then a component), import it with the flat path, and style with `@aziontech/theme` tokens. This skill is the paste-safe reference for doing that right.

## The build order

Build in this order, every time. The `azion-ui` MCP server answers every lookup.

1. **Start from the demos.**
   - The whole console as the demos show it: `npx @aziontech/ui create <name> --template app`
     (`--template site` for a marketing site, `--template docs` for a documentation site). It copies
     every demo page of this release and runs `init`.
   - Only some screens (most apps): create a Vue app with TypeScript and Vue Router
     (`npm create vue@latest <name>`), delete its starter views, components and assets, run
     `git init`, then `npx @aziontech/ui init`. Step 4 adds one flow per screen, and the first flow
     brings the console layout; run `npx @aziontech/ui add shell/shell-console` only when no flow
     fits.
   - An existing Vue app: `git init` if it is not a repository yet, then `npx @aziontech/ui init`,
     and go on as above.
2. **Read before writing UI:** `AGENTS.md`, this skill, the skill it points to for the task (for a
   console, `azion-ui-navigation` first) and the rules in `.agents/rules/`.
3. **Import correctly** (§ Imports below): in `src/main.ts`, keep what `create` or `init` already
   wired; otherwise add `./azion-ui.css` and `@aziontech/icons` once, one `ConfigProvider` at the app
   root and `.use(ToastPlugin)` unless a `<Toaster>` is already mounted. One component per import
   from its own flat path, never guessed.
4. **For every screen, in this order:**
   - the demo flow that does it: `search_demos` (or `npx @aziontech/ui add flow` to list them), then
     `npx @aziontech/ui add flow/<name>`;
   - otherwise the block: `search_blocks`, then `npx @aziontech/ui add <block-id>`;
   - otherwise existing components only, used exactly as `get_component` documents them.

   Never hand-build a control, and never edit a copied block: pass your content and data through
   its props and handle its events. A block that needs a change gets it upstream, then
   `add <block-id> --force`.

   Demo flows run on sample data: replace the sample imports and the demo store in your own pages and
   glue (`src/pages`, `src/lib`) with your data, and pass it to the blocks through their props. Never
   change the sample in a block copy.
5. **If nothing existing fits, stop and report what is missing.** Do not invent it: no hand-made
   control, no guessed component, prop or import path.
6. **Done** only when `npx @aziontech/ui check --strict`, the type check (`npm run type-check` when the app has that script, otherwise `npx vue-tsc --noEmit`) and the build pass,
   and `.github/workflows/azion-ui.yml` (written by `create` and `init`) is committed, so every pull
   request runs the same checks (§ Done below).

## Start here: one app layout, then each screen is a page body

The chrome is composed **once**, in `App.vue` around `RouterView` (or in the one parent route component
around the routes that share it, when sign-in or a focused create renders without it, as the
`create --template app` starter's `console-shell-page.vue` does), from the layout of the surface:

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

- **Console:** `ConsoleLayout`: navigation rows `{ id, label, icon, href }` (an in-app `href` is
  followed with the app's router, no `@navigate` wiring needed) and the active row follows the
  route; `actions`, `account-menu`, `search`, `header-leading`, `breadcrumbs`, `notifications` and `tools` slots. A page
  opens the shared palette with `useConsoleLayout().openSearch()`
  (`@aziontech/ui/use-console-layout`); a body that also renders on its own calls
  `useConsoleLayout({ optional: true })`, which returns `null` outside a layout. Bind `v-model:navigation-open` to persist the rail or
  to offer `Collapse sidebar` in the palette (`search` slot + `@search-select`). A page sets its own
  trail, control crumb included, with `ConsoleLayout.Breadcrumb`, and a full-height workspace puts
  `data-layout-fill` on its root (never `calc(100dvh - …)`).
- **Site:** `SiteLayout`: `navigation` and `footer` are the `SiteHeaderSection` and `SiteFooterSection` data. The
  site is dark: `<html data-theme="dark">`. `SiteFooterSection` binds its language select (the compact
  `LanguageSelect`, round flag and language tag; `languages` are BCP 47 tags) with
  `v-model:language`; switch the locale from that value.
- **Docs:** `DocLayout`: the docs tree, section links, `outline-groups`, and `actions`,
  `navigation-footer`, `aside`, `footer` slots. The document scrolls. The page feeds the "On this
  page" rail by itself: every `DocHeading` with an `anchor` (level 2 or 3) and every
  `DocChangelogEntry` registers with the layout, in document order, so App.vue passes nothing per
  page and a page never renders `DocLayout`; a page with no anchored heading (the docs home) shows no
  outline rail and no `aside`. A drill row
  (`type: 'drill'`) opens in place and the rail's Back reads `Back to Docs` (`rootLabel` renames it);
  never add a hand-made Back row.

The shell blocks (`shell/shell-console`, `shell/shell-site`, `shell/shell-docs`) are these layouts with
the real navigation. Keep the copy where `npx @aziontech/ui add shell/shell-console` writes it, and
as it is (`check --strict` fails a moved or edited copy): render it once from `App.vue` (or from one
parent route component), pass your navigation and account through its props, and put
`<RouterView />` in its default slot. A demo flow already does this in its `console-shell-page.vue`.
A page never renders its own `<main>`, `AppLayout`, `Sidebar`, `AppHeader`, `SiteHeaderSection`,
`SiteFooterSection` or `Command`. Every platform block is a page body; the one exception is a screen with no rail: a
create flow (`create/*`, headed by the `top-bar/top-bar-creation` bar) or a
signed-out screen (`auth/auth-sign-in`): route it outside the layout (a route meta `App.vue` reads), and
it keeps its own bar and `<main>` (`azion-ui-navigation`). An app with two surfaces (a marketing site
and its docs) does the same: `App.vue` picks `SiteLayout` or `DocLayout` from a route meta
(`meta: { layout: 'docs' }`) around one `RouterView`, and every page stays a body. The `shell/shell-docs`
variants are such bodies: `azion-ui add shell/shell-docs --variant Article` copies the shell (your App.vue
or docs layout) and the page side by side.

## A screen begins from a demo flow or a block

Before composing anything, check whether the screen already runs in a demo flow: a set of screens
wired together (onboarding, support, sign-in, the resources list to delete). Find it with the MCP
`search_demos` (`npx @aziontech/ui add flow` lists the flows, `catalog/demos.json` holds them) and
install it with `npx @aziontech/ui add flow/<name>`: its pages, block copies and glue, exactly as the
demo runs them, and its routes in `src/router/flows/<name>.ts` (import it in the app router and
spread it into `routes`; console pages sit inside the console shell with its 404). Take only some
of its pages with `--page <route name>`; do not delete pages by hand. Files the app already has are
kept, never overwritten without `--force`. The flow runs on sample data until you replace it: swap
the sample imports and the demo store in the pages and glue (`src/pages`, `src/lib`) for your own
data, and leave the block copies as `add` wrote them.

When no flow does it, check whether the screen exists as a block:
`npx @aziontech/ui search <the screen in plain words>` ("login", "account settings", "delete
confirmation"), or the `azion-ui` MCP `search_blocks`. Read the best one with
`npx @aziontech/ui view <block-id>` (or `get_block`), then start the screen with
`npx @aziontech/ui add <block-id>` (`--variant <state>` for another state, with only the files that
state reaches): it copies the SFC
into the views directory, checks its imports, records it in `azion-ui.blocks.json` and prints the
route entry. `npx @aziontech/ui diff <block-id>` later shows what you changed against the
canonical block (`--rehash` records a reviewed upstream change, so `check` stops reporting it), and `npx @aziontech/ui remove <block-id>` (`--dry-run` first) deletes a copy you
no longer need with its `azion-ui.blocks.json` entry, then lists the imports left to remove. Before adapting it, read the guidelines (`view`, or the `guidelines` field
`get_block` returns): when to use the screen and when another block fits better, what each building block (A,
B, C…) is for, do and don't, the copy rules and the accessibility rules. If "When not to use"
matches your case, switch to the block it names. Then change only its content, keeping to the
guidelines: pass your data through its props and handle its events; never edit its markup or
classes. Only when no block fits, compose from existing components, exactly as `get_component`
documents them (below). When no component fits either, stop and report the missing piece.

A block takes its data through props and emits its actions; it fetches nothing. `add` copies its
data files beside it (`<name>.sample.ts`, and an API adapter when the block ships one) and its parts
as kebab SFCs (`<name>-<part>.vue`). To go live,
do not rewrite the block: render it from the routed page that owns the request and pass what the
request returns (its `## Data` guidelines list the props and events):
`<TableView :resources="rows" :loading="pending" :error="message" @refresh="load" @retry="load" />`.
A data prop left out renders the sample; pass `[]` for none. Once real data flows, pass every data
prop the `## Data` table lists from the page, so the sample never renders; the copy itself stays as
`add` wrote it. `check --strict` fails a copy that differs from the canonical block: a change the
block needs goes upstream, then `npx @aziontech/ui add <block-id> --force` copies it again. A state variant (`--variant Empty`) is the same block with other
props, so it imports the primary instead of copying it. A marketing band is a page section, not a block (rule
`azion-ui-sections`).

## Headers and the docs home — never hand-build these

- **Every app header has search.** A console, demo, docs or site header puts `SearchTrigger`
  (`@aziontech/ui/search-trigger`) first in `AppHeader.End`, opening a `Command` palette;
  it draws `Search … ⌘K` (`Ctrl K` off macOS) on a wide bar and the magnifier on a narrow one, and
  binds the shortcut. `ConsoleLayout`, `SiteLayout` and `DocLayout` already carry it, wired to
  their palette (rule `azion-ui-header-search`, lint `azion-ui/require-header-search`).
- **A docs home is `shell/shell-docs --variant Landing`.** It opens on `DocHero` (display
  title with air above it, deck, `Get started` then `CopyPromptButton`: the outline "Copy prompt"
  chip carrying the Claude, ChatGPT, Gemini and Cursor marks, and a note), then the first section
  opens on `DocAgentCard` ("Your AI agent, fluent in Azion" with the inline Copy prompt; "Prefer the
  guided route?" with the orange Agent setup over a halftone) above the Console, CLI and API
  `DocCard`s (`az az-azion`, `az az-azion-cli`, `az az-azion-api`). Framework templates use the
  brand-colour icons (`az-color az-react`). Do not substitute `DocPageHeader`, a `DocPrompt` or a
  `DocCard` with an overline for these.

## Read the pattern first

A **pattern** is the written guidance for one kind of screen or problem: how a form, a table, a
state or an error is built here. A **block** is the copyable screen that already follows it. Before
composing a screen, read the pattern for the job, then start from its block. Each pattern is the
`SKILL.md` named below (in `node_modules/@aziontech/ui/skills/`), and the same file is the page
on the docs site:

| Job                                                                                                                                                                      | Pattern                                                      | Docs page                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------- |
| A whole product screen, end to end (the routing table)                                                                                                                   | `azion-ui-product-screens`                                   | `/patterns/product-screens`                 |
| An Azion web page (rule `azion-ui-site-pages`, SD-01 to SD-25)                                                                                                           | `azion-ui-site-pages`                                        | `/patterns/site-pages`                      |
| A form, and the control each value takes (dates in `DatePicker`, periods in `DateRangePicker`, references in a searchable picker, never an ID or ISO date typed as text) | `azion-ui-form`                                              | `/patterns/form`                            |
| Where a create lives: page, drawer or dialog                                                                                                                             | `azion-ui-create-surface`                                    | `/patterns/create-surface`                  |
| A data table: columns, toolbar, scroll, cell recipes                                                                                                                     | `azion-ui-tables`                                            | `/patterns/tables`                          |
| The list page around a table: filters, collection, selection                                                                                                             | `azion-ui-lists`                                             | `/patterns/lists`                           |
| A chart, a stat or a figure                                                                                                                                              | `azion-ui-data-viz`                                          | `/patterns/data-viz`                        |
| A whole architecture, an attack path or a topology                                                                                                                       | `azion-ui-architecture-maps`                                 | `/patterns/architecture-maps`               |
| API data: references by name, remote pickers, fresh lookups, typed records                                                                                               | `azion-ui-api-data`                                          | `/patterns/api-data`                        |
| Loading, empty, error and success; async behaviour                                                                                                                       | `azion-ui-states`                                            | `/patterns/ui-states`                       |
| Where a failure goes: field, section, toast, signed-out screen                                                                                                           | `azion-ui-errors`                                            | `/patterns/errors`                          |
| Explaining a field, section or page in place                                                                                                                             | `azion-ui-in-product-help`                                   | `/patterns/in-product-help`                 |
| Shells, levels, breadcrumb, and drawers: never the way into a resource; `large`, then at most one `medium`                                                               | `azion-ui-navigation`                                        | `/patterns/navigation`                      |
| Page width, inset and rhythm                                                                                                                                             | `azion-ui-layout`                                            | `/patterns/layout`                          |
| Every interface string                                                                                                                                                   | `azion-ui-microcopy`                                         | `/patterns/microcopy`                       |
| AI chat, streamed answers and actions the reader approves                                                                                                                | `azion-ui-ai-surfaces`                                       | `/patterns/ai-surfaces`                     |
| A model that answers with Azion UI components (generative UI)                                                                                                            | `azion-ui-generative-ui`                                     | `/patterns/generative-ui`                   |
| Which block and variant draws each Azion console screen; many resources on one engine                                                                                    | `azion-ui-product-screens` (`references/console-screens.md`) | `/patterns/product-screens/console-screens` |
| Calling the Azion API: CORS, the dev and edge proxy, the token                                                                                                           | `azion-ui-azion-api`                                         | `/patterns/azion-api`                       |
| A Metrics or Events GraphQL explorer                                                                                                                                     | `azion-ui-query-explorer`                                    | `/patterns/query-explorer`                  |

The working steps are skills you run, not pages to read. Structure and states first, polish last:

- **Right component per moment:** `/azion-ui-ux-heuristics`
- **Foundation:** `/azion-ui-quick-cleanup` (tokens, typography, spacing rhythm) ·
  `/azion-ui-theming-dark-mode`
- **Polish:** `/azion-ui-motion-polish` > `/azion-ui-final-polish`
- **Verify:** `/azion-ui-verify` (real browser, both themes, several widths, axe), and use the
  page you built the way a person does: `npx @aziontech/ui page <url> 'type textbox "Name" "x"'
  'click button "Save"' 'expect text "was created"'` (or the MCP tool `check_page`) fills the
  form by role and accessible name and prints the accessibility tree
- **Adopting Azion UI in an existing app:** `/azion-ui-adoption`

## Pick the component for the job

Name the job first, then take the component made for it. A plain `Input`, a string in a `<span>`
or a `Button` with extra markup is the answer only when no row below fits. For a form field, the
table is in `/azion-ui-form` ("Pick the control from the kind of value"); for a chart,
`/azion-ui-data-viz`; for an AI conversation, `/azion-ui-ai-surfaces`.

### Showing a value

| The screen shows                                                   | Use                                                                                                                                                                                                                  | Never                                                                                   |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| A moment in time (created, updated, expires, ran at)               | `Timestamp`; in a `DataTable` column, `TableCellTime`; inside a sentence, `useLocale().formatRelativeTime(date)`                                                                                                     | a string such as `'Nov 10'` or `'5 minutes ago'`                                        |
| A monetary amount                                                  | `CurrencyAmount`                                                                                                                                                                                                     | `'$' + value.toFixed(2)`                                                                |
| A number, a file size, a percentage, a list of words               | `FileSize` for a size on screen; the `useLocale()` formatters (`formatNumber`, `formatFileSize`, `formatList`)                                                                                                       | `toFixed`, `toLocaleString` or a hand-made unit ladder                                  |
| The state of a resource (Active, Failed, Paused)                   | `StatusIndicator`; in a `DataTable` column, `TableCellStatus` (it draws one); `loading` for a state that ends (Deploying)                                                                                            | a coloured `Tag`, a coloured dot drawn by hand                                          |
| How severe a finding is (critical, high, medium, low)              | `SeverityTag`                                                                                                                                                                                                        | a `Tag` with a hand-picked colour                                                       |
| An HTTP method and status (`GET 200`)                              | `StatusCode`                                                                                                                                                                                                         | a `Tag`                                                                                 |
| A category, a label or a result word                               | `Tag`, also for a result word (Allowed, Blocked, Clean)                                                                                                                                                              | a `Chip` (a chip is removable or selectable)                                            |
| A count attached to something (unread, items in a section)         | `Badge`                                                                                                                                                                                                              | a `Tag` with a number                                                                   |
| The first value of a list and "+3" for the rest                    | `OverflowCount`                                                                                                                                                                                                      | a truncated string                                                                      |
| A short value the reader pastes elsewhere (ID, CNAME, token name)  | `CopyText` (the value shown) or `CopyButton` beside your own markup                                                                                                                                                  | a hand-written clipboard call                                                           |
| A secret shown once at creation (token, access key, password)      | The `SecretOnce` part of `account/account-personal-tokens` (`parts/secret-once.vue`): a dialog only its acknowledge button closes, the full value in a copy field, a warning `Alert` (Secret once in its guidelines) | a toast holding the value, a masked `CopyText`, a dialog Escape closes                  |
| Code, config or JSON to read or copy                               | `CodeBlock`                                                                                                                                                                                                          | a `pre` element, a read-only `Textarea`                                                 |
| Build, deploy or runtime log lines                                 | `LogViewer`                                                                                                                                                                                                          | a `CodeBlock`                                                                           |
| The facts of one resource (ID, region, created at)                 | on the resource's own detail page, the summary card of `detail/detail-resource` (`SummaryFacts`, Created and Last modified as relative time); `KeyValueList` only in a drawer, dialog or settings card               | a two-column `Table`; a `PageHeader` over a `Card` of `KeyValueList` as a resource page |
| A person, or the people on something                               | `Avatar`, `AvatarGroup`                                                                                                                                                                                              | an `img` in a circle                                                                    |
| A key or a shortcut                                                | `Kbd`                                                                                                                                                                                                                | a styled `code` element                                                                 |
| A value a phone must pick up (an authenticator URI, a link)        | `QrCode`                                                                                                                                                                                                             | an image from a third-party service                                                     |
| A payment card network                                             | `PaymentBrand`                                                                                                                                                                                                       | a logo file of your own                                                                 |
| Another company's mark                                             | `ThirdPartyLogo`                                                                                                                                                                                                     | a hand-picked SVG                                                                       |
| Usage against a limit                                              | `Meter` (a task still running: `Progress`)                                                                                                                                                                           | a hand-drawn bar                                                                        |
| A file opened from a list (image, text, JSON, PDF)                 | `FilePreview`                                                                                                                                                                                                        | an `iframe` or `img` by hand                                                            |
| How urgent a ticket or task is (urgent, high, medium, low)         | `PriorityTag`                                                                                                                                                                                                        | a `Tag` with a hand-picked colour                                                       |
| Time left before a deadline (a response target, an expiry)         | `Countdown`                                                                                                                                                                                                          | a relative-time string you refresh by hand                                              |
| The events of one record in order (ticket activity, audit history) | `Timeline`                                                                                                                                                                                                           | a list of dated paragraphs                                                              |
| The messages of a ticket or case (replies, internal notes)         | `MessageThread`                                                                                                                                                                                                      | chat bubbles built from `Card`                                                          |
| The whole architecture: people, Azion, clouds and their data       | `FlowDiagram` with `groups` (pattern `azion-ui-architecture-maps`)                                                                                                                                                   | boxes and lines drawn by hand, a second diagram                                         |

### Look-alikes: which one

| Pair                                  | Use the first when                                                                                    | Use the second when                                                                                                 |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `DataTable` / `DataGrid`              | people read rows and act on them (sort, filter, select, open)                                         | people edit many cells of many records in place, like a spreadsheet                                                 |
| `DataTable` / `Table`                 | the rows come from data (`data` + `columns`), with sort and pages                                     | a small static table composed by hand                                                                               |
| `DataTable` / `CardList`              | records compare column by column                                                                      | each record reads as a card (a logo, a title, a few facts)                                                          |
| `CollectionControls` / `TableToolbar` | the filter, Refresh, Download CSV and preferences row sits above a `useCollection` table or card list | the controls sit inside a `DataTable` toolbar slot and read its context (`TableRefreshButton`, `TableExportButton`) |
| `Wizard` / `Stepper`                  | an ordered create needs steps, content and Cancel, Previous, Next                                     | only the step rail is needed and the footer and gating are your own                                                 |
| `CodeBlock` / `CodeEditor`            | the person reads or copies the code                                                                   | the person edits the code                                                                                           |
| `DropdownMenu` / `SplitButton`        | a button opens a list of actions                                                                      | one default action has a few related alternatives                                                                   |
| `DropdownMenu` / `ContextMenu`        | the menu opens from a button                                                                          | the same actions open by right-click or long-press on an item                                                       |
| `Button` / `IconButton`               | the action has a text label                                                                           | the action is an icon alone (it needs `aria-label`)                                                                 |
| `Button` / `HighlightButton`          | every action                                                                                          | the one AI entry point of the screen                                                                                |
| `ButtonGroup` / `ToggleGroup`         | several separate actions sit joined in one bar                                                        | one of several views or modes is chosen and stays selected                                                          |
| `CopyButton` / `CopyText`             | you already show the value and need only the copy control                                             | the component should show the value and copy it                                                                     |
| `Tabs` / `Accordion`                  | one of a few peer views is visible at a time                                                          | sections expand and collapse in place, several may be open                                                          |
| `Tabs` / `PageTabs`                   | the views switch inside a page region                                                                 | the tabs are the second-level strip of a resource page, under its header, with the resource's actions               |
| `Tree` / `SidebarMenu`                | the person browses or picks from nested data (files, folders)                                         | the rows are the app's navigation                                                                                   |
| `Dialog` / `Drawer`                   | a short question or confirmation interrupts the task                                                  | a form or a detail opens over the screen that owns it                                                               |
| `ConfirmDialog` / `Dialog`            | the person confirms one action (most often a delete), or reads a secret shown once                    | the dialog holds a form: an edit or a rename goes to the page or a drawer                                           |
| `Tooltip` / `Popover`                 | a short hint shows on hover or focus and holds no control                                             | the panel holds controls or longer content and opens on click                                                       |
| `Tooltip` / `Hint`                    | an existing control needs a hint                                                                      | a label needs an info glyph that explains it                                                                        |
| `Alert` / `Toast`                     | the message belongs to the page or a section and stays                                                | the message confirms something that just happened and leaves                                                        |
| `Skeleton` / `Spinner`                | content is loading and its shape is known                                                             | a short action is running inside a control                                                                          |
| `Progress` / `UploadProgress`         | one measured value against a total                                                                    | file transfers keep running while the person works elsewhere                                                        |
| `EmptyState` / `ErrorBoundary`        | there is no data, or a load failed and you render the message                                         | a region may throw while rendering and must not take the page down                                                  |
| `ListState` / `EmptyState`            | a list is loading, failed, empty or matches nothing (it picks the state and announces it)             | a whole page or a region that is not a list has nothing yet                                                         |
| `Timestamp` / `DatePicker`            | the person reads a date                                                                               | the person picks a date                                                                                             |
| `Select` / `Combobox`                 | the value must be one of the options                                                                  | the list only suggests and a typed value is valid                                                                   |
| `Card` / `IntegrationCard`            | any framed content                                                                                    | a catalog tile for an integration: logo, vendor, installed state, one action                                        |
| `HelpPanel` / `TutorialPanel`         | static help for the page                                                                              | a guided tutorial whose steps point at real controls                                                                |
| `SelectionBar` / `SaveBar`            | the bar holds the bulk actions of a multiple selection in a list or a table                           | the bar holds Save and Discard for unsaved edits of a form                                                          |
| `ThemePicker` / `ThemeSwitcher`       | a settings page asks for the appearance, with a preview card per theme                                | a compact control in a header or a menu switches the theme                                                          |
| `ColorSwatchPicker` / `RadioGroup`    | the choices are colours from a short, fixed set (an accent, a label colour)                           | the choices are labelled options                                                                                    |
| `ScrollArea` / plain overflow         | a bounded region scrolls inside the page (a panel body, a wide table)                                 | the page itself scrolls                                                                                             |

Also in the app shell: `SkipLink` is the first child of every page shell (the layouts place it
for you). For a plan row use `PricingCard`; for an official product scene, `Illustration`; to run
real components in a device-sized viewport in docs, `BrowserFrame`.

## Imports

- Once, in `src/main.ts`, keep what `create` or `init` already wired; otherwise add
  `import './azion-ui.css'` (the file `init` writes) and `import '@aziontech/icons'`, mount one
  `ConfigProvider` at the app root, and wire toasts with `.use(ToastPlugin)` unless a `<Toaster>` is
  already mounted (§ App-level setup).
- One component per import, from its own path: `import Button from '@aziontech/ui/button'`. The
  binding is the last path segment in PascalCase (`@aziontech/ui/icon-button` is `IconButton`).
- A component made of parts (Dialog, Table, Tabs): import the root once and use its parts with a dot
  (`<Dialog.Header>`). Import `@aziontech/ui/<name>-root` when you only need the root.
- Never guess a path: get it from `get_import` or `get_component`. Never import from `@aziontech/ui`
  alone, from a path that carries the category folder (`action/button`) or from `src/`.
- Icons are `<i class="az az-<name>" />`. Colours, spacing and type come from `@aziontech/theme`
  tokens only: no hex values, no Tailwind colour names.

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
- ✅ `import './azion-ui.css'` (the theme, the fonts and `./azion-ui.sources.css`, as `azion-ui init` writes it) and `import '@aziontech/icons'` once near the app entry (e.g. `src/main.ts`).
- ✅ `azionUi()` from `@aziontech/ui/vite-plugin` in `vite.config`: it keeps `src/azion-ui.sources.css`, the Azion UI files Tailwind compiles, in step with your imports and keeps the package out of the dev pre-bundle. Without Vite, run `npx @aziontech/ui css` after adding or removing an Azion UI import.
- ✅ The tree-shakeable `<name>-root` path (or specific sub-components) when you only need the root.
- ✅ Icons via the `@aziontech/icons` font: side-effect import once (`import '@aziontech/icons'`) + the icon CSS classes.
- ✅ Colour logos (`az-color az-<name>`) need no import: `./azion-ui.css` compiles the ones your sources name, so write the whole class in the code (`'az-color az-react'`, never `` `az-color az-${name}` ``). A logo named only in fetched data goes in `@source inline("az-react");` in `azion-ui.css`; the whole set (`import '@aziontech/icons/azionicons-color'`, about 85 KB gzip) is only for a page that shows every logo.
- ✅ Artwork and icon names from the published lists: `node_modules/@aziontech/ui/llms/foundations/` (`illustrations.md`, `diagrams.md`, `brand-marks.md`, `icons.md`) or the MCP `list_assets` (`variant`, plus a `query` such as "ddos" or "delete"). Icon classes are `az az-<name>`, and `az-color az-<name>` for a colour logo; pick one by what it stands for (`list_assets` gives each icon's group, category and meaning, and a product icon names only that product). Azion UI 6 uses only the Azion set: write `az az-check`, never the removed `pi pi-check` set (the default `@aziontech/icons` entry no longer loads it; `azion-ui migrate v6` rewrites old classes).
- ✅ An Azion UI component reused instead of a hand-rolled or third-party equivalent.
- ✅ A control that matches the value's type: `DatePicker` (`show-time` for an instant) or `DateRangePicker` for dates and periods, a searchable picker for a reference to another resource, a `Select` or `RadioGroup` for an enum (`/azion-ui-form`, Pick the control from the kind of value; the lint rule `prefer-value-control` fails a typed date, and `prefer-date-picker` and `no-raw-id-input` warn on the text fields it cannot see).

## Must Not Have

- ❌ Category-prefixed import: `@aziontech/ui/feedback/skeleton`.
- ❌ `/src/` or deep-internal imports: `@aziontech/ui/src/components/...`.
- ❌ Barrel import: `import { Button } from '@aziontech/ui'` (no barrel exists).
- ❌ Binding that disagrees with the path: `import Chip from '@aziontech/ui/chips'`.
- ❌ Hardcoded color: `#fff`, `rgb(...)`, `hsl(...)`, `text-[#1e40af]`, or raw Tailwind palette (`bg-blue-600`).
- ❌ Restyling an Azion UI component: `<Button class="bg-(--primary)">`, `:class`, `style` on its tag. Use its props; put your classes on your own wrapper or in its slots. Only layout utilities (size, flex and grid placement, order, logical margins) may sit on the tag, each optionally behind a breakpoint prefix (`sm:` to `2xl:`): `w-full`, `h-full`, `max-w-*`, `min-w-*`, `max-h-*`, `min-h-*`, `flex-1`, `flex-auto`, `flex-initial`, `flex-none`, `grow`, `grow-*`, `basis-*`, `shrink-0`, `self-*`, `justify-self-*`, `place-self-*`, `order-*`, `col-span-*`, `col-start-*`, `col-end-*`, `row-span-*`, `row-start-*`, `row-end-*`, `m-*`, `mx-*`, `my-*`, `mt-*`, `mb-*`, `ms-*`, `me-*`.
- ❌ An illustration, diagram, figure or mark name guessed from a file in `src/` or from the page title: an unknown illustration renders a "PLACE DESIGN ASSET" placeholder, an unknown diagram or figure draws nothing.
- ❌ `ai ai-<name>`, `ai-cor ai-<name>` or `ai-color ai-<name>`: the old base classes are gone in Azion UI 6. Use `az az-<name>` and, for a colour logo, `az-color az-<name>` (never `az-<name>-color`).
- ❌ A default/namespace binding of `@aziontech/icons` (`import Icons from '@aziontech/icons'`): it is a font; import it for side effects only.
- ❌ A custom Button, Modal, Table, Tooltip, etc. when Azion UI ships one.
- ❌ Passing a translated label to every instance (`aria-label="Fechar"` on each close button) instead of setting the locale on `ConfigProvider`.

## Common Patterns

### Import + tokens

Pick a token by its purpose, not its value: `list_tokens` gives every semantic token's light and
dark value and a one-line purpose, and the rule `azion-ui-tokens` holds the design intent behind the
groups (the surface order, the two rhythm steps, radius and type by role).

Tokens style **your own** markup around a component. The component keeps its own look and changes
it only through its props (`variant`, `size`); a class or style on its tag is restyling it (rule
`azion-ui-style-override`):

```vue domain-settings.vue
<script setup>
  import Button from '@aziontech/ui/button'
</script>

<template>
  <section
    class="flex flex-col gap-(--spacing-md) rounded-(--shape-card) bg-(--bg-surface) p-(--spacing-lg)"
  >
    <p class="text-body-sm text-(--text-muted)">Changes apply to every domain.</p>
    <Button
      variant="primary"
      label="Save"
    />
  </section>
</template>
```

### Compound vs tree-shakeable root

`Table` (and every other composition component) has two import shapes. Lead with the compound, the
form the examples and blocks use; reach for the root path only when you render the root alone:

```ts list-page.vue
import Table from '@aziontech/ui/table' // compound: Table.Row, Table.Cell, ...
import TableRoot from '@aziontech/ui/table-root' // root only, no dot-notation parts
import TableRow from '@aziontech/ui/table-row' // one part on its own
```

Bind each import to the PascalCase of its path: `table-root` is `TableRoot`, never `Table`, so
`<Table.Row>` never appears on a binding that has no parts.

### Lazy-load a heavy overlay

```js settings-page.vue
import { defineAsyncComponent } from 'vue'

const Dialog = defineAsyncComponent(() => import('@aziontech/ui/dialog'))
```

### Docs pages: code samples and diagrams

- A code sample is `DocCodeGroup`. Set `language` on every sample; the block shows a label header
  with its readable name (Shell, JavaScript, JSON) by default.
- A **command** block holds only what the reader runs; its copy control copies exactly that (a
  leading `$ ` prompt is drawn but not copied). What the command prints goes in the sample's
  `output` field, drawn as a separate muted "Output" block with no copy control, or in prose. Never
  write output into the command as `# HTTP/2 200` (lint `azion-ui/no-output-in-command`, rule
  `azion-ui-code-samples`).
- A standalone printout (a deploy log) is `<DocCodeGroup type="output" …>`, not a "Text" sample.
- A flow diagram in a docs column is `Diagram` with one `row`: in the docs column it stacks, the
  nodes are centred, connectors run through the centre of each node and an edge label sits on its
  line. Do not offset nodes or labels to fake that.

### Logos, badges and photos

Logos, compliance badges and illustrations ship in the package: import the file and pass the URL
(`import magalu from '@aziontech/ui/assets/magalu-extended-color.svg'`, then
`logo: magalu`). Names follow `<brand>-<extended|symbol>-<color|mono|reversed>` (`extended` is the
wordmark, `symbol` the mark; `color` for light surfaces, `reversed` for dark ones, `mono` in one
ink); `catalog.json` lists every file under `imports` with `"kind": "asset"`. A client wall
(`ClientQuotesSection`, `LogoWall`) on the dark site shows each brand in colour: `-extended-color` where it
reads on black (GPA, Zoop, HeroSpark, Magalu), `-extended-reversed` where the colour logo has dark
lettering (Axur, Contabilizei, Dafiti, Global Fashion Group); a one-ink registry `mark` only for a client with no
logo file. Photos, covers,
banners, clips and audio are your content: pass URLs your app serves, or
`@aziontech/ui/assets/placeholder-image.svg` / `placeholder-clip.webm` / `placeholder-audio.webm`
(audio only; the clip has no sound track) until you have them.
Never copy a root-relative `/marketing-components/…` or `/media/…` URL from azion.com or the docs
site: your app does not serve it (lint `azion-ui/no-root-relative-asset`).

### Large data and server rendering

- Pass the whole list: `Select`, `MultiSelect`, `LogViewer` and `CodeBlock` mount long lists (over 300 rows) in chunks as they scroll into view, and `Tree` renders collapsed children only when expanded. Do not page or slice the data yourself to make them fast.
- `Chart` takes 10k points per series; its hidden data table keeps an even sample of 1,000 rows, so turn on `tableView` when people need every value on screen.
- `PhoneInput` loads its flag sprite the first time the country list opens; the closed field costs no image download.
- Every block and example renders on the server (`renderToString`). Keep `window` and `document` out of `setup` in your own screens: read them in `onMounted`.

### App entry (styles + icons)

```ts main.ts
// src/main.ts
import './azion-ui.css' // the theme, the fonts and the Azion UI files this app imports
import '@aziontech/icons'
```

`src/azion-ui.css` imports `./azion-ui.sources.css`, one `@source` per Azion UI file the app imports, so
the stylesheet holds only the classes of the components you use. A bare `import '@aziontech/theme'`
compiles no component class: the components render unstyled.

```ts vite.config.ts
import vue from '@vitejs/plugin-vue'
import azionUi from '@aziontech/ui/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [vue(), azionUi()] })
```

`azionUi()` also keeps `@aziontech/ui` out of Vite's dev pre-bundle (`optimizeDeps.exclude`). The
package holds app-wide singletons (the toast store, the leave guard, the run store); a pre-bundled
second copy splits them, and a page's `toast.*` never reaches the `Toaster` the shell mounted. Without
the plugin, set `optimizeDeps: { exclude: ['@aziontech/ui'] }` yourself.

```ts main.ts
import { installAsyncRuns } from '@aziontech/ui/use-async-run'
import { installLeaveGuard } from '@aziontech/ui/use-leave-guard'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({ history: createWebHistory(), routes: [] })
installLeaveGuard(router)
installAsyncRuns(router)
```

```vue App.vue
<script setup lang="ts">
  import { useRouterLinks } from '@aziontech/ui/use-router-links'

  useRouterLinks()
</script>
```

The two installs wire the app-wide leave guard and the long-run toasts to the router, and
`useRouterLinks()` in `App.vue` sends every in-app `href` the components render (`Button`,
`IconButton`, `Link`, a menu row, a plain `<a>`) through the router, so a link never reloads the page
and the leave guard runs. A modified click, `target="_blank"`, `download`, an external URL, a
`data-native` anchor and a click whose handler called `preventDefault()` stay with the browser
(skill `azion-ui-navigation`, Commit navigation).

Toasts stack above the bars pinned to the viewport bottom: a `SaveBar`, a `SelectionBar` and an
open drawer's `PanelFooter` lift them by themselves. A bar of your own (a version bar, a sticky action row) calls
`useBottomBarInset(barRef)` from `@aziontech/ui/use-bottom-bar-inset`, which publishes its height as
`--bottom-bar-height` while it touches the bottom edge; `--toast-offset-bottom` stays yours for
fixed app chrome.

A routed page renders one root element. When the app wraps `RouterView` in a `<Transition>` (a
page fade in the shell), Vue warns about, and does not animate, a page whose template has several
roots or starts with a comment: wrap the page in one `<div>`.

## Done

UI work is done only when all of these hold:

1. `npx @aziontech/ui check --strict` passes: lint, the built-in scans, and every copied block
   identical to its canonical block.
2. `npx vue-tsc --noEmit` passes.
3. The app's build passes.
4. `.github/workflows/azion-ui.yml` (written by `create` and `init`) is committed, so every pull
   request runs the same checks.

What those checks hold you to:

- Every Azion UI import is flat (`@aziontech/ui/<name>`): no category, no `/src/`, no barrel, and its
  binding is the PascalCase of its last path segment.
- No hardcoded colours: colour, spacing and typography come from `@aziontech/theme` tokens.
- Root-only usage takes the `-root` path; heavy overlays are lazy-loaded.
- No custom control reinvents something Azion UI already provides (checked via the MCP or
  `catalog.json`).
- `./azion-ui.css` and `@aziontech/icons` are imported once at the app entry, and
  `npx @aziontech/ui css --check` passes (the Vite plugin keeps it so).
- The page's primary flow passes `npx @aziontech/ui page <url> <steps>` by role and name: fill,
  submit, see the success state.
- `ConfigProvider` wraps the app once with the user's locale, and `catalogs` registers every
  non-English language the app offers.

## Part B — using an Azion UI component in your project

Install the ESLint plugin and enable the `recommended` preset: **every rule is `error`**, so
off-pattern usage fails your lint.

```js
// eslint.config.js
import azionUi from '@aziontech/ui/eslint-plugin'
export default [...ui.configs.recommended]
```

| Do this                   | ❌ Avoid                                                | ✅ Do                                                    |
| ------------------------- | ------------------------------------------------------- | -------------------------------------------------------- |
| **Import**                | `import { Button } from '@aziontech/ui'`                | `import Button from '@aziontech/ui/button'`              |
| **No internal / typo**    | `@aziontech/ui/src/…` · `…/buton`                       | `@aziontech/ui/button`                                   |
| **Tree-shaking**          | `import Table` (compound) when you only render the root | `import TableRoot from '@aziontech/ui/table-root'`       |
| **Don't override styles** | `<Button class="p-8" />`                                | compose inside its slots, or use a `styleSeam` component |
| **No deprecated**         | importing a deprecated component                        | the suggested replacement                                |
| **Tokens, not colors**    | `class="text-[#fff]"`                                   | `class="text-(--text-default)"`                          |
| **Icons**                 | `import Icons from '@aziontech/icons'`                  | `import '@aziontech/icons'` (side-effect)                |

**Discover the API before you write it:** the Azion UI MCP server (`npx -y @aziontech/ui-mcp@^6`, wired
into `.mcp.json` by `init`) answers
`list_components`, `get_component`, `list_tokens`, `suggest_component`, `get_best_practices`,
and `validate_usage`, so an AI (or you) gets the right import / token / prop _before_ the lint
has to reject the wrong one.

---
