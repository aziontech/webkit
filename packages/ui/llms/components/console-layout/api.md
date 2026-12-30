# Console Layout API

> The sections of [Console Layout](../console-layout.md) this page holds in full: how it works, props, events and slots, the API of each part.

## Overview

The navigation is data (`navigation`), the active row follows the current route, and the page body is the default slot inside the layout's `<main>`. Platform blocks are only page bodies in this slot, never the chrome.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigation` | `ConsoleLayoutNavGroup[]` | `[]` | The navigation tree: groups (`{ id?, label?, icon?, pinned?, items, groups? }`, where `groups` are labelled groups inside the group: the activity bar opens them under its button, the plain rail lists them in its place; `pinned` puts the group's button at the foot of the activity bar, apart from the product groups) of rows, each `{ id, label, lang?, icon?, href?, tagValue?, disabled?, type?, children?, groups? }` (`lang` marks a label in another language than the page, on the row and its rail tooltip); an in-app `href` is followed with the app's router. |
| `activeKey` | `string` | `''` | Id of the current row. Empty matches the current route against each row's `href`. |
| `breadcrumbs` | `BreadcrumbItemData[]` | `[]` | The trail shown in the header (while compact, hidden below a 28rem header); each is `{ label, href? }` and the last one is the current page. |
| `home` | `string` | `'/'` | Where the brand mark links. |
| `account` | `ConsoleLayoutAccount` | `undefined` | The signed-in account, `{ name, email?, src? }`, shown at the foot of the rail (the foot of the icon bar with `activityBar`) and never in the header; nothing is rendered when absent. |
| `ariaLabel` | `string` | `''` | Accessible name of the navigation landmark. Empty uses the locale catalog (`Main navigation`). |
| `searchPlaceholder` | `string` | `''` | Placeholder of the palette's input. Empty uses the locale catalog (`Search pages and commands`). |
| `toolsLabel` | `string` | `''` | Title of the tools region (help, notifications). Empty uses `AppLayout`'s catalog (`Help`). |
| `activityBar` | `boolean` | `false` | Shows the navigation as two bars, both at the layout's full height beside the content: an icon bar that never collapses, with the symbol, one button per group (its `id`, `label` and `icon`) and the account, and the sidebar with the open group's labelled groups (its own rows, then its `groups`), which collapses. |
| `navigationCollapsible` | `'offcanvas' \| 'icon' \| 'column'` | `'offcanvas'` | How the rail collapses on wide layouts: `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back), `'icon'` keeps it as an icon rail (the Sidebar's `collapsible`). It has no effect while compact, where the rail is a drawer. |

Two-way values (`v-model:searchOpen`, `v-model:toolsOpen`, `v-model:navigationOpen`, `v-model:activityKey`) are in [v-model](../console-layout.md#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent \| KeyboardEvent, item: ConsoleLayoutNavItem)` | Fired when a navigation row or a palette page is chosen; the layout then follows its `href` (an in-app path with the app's router). A row without `href` is left to this handler. Event first. |
| `search-select` | `(event: MouseEvent \| KeyboardEvent, value: string \| number)` | Fired when a palette item from the `search` slot is chosen; `value` is that item's value. Event first. |
| `account-select` | `(event: MouseEvent \| KeyboardEvent, value: string \| number)` | Fired when an option of the `account-menu` slot is chosen, by click or by keyboard (`Enter` / `Space`), from the account row or avatar at the foot of the navigation; `value` is the option's `value`. Event first. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The page body, rendered inside the layout's `<main>`; a body whose root carries `data-layout-fill` fills a fixed-height, non-scrolling main. |
| `actions` | { compact: boolean, toggleTools: () => void } | The app's header actions, after the search trigger, at the end of the header; render them icon-only while `compact`; `toggleTools` opens and closes the tools region (a notifications bell). |
| `header-leading` | { compact: boolean } | Content at the start of the header, before the breadcrumbs (an account or organization switcher). |
| `sidebar-header` | { compact: boolean } | Content in the rail under the wordmark, above the navigation (a full-width account or organization switcher); `compact` is true when the rail is the compact drawer (render nothing there to keep the switcher in `header-leading`). Rendered only when given; a region whose slot renders nothing (a false `v-if`) is a spacer of the page boundary. |
| `activity-panel` | { id: string; compact: boolean; closeNavigation: () => void } | With `activityBar`, the sidebar's body for a group that has no rows (an AI chat list); `id` is the selected group's `id`, `compact` is true in the compact drawer; `closeNavigation` closes that drawer, for an action in the panel that opens a page (New chat). A group with rows shows them instead. |
| `sidebar-secondary` | { rail: boolean, compact: boolean } | Pinned content in the rail between the navigation and the account row (plan usage, announcements); it does not scroll with the navigation. `rail` is true while the rail is collapsed to its icon rail (swap the content for one compact control), `compact` when the rail is the compact drawer. Rendered only when given. The content is the app's: the layout only places it (the Sidebar's `secondary` slot). |
| `breadcrumbs` | — | An app-wide composed trail that replaces the one built from `breadcrumbs`; a page's `ConsoleLayout.Breadcrumb` replaces both; while compact, hidden below a 28rem header. |
| `notifications` | — | Flash messages (`Alert`) above the page, kept in view while the page scrolls. |
| `tools` | — | The tools region's body (a `HelpPanel` or the notifications list), opened with `v-model:tools-open`. |
| `search` | { query: string } | Extra `Command.Group`s (recent resources, commands) listed before the navigation pages in the palette. |
| `docked-panels` | — | [`DockedPanel`](../docked-panel.md)s, outside the `<main>`: a page change keeps them mounted. |
| `account-menu` | — | `DropdownMenu.Group`s of the account menu, opened from the account row or avatar at the foot of the navigation (never from the header); a chosen option is reported by `account-select`. |

