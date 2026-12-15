---
name: console-layout
category: layout
structure: composition
status: implemented
spec_version: 25
template: 2
checksum: 6af17343e2d6a6623d9976bd4ec7a1f5f99e525db8b2c7c7b11ef1c541cfb4a7
created: 2026-11-12
last_updated: 2026-12-15
---

# ConsoleLayout — Component Spec

## Purpose

The console chrome, composed once in the app: `AppLayout` with the navigation rail (`Sidebar` + `SidebarMenu`, the brand on top and the account at the foot), the global header (breadcrumbs, `SearchTrigger` and the app's own actions; never the account, which lives only at the foot of the navigation, SHELL-AC-1) and the `Command` search palette wired to the trigger and to ⌘K / Ctrl K. The navigation is data (`navigation`, each row with an `href` that is followed with the app's router when it is an in-app path), the active row follows the current route, and the page body is the default slot inside the layout's `<main>`. A page opens the palette with `useConsoleLayout().openSearch()`, sets its own trail with `ConsoleLayout.Breadcrumb`, opens its help in the tools region with `ConsoleLayout.ToolsTrigger` (the `Info` link after its title), and fills a fixed-height main with `data-layout-fill` on its root. Platform blocks are only page bodies rendered through this slot; they never carry the chrome themselves.

## When to use

- Use ConsoleLayout once at the app root of the Azion console; every page is its body.
- Every signed-in console page: put one `ConsoleLayout` in the app's root (around `RouterView`) and render each page block as its default slot.
- A product area that needs the console navigation, breadcrumbs, the ⌘K palette and the account menu without hand-composing `AppLayout`, `Sidebar`, `SidebarMenu`, `AppHeader`, `SearchTrigger` and `Command`.

## When NOT to use

- A focused flow with no navigation rail (a creation wizard, sign-in): render the page on its own or with the flow's own header.
- Public marketing pages: `SiteLayout`. Documentation: `DocLayout`.
- When the page needs the split panel: compose `AppLayout` directly; `ConsoleLayout` covers the navigation, header, notifications, tools and content regions.

## Related

- `AppLayout`: the frame this layout fills; it owns the compact drawers and the scrolling content region.
- `Sidebar`, `SidebarMenu`: the rail and the data-driven navigation tree (`navigation` is mapped onto `SidebarMenu` groups).
- `SearchTrigger`, `Command`: the header search and the palette it opens; the palette lists every navigation page.
- `Breadcrumb`: the header trail (`breadcrumbs`), given the free width of the header start so it shows whole whenever it fits and `Breadcrumb` folds it only when it does not; while compact it stays from a 28rem header up, or only a page's control crumbs when the page has them.
- `shell/shell-console`: the block that shows this layout with sample console navigation.

## Best practices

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

## Usage

A page body sets its own trail, ending on a control crumb, and fills the main region:

```vue
<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const environment = ref('production')
</script>

<template>
  <div
    data-layout-fill
    class="flex min-h-0 flex-col"
  >
    <ConsoleLayout.Breadcrumb
      :items="[
        { label: 'Applications', href: '/applications' },
        { label: 'azion-site', href: '/applications/azion-site' }
      ]"
    >
      <Select
        v-model="environment"
        variant="ghost"
        size="small"
      >
        <Select.Trigger aria-label="Switch environment" />
        <Select.Content>
          <Select.Item value="production">Production</Select.Item>
          <Select.Item value="preview">Preview</Select.Item>
        </Select.Content>
      </Select>
    </ConsoleLayout.Breadcrumb>
  </div>
</template>
```

The app's root renders only `<ConsoleLayout>`, so it imports the standalone root (`azion-ui/prefer-tree-shakeable-root`); the root entry also carries the types:

```vue
<script setup lang="ts">
  import ConsoleLayout, { type ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'

  const navigation: ConsoleLayoutNavGroup[] = [
    {
      items: [
        { id: 'home', label: 'Home', icon: 'az az-home', href: '/' },
        { id: 'workloads', label: 'Workloads', icon: 'az az-workloads', href: '/workloads' }
      ]
    }
  ]
</script>

<template>
  <ConsoleLayout
    :navigation="navigation"
    :breadcrumbs="[{ label: 'Workloads' }]"
    :account="{ name: 'Jane Doe', email: 'jane.doe@example.com' }"
  >
    <RouterView />
  </ConsoleLayout>
</template>
```

