# The console shell

`ConsoleLayout` is the chrome of every page the reader **browses**: how to compose it once, what
each prop and slot takes, how the rail collapses and where the account shows. It is a reference file
of [Navigation](../SKILL.md); read it when you wire `App.vue`, the navigation data or a header.

## Compose it once

The persistent console shell is one Azion UI component: `ConsoleLayout`
(`@aziontech/ui/console-layout`), plus `useConsoleLayout` (`@aziontech/ui/use-console-layout`)
for a page that opens its search palette. It already composes `AppLayout`, `Sidebar`, `SidebarMenu`,
`AppHeader`, `Breadcrumb`, `SearchTrigger` and `Command`, so you never assemble those into a shell
of your own.

Start it from the `shell/shell-console` block (`npx @aziontech/ui add shell/shell-console`, or
`get_block`; states `ListPage`, `DetailPage`, `Notifications`, `AccountSwitch`), which brings the
real console navigation. `add` prints the path it wrote. Keep the copy there and as it is
(`npx @aziontech/ui check --strict` fails a moved or edited copy): render it once from `App.vue`, or
from one parent route component, pass your navigation and account through its props, and put
`<RouterView />` in its default slot. The sample below composes the component directly, which is the
same wiring; the component's page in the Azion UI MCP lists every prop, slot and event.