The root ships a compound API via `index.ts` (`Object.assign` attaches the part; vue-tsc emits `index.d.ts`), and `index.ts` re-exports the root's types (`ConsoleLayoutNavGroup`, `ConsoleLayoutNavItem`, `BreadcrumbItemData`, `ConsoleLayoutAccount`). Root binding is PascalCase `ConsoleLayout`.

`./console-layout` also exports `useConsoleLayout` and the `ConsoleLayoutContext` type, the same composable as `./use-console-layout` (it keeps its own name).

## ConsoleLayout.Breadcrumb

Import: `import ConsoleLayoutBreadcrumb from '@aziontech/ui/console-layout-breadcrumb'`

a page's own trail. Renders nothing in place; registers with the layout on mount and `KeepAlive` activation, unregisters on unmount and deactivation; the latest wins and replaces the layout's `breadcrumbs` prop and slot. Does nothing outside a `ConsoleLayout`. Crumbs are followed with the app's router.
- Props: `items: BreadcrumbItemData[]` default `[]`: the page's crumbs, each `{ label, href? }`; without a control crumb the last one is the current page. In development builds, a trail of exactly one crumb and no control calls `console.warn` once per part instance with the crumb's label: a first-level page passes no trail, and a deeper page lists its parents first (skill `azion-ui-navigation`). Production builds drop the check (`import.meta.env.DEV`).
- Events: _none_ (crumb clicks are followed by the layout).
- Slots: `default`: one or more controls that end the trail (a `Select` with `variant="ghost"`, `size="small"` and an `aria-label`); each top-level element is its own crumb (environment then version: two `Select`s); they keep the page's reactivity.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `BreadcrumbItemData[]` | `[]` | The page's crumbs; without a control crumb the last one is the current page. |

## ConsoleLayout.ToolsTrigger

Import: `import ConsoleLayoutToolsTrigger from '@aziontech/ui/console-layout-tools-trigger'`

the page's `Info` link: a `Button` with `variant="link"` (text only, `.text-body-sm`, the link colour) that opens and closes the layout's tools region. It reads the layout context with `useConsoleLayout({ optional: true })`: inside a `ConsoleLayout` it sets `aria-expanded` (`"true"` / `"false"`), `aria-controls` (the tools region body's id, only while open, when the region is in the page) and `data-state="open|closed"` from `v-model:tools-open`; a click first emits `click` and then toggles the region unless the handler called `event.preventDefault()`. Outside a layout (a block preview, a test) it still renders and emits `click`, and sets no `aria-expanded`, `aria-controls` or `data-state`. `data-testid` fallback `console-layout-tools-trigger`. Placed first in `PageHeader`'s `meta` slot.
- Props: `label: string` default `''`: the visible label; empty uses the locale catalog (`consoleLayout.info`, `Info`). `ariaLabel: string` default `''`: a fuller accessible name that starts with the visible label (`Info about workloads`, WCAG 2.5.3); empty leaves the visible label as the name.
- Events: `click`: `(event: MouseEvent)`, fired before the region toggles, so the page can set the `HelpPanel` topic first; `event.preventDefault()` keeps the region as it is.
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Visible label. Empty uses the locale catalog (`Info`). |
| `ariaLabel` | `string` | `''` | A fuller accessible name that starts with the visible label, such as Info about workloads. Empty leaves the visible label as the name. |
