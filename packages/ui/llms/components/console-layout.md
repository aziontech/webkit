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

> The console chrome, composed once in the app: `AppLayout` with the navigation rail (`Sidebar` + `SidebarMenu`, the brand on top and the account at the foot), the global header (breadcrumbs, `SearchTrigger` and the app's own actions; never the account, which lives only at the foot of the navigation) and the `Command` search palette wired to the trigger and to ⌘K / Ctrl K.

- Import (dot notation): `import ConsoleLayout from '@aziontech/ui/console-layout'`
- Root only (tree-shakeable): `import ConsoleLayoutRoot from '@aziontech/ui/console-layout-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [console-layout.json](console-layout.json)

How it works, in full: [console-layout/api.md](console-layout/api.md#overview).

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

A page opens its help topic from the `Info` link after its title; the app's `tools` slot holds the `HelpPanel`:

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

## When to use

- Use ConsoleLayout once at the app root of the Azion console; every page is its body.
- Every signed-in console page: put one `ConsoleLayout` in the app's root (around `RouterView`) and render each page block as its default slot.
- A product area that needs the console navigation, breadcrumbs, the ⌘K palette and the account menu without hand-composing `AppLayout`, `Sidebar`, `SidebarMenu`, `AppHeader`, `SearchTrigger` and `Command`.

## When not to use

- A focused flow with no navigation rail (a creation wizard, sign-in): render the page on its own or with the flow's own header.
- Public marketing pages: `SiteLayout`. Documentation: `DocLayout`.
- When the page needs the split panel: compose `AppLayout` directly; `ConsoleLayout` covers the navigation, header, notifications, tools and content regions.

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

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `navigationExpanded` is now `navigationOpen`.
- Slot `#header-start` is now `#header-leading`.
- `activeId` is now `activeKey`.

## Related

- `AppLayout`: the frame this layout fills; it owns the compact drawers and the scrolling content region.
- `Sidebar`, `SidebarMenu`: the rail and the data-driven navigation tree (`navigation` is mapped onto `SidebarMenu` groups).
- `SearchTrigger`, `Command`: the header search and the palette it opens; the palette lists every navigation page.
- `Breadcrumb`: the header trail (`breadcrumbs`), given the free width of the header start so it shows whole whenever it fits and `Breadcrumb` folds it only when it does not; while compact it stays from a 28rem header up, or only a page's control crumbs when the page has them.
- `shell/shell-console`: the block that shows this layout with sample console navigation.

## API

Props, events and slots, with their types and defaults: [console-layout/api.md](console-layout/api.md).

- Props: `navigation`, `activeKey`, `breadcrumbs`, `home`, `account`, `ariaLabel`, `searchPlaceholder`, `toolsLabel`, `activityBar`, `navigationCollapsible`, `searchOpen`, `toolsOpen`, `navigationOpen`, `activityKey`
- Events: `navigate`, `search-select`, `account-select`
- Slots: `default`, `actions`, `header-leading`, `sidebar-header`, `activity-panel`, `sidebar-secondary`, `breadcrumbs`, `notifications`, `tools`, `search`, `account-menu`

### Parts

- `ConsoleLayout.Breadcrumb`: `@aziontech/ui/console-layout-breadcrumb`
- `ConsoleLayout.ToolsTrigger`: `@aziontech/ui/console-layout-tools-trigger`

## v-model

In full on the API page: [console-layout/api.md](console-layout/api.md#v-model).

## States

In full on the API page: [console-layout/api.md](console-layout/api.md#states).

## Accessibility

- Landmarks: the rail is the `Sidebar` `<nav>` named by `ariaLabel`, and it holds the brand, the `sidebar-header` slot, the account footer and the resize handle, and with `activityBar` the icon bar is a second `<nav>` named `Sections` (`consoleLayout.activityBar`) that holds the brand link, the section buttons, the `sidebar-secondary` rail content, the sidebar toggle and the account menu, so nothing on the page sits outside a landmark (axe `region`); the header is `AppHeader` (`<header>`); the page body is inside the layout's single `<main>`. A page body must not render a second `<main>`.
- Route announcement: after a route path change (the same change that remounts the `<main>`), the layout focuses the first `h1` inside the `<main>` one animation frame after the new page renders, so it lands after a closing drawer or palette has returned focus to its trigger, and a screen reader announces the new page. A heading without a `tabindex` gets `tabindex="-1"`, and no `h1` in the `<main>` draws a focus ring, since a heading is not a control (`PageHeader`'s title already has both). When the new page renders its `h1` later (a loading state first), the layout waits for it with a `MutationObserver` on the `<main>` and focuses it as soon as it appears, unless focus moved in the meantime. It never moves focus on the first render, on a query or hash change, or when the page body already holds focus (a create page that focuses its first field in `onMounted`). Pages do not focus their own `h1` from `onMounted`.
- Skip link: the first `Tab` stop is the `SkipLink` `AppLayout` renders (`Skip to content`); it jumps past the rail and the header to the content region that holds the `<main>`.
- Keyboard map: `Tab` runs skip link: rail (wordmark, `sidebar-header`, navigation): header: page; `⌘K` / `Ctrl K` opens the palette (owned by `Command`); on wide layouts `⌘B` / `Ctrl B` toggles the rail and writes `v-model:navigation-open` (the Sidebar's `shortcut`, off while compact and while typing in a field); in the palette `ArrowUp` / `ArrowDown` move, `Enter` chooses, `Escape` closes and returns focus. `?` (`Shift /`) opens the layout's one `ShortcutsDialog`, which lists every shortcut the current screen registers with `useShortcuts` (`@aziontech/ui/use-shortcuts`); the layout lists `⌘K` there (`consoleLayout.searchShortcut`) without binding it a second time (`Command` owns the key). The app does not mount a second `ShortcutsDialog` under the layout. The rail keyboard map is `SidebarMenu`'s; the compact drawer closes on `Escape` and returns focus to the hamburger (`AppLayout`).
- Names: the compact hamburger (`Open navigation`), the brand link (`Azion home`), the rail account trigger (`Account menu`, an icon button) come from the locale catalog; the avatar carries the account name. The avatar trigger of the icon rail and of the activity bar is `AppHeaderAccount`, which owns its name: it shows the initials, so its name starts with them and the account name, then the label the layout passes (`JD, Jane Doe, Account menu`, from `consoleLayout.accountMenu`; the initials are the first letters of the first and last words of the name, as `Avatar` draws them) to meet WCAG 2.5.3 Label in Name (a speech user says what they see); with an account image it has no visible text and is named `Account menu`. The layout passes the label alone and never composes the name itself, or the initials and the name are read twice. The header shows no account.
- Account menu: choosing an option by pointer or keyboard emits `account-select`; the keyboard map inside the menu is `DropdownMenu`'s.
- Choosing a row in the compact drawer closes it, and so does any route change, so a link or a list in `sidebar-header` (a chat history) that navigates also closes the drawer and shows the page.
- A page's control crumb is the last item of the header's `Breadcrumb` list (while compact, the only items of a `Breadcrumb` list that holds just the controls); it carries its own accessible name (`aria-label` on `Select.Trigger`, e.g. `Switch environment`).
- Page help: `ConsoleLayout.ToolsTrigger` is a native `button` (a disclosure: `Enter` and `Space` toggle) with `aria-expanded` and, while open, `aria-controls` pointing at the tools region's body (`useId`-based, stable in the server render). Its name is the visible `Info` or an `aria-label` that starts with it. Focus stays on the trigger when the region opens; the region's close button (`AppLayout`) and the trigger both close it.

## Right-to-left

In full on the API page: [console-layout/api.md](console-layout/api.md#right-to-left).

## Responsive

In full on the API page: [console-layout/api.md](console-layout/api.md#responsive).

## Internationalization

In full on the API page: [console-layout/api.md](console-layout/api.md#internationalization).

## Examples

9 examples: Default, Page breadcrumbs, Sidebar header, Fill page, Sidebar secondary, Activity bar, Page opens search, Navigation open, Help info. Each one with its summary and code: [console-layout/examples.md](console-layout/examples.md).