For pages the user **browses**. The layout renders the navigation rail (brand on top, the grouped
console navigation, the account at its foot), one header (breadcrumbs, search, your actions; no
account), the ⌘K `Command` palette and the single `<main>`. Compose it **once**, in `App.vue`, around
`RouterView`, or in one parent route component whose children are the console routes (the
`create --template app` starter's `console-shell-page.vue` on `/app`, so sign-in renders without it);
every route renders only its page body through the default slot.

The rail has one more region, between the navigation and the account: the `sidebar-secondary` slot
(`{ rail, compact }`). It is for what the console says about the account itself, such as plan usage
or product news; the layout only places it, and the content is yours (the `shell/shell-console`
block shows a limits card and a news card there). Render a compact form when `rail` is true (the
navigation is collapsed to icons, `navigation-collapsible="icon"`); never put navigation there.

```vue App.vue
<!-- App.vue — the console chrome, composed once. Focused create routes
     (meta.shell === 'focused') render outside it, with no rail. -->
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout, { type BreadcrumbItemData } from '@aziontech/ui/console-layout'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'
  import { RouterView, useRoute } from 'vue-router'

  import { account, navigation } from './navigation'

  const route = useRoute()
  const focused = computed(() => route.meta.shell === 'focused')
  const breadcrumbs = computed(() => (route.meta.breadcrumbs ?? []) as BreadcrumbItemData[])
</script>

<template>
  <RouterView v-if="focused" />
  <ConsoleLayout
    v-else
    :navigation="navigation"
    :breadcrumbs="breadcrumbs"
    :account="account"
  >
    <template #actions="{ compact }">
      <Tooltip
        v-if="compact"
        content="Create"
        side="bottom"
      >
        <IconButton
          icon="az az-circle-plus"
          variant="primary"
          size="medium"
          aria-label="Create"
        />
      </Tooltip>
      <Button
        v-else
        label="Create"
        variant="primary"
        size="medium"
        icon="az az-circle-plus"
      />
    </template>

    <template #account-menu>
      <DropdownMenu.Group>
        <DropdownMenu.Item
          value="settings"
          label="Account settings"
        />
        <DropdownMenu.Item
          value="logout"
          label="Log out"
        />
      </DropdownMenu.Group>
    </template>

    <RouterView />
  </ConsoleLayout>
</template>
```

The navigation is **data**, kept in one file the rail and the palette both read:

```ts navigation.ts
// navigation.ts
import type { ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout'

export const navigation: ConsoleLayoutNavGroup[] = [
  { items: [{ id: 'home', label: 'Home', icon: 'az az-home', href: '/' }] },
  {
    label: 'Build',
    items: [
      {
        id: 'applications',
        label: 'Applications',
        icon: 'az az-applications',
        href: '/applications'
      },
      { id: 'functions', label: 'Functions', icon: 'az az-functions', href: '/functions' }
    ]
  },
  {
    label: 'More',
    items: [
      {
        id: 'settings',
        label: 'Settings',
        icon: 'az az-settings',
        type: 'drill',
        groups: [
          {
            label: 'Settings',
            items: [{ id: 'settings-general', label: 'General', href: '/settings' }]
          }
        ]
      }
    ]
  }
]

export const account = { name: 'Jane Doe', email: 'jane.doe@example.com' }
```

A browse page then renders **only its body**: no shell import, no `<main>`, no header:

```vue applications-view.vue
<!-- views/applications-view.vue — a page body in ConsoleLayout's default slot -->
<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-w-0 flex-col">
      <PageHeader
        size="medium"
        title="Applications"
        description="Build, deploy, and manage your applications."
      />
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <!-- the page's bands -->
      </section>
    </div>
  </div>
</template>
```

What each part of the layout takes:

- **`navigation`**: groups of rows `{ id, label, icon, href }`. An in-app `href` (`/workloads`) is
  followed with the app's router, a named route becomes one through `router.resolve(...).href`, an
  external URL loads normally. `type: 'drill'` with `groups` opens level 2 in place (Settings): use it
  for a product with more than 3 resources, list 3 or fewer right on level 1, and never nest a third
  level ([Navigation levels and breadcrumbs](navigation-levels.md)); `tagValue` adds a badge
  (`Preview`). Never `to`, `path` or `route` on a row (lint `azion-ui/prefer-href-in-menu-node`).
  Leave `active-key` empty: the active row follows the route.
- **`breadcrumbs`**: the trail, `{ label, href? }[]`, derived from the route meta; empty on a
  first-level page ([Navigation levels and breadcrumbs](navigation-levels.md)). On a compact layout it
  hides only when the header is narrower than 28rem. The `breadcrumbs` slot replaces the trail
  app-wide; a page that ends its trail on a control (an environment `Select`) renders
  `ConsoleLayout.Breadcrumb` instead.
- **`account`** + the **`account-menu`** slot: the signed-in user, `{ name, email?, src? }`, shown at
  the foot of the rail (the foot of the icon bar with `activity-bar`), never in the header; the slot
  holds the menu's `DropdownMenu.Group`s (identity, account settings, the theme, log out).
- **`actions`** slot: the app's own header actions (`Create`, `Agent`), icon-only with a `Tooltip`
  while its `compact` is true. Page actions never go here; they belong to the page's `PageHeader` or
  tab row.
- **`header-leading`** (an account switcher), **`notifications`** (flash `Alert`s above the page) and
  **`tools`** (help or the notifications list, opened with `v-model:tools-open` or the `actions`
  slot's `toggleTools`).
- **`search`** slot + **`search-select`**: extra `Command.Group`s (recents, actions) listed before the
  navigation pages the palette already holds. A page opens the same palette with
  `useConsoleLayout().openSearch()`:

```ts applications-view.vue
import { useConsoleLayout } from '@aziontech/ui/use-console-layout'

const { openSearch } = useConsoleLayout()
```

- A page body that also renders on its own (a block preview, a docs example, a test) calls
  `useConsoleLayout({ optional: true })`: it returns `null` outside a layout, so guard the call
  (`layout?.openSearch()`). The bare call throws outside a layout; never wrap it in `try` / `catch`.

- The rail is the way out: the user moves laterally to any other module. It is never removed on a
  browse page; it only collapses (below) or moves into a drawer when the layout is narrow.

## Every browse header carries search (`SearchTrigger`, ⌘K / Ctrl K)

`ConsoleLayout`'s header already puts `SearchTrigger` first in its end cluster, wired to the ⌘K /
Ctrl K `Command` palette that lists every navigation page; it shows the field on a wide header and the
magnifier on a narrow one. Add what the palette should also offer through the `search` slot. Never add
a second `SearchTrigger`, a second `Command` or a ⌘K binding of your own. `SiteLayout` and `DocLayout`
carry the same search. The focused creation shell has no search: it stays on the task. Any header you
do compose yourself follows rule `azion-ui-header-search` (lint `azion-ui/require-header-search`).

## A language switch in a header is the compact `LanguageSelect`

When a header, a toolbar or a footer offers a language switch, it is
`<LanguageSelect v-model="locale" variant="ghost" />` (`@aziontech/ui/language-select`): a round flag
and the language tag (`EN`, `PT-BR`), no border until hover, bound to the `locale` your
`ConfigProvider` reads. Never a field-sized `Select`, a globe `Select` or a `ToggleGroup` of codes: a
field outline next to the header's outlined buttons draws two border colours in one row. A language
setting on an account page is the full field (the default `variant`) in a `SettingsRow`. Add a switch
only where the product offers more than one language; the console header and the focused creation
shell carry none.

## The rail collapses; it never disappears

1. **Collapse.** The rail carries its own collapse control (and an edge affordance): collapsed, it is
   the `Sidebar`'s narrow rail of icons. With `activity-bar` the icon bar always stays and only the
   sidebar beside it hides: the layout draws that button at the start of the header, before the
   breadcrumbs, so an app never adds one. Bind `v-model:navigation-open` when the state must survive
   a reload (persist it in the app) or be driven from elsewhere: a `Collapse sidebar` /
   `Expand sidebar` command in the `search` slot.
2. **Compact.** Below 768 px of the layout's own width the rail moves into a drawer opened from the
   header's menu button; choosing a row closes it, `Escape` closes it and returns focus. The brand
   joins the breadcrumbs in the header, and the breadcrumbs hide only when the header is narrower
   than 28rem. A control that ends a page's trail (an environment `Select`) stays, in place of the
   brand.
3. **The user stays visible** in every state, at the foot of the navigation: with `activity-bar` the
   icon bar never collapses, so its account avatar stays while the sidebar is closed; in the compact
   drawer the account travels with the navigation.

## The account shows in one place

**Both shells keep the signed-in user visible, each in one place.** The account belongs to the
navigation: in the console shell it sits at the foot of the navigation and the header never shows it.
A focused flow drops the navigation, so that is the one case where the account moves up into the top
bar, at its end, and it moves back to the navigation when the flow returns to the console. A user who
is mid-create must still see they're signed in and reach their account; a header with no identity
reads as "logged out" and breaks trust.

- **Persistent shell:** `ConsoleLayout` shows the user once, from `account`: at the foot of the
  navigation (the account avatar at the foot of the icon bar with `activity-bar`, the
  account row at the rail's foot without it), opening your `account-menu`. Its header renders no
  avatar, and you never add one through `actions` or `header-leading` (an organization switcher there
  is a different control: it picks the workspace, not the person).
- **Never both.** The account is never in the console header and at the foot of the navigation at
  once, and never in a top bar while a navigation is on screen.
- **Focused shell:** the avatar at the end of the bar ([The focused creation shell](creation-shell.md)).

**An avatar button's name starts with the initials it draws** (WCAG 2.5.3, Label in Name). A
speech user says what they see, so a button that shows `JD` is named `JD, Jane Doe, Account menu`,
never only `Account menu`; with a photo, which draws no text, `Account menu` is enough.
`ConsoleLayout` and `AppHeader` already name their account buttons this way; an avatar button you
compose yourself does the same.
