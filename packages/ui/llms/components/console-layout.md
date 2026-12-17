# Console Layout

> The console chrome, composed once in the app: `AppLayout` with the navigation rail (`Sidebar` + `SidebarMenu`, the brand on top and the account at the foot), the global header (breadcrumbs, `SearchTrigger` and the app's own actions; never the account, which lives only at the foot of the navigation, SHELL-AC-1) and the `Command` search palette wired to the trigger and to ⌘K / Ctrl K. The navigation is data (`navigation`, each row with an `href` that is followed with the app's router when it is an in-app path), the active row follows the current route, and the page body is the default slot inside the layout's `<main>`. A page opens the palette with `useConsoleLayout().openSearch()`, sets its own trail with `ConsoleLayout.Breadcrumb`, opens its help in the tools region with `ConsoleLayout.ToolsTrigger` (the `Info` link after its title), and fills a fixed-height main with `data-layout-fill` on its root. Platform blocks are only page bodies rendered through this slot; they never carry the chrome themselves.

- Import: `import ConsoleLayoutRoot from '@aziontech/ui/console-layout-root'`
- Compound import (dot notation, not tree-shakeable): `import ConsoleLayout from '@aziontech/ui/console-layout'`
- Category: layout · Surface: app · Structure: composition
- API as JSON: [console-layout.json](console-layout.json)

## When to use

- Use ConsoleLayout once at the app root of the Azion console; every page is its body.
- Every signed-in console page: put one `ConsoleLayout` in the app's root (around `RouterView`) and render each page block as its default slot.
- A product area that needs the console navigation, breadcrumbs, the ⌘K palette and the account menu without hand-composing `AppLayout`, `Sidebar`, `SidebarMenu`, `AppHeader`, `SearchTrigger` and `Command`.

## Do

