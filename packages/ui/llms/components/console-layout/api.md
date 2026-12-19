# Console Layout API

> The sections of [Console Layout](../console-layout.md) this page holds in full: how it works, props, events and slots, the API of each part, Internationalization, Right-to-left, Responsive, v-model, States.

On this page: [Overview](#overview) · [Props](#props) · [Events](#events) · [Slots](#slots) · [ConsoleLayout.Breadcrumb](#consolelayoutbreadcrumb) · [ConsoleLayout.ToolsTrigger](#consolelayouttoolstrigger) · [Internationalization](#internationalization) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [v-model](#v-model) · [States](#states)

## Overview

The navigation is data (`navigation`, each row with an `href` that is followed with the app's router when it is an in-app path), the active row follows the current route, and the page body is the default slot inside the layout's `<main>`. A page opens the palette with `useConsoleLayout().openSearch()`, sets its own trail with `ConsoleLayout.Breadcrumb`, opens its help in the tools region with `ConsoleLayout.ToolsTrigger` (the `Info` link after its title), and fills a fixed-height main with `data-layout-fill` on its root. Platform blocks are only page bodies rendered through this slot; they never carry the chrome themselves.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigation` | `ConsoleLayoutNavGroup[]` | `[]` | The navigation tree: groups (`{ id?, label?, icon?, pinned?, items, groups? }`, where `groups` are labelled groups inside the group: the activity bar opens them under its button, the plain rail lists them in its place; `pinned` puts the group's button at the foot of the activity bar, apart from the product groups) of rows, each `{ id, label, lang?, icon?, href?, tagValue?, disabled?, kind?, children?, groups? }` (`lang` marks a label in another language than the page, on the row and its rail tooltip); an in-app `href` is followed with the app's router. |
| `activeKey` | `string` | `''` | Id of the current row. Empty matches the current route against each row's `href`. |
| `breadcrumbs` | `BreadcrumbItemData[]` | `[]` | The trail shown in the header (while compact, hidden below a 28rem header); each is `{ label, href? }` and the last one is the current page. |
| `home` | `string` | `'/'` | Where the brand mark links. |
| `account` | `ConsoleLayoutAccount` | `undefined` | The signed-in account, `{ name, email?, src? }`, shown at the foot of the rail (the foot of the icon bar with `activityBar`) and never in the header; nothing is rendered when absent. |
| `ariaLabel` | `string` | `''` | Accessible name of the navigation landmark. Empty uses the locale catalog (`Main navigation`). |
| `searchPlaceholder` | `string` | `''` | Placeholder of the palette's input. Empty uses the locale catalog (`Search pages and commands`). |
| `toolsLabel` | `string` | `''` | Title of the tools region (help, notifications). Empty uses `AppLayout`'s catalog (`Help`). |
| `activityBar` | `boolean` | `false` | Shows the navigation as two bars, both at the layout's full height beside the content: an icon bar that never collapses, with the symbol, one button per group (its `id`, `label` and `icon`) and the account, and the sidebar with the open group's labelled groups (its own rows, then its `groups`), which collapses. |
| `navigationCollapsible` | `'offcanvas' \| 'icon' \| 'column'` | `'offcanvas'` | How the rail collapses on wide layouts: `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back), `'icon'` keeps it as an icon rail (the Sidebar's `collapsible`). It has no effect while compact, where the rail is a drawer. |

Two-way values (`v-model:searchOpen`, `v-model:toolsOpen`, `v-model:navigationOpen`, `v-model:activityKey`) are in [v-model](#v-model).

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
| `activity-panel` | { id: string; compact: boolean } | With `activityBar`, the sidebar's body for a group that has no rows (an AI chat list); `id` is the selected group's `id`, `compact` is true in the compact drawer. A group with rows shows them instead. |
| `sidebar-secondary` | { rail: boolean, compact: boolean } | Pinned content in the rail between the navigation and the account row (plan usage, announcements); it does not scroll with the navigation. `rail` is true while the rail is collapsed to its icon rail (swap the content for one compact control), `compact` when the rail is the compact drawer. Rendered only when given. The content is the app's: the layout only places it (the Sidebar's `secondary` slot). |
| `breadcrumbs` | — | An app-wide composed trail that replaces the one built from `breadcrumbs`; a page's `ConsoleLayout.Breadcrumb` replaces both; while compact, hidden below a 28rem header. |
| `notifications` | — | Flash messages (`Alert`) above the page, kept in view while the page scrolls. |
| `tools` | — | The tools region's body (a `HelpPanel` or the notifications list), opened with `v-model:tools-open`. |
| `search` | { query: string } | Extra `Command.Group`s (recent resources, commands) listed before the navigation pages in the palette. |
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

## Right-to-left

- `sidebar-header` spans the rail's inline size with symmetric `--spacing-md` padding, so it needs no mirroring.
- Icons: the breadcrumb separator and `SidebarMenu.Back` mirror through their own components; the brand and avatar are not mirrored.
- Keyboard: arrow handling is `SidebarMenu`'s and `Command`'s, both direction-aware.
- User data: labels render with `dir="auto"` inside `SidebarMenu`, `Breadcrumb` and `Command`.

## Responsive

- Container queries: `AppLayout` measures its own width; below 1024px (the layout passes `compactBelow` 1024, so a 768px tablet does not lose a third of its width to an open rail) the rail is a drawer and the header shows the hamburger and the brand before the breadcrumbs, and drops the breadcrumbs only below a 28rem header, so a tablet still says where the page is; a page's control crumbs (the environment `Select`) stay, in place of the brand. The header bar is an `@container`, so `SearchTrigger collapsible` folds to the magnifier on narrow headers.
- Narrow: the `actions` slot receives `compact` so the app renders icon-only actions; the breadcrumb truncates only when the header runs out of room (its wrapper alone pulls the trail to the start edge, and the `Breadcrumb` inside drops its own negative start margin, so a trail that fits is never cut short); while compact the crumbs are hidden and the page's control crumbs stay, so the environment is never lost on a phone. Below the header's `@xs` (a 320 px phone) the header drops the brand mark and keeps the hamburger, so `header-leading` and the actions fit; the brand stays in the navigation drawer.
- Rail header: `sidebar-header` sits under the wordmark at the rail's width; it is hidden with the rest of the rail content when the rail collapses, and in the compact drawer it renders with `compact: true`.
- Activity bar: the icon bar keeps its width at every width; in the compact drawer the two bars sit side by side, the sidebar taking the rest of the drawer, without the toggle, and a button only switches the group.
- Touch: hamburger and avatar keep the 32 px controls of `IconButton` / `Avatar` and grow on coarse pointers through those components.
- Reflow: no horizontal scroll at 320 px; the page body scrolls inside `AppLayout`'s content region.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:search-open` | `boolean` | `false` | `update:searchOpen` | Whether the search palette is open; the trigger, ⌘K / Ctrl K and `openSearch()` set it. |
| `v-model:tools-open` | `boolean` | `false` | `update:toolsOpen` | Whether the tools region (help or notifications) is open beside the content; a drawer while compact. |
| `v-model:activity-key` | `string` | `''` | `update:activityKey` | With `activityBar`, the `id` of the group the sidebar shows. It follows the group of the current row when the page changes; choosing a group's button writes it. |
| `v-model:navigation-open` | `boolean` | `true` | `update:navigationOpen` | Whether the navigation rail is shown on wide layouts; `false` collapses it (the Sidebar's `open`). The rail's collapse control, its edge affordance and ⌘B / Ctrl B all write it. It has no effect while compact, where the rail is a drawer. Same name as `AppLayout`'s `navigationOpen`. |

## States

- Visual states: `default`, `compact` (from `AppLayout`: the rail becomes a drawer opened from the header, the brand joins the breadcrumbs, which hide only below a 28rem header (`@max-md`); when the page trail has control crumbs, they take the brand's place as a trail of their own, `__page-control`, and the brand stays in the navigation drawer; otherwise the brand is in the header beside the hamburger, so the drawer drops its brand row and the navigation starts under the close button), the palette `open` / `closed`.
- `data-compact` and `data-navigation` come from `AppLayout` on the inner frame.
- `data-type-set="console"` on the root selects the console type set: `EmptyState`, `Dialog.Title` and `Drawer.Title` read it to take their console sizes. A dialog or drawer teleports to `body`, so an app that opens overlays sets the same attribute on `<html>`.
- Fill: a direct child of the `<main>` with `data-layout-fill` makes the main a `flex-1 min-h-0 h-full overflow-hidden` item of `AppLayout`'s body (which turns into a fixed-height flex column while it holds a fill page), and the child `flex-1 min-h-0`; pure CSS, right in the server render. The page then never scrolls as a whole: a chat keeps its composer pinned and scrolls only its thread, at every width.
- Page focus: after a route path change replaces the `<main>`, the layout moves focus to the page's first `h1`. The first render, a change of only the query or the hash, and a page that focused something inside the `<main>` itself keep focus where it is.
- Page entrance: the `<main>` is keyed on the current route path (the router's `currentRoute.path`, or `location.pathname` on `popstate` without a router); a path change replaces the main and remounts the page body, so `animate-page-enter` replays. The first path read after mount (no router) and a change of only the query or the hash keep the main. So do a route that only adds a named overlay view over the same page, and a move between the child routes of one nested page: the page is the route record one level under the record that renders the layout (the first record when the layout sits in `App.vue`), and the main is kept while that record has children, the route goes into one of them, and the record's own params are unchanged (`/resources/1` to `/resources/1/edit` keeps it; `/resources/1/edit` to `/resources/2/edit` replaces it).
- Page trail: registered on mount, so the server render shows the layout's trail and the page trail replaces it after hydration (no mismatch); use `breadcrumbs` when the first server paint must show it.
- Unsafe `href` on a navigation row, crumb, section or palette page (`javascript:`, `data:`, any non-web scheme, `//host`): the row renders with no link and choosing it, by pointer or keyboard, follows nothing; `navigate` still fires, so the handler decides.
- Active navigation row: `SidebarMenu`'s `activeKey`; a row inside a drill level opens that level, a row inside an inline row expands it. On mount, when the rail (or the compact drawer) is rendered and whenever the active row changes, the rail's own scroller brings the row clear of the `ScrollArea` fade: a row already clear of the fade band (a sixth of the rail, at most 64 px, or the scroller's `scroll-padding` when larger) stays where it is; any other row is centred in the rail, with an instant jump (no smooth scroll), the same in left-to-right and right-to-left; the page never scrolls.
- Icon rail (`navigationCollapsible="icon"`): a collapsed rail stays in the layout at the Sidebar's rail width. The wordmark becomes the symbol (`Brand` `variant="reduced"`), centred; the `sidebar-header` region is not rendered; the account row becomes the account avatar, which opens the `account-menu` toward the inline end and shows the account name in a `Tooltip` (the plain avatar when there is no menu); `sidebar-secondary` receives `rail: true`. The rail's motion and its rows are the Sidebar's and `SidebarMenu`'s.
- Activity bar (`activityBar`): the navigation is two bars. The first is the icon bar, at the Sidebar's rail width and the layout's full height, split from the rest by its inline-end rule, and it never collapses: the symbol (`Brand` `variant="reduced"`, in orange on a 32px `--bg-contrast` tile with the avatar's radius, so it balances the account avatar at the foot) in a zone as tall as the header, one 32px button per navigation group (its `icon`, named by its `label` in a `Tooltip`; 44px on touch), and at its foot the buttons of the `pinned` groups (Settings, kept apart from the products), the sidebar's toggle (the same 32px button as the groups', so every control of the bar reads as one item) and the account avatar, which opens the `account-menu` toward the inline end. The second is the `Sidebar`, placed beside the icon bar in `AppLayout`'s `navigation` region at the layout's full height, so the header spans only the content column and its breadcrumbs start on the content's edge: the `sidebar-header` region when given, then the open group's rows (`SidebarMenu`, icon and label) under the group's `label` as their heading, with no title row above them; a group with `groups` lists its own rows (when it has any) and then each of its `groups` under its own heading, so one button opens several labelled groups (Settings with Account and Organization). A group with no rows and no `groups` renders the `activity-panel` slot instead. `sidebar-secondary` renders twice: in the icon bar, above the toggle, with `rail: true`, whether the sidebar is open or not (an icon item such as Plan usage lives only there), and at the sidebar's foot with `rail: false`, a region the layout drops when that render is empty; it has no brand row, no account row and no collapse control of its own. Only the second bar collapses, as a `Sidebar` with `collapsible="column"` (`navigationCollapsible` has no effect): its column narrows to zero while its content fades, from the bar's toggle, ⌘B / Ctrl B, the open group's button, or a drag of its edge past the minimum, which follows the pointer the whole way; any group's button opens it again on that group, and so does pulling, pressing or `ArrowRight` on the separator that stays on the collapsed edge. No button opens a menu on hover and no preview appears on the edge. The selected group's button carries `data-selected` in both states and `aria-pressed="true"` while the sidebar is open; `aria-controls` names the sidebar's body, and the toggle carries `aria-expanded`. While the sidebar is collapsed it is `inert`. A group without `id` takes `group-<index>`, without `icon` the grid glyph.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly`, `invalid` (the page body owns its states).
