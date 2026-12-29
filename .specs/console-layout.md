---
name: console-layout
category: layout
structure: composition
status: implemented
spec_version: 32
template: 2
checksum: 7dec6a7c31d3bb013131e20bcc8affa7854810ce95674b06aef4659b460012b0
created: 2026-11-12
last_updated: 2026-12-29
---

# ConsoleLayout — Component Spec

## Purpose

The console chrome, composed once in the app: `AppLayout` with the navigation rail (`Sidebar` + `SidebarMenu`, the brand on top and the account at the foot), the global header (breadcrumbs, `SearchTrigger` and the app's own actions; never the account) and the `Command` search palette wired to the trigger and to ⌘K / Ctrl K. The navigation is data (`navigation`), the active row follows the current route, and the page body is the default slot inside the layout's `<main>`. Platform blocks are only page bodies in this slot, never the chrome.

## When to use

- A product area needing the console navigation, breadcrumbs, ⌘K palette and account menu without hand-composing its parts.

## When NOT to use

- A focused flow with no rail (a creation wizard, sign-in): the page alone or with the flow's own header.
- Public marketing pages: `SiteLayout`. Documentation: `DocLayout`.
- The split panel: compose `AppLayout` directly (`ConsoleLayout` covers the navigation, header, notifications, tools and content regions).

## Related

- `AppLayout`: the frame this layout fills, owning the compact drawers and the scrolling content region.
- `DockedPanel`: a companion that outlives the page (an AI chat, live events), in the `docked-panels` slot.
- `Sidebar`, `SidebarMenu`: the rail and the data-driven navigation tree (`navigation` maps onto its groups).
- `SearchTrigger`, `Command`: the header search and its palette, which lists every navigation page.
- `Breadcrumb`: the header trail (`breadcrumbs`), given the header start's free width.
- `shell/shell-console`: the block showing this layout with sample navigation.

## Best practices

- Compose once in the console app's root, around `RouterView`, for every signed-in page; a route renders only its page body (no chrome, `<main>` or `AppLayout`; the layout owns the landmark), framed with `layout-boundary` + `layout-column` (list, form) or flush, `PageTabs` first (detail).
- Rows: an `id` and an `href`, never `to`, `path` or `route` (lint `azion-ui/prefer-href-in-menu-node`); in-app paths (`/workloads`) use the app's router when installed (a named route via `router.resolve(...).href`), external URLs load, no `href` goes to `navigate`. Leave `activeKey` empty to follow the route; set it only when no row matches.
- Other in-app links (`Button`, `IconButton`, `Link` with `href`, `<a href="/…">`) go through `useRouterLinks` (`@aziontech/ui/use-router-links`): no reload, the leave guard runs; modified clicks, `target="_blank"`, `download`, external URLs and `data-native` anchors stay native.
- Trail: static in `breadcrumbs` (from the route meta), none on first-level pages; a page owning its trail (a loaded name, a control crumb) renders `ConsoleLayout.Breadcrumb`, never `App.vue`'s `breadcrumbs` slot: `items` are the crumbs, the default slot the trailing controls (`Select` `variant="ghost"` `size="small"` with an `aria-label`, no `w-full`); it replaces the layout's trail while mounted, rendering nothing in place.
- Slots: `actions` for header actions (`Create`, `Agent`); `account-menu` for `DropdownMenu.Group`s; `sidebar-header` for an account switcher, `header-leading` for it while `compact`; `notifications` for page flash messages; `tools` for help or notifications, toggled by a bell in `actions` with `toggleTools`. No account in the header (no `Avatar`, `AppHeaderAccount` or profile menu in `actions` or `header-leading`), except a focused flow without navigation (`top-bar/top-bar-creation`).
- Page help (level D of the in-product help standard): one `HelpPanel` per page in `tools`, opened by `ConsoleLayout.ToolsTrigger` first in `PageHeader`'s `meta` (`Info` right after the page title, on the same line); never a boxed `IconButton`, a typed `?`, a `Tooltip` or a `useConsoleLayout()` + `Button` toggle. Sections (`Subheader`, `SettingsGroup`, a `Card` header) take a `description` (level A) or a `Hint` (level C), never `Info`. It shares the region with that bell: set the topic in the trigger's `click` handler (run before the toggle); to switch topic while open, `event.preventDefault()` then `useConsoleLayout().openTools()`.
- Workspace pages (editor, pinned panes) put `data-layout-fill` on their root, never `100dvh` or `calc(100dvh - var(--layout-header-height))` (lint `azion-ui/no-viewport-height-calc`, also in the authoring ratchet over blocks and examples).
- Bind (and persist) `v-model:navigation-open` when rail state must survive a reload or be driven elsewhere (a `Collapse sidebar` / `Expand sidebar` command in `search`); the rail's controls work either way.
- Open the palette with `useConsoleLayout().openSearch()` (`@aziontech/ui/use-console-layout`), never a second `Command`. It throws outside a `ConsoleLayout`; a body also rendered alone (block preview, docs example, test) uses `useConsoleLayout({ optional: true })` (`null` there) and `layout?.openSearch()`, never `try` / `catch`.
- Route tabs: children of one nested route (`/resources/:id` with `''` and `edit`) keep breadcrumb, heading and `PageTabs` while the page's `RouterView` swaps under its `Transition` (`animate-content-enter`); sibling routes that each render the tab bar replay `animate-page-enter` on every tab, tab bar included. State outliving a path change (a filter, a draft) lives in the route query or the app's store; `KeepAlive` goes inside a page body (tabbed views), never around `RouterView`.
- One destination per screen (rule `azion-ui-navigation-levels`): a page body has `PageTabs`, never a `SidebarMenu`. Two rail levels at most: 3 or fewer resources on level 1, more as a drill row with its own level, no nested drill. In development (`import.meta.env.DEV`) the layout scans the `<main>`'s `SidebarMenu`s after mount, route changes and mutations, and `console.warn`s once per route (both labels, the route) when a row `href` path (query and hash ignored) matches an on-screen `navigation` row (top level, inline children, open drill level; never a closed one).

## Usage

A page sets its own trail through the compound (standalone imports under Parts):

```vue
<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="[{ label: 'Applications', href: '/applications' }]" />
</template>
```

The app's root renders only `<ConsoleLayout>`: it imports the standalone root, types included (`azion-ui/prefer-tree-shakeable-root`; full code: `default.vue`, `page-breadcrumbs.vue`, `fill-page.vue`, `help-info.vue`):

```vue
<script setup lang="ts">
  import ConsoleLayout, { type ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'

  const navigation: ConsoleLayoutNavGroup[] = [
    { items: [{ id: 'workloads', label: 'Workloads', icon: 'az az-workloads', href: '/workloads' }] }
  ]
</script>

<template>
  <ConsoleLayout :navigation="navigation">
    <RouterView />
  </ConsoleLayout>
</template>
```

## Sub-components

The root ships a compound API via `index.ts` (`Object.assign` attaches the part; vue-tsc emits `index.d.ts`), and `index.ts` re-exports the root's types (`ConsoleLayoutNavGroup`, `ConsoleLayoutNavItem`, `BreadcrumbItemData`, `ConsoleLayoutAccount`). Root binding is PascalCase `ConsoleLayout`.

- `console-layout-breadcrumb/console-layout-breadcrumb.vue`: a page's own trail. Renders nothing in place; registers with the layout on mount and `KeepAlive` activation, unregisters on unmount and deactivation; the latest wins and replaces the layout's `breadcrumbs` prop and slot. Does nothing outside a `ConsoleLayout`. Crumbs are followed with the app's router.
  - Props: `items: BreadcrumbItemData[]` default `[]`: the page's crumbs, each `{ label, href? }`; without a control crumb the last one is the current page. In development builds, a trail of exactly one crumb and no control calls `console.warn` once per part instance with the crumb's label: a first-level page passes no trail, and a deeper page lists its parents first (skill `azion-ui-navigation`). Production builds drop the check (`import.meta.env.DEV`). Tests: `console-layout.test.ts` › one-crumb trail in development.
  - Events: _none_ (crumb clicks are followed by the layout).
  - Slots: `default`: one or more controls that end the trail (a `Select` with `variant="ghost"`, `size="small"` and an `aria-label`); each top-level element is its own crumb (environment then version: two `Select`s); they keep the page's reactivity.
- `console-layout-tools-trigger/console-layout-tools-trigger.vue`: the page's `Info` link: a `Button` with `variant="link"` (text only, `.text-body-sm`, the link colour) that opens and closes the layout's tools region. It reads the layout context with `useConsoleLayout({ optional: true })`: inside a `ConsoleLayout` it sets `aria-expanded` (`"true"` / `"false"`), `aria-controls` (the tools region body's id, only while open, when the region is in the page) and `data-state="open|closed"` from `v-model:tools-open`; a click first emits `click` and then toggles the region unless the handler called `event.preventDefault()`. Outside a layout (a block preview, a test) it still renders and emits `click`, and sets no `aria-expanded`, `aria-controls` or `data-state`. `data-testid` fallback `console-layout-tools-trigger`. Placed first in `PageHeader`'s `meta` slot.
  - Props: `label: string` default `''`: the visible label; empty uses the locale catalog (`consoleLayout.info`, `Info`). `ariaLabel: string` default `''`: a fuller accessible name that starts with the visible label (`Info about workloads`, WCAG 2.5.3); empty leaves the visible label as the name.
  - Events: `click`: `(event: MouseEvent)`, fired before the region toggles, so the page can set the `HelpPanel` topic first; `event.preventDefault()` keeps the region as it is.
  - Slots: _none_.

`./console-layout` also exports `useConsoleLayout` and the `ConsoleLayoutContext` type, the same composable as `./use-console-layout` (`CODE_QUALITY.md` § 3.5; it keeps its own name).

## Props

| Prop                    | Type                      | Default       | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------- | ------------------------- | ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `navigation` | `ConsoleLayoutNavGroup[]` | `[]` | false | The navigation tree: groups (`{ id?, label?, icon?, pinned?, items, groups? }`, where `groups` are labelled groups inside the group: the activity bar opens them under its button, the plain rail lists them in its place; `pinned` puts the group's button at the foot of the activity bar, apart from the product groups) of rows, each `{ id, label, lang?, icon?, href?, tagValue?, disabled?, type?, children?, groups? }` (`lang` marks a label in another language than the page, on the row and its rail tooltip); an in-app `href` is followed with the app's router. |
| `activeKey`             | `string`                  | `''`          | false    | Id of the current row. Empty matches the current route against each row's `href`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `breadcrumbs`           | `BreadcrumbItemData[]`    | `[]`          | false    | The trail shown in the header (while compact, hidden below a 28rem header); each is `{ label, href? }` and the last one is the current page.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `home`                  | `string`                  | `'/'`         | false    | Where the brand mark links.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `account`               | `ConsoleLayoutAccount`    | `undefined`   | false    | The signed-in account, `{ name, email?, src? }`, shown at the foot of the rail (the foot of the icon bar with `activityBar`) and never in the header; nothing is rendered when absent.                                                                                                                                                                                                                                                                                                                                                                                         |
| `ariaLabel`             | `string`                  | `''`          | false    | Accessible name of the navigation landmark. Empty uses the locale catalog (`Main navigation`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `searchPlaceholder`     | `string`                  | `''`          | false    | Placeholder of the palette's input. Empty uses the locale catalog (`Search pages and commands`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `toolsLabel`            | `string`                  | `''`          | false    | Title of the tools region (help, notifications). Empty uses `AppLayout`'s catalog (`Help`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `activityBar`           | `boolean`                 | `false`       | false    | Shows the navigation as two bars, both at the layout's full height beside the content: an icon bar that never collapses, with the symbol, one button per group (its `id`, `label` and `icon`) and the account, and the sidebar with the open group's labelled groups (its own rows, then its `groups`), which collapses.                                                                                                                                                                                                                                                       |
| `navigationCollapsible` | `SidebarCollapsible`      | `'offcanvas'` | false    | How the rail collapses on wide layouts: `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back), `'icon'` keeps it as an icon rail (the Sidebar's `collapsible`). It has no effect while compact, where the rail is a drawer.                                                                                                                                                                                                                                                                                                                  |

## v-model

| Model                     | Type      | Default | Emits                   | Notes                                                                                                                                                                                      |
| ------------------------- | --------- | ------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model:search-open`     | `boolean` | `false` | `update:searchOpen`     | Palette open; set by the trigger, ⌘K / Ctrl K and `openSearch()`.                                                                                                                          |
| `v-model:tools-open`      | `boolean` | `false` | `update:toolsOpen`      | Tools region (help or notifications) open beside the content; a drawer while compact.                                                                                                      |
| `v-model:activity-key`    | `string`  | `''`    | `update:activityKey`    | With `activityBar`, the shown group's `id`; follows the current row's group on page change, written by a group's button.                                                                   |
| `v-model:navigation-open` | `boolean` | `true`  | `update:navigationOpen` | Rail shown on wide layouts (the Sidebar's `open`), written by its collapse control, edge affordance and ⌘B / Ctrl B; no effect while compact. Same name as `AppLayout`'s `navigationOpen`. |

## Events

| Event            | Payload                                                            | Notes                                                                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `navigate`       | `(event: MouseEvent \| KeyboardEvent, item: ConsoleLayoutNavItem)` | Fired when a navigation row or a palette page is chosen; the layout then follows its `href` (an in-app path with the app's router). A row without `href` is left to this handler. Event first.                      |
| `search-select`  | `(event: MouseEvent \| KeyboardEvent, value: string \| number)`    | Fired when a palette item from the `search` slot is chosen; `value` is that item's value. Event first.                                                                                                              |
| `account-select` | `(event: MouseEvent \| KeyboardEvent, value: string \| number)`    | Fired when an option of the `account-menu` slot is chosen, by click or by keyboard (`Enter` / `Space`), from the account row or avatar at the foot of the navigation; `value` is the option's `value`. Event first. |

## Slots

| Slot                | Scope                                                           | Notes                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`           | —                                                               | The page body, rendered inside the layout's `<main>`; a body whose root carries `data-layout-fill` fills a fixed-height, non-scrolling main.                                                                                                                                                                                                                                                                      |
| `actions`           | `{ compact: boolean, toggleTools: () => void }`                 | The app's header actions, after the search trigger, at the end of the header; render them icon-only while `compact`; `toggleTools` opens and closes the tools region (a notifications bell).                                                                                                                                                                                                                      |
| `header-leading`    | `{ compact: boolean }`                                          | Content at the start of the header, before the breadcrumbs (an account or organization switcher).                                                                                                                                                                                                                                                                                                                 |
| `sidebar-header`    | `{ compact: boolean }`                                          | Content in the rail under the wordmark, above the navigation (a full-width account or organization switcher); `compact` is true when the rail is the compact drawer (render nothing there to keep the switcher in `header-leading`). Rendered only when given; a region whose slot renders nothing (a false `v-if`) is a spacer of the page boundary.                                                             |
| `activity-panel`    | `{ id: string; compact: boolean; closeNavigation: () => void }` | With `activityBar`, the sidebar's body for a group that has no rows (an AI chat list); `id` is the selected group's `id`, `compact` is true in the compact drawer; `closeNavigation` closes that drawer, for an action in the panel that opens a page (New chat). A group with rows shows them instead.                                                                                                           |
| `sidebar-secondary` | `{ rail: boolean, compact: boolean }`                           | Pinned content in the rail between the navigation and the account row (plan usage, announcements); it does not scroll with the navigation. `rail` is true while the rail is collapsed to its icon rail (swap the content for one compact control), `compact` when the rail is the compact drawer. Rendered only when given. The content is the app's: the layout only places it (the Sidebar's `secondary` slot). |
| `breadcrumbs`       | —                                                               | An app-wide composed trail that replaces the one built from `breadcrumbs`; a page's `ConsoleLayout.Breadcrumb` replaces both; while compact, hidden below a 28rem header.                                                                                                                                                                                                                                         |
| `notifications`     | —                                                               | Flash messages (`Alert`) above the page, kept in view while the page scrolls.                                                                                                                                                                                                                                                                                                                                     |
| `tools`             | —                                                               | The tools region's body (a `HelpPanel` or the notifications list), opened with `v-model:tools-open`.                                                                                                                                                                                                                                                                                                              |
| `search`            | `{ query: string }`                                             | Extra `Command.Group`s (recent resources, commands) listed before the navigation pages in the palette.                                                                                                                                                                                                                                                                                                            |
| `docked-panels`     | —                                                               | One or two [`DockedPanel`](./docked-panel.md)s beside or under everything but the navigation. The slot sits outside the `<main>`, so a page change keeps its content mounted.                                                                                                                                                                                                                                     |
| `account-menu`      | —                                                               | `DropdownMenu.Group`s of the account menu, opened from the account row or avatar at the foot of the navigation (never from the header); a chosen option is reported by `account-select`.                                                                                                                                                                                                                          |

## States

- Visual states: `default`, the palette `open` / `closed`, and `compact` (`AppLayout`'s `data-compact` and `data-navigation` on the inner frame): the rail is a drawer opened from the header and the brand joins the breadcrumbs, which hide only below a 28rem header (`@max-md`). Control crumbs take the brand's place as their own trail (`__page-control`; a phone can always switch the environment), the brand staying in the drawer; otherwise the brand sits beside the hamburger and the drawer drops its brand row, its navigation starting under the close button.
- `data-type-set="console"` on the root selects the console type set for `EmptyState`, `Dialog.Title` and `Drawer.Title`; overlays teleport to `body`, so set it on `<html>` too.
- Fill: a `<main>` child with `data-layout-fill` makes the main a `flex-1 min-h-0 h-full overflow-hidden` item of `AppLayout`'s body (then a fixed-height flex column) and the child `flex-1 min-h-0`, pure CSS from the server render; the page never scrolls whole (a chat pins its composer, scrolls its thread) at every width (styled test `src/test/layout-fill.test.ts`).
- Page change: the `<main>` is keyed on the route path (`currentRoute.path`, or `location.pathname` on `popstate` without a router); a path change remounts the page body and replays `animate-page-enter`. Kept on the first path read after mount (no router), a query or hash change, a route adding only a named overlay view, and between child routes of one nested page (the record one level under the layout's, the first when the layout is in `App.vue`) while it has children, the route enters one and its params hold (`/resources/1` to `/resources/1/edit` keeps it; `/resources/1/edit` to `/resources/2/edit` replaces it).
- Page trail: registered on mount, so the server render shows the layout's trail until hydration (no mismatch); use `breadcrumbs` for the first paint.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`) on a row, crumb, section or palette page: no link, choosing it follows nothing, `navigate` still fires.
- Active navigation row: `SidebarMenu`'s `activeKey` opens its drill level or expands its inline row. On mount, rail or drawer render and each change, the rail's scroller centres it (instant jump) unless clear of the `ScrollArea` fade band (a sixth of the rail, at most 64 px, or a larger `scroll-padding`), in both directions; the page never scrolls.
- Rail header: `sidebar-header` is padded `--spacing-md` on top and sides; the navigation follows at `--layout-group-gap` (not the page boundary kept under the wordmark rule without a switcher) and never overlaps it, so its whole box takes a click. A slot rendering only a false `v-if` leaves a spacer that restores that boundary: the region keeps it as top padding and its first child adds the rest of `--spacing-md`, so server and client agree, and late content (an async component) never shifts (no `:empty`, whose restyle lags a frame).
- Icon rail (`navigationCollapsible="icon"`): collapsed, the rail keeps the Sidebar's rail width; the wordmark becomes the centred symbol (`Brand` `variant="reduced"`), `sidebar-header` is not rendered, the account row becomes the avatar (opening `account-menu` toward the inline end, the account name in a `Tooltip`; plain without a menu), and `sidebar-secondary` gets `rail: true`. Motion and rows are the Sidebar's and `SidebarMenu`'s.
- Narrow beside a docked panel: while a pinned `DockedPanel` at the inline end leaves the layout under 1024 px, the navigation collapses to the icon bar (`activityBar`) or to the icon rail. The reader may open it, and it collapses again on the next page change; `navigation-open` keeps the reader's own choice and comes back when there is room.
- Activity bar (`activityBar`): two full-height bars. The icon bar (rail width, inline-end rule, never collapses) holds the symbol (`Brand` `variant="reduced"`, orange on a 32px `--bg-contrast` tile, avatar radius) in a header-tall zone, one 32px button per group (`icon`, `label` in a `Tooltip`; 44px on touch), at its foot the `pinned` groups (Settings, apart from the products) and the avatar opening `account-menu` inline-end. The `Sidebar` beside it (`AppLayout`'s `navigation` region; the header spans the content column and starts with the sidebar toggle; none while compact) shows `sidebar-header`, the open group's rows under its `label` (no title row), then each of its `groups` under its heading (Settings: Account, Organization); a group with neither renders `activity-panel`. `sidebar-secondary` renders above the account (`rail: true`, always; Plan usage lives only there) and at the sidebar's foot (`rail: false`, dropped when empty); the sidebar has no brand, account or collapse control. Only it collapses (`collapsible="column"`; `navigationCollapsible` ignored), to zero width, content fading, from the toggle (a ghost `IconButton`, `az-panel-left`, its glyph on the content's edge, `Collapse sidebar` / `Expand sidebar` in a `Tooltip`, always at that place, open or closed), ⌘B / Ctrl B, the open group's button or an edge drag past the minimum (follows the pointer); any group's button reopens it on that group, as does pulling, pressing or `ArrowRight` on the edge separator. No hover menus or edge preview. The selected button has `data-selected` always and `aria-pressed="true"` while open; `aria-controls` names the sidebar's body; the toggle has `aria-expanded` and `aria-controls`; collapsed, the sidebar is `inert`. Defaults: `id` `group-<index>`, `icon` the grid glyph.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly`, `invalid` (the page body owns its states).

## Motion & Animations

| Trigger           | Animation / Transition                                                                                    | Token (see `contributing/docs/TOKENS.md` § Animations)                       | Reduced-motion fallback         |
| ----------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------- |
| route path change | `animate-page-enter` on the `<main>`, keyed on the path; not between the child routes of one nested page  | semantic (`page-enter`)                                                      | `motion-reduce:animate-none`    |
| brand hover       | `transition-opacity` on the brand link                                                                    | `duration-fast-02` · `ease-productive-entrance`                              | `motion-reduce:transition-none` |
| activity sidebar  | the `Sidebar`'s own column motion (`collapsible="column"`, see `.specs/sidebar.md`); the layout adds none | `duration-moderate-02` · `ease-productive-entrance` / `ease-productive-exit` | `motion-reduce:transition-none` |
| activity button   | `transition-colors` on a group's button                                                                   | `duration-fast-02` · `ease-productive-entrance`                              | `motion-reduce:transition-none` |
| palette, drawer   | `Command`, `AppLayout` drawers                                                                            | component                                                                    | handled by those components     |

## Tokens

| Region                 | Token (TOKENS.md)                                                                                                      |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| rail width             | `var(--container-2xs)` through `--sidebar-width`                                                                       |
| activity sidebar width | `var(--container-3xs)` (256 px), both `--sidebar-width` and the Sidebar's `maxWidthToken`, so a drag only collapses it |
| rail brand row         | `var(--border-default)` rule, `var(--spacing-md)` pad                                                                  |
| account row text       | `.text-label-sm`, `var(--text-default)`                                                                                |
| account menu identity  | `.text-label-md`, `.text-body-xs`, `var(--text-muted)`                                                                 |
| gaps                   | `var(--spacing-xs)`                                                                                                    |
| ring                   | `var(--ring-color)`, offset `var(--bg-surface)`                                                                        |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Landmarks: the rail is the `Sidebar` `<nav>` named by `ariaLabel` (brand, `sidebar-header`, account footer, resize handle); with `activityBar` the icon bar is a second `<nav>`, `Sections` (`consoleLayout.activityBar`) around the whole icon bar (no content outside a landmark: axe `region`). The header is `AppHeader` (`<header>`); the body sits in the single `<main>`, adding none.
- Route announcement: after a path change remounts the `<main>`, the layout focuses the first `h1` one frame after render (after a closing drawer or palette returned focus); it adds `tabindex="-1"` when missing and no `h1` draws a focus ring (`PageHeader`'s title has both). A late `h1` is awaited (`MutationObserver`) and focused unless focus moved. Never on the first render, a query or hash change, or when the body holds focus (a field focused in `onMounted`); pages never focus their own `h1` from `onMounted`. Tests: `console-layout.test.ts` › focus on route change.
- Skip link: the first `Tab` stop, `AppLayout`'s `SkipLink` (`Skip to content`), jumps to the content region.
- Keyboard map: `Tab` runs skip link: rail (wordmark, `sidebar-header`, navigation): header: page; `⌘K` / `Ctrl K` opens the palette (`Command` owns it); `⌘B` / `Ctrl B` toggles the rail (`v-model:navigation-open`; the Sidebar's `shortcut`, off while compact or typing); palette: `ArrowUp` / `ArrowDown` move, `Enter` chooses, `Escape` closes and returns focus. `?` (`Shift /`) opens the layout's one `ShortcutsDialog` (the app adds none), listing the screen's `useShortcuts` (`@aziontech/ui/use-shortcuts`) and `⌘K` (`consoleLayout.searchShortcut`, not rebound). Tests: `console-layout.test.ts` › shortcuts list. The rail map is `SidebarMenu`'s; the compact drawer closes on `Escape`, focus back on the hamburger.
- Names: hamburger `Open navigation`, brand link `Azion home`, rail account button `Account menu`; the avatar carries the account name. The icon rail and activity bar avatar is `AppHeaderAccount`, which owns its name (WCAG 2.5.3): `Avatar`'s visible initials, account name, then the label, which the layout passes alone so the name is not read twice (`JD, Jane Doe, Account menu`, `consoleLayout.accountMenu`); with an image, `Account menu`.
- Account menu: choosing an option (pointer, or `DropdownMenu`'s keys) emits `account-select`.
- Visible focus: Azion UI controls draw their own ring; the brand link and avatar button use `focus-ring`.
- Choosing a row in the compact drawer, or any route change, closes the drawer (a navigating list in `sidebar-header` included).
- A control crumb is the last item of the header's `Breadcrumb` list (while compact, of a list of only the controls), named by its `Select.Trigger` `aria-label` (`Switch environment`).
- Page help: `ConsoleLayout.ToolsTrigger` is a native `button` disclosure (`Enter` and `Space` toggle) with `aria-expanded` and, while open, `aria-controls` pointing at the tools region's body (`useId()`-based, stable in the server render), named `Info` or an `aria-label` starting with it. Focus stays on it when the region opens; the region's close button (`AppLayout`) or the trigger closes it. Tests: `console-layout.test.ts` › tools trigger.

## Internationalization

| Key                               | English source                            | Override prop          |
| --------------------------------- | ----------------------------------------- | ---------------------- |
| `consoleLayout.navigation`        | `Main navigation`                         | `ariaLabel`            |
| `consoleLayout.home`              | `Azion home`                              | —                      |
| `consoleLayout.openNavigation`    | `Open navigation`                         | —                      |
| `consoleLayout.accountMenu`       | `Account menu`                            | —                      |
| `consoleLayout.activityBar`       | `Sections`                                | —                      |
| `consoleLayout.searchPlaceholder` | `Search pages and commands`               | `searchPlaceholder`    |
| `consoleLayout.noMatch`           | `No page or command matches your search.` | —                      |
| `consoleLayout.pages`             | `Pages`                                   | —                      |
| `consoleLayout.searchShortcut`    | `Search pages and commands`               | —                      |
| `consoleLayout.info`              | `Info`                                    | `ToolsTrigger` `label` |

- Formatting: none. Navigation, breadcrumb and account text is consumer data.

## Right-to-left

- Layout: logical utilities only; the rail sits at the inline start and `AppLayout` mirrors the drawer side.
- `sidebar-header` spans the rail with symmetric `--spacing-md` padding (nothing to mirror).
- Icons: the breadcrumb separator and `SidebarMenu.Back` mirror themselves; the brand and avatar are not mirrored.
- Keyboard: arrow handling is `SidebarMenu`'s and `Command`'s, both direction-aware.
- User data: labels render with `dir="auto"` inside `SidebarMenu`, `Breadcrumb` and `Command`.

## Responsive

- Container queries: `AppLayout` is compact below 1024px of its own width (`compactBelow`, so a 768px tablet keeps its width). The header is an `@container`: `SearchTrigger collapsible` folds to the magnifier when narrow.
- Narrow: `actions` receives `compact` for icon-only actions; the breadcrumb truncates only when the header runs out of room (pulled to the start edge, its negative start margin dropped). Below the header's `@xs` (320 px) the header keeps the hamburger and the brand mark moves to the drawer, so `header-leading` and the actions fit.
- Rail header: `sidebar-header` sits under the wordmark, hides when the rail collapses, and gets `compact: true` in the drawer.
- Activity bar: wide layouts only. The compact drawer is one list of levels instead: the groups (`pinned` last), then the rows or `activity-panel` of the one picked, with Menu to go back. It opens at the current page's level; the account row sits at its foot.
- Touch: hamburger and avatar: 32 px `IconButton` / `Avatar`, grown on coarse pointers.
- Reflow: no horizontal scroll at 320 px; the page body scrolls inside `AppLayout`'s content region.

## Performance

- Bundle budget: the `console-layout-root` (the root `.vue`), `console-layout` (the compound), `console-layout-breadcrumb` and `console-layout-tools-trigger` (it pulls `Button` and the locale lookup) entries in `.size-limit.json`. The root pulls `AppLayout`, `Sidebar`, `SidebarMenu`, `AppHeader`, `Breadcrumb`, `SearchTrigger`, `Command`, `DropdownMenu`, `Avatar`, `Tooltip`, `ShortcutsDialog` (the `?` list) and a list-only `useShortcuts` entry.
- Runtime budget: one `popstate` listener when no router is installed; one watcher on the route path that bumps the main's key; the active row is a computed match over the navigation leaves, and one post-flush watcher on it and on the rail element scrolls the row into view (one layout read per change); the page trail is a short list of registrations.
- Route focus: one post-flush watcher on the main's key, one `requestAnimationFrame` per route change, and, only while a new page has no `h1` yet, one `MutationObserver` on the `<main>`, disconnected when the heading appears, on the next route change and on unmount.
- Development warning: in development only, one `MutationObserver` on the `<main>` and a scan of its `SidebarMenu` links against the navigation tree; it is removed from production builds.
- Heavy parts: none beyond the composed components; the palette content renders only while open (`Command`).

## Examples

- Default: the layout with console navigation (a drill level and a preview badge), breadcrumbs, header actions, the account menu with an `account-select` handler and a list page body.
- Page opens search: a page body that opens the shared palette with `useConsoleLayout().openSearch()` from its own button.
- Navigation open: `v-model:navigation-open` driven by a `Collapse sidebar` / `Expand sidebar` command in the palette's `search` slot.
- Page breadcrumbs: a detail page body that sets its own trail with `ConsoleLayout.Breadcrumb`, ending on an environment `Select` (`variant="ghost"`, `size="small"`).
- Fill page: a workspace page body whose root carries `data-layout-fill`: the main stops scrolling and the body's own panes scroll.
- Sidebar header: an account switcher in `sidebar-header` under the wordmark, moved to `header-leading` while compact.
- Help info: a page whose `PageHeader` carries `ConsoleLayout.ToolsTrigger` in `meta`, opening a `HelpPanel` topic in the `tools` slot.
- Sidebar secondary: `navigation-collapsible="icon"` with a usage card in `sidebar-secondary`, swapped for one button in the icon rail.
- Activity bar: `activity-bar` with one group per product area and an AI group whose `activity-panel` renders an empty chat list; the icon bar holds the symbol, the groups and the account, the header starts with the toggle, and the bar stays while the full-height sidebar beside it collapses.

The second example is justified: opening the layout's palette from a page body is the integration the page needs and the only way to show the composable. The third is justified: the rail's bound state is behaviour no other example shows, and the palette command is how the console offered it. The fourth is justified: a page-owned trail with a control crumb is the sub-component's whole reason to exist. The fifth is justified: the fill mode only shows with a body that pins its own panes. The sixth is justified: the rail header region only shows with content in it, and the switcher's move to the header while compact is the pattern the slot exists for. The seventh is justified: the page help trigger only shows with a tools region and a help topic to open. The eighth is justified: the icon rail and the pinned rail region only show with the option set and content in the slot, and the `{ rail }` swap is the pattern the slot exists for. The ninth is justified: the activity bar is an opt-in layout of the navigation that no other example renders, and its two bars and slot panel only show with it set.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
