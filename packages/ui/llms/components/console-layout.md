---
title: "Console Layout"
description: "The console chrome, composed once in the app: `AppLayout` with the navigation rail (`Sidebar` + `SidebarMenu`, the brand on top and the account at the foot), the global header (breadcrumbs, `SearchTrigger` and the app…"
import: "@aziontech/ui/console-layout"
structure: composition
stability: ga
url: https://design.azion.run/components/console-layout
md_url: https://design.azion.run/components/console-layout.md
json_url: https://design.azion.run/components/console-layout.json
---

# Console Layout

> The console chrome, composed once in the app: `AppLayout` with the navigation rail (`Sidebar` + `SidebarMenu`, the brand on top and the account at the foot), the global header (breadcrumbs, `SearchTrigger` and the app's own actions; never the account) and the `Command` search palette wired to the trigger and to ⌘K / Ctrl K. The navigation is data (`navigation`), the active row follows the current route, and the page body is the default slot inside the layout's `<main>`. Platform blocks are only page bodies in this slot, never the chrome.

- Import (dot notation): `import ConsoleLayout from '@aziontech/ui/console-layout'`
- Root only (tree-shakeable): `import ConsoleLayoutRoot from '@aziontech/ui/console-layout-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [console-layout.json](console-layout.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

## When to use

- A product area needing the console navigation, breadcrumbs, ⌘K palette and account menu without hand-composing its parts.

## When not to use

- A focused flow with no rail (a creation wizard, sign-in): the page alone or with the flow's own header.
- Public marketing pages: `SiteLayout`. Documentation: `DocLayout`.
- The split panel: compose `AppLayout` directly (`ConsoleLayout` covers the navigation, header, notifications, tools and content regions).

## Do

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

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `navigationExpanded` is now `navigationOpen`.
- Slot `#header-start` is now `#header-leading`.
- `activeId` is now `activeKey`.

## Related

- `AppLayout`: the frame this layout fills, owning the compact drawers and the scrolling content region.
- `Sidebar`, `SidebarMenu`: the rail and the data-driven navigation tree (`navigation` maps onto its groups).
- `SearchTrigger`, `Command`: the header search and its palette, which lists every navigation page.
- `Breadcrumb`: the header trail (`breadcrumbs`), given the header start's free width.
- `shell/shell-console`: the block showing this layout with sample navigation.

## API

Props, events and slots, with their types and defaults: [console-layout/api.md](console-layout/api.md).

- Props: `navigation`, `activeKey`, `breadcrumbs`, `home`, `account`, `ariaLabel`, `searchPlaceholder`, `toolsLabel`, `activityBar`, `navigationCollapsible`, `searchOpen`, `toolsOpen`, `navigationOpen`, `activityKey`
- Events: `navigate`, `search-select`, `account-select`
- Slots: `default`, `actions`, `header-leading`, `sidebar-header`, `activity-panel`, `sidebar-secondary`, `breadcrumbs`, `notifications`, `tools`, `search`, `account-menu`

### Parts

- `ConsoleLayout.Breadcrumb`: `@aziontech/ui/console-layout-breadcrumb`
- `ConsoleLayout.ToolsTrigger`: `@aziontech/ui/console-layout-tools-trigger`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:search-open` | `boolean` | `false` | `update:searchOpen` | Palette open; set by the trigger, ⌘K / Ctrl K and `openSearch()`. |
| `v-model:tools-open` | `boolean` | `false` | `update:toolsOpen` | Tools region (help or notifications) open beside the content; a drawer while compact. |
| `v-model:activity-key` | `string` | `''` | `update:activityKey` | With `activityBar`, the shown group's `id`; follows the current row's group on page change, written by a group's button. |
| `v-model:navigation-open` | `boolean` | `true` | `update:navigationOpen` | Rail shown on wide layouts (the Sidebar's `open`), written by its collapse control, edge affordance and ⌘B / Ctrl B; no effect while compact. Same name as `AppLayout`'s `navigationOpen`. |

## States

- Visual states: `default`, the palette `open` / `closed`, and `compact` (`AppLayout`'s `data-compact` and `data-navigation` on the inner frame): the rail is a drawer opened from the header and the brand joins the breadcrumbs, which hide only below a 28rem header (`@max-md`). Control crumbs take the brand's place as their own trail (`__page-control`; a phone can always switch the environment), the brand staying in the drawer; otherwise the brand sits beside the hamburger and the drawer drops its brand row, its navigation starting under the close button.
- `data-type-set="console"` on the root selects the console type set for `EmptyState`, `Dialog.Title` and `Drawer.Title`; overlays teleport to `body`, so set it on `<html>` too.
- Fill: a `<main>` child with `data-layout-fill` makes the main a `flex-1 min-h-0 h-full overflow-hidden` item of `AppLayout`'s body (then a fixed-height flex column) and the child `flex-1 min-h-0`, pure CSS from the server render; the page never scrolls whole (a chat pins its composer, scrolls its thread) at every width.
- Page change: the `<main>` is keyed on the route path (`currentRoute.path`, or `location.pathname` on `popstate` without a router); a path change remounts the page body and replays `animate-page-enter`. Kept on the first path read after mount (no router), a query or hash change, a route adding only a named overlay view, and between child routes of one nested page (the record one level under the layout's, the first when the layout is in `App.vue`) while it has children, the route enters one and its params hold (`/resources/1` to `/resources/1/edit` keeps it; `/resources/1/edit` to `/resources/2/edit` replaces it).
- Page trail: registered on mount, so the server render shows the layout's trail until hydration (no mismatch); use `breadcrumbs` for the first paint.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`) on a row, crumb, section or palette page: no link, choosing it follows nothing, `navigate` still fires.
- Active navigation row: `SidebarMenu`'s `activeKey` opens its drill level or expands its inline row. On mount, rail or drawer render and each change, the rail's scroller centres it (instant jump) unless clear of the `ScrollArea` fade band (a sixth of the rail, at most 64 px, or a larger `scroll-padding`), in both directions; the page never scrolls.
- Icon rail (`navigationCollapsible="icon"`): collapsed, the rail keeps the Sidebar's rail width; the wordmark becomes the centred symbol (`Brand` `variant="reduced"`), `sidebar-header` is not rendered, the account row becomes the avatar (opening `account-menu` toward the inline end, the account name in a `Tooltip`; plain without a menu), and `sidebar-secondary` gets `rail: true`. Motion and rows are the Sidebar's and `SidebarMenu`'s.
- Activity bar (`activityBar`): two full-height bars. The icon bar (rail width, inline-end rule, never collapses) holds the symbol (`Brand` `variant="reduced"`, orange on a 32px `--bg-contrast` tile, avatar radius) in a header-tall zone, one 32px button per group (`icon`, `label` in a `Tooltip`; 44px on touch), at its foot the `pinned` groups (Settings, apart from the products) and the avatar opening `account-menu` inline-end. The `Sidebar` beside it (`AppLayout`'s `navigation` region; the header spans only the content column, at its start the sidebar toggle, then the breadcrumbs; none while compact) shows `sidebar-header`, the open group's rows under its `label` (no title row), then each of its `groups` under its heading (Settings: Account, Organization); a group with neither renders `activity-panel`. `sidebar-secondary` renders above the account (`rail: true`, always; Plan usage lives only there) and at the sidebar's foot (`rail: false`, dropped when empty); the sidebar has no brand, account or collapse control. Only it collapses (`collapsible="column"`; `navigationCollapsible` ignored), to zero width, content fading, from the toggle, ⌘B / Ctrl B, the open group's button or an edge drag past the minimum (follows the pointer); any group's button reopens it on that group, as does pulling, pressing or `ArrowRight` on the edge separator. No hover menus or edge preview. The selected button has `data-selected` always and `aria-pressed="true"` while open; `aria-controls` names the sidebar's body; the toggle has `aria-expanded` and `aria-controls`; collapsed, the sidebar is `inert`. Defaults: `id` `group-<index>`, `icon` the grid glyph.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly`, `invalid` (the page body owns its states).

## Accessibility

- Landmarks: the rail is the `Sidebar` `<nav>` named by `ariaLabel` (brand, `sidebar-header`, account footer, resize handle); with `activityBar` the icon bar is a second `<nav>`, `Sections` (`consoleLayout.activityBar`) around the whole icon bar (no content outside a landmark: axe `region`). The header is `AppHeader` (`<header>`); the body sits in the single `<main>`, adding none.
- Route announcement: after a path change remounts the `<main>`, the layout focuses the first `h1` one frame after render (after a closing drawer or palette returned focus); it adds `tabindex="-1"` when missing and no `h1` draws a focus ring (`PageHeader`'s title has both). A late `h1` is awaited (`MutationObserver`) and focused unless focus moved. Never on the first render, a query or hash change, or when the body holds focus (a field focused in `onMounted`); pages never focus their own `h1` from `onMounted`.
- Skip link: the first `Tab` stop, `AppLayout`'s `SkipLink` (`Skip to content`), jumps to the content region.
- Keyboard map: `Tab` runs skip link: rail (wordmark, `sidebar-header`, navigation): header: page; `⌘K` / `Ctrl K` opens the palette (`Command` owns it); `⌘B` / `Ctrl B` toggles the rail (`v-model:navigation-open`; the Sidebar's `shortcut`, off while compact or typing); palette: `ArrowUp` / `ArrowDown` move, `Enter` chooses, `Escape` closes and returns focus. `?` (`Shift /`) opens the layout's one `ShortcutsDialog` (the app adds none), listing the screen's `useShortcuts` (`@aziontech/ui/use-shortcuts`) and `⌘K` (`consoleLayout.searchShortcut`, not rebound). The rail map is `SidebarMenu`'s; the compact drawer closes on `Escape`, focus back on the hamburger.
- Names: hamburger `Open navigation`, brand link `Azion home`, rail account button `Account menu`; the avatar carries the account name. The icon rail and activity bar avatar is `AppHeaderAccount`, which owns its name (WCAG 2.5.3): `Avatar`'s visible initials, account name, then the label, which the layout passes alone so the name is not read twice (`JD, Jane Doe, Account menu`, `consoleLayout.accountMenu`); with an image, `Account menu`.
- Account menu: choosing an option (pointer, or `DropdownMenu`'s keys) emits `account-select`.
- Choosing a row in the compact drawer, or any route change, closes the drawer (a navigating list in `sidebar-header` included).
- A control crumb is the last item of the header's `Breadcrumb` list (while compact, of a list of only the controls), named by its `Select.Trigger` `aria-label` (`Switch environment`).
- Page help: `ConsoleLayout.ToolsTrigger` is a native `button` disclosure (`Enter` and `Space` toggle) with `aria-expanded` and, while open, `aria-controls` pointing at the tools region's body (`useId`-based, stable in the server render), named `Info` or an `aria-label` starting with it. Focus stays on it when the region opens; the region's close button (`AppLayout`) or the trigger closes it.

## Right-to-left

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

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `consoleLayout.navigation` | `Main navigation` | `ariaLabel` |
| `consoleLayout.home` | `Azion home` | — |
| `consoleLayout.openNavigation` | `Open navigation` | — |
| `consoleLayout.accountMenu` | `Account menu` | — |
| `consoleLayout.activityBar` | `Sections` | — |
| `consoleLayout.searchPlaceholder` | `Search pages and commands` | `searchPlaceholder` |
| `consoleLayout.noMatch` | `No page or command matches your search.` | — |
| `consoleLayout.pages` | `Pages` | — |
| `consoleLayout.searchShortcut` | `Search pages and commands` | — |
| `consoleLayout.info` | `Info` | `ToolsTrigger` `label` |

- Formatting: none. Navigation, breadcrumb and account text is consumer data.

## Examples

9 examples: Default, Page breadcrumbs, Sidebar header, Fill page, Sidebar secondary, Activity bar, Page opens search, Navigation open, Help info. Each one with its summary and code: [console-layout/examples.md](console-layout/examples.md).