A page opens its help topic from the `Info` link after its title; the app's `tools` slot holds the `HelpPanel` (see the HelpInfo example):

```vue
<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import PageHeader from '@aziontech/ui/page-header'
</script>

<template>
  <PageHeader
    title="Workloads"
    description="Group the domains, applications and firewalls that serve one site."
  >
    <template #meta>
      <ConsoleLayout.ToolsTrigger aria-label="Info about workloads" />
    </template>
  </PageHeader>
</template>
```

`@aziontech/ui/console-layout-breadcrumb` and `@aziontech/ui/console-layout-tools-trigger` are the standalone parts.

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

## Props

| Prop                    | Type                      | Default       | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------- | ------------------------- | ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `navigation`            | `ConsoleLayoutNavGroup[]` | `[]`          | false    | The navigation tree: groups (`{ id?, label?, icon?, pinned?, items, groups? }`, where `groups` are labelled groups inside the group: the activity bar opens them under its button, the plain rail lists them in its place; `pinned` puts the group's button at the foot of the activity bar, apart from the product groups) of rows, each `{ id, label, lang?, icon?, href?, tagValue?, disabled?, kind?, children?, groups? }` (`lang` marks a label in another language than the page, on the row and its rail tooltip); an in-app `href` is followed with the app's router. |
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

| Model                     | Type      | Default | Emits                   | Notes                                                                                                                                                                                                                                                                                      |
| ------------------------- | --------- | ------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model:search-open`     | `boolean` | `false` | `update:searchOpen`     | Whether the search palette is open; the trigger, ⌘K / Ctrl K and `openSearch()` set it.                                                                                                                                                                                                    |
| `v-model:tools-open`      | `boolean` | `false` | `update:toolsOpen`      | Whether the tools region (help or notifications) is open beside the content; a drawer while compact.                                                                                                                                                                                       |
| `v-model:activity-key`    | `string`  | `''`    | `update:activityKey`    | With `activityBar`, the `id` of the group the sidebar shows. It follows the group of the current row when the page changes; choosing a group's button writes it.                                                                                                                           |
| `v-model:navigation-open` | `boolean` | `true`  | `update:navigationOpen` | Whether the navigation rail is shown on wide layouts; `false` collapses it (the Sidebar's `open`). The rail's collapse control, its edge affordance and ⌘B / Ctrl B all write it. It has no effect while compact, where the rail is a drawer. Same name as `AppLayout`'s `navigationOpen`. |

## Events

| Event            | Payload                                                            | Notes                                                                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `navigate`       | `(event: MouseEvent \| KeyboardEvent, item: ConsoleLayoutNavItem)` | Fired when a navigation row or a palette page is chosen; the layout then follows its `href` (an in-app path with the app's router). A row without `href` is left to this handler. Event first.                      |
| `search-select`  | `(event: MouseEvent \| KeyboardEvent, value: string \| number)`    | Fired when a palette item from the `search` slot is chosen; `value` is that item's value. Event first.                                                                                                              |
| `account-select` | `(event: MouseEvent \| KeyboardEvent, value: string \| number)`    | Fired when an option of the `account-menu` slot is chosen, by click or by keyboard (`Enter` / `Space`), from the account row or avatar at the foot of the navigation; `value` is the option's `value`. Event first. |

## Slots

| Slot                | Scope                                           | Notes                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`           | —                                               | The page body, rendered inside the layout's `<main>`; a body whose root carries `data-layout-fill` fills a fixed-height, non-scrolling main.                                                                                                                                                                                                                                                                      |
| `actions`           | `{ compact: boolean, toggleTools: () => void }` | The app's header actions, after the search trigger, at the end of the header; render them icon-only while `compact`; `toggleTools` opens and closes the tools region (a notifications bell).                                                                                                                                                                                                                      |
| `header-leading`    | `{ compact: boolean }`                          | Content at the start of the header, before the breadcrumbs (an account or organization switcher).                                                                                                                                                                                                                                                                                                                 |
| `sidebar-header`    | `{ compact: boolean }`                          | Content in the rail under the wordmark, above the navigation (a full-width account or organization switcher); `compact` is true when the rail is the compact drawer (render nothing there to keep the switcher in `header-leading`). Rendered only when given; a region whose slot renders nothing (a false `v-if`) is a spacer of the page boundary.                                                             |
| `activity-panel`    | `{ id: string; compact: boolean }`              | With `activityBar`, the sidebar's body for a group that has no rows (an AI chat list); `id` is the selected group's `id`, `compact` is true in the compact drawer. A group with rows shows them instead.                                                                                                                                                                                                          |
| `sidebar-secondary` | `{ rail: boolean, compact: boolean }`           | Pinned content in the rail between the navigation and the account row (plan usage, announcements); it does not scroll with the navigation. `rail` is true while the rail is collapsed to its icon rail (swap the content for one compact control), `compact` when the rail is the compact drawer. Rendered only when given. The content is the app's: the layout only places it (the Sidebar's `secondary` slot). |
| `breadcrumbs`       | —                                               | An app-wide composed trail that replaces the one built from `breadcrumbs`; a page's `ConsoleLayout.Breadcrumb` replaces both; while compact, hidden below a 28rem header.                                                                                                                                                                                                                                         |
| `notifications`     | —                                               | Flash messages (`Alert`) above the page, kept in view while the page scrolls.                                                                                                                                                                                                                                                                                                                                     |
| `tools`             | —                                               | The tools region's body (a `HelpPanel` or the notifications list), opened with `v-model:tools-open`.                                                                                                                                                                                                                                                                                                              |
| `search`            | `{ query: string }`                             | Extra `Command.Group`s (recent resources, commands) listed before the navigation pages in the palette.                                                                                                                                                                                                                                                                                                            |
| `account-menu`      | —                                               | `DropdownMenu.Group`s of the account menu, opened from the account row or avatar at the foot of the navigation (never from the header); a chosen option is reported by `account-select`.                                                                                                                                                                                                                          |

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