- Compose the layout once, in the app's root, around `RouterView`; each route renders only its page body. Never copy the chrome into a page.
- Give every navigation row an `id` and an `href`: an in-app path (`/workloads`) is followed with the app's router when one is installed (a named route becomes a path through `router.resolve(...).href`), an external URL loads normally, and a row with no `href` is left to your `navigate` handler. Never `to`, `path` or `route` on a row (lint `azion-ui/prefer-href-in-menu-node`). Every other in-app link the page renders (a `Button`, `IconButton` or `Link` with `href`, a plain `<a href="/…">`) is followed with the app's router too, through `useRouterLinks` (`@aziontech/ui/use-router-links`), so a link never reloads the console and the leave guard runs; a modified click, `target="_blank"`, `download`, an external URL or a `data-native` anchor stays with the browser. Leave `activeKey` empty so the active row follows the route; set it only for a page whose route matches no row.
- Pass a static trail through `breadcrumbs` (derive it from the route meta); leave it empty on first-level pages.
- A page that owns its trail (a loaded name, a control crumb) renders `ConsoleLayout.Breadcrumb`: `items` are the crumbs, the default slot the trailing controls (a `Select` with `variant="ghost"`, `size="small"`, an `aria-label`, no `w-full`). It replaces the layout's trail while the page is mounted and renders nothing in place. While compact the crumbs are hidden, but the controls stay in the header in place of the brand, so a phone user always sees and can switch the environment.
- Put the app's own header actions (`Create`, `Agent`) in the `actions` slot and render them icon-only while `compact`.
- Put the account menu groups (`DropdownMenu.Group`) in the `account-menu` slot; the layout renders the avatar and the trigger at the foot of the navigation.
- Leave the account out of the header: do not put an `Avatar`, `AppHeaderAccount` or a profile menu in `actions` or `header-leading`. The header holds the trail, search and the app's actions; the account is at the foot of the navigation. Only a focused flow without the navigation (`top-bar/top-bar-creation`) puts the account in its bar.
- Put an account switcher in `sidebar-header` (full width under the wordmark, the design sample's rail) and, below the compact breakpoint, in `header-leading` while `compact`; page-level flash messages go in `notifications`, and help or the notifications list in `tools` (toggled from a bell in `actions` with `toggleTools`).
- A page's control crumb is its `ConsoleLayout.Breadcrumb`, never `App.vue`'s `breadcrumbs` slot.
- Page help (level D of the in-product help standard) is a `HelpPanel` in the `tools` slot, opened by `ConsoleLayout.ToolsTrigger` placed first in `PageHeader`'s `meta` slot, so the `Info` link sits right after the page title on the same line. One per page. Never a boxed `IconButton`, a typed `?` or a `Tooltip` to open page help; never hand-build the toggle with `useConsoleLayout()` and a `Button`.
- The app-wide help or notifications entry in the header (`actions` with `toggleTools`) and a page's `Info` link drive the same tools region: the page swaps the panel's topic in the trigger's `click` handler, which runs before the region toggles. To keep the region open while switching topic, call `event.preventDefault()` in the handler and then `useConsoleLayout().openTools()`.
- A section of a page (a `Subheader`, a `SettingsGroup`, a `Card` header) takes no `Info` link: one per page, after the h1. A section explains itself with its `description` (level A) or a `Hint` after its title (level C).
- A workspace page (editor, pinned panes) puts `data-layout-fill` on its root: the `<main>` becomes a fixed-height, non-scrolling region the root fills. Never size a body with `100dvh` or `calc(100dvh - var(--layout-header-height))` (lint `azion-ui/no-viewport-height-calc`, also run by the authoring ratchet over blocks and examples).
- Bind `v-model:navigation-open` when the rail's state must survive a reload or be driven from elsewhere (a `Collapse sidebar` / `Expand sidebar` command in the `search` slot); persist it in the app. The rail's own collapse control and the edge affordance keep working either way.
- Open the palette from inside a page with `useConsoleLayout().openSearch()` (imported from `@aziontech/ui/use-console-layout`); never mount a second `Command`. `useConsoleLayout()` throws outside a `ConsoleLayout`, so a misplaced call fails loudly.
- A page body that also renders on its own (a block preview, a docs example, a test) calls `useConsoleLayout({ optional: true })`, which returns `null` outside a layout, and guards the call (`layout?.openSearch()`). Never wrap `useConsoleLayout()` in `try` / `catch`.
- The page entrance (`animate-page-enter`) plays on every route path change: the `<main>` is keyed on the path, so the page body remounts when the path changes and is kept when only the query or the hash changes. A tab with its own route is a child of one nested route (`/resources/:id` with `''` and `edit` children): moving between the children keeps the `<main>`, so the page's breadcrumb, heading and `PageTabs` stay still and only the page's own `RouterView` changes, under the page's `Transition` (`animate-content-enter`). Two sibling routes that each render the tab bar replay the entrance on every tab, tabs included. Keep state that must survive a path change (a list filter, a draft) in the route query or in the app's store, not in the page body; a `KeepAlive` belongs inside a page body (tabbed views), not around `RouterView`.
- The page body renders no `<main>` of its own and no `AppLayout`: the layout owns the landmark. Frame the body with `layout-boundary` + `layout-column` for list and form pages, or flush (`PageTabs` first) for detail pages.
- A destination appears once per screen (rule `azion-ui-navigation-levels`): never render a `SidebarMenu` in the page body: page navigation lives in the rail and a page has only its `PageTabs`. The rail holds two levels at most: a product with 3 or fewer resources lists them on level 1, a product with more is a drill row whose level lists them, and no drill level nests another. In development builds the layout scans the `SidebarMenu`s in its `<main>` after mount, on each route change and on page mutations, and when a row `href` has the same path (query and hash ignored) as a `navigation` row on screen (the top level, its inline children and the open drill level; a closed drill level is not on screen), it calls `console.warn` once per route with both labels and the route. Production builds drop the check (`import.meta.env.DEV`).

## Don’t

- A focused flow with no navigation rail (a creation wizard, sign-in): render the page on its own or with the flow's own header.
- Public marketing pages: `SiteLayout`. Documentation: `DocLayout`.
- When the page needs the split panel: compose `AppLayout` directly; `ConsoleLayout` covers the navigation, header, notifications, tools and content regions.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `AppLayout`: the frame this layout fills; it owns the compact drawers and the scrolling content region.
- `Sidebar`, `SidebarMenu`: the rail and the data-driven navigation tree (`navigation` is mapped onto `SidebarMenu` groups).
- `SearchTrigger`, `Command`: the header search and the palette it opens; the palette lists every navigation page.
- `Breadcrumb`: the header trail (`breadcrumbs`), given the free width of the header start so it shows whole whenever it fits and `Breadcrumb` folds it only when it does not; while compact it stays from a 28rem header up, or only a page's control crumbs when the page has them.
- `shell/shell-console`: the block that shows this layout with sample console navigation.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `navigation` | `ConsoleLayoutNavGroup[]` | `[]` | false | The navigation tree: groups (`{ id?, label?, icon?, pinned?, items, groups? }`, where `groups` are labelled groups inside the group: the activity bar opens them under its button, the plain rail lists them in its place; `pinned` puts the group's button at the foot of the activity bar, apart from the product groups) of rows, each `{ id, label, lang?, icon?, href?, tagValue?, disabled?, kind?, children?, groups? }` (`lang` marks a label in another language than the page, on the row and its rail tooltip); an in-app `href` is followed with the app's router. |
| `activeKey` | `string` | `''` | false | Id of the current row. Empty matches the current route against each row's `href`. |
| `breadcrumbs` | `BreadcrumbItemData[]` | `[]` | false | The trail shown in the header (while compact, hidden below a 28rem header); each is `{ label, href? }` and the last one is the current page. |
| `home` | `string` | `'/'` | false | Where the brand mark links. |
| `account` | `ConsoleLayoutAccount` | `undefined` | false | The signed-in account, `{ name, email?, src? }`, shown at the foot of the rail (the foot of the icon bar with `activityBar`) and never in the header; nothing is rendered when absent. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the navigation landmark. Empty uses the locale catalog (`Main navigation`). |
| `searchPlaceholder` | `string` | `''` | false | Placeholder of the palette's input. Empty uses the locale catalog (`Search pages and commands`). |
| `toolsLabel` | `string` | `''` | false | Title of the tools region (help, notifications). Empty uses `AppLayout`'s catalog (`Help`). |
| `activityBar` | `boolean` | `false` | false | Shows the navigation as two bars, both at the layout's full height beside the content: an icon bar that never collapses, with the symbol, one button per group (its `id`, `label` and `icon`) and the account, and the sidebar with the open group's labelled groups (its own rows, then its `groups`), which collapses. |
| `navigationCollapsible` | `SidebarCollapsible` | `'offcanvas'` | false | How the rail collapses on wide layouts: `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back), `'icon'` keeps it as an icon rail (the Sidebar's `collapsible`). It has no effect while compact, where the rail is a drawer. |
| `searchOpen` | `boolean` | `false` | false | Two-way value (`v-model:searchOpen`). |
| `toolsOpen` | `boolean` | `false` | false | Two-way value (`v-model:toolsOpen`). |
| `navigationOpen` | `boolean` | `true` | false | Two-way value (`v-model:navigationOpen`). |
| `activityKey` | `string` | `''` | false | Two-way value (`v-model:activityKey`). |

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

## Sub-component imports

- `@aziontech/ui/console-layout-breadcrumb`
- `@aziontech/ui/console-layout-tools-trigger`

## Sub-components

The root ships a compound API via `index.ts` (`Object.assign` attaches the part; vue-tsc emits `index.d.ts`), and `index.ts` re-exports the root's types (`ConsoleLayoutNavGroup`, `ConsoleLayoutNavItem`, `BreadcrumbItemData`, `ConsoleLayoutAccount`). Root binding is PascalCase `ConsoleLayout`.

```
packages/ui/src/components/layout/console-layout/
├── console-layout.vue          (root — the chrome, provides the context)
├── index.ts                    (compound Object.assign)
├── injection-key.ts            (the page context and the trail registry)
├── composables/use-console-layout.ts
├── console-layout.test.ts
├── console-layout-breadcrumb/console-layout-breadcrumb.vue
└── console-layout-tools-trigger/console-layout-tools-trigger.vue
```

- `console-layout-breadcrumb/console-layout-breadcrumb.vue`: a page's own trail. Renders nothing in place; registers with the layout on mount and `KeepAlive` activation, unregisters on unmount and deactivation; the latest wins and replaces the layout's `breadcrumbs` prop and slot. Does nothing outside a `ConsoleLayout`. Crumbs are followed with the app's router.
  - Props: `items: BreadcrumbItemData[]` default `[]`: the page's crumbs, each `{ label, href? }`; without a control crumb the last one is the current page. In development builds, a trail of exactly one crumb and no control calls `console.warn` once per part instance with the crumb's label: a first-level page passes no trail, and a deeper page lists its parents first (skill `azion-ui-navigation`). Production builds drop the check (`import.meta.env.DEV`). Tests: `console-layout.test.ts` › one-crumb trail in development.
  - Events: _none_ (crumb clicks are followed by the layout).
  - Slots: `default`: one or more controls that end the trail (a `Select` with `variant="ghost"`, `size="small"` and an `aria-label`); each top-level element is its own crumb (environment then version: two `Select`s); they keep the page's reactivity.
- `console-layout-tools-trigger/console-layout-tools-trigger.vue`: the page's `Info` link: a `Button` with `variant="link"` (text only, `.text-body-sm`, the link colour) that opens and closes the layout's tools region. It reads the layout context with `useConsoleLayout({ optional: true })`: inside a `ConsoleLayout` it sets `aria-expanded` (`"true"` / `"false"`), `aria-controls` (the tools region body's id, only while open, when the region is in the page) and `data-state="open|closed"` from `v-model:tools-open`; a click first emits `click` and then toggles the region unless the handler called `event.preventDefault()`. Outside a layout (a block preview, a test) it still renders and emits `click`, and sets no `aria-expanded`, `aria-controls` or `data-state`. `data-testid` fallback `console-layout-tools-trigger`. Placed first in `PageHeader`'s `meta` slot.
  - Props: `label: string` default `''`: the visible label; empty uses the locale catalog (`consoleLayout.info`, `Info`). `ariaLabel: string` default `''`: a fuller accessible name that starts with the visible label (`Info about workloads`, WCAG 2.5.3); empty leaves the visible label as the name.
  - Events: `click`: `(event: MouseEvent)`, fired before the region toggles, so the page can set the `HelpPanel` topic first; `event.preventDefault()` keeps the region as it is.
  - Slots: _none_.

`./console-layout` also exports `useConsoleLayout` and the `ConsoleLayoutContext` type, the same composable as `./use-console-layout` (`CODE_QUALITY.md` § 3.5; it keeps its own name, decision R1-W2NL-3).

## v-model

| Model                     | Type      | Default | Emits                   | Notes                                                                                                                                                                                                                                                                                      |
| ------------------------- | --------- | ------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model:search-open`     | `boolean` | `false` | `update:searchOpen`     | Whether the search palette is open; the trigger, ⌘K / Ctrl K and `openSearch()` set it.                                                                                                                                                                                                    |
| `v-model:tools-open`      | `boolean` | `false` | `update:toolsOpen`      | Whether the tools region (help or notifications) is open beside the content; a drawer while compact.                                                                                                                                                                                       |
| `v-model:activity-key`    | `string`  | `''`    | `update:activityKey`    | With `activityBar`, the `id` of the group the sidebar shows. It follows the group of the current row when the page changes; choosing a group's button writes it.                                                                                                                           |
| `v-model:navigation-open` | `boolean` | `true`  | `update:navigationOpen` | Whether the navigation rail is shown on wide layouts; `false` collapses it (the Sidebar's `open`). The rail's collapse control, its edge affordance and ⌘B / Ctrl B all write it. It has no effect while compact, where the rail is a drawer. Same name as `AppLayout`'s `navigationOpen`. |

## States

- Visual states: `default`, `compact` (from `AppLayout`: the rail becomes a drawer opened from the header, the brand joins the breadcrumbs, which hide only below a 28rem header (`@max-md`); when the page trail has control crumbs, they take the brand's place as a trail of their own, `__page-control`, and the brand stays in the navigation drawer; otherwise the brand is in the header beside the hamburger, so the drawer drops its brand row and the navigation starts under the close button), the palette `open` / `closed`.
- `data-compact` and `data-navigation` come from `AppLayout` on the inner frame.
- `data-type-set="console"` on the root selects the console type set (decision CT-1): `EmptyState`, `Dialog.Title` and `Drawer.Title` read it to take their console sizes. A dialog or drawer teleports to `body`, so an app that opens overlays sets the same attribute on `<html>`.
- Fill: a direct child of the `<main>` with `data-layout-fill` makes the main a `flex-1 min-h-0 h-full overflow-hidden` item of `AppLayout`'s body (which turns into a fixed-height flex column while it holds a fill page), and the child `flex-1 min-h-0`; pure CSS, right in the server render. The page then never scrolls as a whole: a chat keeps its composer pinned and scrolls only its thread, at every width (styled test `src/test/layout-fill.test.ts`).
- Page focus: after a route path change replaces the `<main>`, the layout moves focus to the page's first `h1` (see Accessibility). The first render, a change of only the query or the hash, and a page that focused something inside the `<main>` itself keep focus where it is.
- Page entrance: the `<main>` is keyed on the current route path (the router's `currentRoute.path`, or `location.pathname` on `popstate` without a router); a path change replaces the main and remounts the page body, so `animate-page-enter` replays. The first path read after mount (no router) and a change of only the query or the hash keep the main. So do a route that only adds a named overlay view over the same page, and a move between the child routes of one nested page: the page is the route record one level under the record that renders the layout (the first record when the layout sits in `App.vue`), and the main is kept while that record has children, the route goes into one of them, and the record's own params are unchanged (`/resources/1` to `/resources/1/edit` keeps it; `/resources/1/edit` to `/resources/2/edit` replaces it).
- Page trail: registered on mount, so the server render shows the layout's trail and the page trail replaces it after hydration (no mismatch); use `breadcrumbs` when the first server paint must show it.
- Unsafe `href` on a navigation row, crumb, section or palette page (`javascript:`, `data:`, any non-web scheme, `//host`): the row renders with no link and choosing it, by pointer or keyboard, follows nothing; `navigate` still fires, so the handler decides.
- Active navigation row: `SidebarMenu`'s `activeKey`; a row inside a drill level opens that level, a row inside an inline row expands it. On mount, when the rail (or the compact drawer) is rendered and whenever the active row changes, the rail's own scroller brings the row clear of the `ScrollArea` fade: a row already clear of the fade band (a sixth of the rail, at most 64 px, or the scroller's `scroll-padding` when larger) stays where it is; any other row is centred in the rail, with an instant jump (no smooth scroll), the same in left-to-right and right-to-left; the page never scrolls.
- Rail header: the `sidebar-header` region sits under the wordmark with `--spacing-md` padding on its top and sides, and the navigation follows it at `--layout-group-gap` (not the page boundary the menu keeps under the wordmark rule when there is no switcher); the switcher is never overlapped by the navigation, so its whole box takes a click. When the slot renders only a false `v-if`, the region stays a spacer that restores the page boundary under the wordmark rule: the region keeps that spacer as its own top padding and its first child adds the rest of the `--spacing-md`, so the server render and the client agree, and content that arrives later (an async component) never renders a frame without its padding and then shifts (no `:empty`, whose restyle lags one frame on that insertion).
- Icon rail (`navigationCollapsible="icon"`, SB-CS-3): a collapsed rail stays in the layout at the Sidebar's rail width. The wordmark becomes the symbol (`Brand` `variant="reduced"`), centred; the `sidebar-header` region is not rendered; the account row becomes the account avatar, which opens the `account-menu` toward the inline end and shows the account name in a `Tooltip` (the plain avatar when there is no menu); `sidebar-secondary` receives `rail: true`. The rail's motion and its rows are the Sidebar's and `SidebarMenu`'s.
- Activity bar (`activityBar`, NAV-AB-1): the navigation is two bars. The first is the icon bar, at the Sidebar's rail width and the layout's full height, split from the rest by its inline-end rule, and it never collapses: the symbol (`Brand` `variant="reduced"`, in orange on a 32px `--bg-contrast` tile with the avatar's radius, so it balances the account avatar at the foot) in a zone as tall as the header, one 32px button per navigation group (its `icon`, named by its `label` in a `Tooltip`; 44px on touch), and at its foot the buttons of the `pinned` groups (Settings, kept apart from the products), the sidebar's toggle (the same 32px button as the groups', so every control of the bar reads as one item) and the account avatar, which opens the `account-menu` toward the inline end. The second is the `Sidebar`, placed beside the icon bar in `AppLayout`'s `navigation` region at the layout's full height, so the header spans only the content column and its breadcrumbs start on the content's edge: the `sidebar-header` region when given, then the open group's rows (`SidebarMenu`, icon and label) under the group's `label` as their heading, with no title row above them; a group with `groups` lists its own rows (when it has any) and then each of its `groups` under its own heading, so one button opens several labelled groups (Settings with Account and Organization). A group with no rows and no `groups` renders the `activity-panel` slot instead. `sidebar-secondary` renders twice: in the icon bar, above the toggle, with `rail: true`, whether the sidebar is open or not (an icon item such as Plan usage lives only there), and at the sidebar's foot with `rail: false`, a region the layout drops when that render is empty; it has no brand row, no account row and no collapse control of its own. Only the second bar collapses, as a `Sidebar` with `collapsible="column"` (`navigationCollapsible` has no effect): its column narrows to zero while its content fades, from the bar's toggle, ⌘B / Ctrl B, the open group's button, or a drag of its edge past the minimum, which follows the pointer the whole way; any group's button opens it again on that group, and so does pulling, pressing or `ArrowRight` on the separator that stays on the collapsed edge. No button opens a menu on hover and no preview appears on the edge. The selected group's button carries `data-selected` in both states and `aria-pressed="true"` while the sidebar is open; `aria-controls` names the sidebar's body, and the toggle carries `aria-expanded`. While the sidebar is collapsed it is `inert`. A group without `id` takes `group-<index>`, without `icon` the grid glyph.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly`, `invalid` (the page body owns its states).

## Accessibility

- Landmarks: the rail is the `Sidebar` `<nav>` named by `ariaLabel`, and it holds the brand, the `sidebar-header` slot, the account footer and the resize handle, and with `activityBar` the icon bar is a second `<nav>` named `Sections` (`consoleLayout.activityBar`) that holds the brand link, the section buttons, the `sidebar-secondary` rail content, the sidebar toggle and the account menu, so nothing on the page sits outside a landmark (axe `region`, F12-KF-3); the header is `AppHeader` (`<header>`); the page body is inside the layout's single `<main>`. A page body must not render a second `<main>`.
- Route announcement: after a route path change (the same change that remounts the `<main>`), the layout focuses the first `h1` inside the `<main>` one animation frame after the new page renders, so it lands after a closing drawer or palette has returned focus to its trigger, and a screen reader announces the new page. A heading without a `tabindex` gets `tabindex="-1"`, and no `h1` in the `<main>` draws a focus ring, since a heading is not a control (`PageHeader`'s title already has both). When the new page renders its `h1` later (a loading state first), the layout waits for it with a `MutationObserver` on the `<main>` and focuses it as soon as it appears, unless focus moved in the meantime. It never moves focus on the first render, on a query or hash change, or when the page body already holds focus (a create page that focuses its first field in `onMounted`). Pages do not focus their own `h1` from `onMounted`. Tests: `console-layout.test.ts` › focus on route change.
- Skip link: the first `Tab` stop is the `SkipLink` `AppLayout` renders (`Skip to content`); it jumps past the rail and the header to the content region that holds the `<main>`.
- Keyboard map: `Tab` runs skip link: rail (wordmark, `sidebar-header`, navigation): header: page; `⌘K` / `Ctrl K` opens the palette (owned by `Command`); on wide layouts `⌘B` / `Ctrl B` toggles the rail and writes `v-model:navigation-open` (the Sidebar's `shortcut`, off while compact and while typing in a field); in the palette `ArrowUp` / `ArrowDown` move, `Enter` chooses, `Escape` closes and returns focus. `?` (`Shift /`) opens the layout's one `ShortcutsDialog`, which lists every shortcut the current screen registers with `useShortcuts` (`@aziontech/ui/use-shortcuts`); the layout lists `⌘K` there (`consoleLayout.searchShortcut`) without binding it a second time (`Command` owns the key). The app does not mount a second `ShortcutsDialog` under the layout. Tests: `console-layout.test.ts` › shortcuts list. The rail keyboard map is `SidebarMenu`'s; the compact drawer closes on `Escape` and returns focus to the hamburger (`AppLayout`).
- Names: the compact hamburger (`Open navigation`), the brand link (`Azion home`), the rail account trigger (`Account menu`, an icon button) come from the locale catalog; the avatar carries the account name. The avatar trigger of the icon rail and of the activity bar is `AppHeaderAccount`, which owns its name: it shows the initials, so its name starts with them and the account name, then the label the layout passes (`JD, Jane Doe, Account menu`, from `consoleLayout.accountMenu`; the initials are the first letters of the first and last words of the name, as `Avatar` draws them) to meet WCAG 2.5.3 Label in Name (a speech user says what they see); with an account image it has no visible text and is named `Account menu`. The layout passes the label alone and never composes the name itself, or the initials and the name are read twice (F12-AR-3). The header shows no account.
- Account menu: choosing an option by pointer or keyboard emits `account-select`; the keyboard map inside the menu is `DropdownMenu`'s.
- Visible focus: every interactive part is an Azion UI control with its own ring; the brand link and the avatar button use `focus-visible:ring-2 focus-visible:ring-(--ring-color)`.
- Choosing a row in the compact drawer closes it, and so does any route change, so a link or a list in `sidebar-header` (a chat history) that navigates also closes the drawer and shows the page.
- A page's control crumb is the last item of the header's `Breadcrumb` list (while compact, the only items of a `Breadcrumb` list that holds just the controls); it carries its own accessible name (`aria-label` on `Select.Trigger`, e.g. `Switch environment`).
- Page help: `ConsoleLayout.ToolsTrigger` is a native `button` (a disclosure: `Enter` and `Space` toggle) with `aria-expanded` and, while open, `aria-controls` pointing at the tools region's body (`useId()`-based, stable in the server render). Its name is the visible `Info` or an `aria-label` that starts with it. Focus stays on the trigger when the region opens; the region's close button (`AppLayout`) and the trigger both close it. Tests: `console-layout.test.ts` › tools trigger.

## Right-to-left

- Layout: logical utilities only; the rail sits at the inline start and `AppLayout` mirrors the drawer side.
- `sidebar-header` spans the rail's inline size with symmetric `--spacing-md` padding, so it needs no mirroring.
- Icons: the breadcrumb separator and `SidebarMenu.Back` mirror through their own components; the brand and avatar are not mirrored.
- Keyboard: arrow handling is `SidebarMenu`'s and `Command`'s, both direction-aware.
- User data: labels render with `dir="auto"` inside `SidebarMenu`, `Breadcrumb` and `Command`.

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

## Responsive

- Container queries: `AppLayout` measures its own width; below 1024px (the layout passes `compactBelow` 1024, so a 768px tablet does not lose a third of its width to an open rail) the rail is a drawer and the header shows the hamburger and the brand before the breadcrumbs, and drops the breadcrumbs only below a 28rem header, so a tablet still says where the page is; a page's control crumbs (the environment `Select`) stay, in place of the brand. The header bar is an `@container`, so `SearchTrigger collapsible` folds to the magnifier on narrow headers.
- Narrow: the `actions` slot receives `compact` so the app renders icon-only actions; the breadcrumb truncates only when the header runs out of room (its wrapper alone pulls the trail to the start edge, and the `Breadcrumb` inside drops its own negative start margin, so a trail that fits is never cut short); while compact the crumbs are hidden and the page's control crumbs stay, so the environment is never lost on a phone. Below the header's `@xs` (a 320 px phone) the header drops the brand mark and keeps the hamburger, so `header-leading` and the actions fit; the brand stays in the navigation drawer.
- Rail header: `sidebar-header` sits under the wordmark at the rail's width; it is hidden with the rest of the rail content when the rail collapses, and in the compact drawer it renders with `compact: true`.
- Activity bar: the icon bar keeps its width at every width; in the compact drawer the two bars sit side by side, the sidebar taking the rest of the drawer, without the toggle, and a button only switches the group.
- Touch: hamburger and avatar keep the 32 px controls of `IconButton` / `Avatar` and grow on coarse pointers through those components.
- Reflow: no horizontal scroll at 320 px; the page body scrolls inside `AppLayout`'s content region.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Start every console screen from this: the chrome around a list page. Navigation comes as data with a drill level and a Preview badge, the breadcrumb sits in the header, Create and Agent go in the actions slot (icon-only while compact), recent resources show in the ⌘K palette and the account menu, whose choice (pointer or keyboard) arrives through `@account-select`. The page body is only the slot content.

File: `examples/console-layout/default.vue`

### Content

#### Page breadcrumbs

Use when a detail page needs its own trail. The page body sets it with `ConsoleLayout.Breadcrumb`: Applications and the application as crumbs, then the environment as a control crumb, a `Select` with `variant="ghost"` and `size="small"`. While the page is mounted its trail replaces the layout's `breadcrumbs`; it is cleared when the page unmounts.

File: `examples/console-layout/page-breadcrumbs.vue`

#### Sidebar header

Use for an account or organization switcher at the top of the rail. In the `sidebar-header` slot it is full width under the wordmark, with the organization's generated mark and name; while the layout is compact the slot renders nothing and the same switcher, mark and chevron only, moves to `header-leading`.

File: `examples/console-layout/sidebar-header.vue`

### Layout

#### Fill page

Use for a workspace page whose panes scroll on their own, such as an editor. The page body's root carries `data-layout-fill`: the layout's main becomes a fixed-height region under the header that does not scroll, the body fills it, and its own panes scroll. Below 768px the panes stack (`orientation="vertical"`), because two side-by-side panes on a phone leave neither readable.

File: `examples/console-layout/fill-page.vue`

#### Sidebar secondary

Use to keep an icon rail when the navigation collapses and to pin a card, such as usage, in the rail. `navigation-collapsible="icon"` turns a collapsed rail into an icon rail (the wordmark becomes the symbol, the account row becomes the avatar that opens the account menu), and the `sidebar-secondary` slot pins the card between the navigation and the account row. The slot receives `{ rail, compact }`: in the icon rail the card gives way to one button with the same figure in its tooltip, and in the compact drawer it renders nothing.

File: `examples/console-layout/sidebar-secondary.vue`

#### Activity bar

Use when the navigation has several large groups, such as a console with an AI area. `activity-bar` splits it into two bars: an icon bar that never collapses, with the symbol, one button per group (`id`, `label`, `icon`), the sidebar's toggle and the account, and under the header the sidebar with the open group's rows under the group's name, bound with `v-model:activity-key` and opened on the group of the current row. Only the sidebar collapses, from the toggle, the open group's button or a drag of its edge; any button opens it again. A group with no rows (AI) gets its body from the `activity-panel` slot.

File: `examples/console-layout/activity-bar.vue`

### Behavior

#### Page opens search

Use when a page needs its own search button. It opens the shared ⌘K palette with `useConsoleLayout().openSearch()` and never mounts a second palette.

File: `examples/console-layout/page-opens-search.vue`

#### Navigation open

Use when the app saves whether the rail is folded. `v-model:navigation-open` binds the rail, and a `Collapse sidebar` / `Expand sidebar` command in the palette's `search` slot folds and restores it. Press ⌘K (Ctrl K off Apple) and choose Collapse sidebar to fold the rail.

File: `examples/console-layout/navigation-open.vue`

### Compositions

#### Help info

Use to offer page help beside the title. `ConsoleLayout.ToolsTrigger` first in `PageHeader`'s `meta` slot puts the `Info` link right after the title, and opens and closes the layout's tools region (`v-model:tools-open`), whose `tools` slot holds the page's `HelpPanel` topic. The trigger carries `aria-expanded` and `aria-controls`; the region's close button and the link both close it.

File: `examples/console-layout/help-info.vue`