## Accessibility (WCAG 2.1 AA)

- Landmarks: the rail is the `Sidebar` `<nav>` named by `ariaLabel`, and it holds the brand, the `sidebar-header` slot, the account footer and the resize handle, and with `activityBar` the icon bar is a second `<nav>` named `Sections` (`consoleLayout.activityBar`) that holds the brand link, the section buttons, the `sidebar-secondary` rail content, the sidebar toggle and the account menu, so nothing on the page sits outside a landmark (axe `region`, F12-KF-3); the header is `AppHeader` (`<header>`); the page body is inside the layout's single `<main>`. A page body must not render a second `<main>`.
- Route announcement: after a route path change (the same change that remounts the `<main>`), the layout focuses the first `h1` inside the `<main>` one animation frame after the new page renders, so it lands after a closing drawer or palette has returned focus to its trigger, and a screen reader announces the new page. A heading without a `tabindex` gets `tabindex="-1"`, and no `h1` in the `<main>` draws a focus ring, since a heading is not a control (`PageHeader`'s title already has both). When the new page renders its `h1` later (a loading state first), the layout waits for it with a `MutationObserver` on the `<main>` and focuses it as soon as it appears, unless focus moved in the meantime. It never moves focus on the first render, on a query or hash change, or when the page body already holds focus (a create page that focuses its first field in `onMounted`). Pages do not focus their own `h1` from `onMounted`. Tests: `console-layout.test.ts` › focus on route change.
- Skip link: the first `Tab` stop is the `SkipLink` `AppLayout` renders (`Skip to content`); it jumps past the rail and the header to the content region that holds the `<main>`.
- Keyboard map: `Tab` runs skip link → rail (wordmark, `sidebar-header`, navigation) → header → page; `⌘K` / `Ctrl K` opens the palette (owned by `Command`); on wide layouts `⌘B` / `Ctrl B` toggles the rail and writes `v-model:navigation-open` (the Sidebar's `shortcut`, off while compact and while typing in a field); in the palette `ArrowUp` / `ArrowDown` move, `Enter` chooses, `Escape` closes and returns focus. `?` (`Shift /`) opens the layout's one `ShortcutsDialog`, which lists every shortcut the current screen registers with `useShortcuts` (`@aziontech/ui/use-shortcuts`); the layout lists `⌘K` there (`consoleLayout.searchShortcut`) without binding it a second time (`Command` owns the key). The app does not mount a second `ShortcutsDialog` under the layout. Tests: `console-layout.test.ts` › shortcuts list. The rail keyboard map is `SidebarMenu`'s; the compact drawer closes on `Escape` and returns focus to the hamburger (`AppLayout`).
- Names: the compact hamburger (`Open navigation`), the brand link (`Azion home`), the rail account trigger (`Account menu`, an icon button) come from the locale catalog; the avatar carries the account name. The avatar trigger of the icon rail and of the activity bar is `AppHeaderAccount`, which owns its name: it shows the initials, so its name starts with them and the account name, then the label the layout passes (`JD, Jane Doe, Account menu`, from `consoleLayout.accountMenu`; the initials are the first letters of the first and last words of the name, as `Avatar` draws them) to meet WCAG 2.5.3 Label in Name (a speech user says what they see); with an account image it has no visible text and is named `Account menu`. The layout passes the label alone and never composes the name itself, or the initials and the name are read twice (F12-AR-3). The header shows no account.
- Account menu: choosing an option by pointer or keyboard emits `account-select`; the keyboard map inside the menu is `DropdownMenu`'s.
- Visible focus: every interactive part is an Azion UI control with its own ring; the brand link and the avatar button use `focus-visible:ring-2 focus-visible:ring-(--ring-color)`.
- Choosing a row in the compact drawer closes it, and so does any route change, so a link or a list in `sidebar-header` (a chat history) that navigates also closes the drawer and shows the page.
- A page's control crumb is the last item of the header's `Breadcrumb` list (while compact, the only items of a `Breadcrumb` list that holds just the controls); it carries its own accessible name (`aria-label` on `Select.Trigger`, e.g. `Switch environment`).
- Page help: `ConsoleLayout.ToolsTrigger` is a native `button` (a disclosure: `Enter` and `Space` toggle) with `aria-expanded` and, while open, `aria-controls` pointing at the tools region's body (`useId()`-based, stable in the server render). Its name is the visible `Info` or an `aria-label` that starts with it. Focus stays on the trigger when the region opens; the region's close button (`AppLayout`) and the trigger both close it. Tests: `console-layout.test.ts` › tools trigger.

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

## Performance

- Bundle budget: 97.3 KB gzip for the root `.vue` (`console-layout-root` in `.size-limit.json`, 97.95 KB for the compound `console-layout`; it pulls `AppLayout`, `Sidebar`, `SidebarMenu`, `AppHeader`, `Breadcrumb`, `SearchTrigger`, `Command`, `DropdownMenu`, `Avatar`, `Tooltip`) plus `ShortcutsDialog` (the `?` list) and a list-only `useShortcuts` entry, 0.44 KB for `./console-layout-breadcrumb`, and 4.7 KB for `./console-layout-tools-trigger` (it pulls `Button` and the locale lookup).
- Runtime budget: one `popstate` listener when no router is installed; one watcher on the route path that bumps the main's key; the active row is a computed match over the navigation leaves, and one post-flush watcher on it and on the rail element scrolls the row into view (one layout read per change); the page trail is a short list of registrations.
- Route focus: one post-flush watcher on the main's key, one `requestAnimationFrame` per route change, and, only while a new page has no `h1` yet, one `MutationObserver` on the `<main>`, disconnected when the heading appears, on the next route change and on unmount.
- Development warning: in development only, one `MutationObserver` on the `<main>` and a scan of its `SidebarMenu` links against the navigation tree; it is removed from production builds (0.02 KB measured in the root budget for the `<main>` ref).
- Heavy parts: none beyond the composed components; the palette content renders only while open (`Command`).

## Decisions and open questions

- **Page trail and fill mode (2026-11-12).** Platform detail pages need a crumb that is a control (an environment or version `Select`), and they had to put it in `App.vue`'s `breadcrumbs` slot, far from the page that owns it; workspace pages sized themselves with `calc(100dvh - var(--layout-header-height))`, which ignores the notifications region and breaks the moment the header changes. Decided: (1) a context-aware part, `ConsoleLayout.Breadcrumb`, rendered by the page, over a `useConsoleLayout()` method, a template part takes reactive props and a slot for the control, and it cleans up with the page by construction; it registers on mount, not in setup, because the server renders the header before the page body, so a setup-time registration could never reach the server markup either and mount keeps the server and the hydrated markup identical. The structure moves from monolithic to composition (`spec_version` 2; the compound `./console-layout` re-exports the root's types, and `./console-layout-root` is the standalone root). Consequence: an `App.vue` that renders only `<ConsoleLayout>` now imports `console-layout-root` (`azion-ui/prefer-tree-shakeable-root`, as for every compound). (2) Fill mode is a `data-layout-fill` marker on the page's root read by the main through `:has()`, not a prop bound per route or a composable call: it is pure CSS, so it is right in the server render, needs no wiring in `App.vue`, and ends with the page. `AppLayout` is unchanged: `ConsoleLayout` renders its trail in the header, not in `AppLayout`'s breadcrumbs row, so the main's `h-full` is exactly the content area under the header.
- **Optional page context (2026-11-12).** `contributing/rules/composables.md` has a context composable throw outside its provider. `useConsoleLayout` keeps that as its default, but takes `{ optional: true }` to return `null` instead: a console page body is also rendered alone (the block's docs preview, its test, the demo shell before the layout is wired) and must not crash there, and the home-dashboard empty variant had already reached for `try` / `catch` around the call. The exception is narrow and explicit at the call site: the bare call still fails loudly, and `ConsoleLayout.Breadcrumb` already does nothing outside a layout for the same reason. A separate `useConsoleLayoutOptional` export was rejected: one entry, one name, typed by overload (`{ optional: true }` returns `ConsoleLayoutContext | null`).
- **Page entrance on every route (2026-11-12).** The `<main>` played `animate-page-enter` once, on the first mount, because the page body changes inside a main that stays. Decided: key the `<main>` on the route path, the Vue idiom (`:key="$route.path"`) moved into the layout so no app has to remember it. The key is a counter bumped by a watcher on the path, not the path itself, so the no-router case (the path is read after mount) and a router's initial navigation from `/` do not remount the body the server rendered. Keyed on the path, not the full URL: a filter or a tab in the query must not replay the entrance or reset the page. Consequence: a `KeepAlive` around `RouterView` no longer keeps pages across routes; cache inside the page body instead. Restarting the CSS animation in place (the Web Animations API or a class toggle with a forced reflow) was rejected: a finished `page-enter` has no fill, so it is gone from `getAnimations()`, and a reflow toggle is timing code nothing can test without CSS.
- **Account selection, label in name and the active row in view (2026-11-14).** The console handled the account menu with `@click` plus `@keydown.enter` on each option, because the layout owns the `DropdownMenu` and did not forward its `select`; keyboard selection was lost otherwise. Decided: the layout re-emits it as `account-select` with `DropdownMenu`'s own `(event, value)` payload, as it does for the palette with `search-select`. The header avatar trigger was named `Account menu` while showing the initials (axe `label-content-name-mismatch`); its name now starts with the visible initials through an interpolated catalog message, rather than hiding the initials with `aria-hidden`, so a speech user can say what they see and a screen reader still hears whose menu it is. A low current row in a long rail rendered under the fade above the account footer; the layout now scrolls the rail's own scroller to it, computing the offset rather than calling `scrollIntoView`, which can also scroll the page and the frame.
- **The environment stays on phones (2026-11-17, owner decision AU5).** While compact the header hid the whole trail, the environment `Select` with it, so a phone user had to remember which environment they were editing (the round-2 audit's working-memory failure). Decided: the crumbs still collapse, but a page trail's control crumbs render in the compact header as a trail of their own (a `Breadcrumb` list holding only the controls, `__page-control`), after the hamburger and in place of the brand, which a 390 px header has no room for beside a control (the brand stays in the navigation drawer). The layout's `breadcrumbs` prop and slot, which hold no controls, stay hidden while compact. A page body that repeated its environment control under `md` because the header hid it drops the repeat.

- **Focus on route change and the one-crumb warning (2026-12-10, F12-CS-1, F12-CS-2).** The keyboard rule asks for focus on the page `h1` when a browse page opens, and its example was a per-page `onMounted`, which a shared page or a page an agent forgets never runs. Decided: the layout, which already keys the `<main>` on the route path, focuses the first `h1` of the new main after every path change: one place, no wiring per page. It waits one animation frame so a compact drawer or the palette, which return focus to their trigger a tick after they close, do not take it back, and it waits for a heading that renders after a loading state. It leaves focus alone when the page took it (a task page focusing its first field) and on the first render, where the browser already announces the document. Focusing the `<main>` instead was rejected: it reads the whole page body on some screen readers. A trail of one crumb is accepted silently by the breadcrumb, though a first-level page passes no trail; `ConsoleLayout.Breadcrumb` now warns in development, like the duplicate-destination audit, and stays silent when a control crumb follows the item.
- **Page help trigger (2026-11-23, in-product help standard, level D).** Agents hand-built page help as a boxed `IconButton` with a `?` opening a `Tooltip`, or wired `toggleTools` from the header into the page. Decided (HELP-B-1): a structural part, `ConsoleLayout.ToolsTrigger`, that the page renders after its title in `PageHeader`'s `meta` slot and that drives the layout's tools region through the context (`toolsOpen`, `openTools`, `closeTools`, `toggleTools`, `toolsId`), as Cloudscape's `Info` link opens its help panel. It is a `Trigger` because the tools region it opens has an open and closed state (`v-model:tools-open`, `data-state` on the trigger). It reuses `Button` `variant="link"` rather than `Link`, because it acts on the page and is not a navigation. The click is emitted before the toggle so one handler can swap the `HelpPanel` topic, and `preventDefault()` lets a page that switches topics keep the region open. Attached to the compound (it composes only `Button`, no overlay or input), with its own flat export.
- **Tabs with their own route keep the page (2026-12-07, owner decision NAV-2).** A resource's Settings tab lived at its own route (`/resources/:id/edit`) beside the detail route, each rendering the tab bar, so every switch to or from Settings remounted the `<main>` and the tabs played the page entrance with the content. Decided: such tabs are the child routes of one nested route whose component renders the trail, the heading and `PageTabs` once and animates only its own `RouterView`; the layout keeps the `<main>` while the route moves between those children with the same params. The page is found as the record one level under the record whose component renders the layout, compared by component, so a shell route (`/app`) is never taken for the page. A route meta flag was rejected: nesting is the router's own way to say that a part of the screen stays.
- **Activity bar (2026-12-09, owner decision NAV-AB-1).** A collapsed icon rail hid every row without an icon and a drill level (Settings) lost its place, so a console with many products could not stay collapsed. Decided, with the anatomy of an app shell that pairs an icon rail with an inner sidebar: `activityBar` splits the navigation into two bars. The icon bar never collapses and holds the symbol on top, one button per navigation group and the account menu at its foot; the sidebar sits under the header, lists the open group's rows with icon and label and is the only part that collapses, with the icon rail's motion (width and fade), never the off-canvas slide or its hover affordance; the collapse, its drag and its motion belong to `Sidebar` (`collapsible="column"`, SB-CS-6), not to a wrapper here. With the brand and the account out of it, the sidebar's foot is free for `sidebar-secondary` (plan usage). No hover menus; the group's name is the heading of its rows, never a title row above the sidebar. A group with no rows (AI) renders the `activity-panel` slot. Opt-in, so the plain rail stays the default.
- **The account lives at the foot of the navigation (2026-12-09, owner decision SHELL-AC-1).** The header showed the account avatar while the rail footer (and, with the activity bar, the foot of the icon bar) showed it again, so the identity was drawn twice and the header lost width to it. Decided: the account has one place in the console, the foot of the navigation, and the header renders no avatar. The icon bar never collapses and the compact drawer carries the account with it, so the user stays visible at every width. The account returns to a top bar only where the navigation is gone, in the creation shell's bar (`top-bar/top-bar-creation`). Tests: `console-layout.test.ts` › keeps the account out of the header.
- **The icon bar's foot holds items, not cards (2026-12-11, owner decision NAV-AB-4).** Plan usage drew a card at the sidebar's foot, and the bar's toggle was a ghost `IconButton` beside the group buttons. Decided: with `activityBar`, `sidebar-secondary` renders in the icon bar at every state (`rail: true`), so an app puts an icon item there (Plan usage: a `HoverCard` with the limits on hover, the usage page on click) and keeps the sidebar's foot for what needs the width (`rail: false`); the sidebar's region is dropped when that render is empty. The toggle is the same 32px button as the groups'. Tests: `console-layout.test.ts` › renders sidebar-secondary in the icon bar while the sidebar is open.
- **Settings leaves the product level (2026-12-11, owner decision NAV-AB-3).** Settings sat in the icon bar's list among the product groups (Build, Secure, Observe), as if it were one more product. Decided, as VS Code and Google Cloud place their settings: a group marked `pinned` leaves the list and its button sits at the foot of the icon bar, above the toggle and the account, so the list holds only the products. It is the same button, with the same selection and sidebar. Tests: `console-layout.test.ts` › pins a pinned group to the foot of the bar.
- **The activity sidebar reaches the top (2026-12-10, owner decision NAV-AB-2).** Under the header, the sidebar pushed the trail away from the content's edge and the header ran over two columns it did not label. Decided, with the shape of Google Cloud's console: the sidebar moves into `AppLayout`'s `navigation` region beside the icon bar, at the layout's full height, and the header spans only the content, so the breadcrumbs (and an app's workspace switcher in `header-leading`) start on the content's edge. The rows keep the group's name as their heading, with no title row above them, and a group can hold labelled `groups`, so one button (Settings) opens several groups (Account, Organization) instead of a button per group or rows that expand in place. The plain rail lists those `groups` in the group's place. This replaces the part of NAV-AB-1 that put the sidebar under the header.

## Examples

- Default: the layout with console navigation (a drill level and a preview badge), breadcrumbs, header actions, the account menu with an `account-select` handler and a list page body.
- Page opens search: a page body that opens the shared palette with `useConsoleLayout().openSearch()` from its own button.
- Navigation open: `v-model:navigation-open` driven by a `Collapse sidebar` / `Expand sidebar` command in the palette's `search` slot.
- Page breadcrumbs: a detail page body that sets its own trail with `ConsoleLayout.Breadcrumb`, ending on an environment `Select` (`variant="ghost"`, `size="small"`).
- Fill page: a workspace page body whose root carries `data-layout-fill`: the main stops scrolling and the body's own panes scroll.
- Sidebar header: an account switcher in `sidebar-header` under the wordmark, moved to `header-leading` while compact.
- Help info: a page whose `PageHeader` carries `ConsoleLayout.ToolsTrigger` in `meta`, opening a `HelpPanel` topic in the `tools` slot.
- Sidebar secondary: `navigation-collapsible="icon"` with a usage card in `sidebar-secondary`, swapped for one button in the icon rail.
- Activity bar: `activity-bar` with one group per product area and an AI group whose `activity-panel` renders an empty chat list; the icon bar holds the symbol, the groups, the toggle and the account, and stays while the full-height sidebar beside it collapses.

The second example is justified: opening the layout's palette from a page body is the integration the page needs and the only way to show the composable. The third is justified: the rail's bound state is behaviour no other example shows, and the palette command is how the console offered it. The fourth is justified: a page-owned trail with a control crumb is the sub-component's whole reason to exist. The fifth is justified: the fill mode only shows with a body that pins its own panes. The sixth is justified: the rail header region only shows with content in it, and the switcher's move to the header while compact is the pattern the slot exists for. The seventh is justified: the page help trigger only shows with a tools region and a help topic to open. The eighth is justified: the icon rail and the pinned rail region only show with the option set and content in the slot, and the `{ rail }` swap is the pattern the slot exists for. The ninth is justified: the activity bar is an opt-in layout of the navigation that no other example renders, and its two bars and slot panel only show with it set.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: draft`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
