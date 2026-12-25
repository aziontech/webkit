---
name: azion-ui-navigation
description: Two navigation shells for UI on @aziontech/ui — the persistent console shell is `ConsoleLayout` (@aziontech/ui/console-layout), composed ONCE in App.vue around RouterView (navigation rail from `navigation` data with an href per row, header breadcrumbs, the ⌘K search palette, the account and its menu, the `actions` slot, `useConsoleLayout().openSearch()` from a page), and every browse page is only a body in its default slot with no `<main>` or chrome of its own; the focused creation shell (no rail, one AppHeader with back + brand + breadcrumb + avatar — the `top-bar/top-bar-creation` block every create block carries) heads create flows (`create/*`: a new resource, an import, deploying a template) routed outside the layout; editing a resource and a resource's deploy progress are page bodies inside it. A page picks exactly ONE shell, renders exactly ONE AppHeader, and the signed-in user stays visible in both. Also fixes the page body inside the console: `layout-boundary` + a column class, a first-level list opening on its PageHeader (the create action primary, medium like every heading action) over one band of controls and a flush borderless Card table, tabbed detail pages opening flush on PageTabs with the primary button on the TAB ROW (medium), each tab a child of one nested route so only the content below the tabs changes, and the breadcrumb levels — no trail at first level, `module › resource name` at second level, never a tab. Fixes the navigation levels too: page navigation lives in the rail, two levels at most (a product's resources on level 1 when it has 3 or fewer, a drill level when it has more), a page has only its PageTabs (at most 7) and no in-page menu, a destination offered once per screen, no rail row that routes into a resource, and active rows that agree with the route. Fixes where drawers sit in that path: a drawer opens only over the screen that owns its item (a tab of a resource), never as the first surface of a product or resource — Configure, Settings and Edit navigate to the resource's page — and the stack is one `large` drawer plus at most one `medium` nested drawer, never a third.
status: active
last_updated: 2026-12-21
scope: general
enforced_by: [azion-ui-navigation-levels, azion-ui-accessibility, azion-ui-prefer-over-custom, ui-verify]
---

# Skill: azion-ui-navigation

## In short

- Two shells: the console layout for browsing, a focused shell for a create flow. The signed-in
  user is always visible in both.
- The rail navigates; a page adds only tabs as its second level.
- A drawer opens from inside a screen, never as the way into a resource.
- Breadcrumbs carry first-level and resource navigation.
- Every link takes `href` plus `@navigate`, so Vue Router and a plain anchor both work.

## Purpose

Every screen in a console lives in one of **two** navigation shells, and picking the wrong one, or
worse, blending them, is where a prototype stops feeling like one product. A browse page with no way
back to the rest of the console strands the user; a focused create flow that keeps the full sidebar
lets the user wander off mid-task and lose their work. This pattern fixes which shell a page uses, how
each is composed on `@aziontech/ui`, and the one invariant they share: **the signed-in user is
always visible.** It is the layout-shell companion to [Forms](../azion-ui-form/SKILL.md) (what goes _inside_ a focused
flow) and `azion-ui-ux-heuristics` (states + feedback).

## How to use

- `/azion-ui-navigation`
  Apply the shell rules below to any page or flow you build in this conversation.
- `/azion-ui-navigation <file>`
  Review the file against the rules and output, per gap:
  - the exact line / element (quoted),
  - which rule it breaks (1 short sentence),
  - the concrete fix, naming the shell or Azion UI primitive to use.

## When to invoke

- Starting a new page and deciding how it sits in the app (a hub page vs a create flow).
- The user asks "which header goes here", "should this have a sidebar", "how do I get back", "the user
  disappeared on the create screen".
- Reviewing a screen for whether it uses the right shell and shows exactly one header.

## How to find the components

Never guess an import path, and never copy one from another repo or sample app: files move. Resolve
every Azion UI primitive the same way:

- Ask the **Azion UI MCP**: `suggest_component` in plain words ("console layout", "breadcrumb", "page tabs").
- Or read **`node_modules/@aziontech/ui/catalog.json`**: every key under `imports` is a real
  published subpath. If a subpath is not a key there, it does not exist.

**The persistent console shell is one Azion UI component:** `ConsoleLayout`
(`@aziontech/ui/console-layout`), plus `useConsoleLayout` (`@aziontech/ui/use-console-layout`)
for a page that opens its search palette. It already composes `AppLayout`, `Sidebar`, `SidebarMenu`,
`AppHeader`, `Breadcrumb`, `SearchTrigger` and `Command`, so you never assemble those into a shell
of your own. Start it from the `shell/shell-console` block (`npx @aziontech/ui add shell/shell-console`, or
`get_block`): the block is your `App.vue`, with the real console navigation. `add` copies it into
your views folder and prints the path it wrote (`src/views/console.vue`); make that file your
`src/App.vue` instead of adding it as a route.

**The focused creation shell is a block, not a component:** `top-bar/top-bar-creation`
(`npx @aziontech/ui view top-bar/top-bar-creation`), built from `app-header`, `icon-button`,
`brand`, `breadcrumb` and `avatar`. Every `create/*` block already renders it above its own
`<main>`.

The page bodies use `page-header`, `page-tabs`, `tabs`, `card`, `table`: all resolved the same way.
For spacing / color / typography use the **@aziontech/theme tokens (the Azion UI MCP lists them)** and
the `layout-*` utilities ([Page layout](../azion-ui-layout/SKILL.md)): never raw px.

## The two shells

A page picks **exactly one**. The choice is not stylistic: it follows from what the page is _for_.

|                      | **Persistent console shell**                                                                                                    | **Focused creation shell**                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| What it is           | `ConsoleLayout`, composed **once** in `App.vue` around `RouterView` or in one parent route                                      | The `top-bar/top-bar-creation` bar: one `AppHeader` (back + brand + breadcrumb + avatar), no rail          |
| Use for              | Hubs, lists, dashboards, settings — anywhere the user _browses_ and moves laterally                                             | Create / import / deploy a template / wizard — a single task with a start and an end                       |
| Rail                 | **Yes** — the layout's navigation rail, built from your `navigation` data                                                       | **No** — removed so the task is the only focus                                                             |
| Header               | The layout's: `breadcrumbs`, `SearchTrigger` (⌘K palette), your `actions` slot; **no account**                                  | `AppHeader`: back button + Azion brand + breadcrumb + account avatar                                       |
| Way out              | Lateral — pick any other module from the rail or the ⌘K palette                                                                 | Linear — the **back** button (and breadcrumb) returns to where the flow started                            |
| Signed-in user       | **Only** the foot of the navigation (icon bar or rail footer, opening `account-menu`), from `account`; never the header         | Header avatar (end of the bar)                                                                             |
| Where the page lives | In the layout's default slot: the page is **only its body** (no `<main>`, no chrome)                                            | A route rendered **outside** `ConsoleLayout`; the flow is a whole screen and owns its bar and its `<main>` |
| Typical pages        | dashboards, list / index pages, settings hubs, resource-detail pages, edit and settings pages, version editors, deploy progress | create forms, imports, deploying a template, multi-step create wizards (`create/*`)                        |

### Shell 1 — persistent console: `ConsoleLayout`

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
  external URL loads normally. `type: 'drill'` with `groups` opens level 2 in place (Settings): use it for a product with more than
  3 resources, list 3 or fewer right on level 1, and never nest a third level (see "Navigation levels");
  `tagValue` adds a badge (`Preview`). Never `to`, `path` or `route` on a row (lint
  `azion-ui/prefer-href-in-menu-node`). Leave `active-key` empty: the active row follows the route.
- **`breadcrumbs`**: the trail, `{ label, href? }[]`, derived from the route meta; empty on a
  first-level page (see "Breadcrumb" below). Hidden while compact. The `breadcrumbs` slot replaces it
  only when a crumb is a control (an environment `Select`).
- **`account`** + the **`account-menu`** slot: the signed-in user, `{ name, email?, src? }`, shown at
  the foot of the rail (the foot of the icon bar with `activity-bar`), never in the header; the slot
  holds the menu's `DropdownMenu.Group`s
  (identity, account settings, the theme, log out).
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

#### Every browse header carries search (`SearchTrigger`, ⌘K / Ctrl K)

`ConsoleLayout`'s header already puts `SearchTrigger` first in its end cluster, wired to the ⌘K /
Ctrl K `Command` palette that lists every navigation page; it shows the field on a wide header and the
magnifier on a narrow one. Add what the palette should also offer through the `search` slot. Never add
a second `SearchTrigger`, a second `Command` or a ⌘K binding of your own. `SiteLayout` and `DocLayout`
carry the same search. The focused creation shell has no search: it stays on the task. Any header you
do compose yourself follows rule `azion-ui-header-search` (lint `azion-ui/require-header-search`).

#### A language switch in a header is the compact `LanguageSelect`

When a header, a toolbar or a footer offers a language switch, it is
`<LanguageSelect v-model="locale" variant="ghost" />` (`@aziontech/ui/language-select`): a round
flag and the language tag (`EN`, `PT-BR`), no border until hover, bound to the `locale` your `ConfigProvider`
reads. Never a field-sized `Select`, a globe `Select` or a `ToggleGroup` of codes: a field outline
next to the header's outlined buttons draws two border colours in one row. A language setting on an
account page is the full field (the default `variant`) in a `SettingsRow`. Add a switch only where
the product offers more than one language; the console header and the focused creation shell carry
none.

#### The rail collapses; it never disappears

1. **Collapse.** The rail carries its own collapse control (and an edge affordance): collapsed, it is
   the `Sidebar`'s narrow rail of icons. With `activity-bar` the icon bar always stays and only the
   sidebar beside it hides: the layout draws that button at the start of the header, before the
   breadcrumbs, so an app never adds one. Bind `v-model:navigation-open` when the state must survive
   a reload (persist it in the app) or be driven from elsewhere: a `Collapse sidebar` /
   `Expand sidebar` command in the `search` slot.
2. **Compact.** Below 768 px of the layout's own width the rail moves into a drawer opened from the
   header's menu button; choosing a row closes it, `Escape` closes it and returns focus. The header
   then shows the brand instead of the breadcrumbs.
3. **The user stays visible** in every state, at the foot of the navigation: with `activity-bar` the
   icon bar never collapses, so its account avatar stays while the sidebar is closed; in the compact
   drawer the account travels with the navigation.

- The breadcrumb and an in-page `PageHeader` are **different roles**: the crumb is top chrome that
  says _where you are_ once you are below a module; the `PageHeader` is the page's own title +
  description + actions.
- **Two breadcrumbs on one page take two names.** A page whose body draws its own trail (the
  path of `view/view-file-browser` under the header's trail) names that one for what it walks
  (`aria-label="Folder path"`), so a screen reader's landmark list reads two navigations, not two
  called Breadcrumb.

### Shell 2 — focused creation: the `top-bar/top-bar-creation` bar

For a **single task**: create a resource, import, deploy a template, a wizard step. Editing an existing resource and watching its deploy stay inside `ConsoleLayout` as page bodies. The rail is gone so nothing competes with
the form. The only chrome is one `AppHeader`: a **back** button, the Azion brand, the flow
breadcrumb and the account avatar.

There is no layout component for it today. It is the `top-bar/top-bar-creation` block, and every
`create/*` block (`create-page`, `create-wizard`, `create-hub`,
`create-deploy-template`) already renders that bar above its own `<main>`. Route these flows
**outside** `ConsoleLayout` (`meta: { shell: 'focused' }` in the `App.vue` above), so the rail never
renders: a focused flow is a whole screen, the one kind of page that owns its header and its `<main>`.
Signed-out screens (`auth/auth-sign-in`, headed by `top-bar/top-bar-auth`) are routed outside the layout
the same way.

```ts router.ts
// router.ts — the flow's route opts out of the console layout
import ApplicationsView from './views/ApplicationsView.vue'
import CreateApplicationView from './views/CreateApplicationView.vue'

const routes = [
  { path: '/applications', component: ApplicationsView },
  {
    path: '/applications/new',
    component: CreateApplicationView,
    meta: { shell: 'focused' }
  }
]
```

When several flows share the bar, lift it once into your own shell, copied from the block
(`npx @aziontech/ui add top-bar/top-bar-creation`):

```vue CreationShell.vue
<!-- components/CreationShell.vue — the creation-header block, lifted once for
     every focused route. Not an Azion UI import. -->
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb'
  import AppHeader from '@aziontech/ui/app-header'
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'

  interface Props {
    /** The flow's trail: the module with an href, then the current page. */
    breadcrumb: { label: string; href?: string }[]
    /** Names where the back button goes, e.g. Back to Applications. */
    backLabel?: string
    /** A terminal screen (provisioning, success): no back button and no crumb. */
    terminal?: boolean
    /** The signed-in account, shown on the avatar. */
    account: string
  }

  withDefaults(defineProps<Props>(), { backLabel: '', terminal: false })
  const emit = defineEmits<{ back: [event: MouseEvent] }>()
  defineSlots<{ default(): unknown }>()
</script>

<template>
  <div class="flex h-dvh flex-col bg-(--bg-canvas)">
    <AppHeader aria-label="Console">
      <AppHeader.Start>
        <IconButton
          v-if="!terminal"
          icon="az az-chevron-left"
          :aria-label="backLabel"
          variant="outline"
          size="small"
          @click="emit('back', $event)"
        />
        <AppHeader.Brand
          href="/"
          aria-label="Azion home"
        >
          <Brand
            variant="default"
            size="small"
          />
        </AppHeader.Brand>
        <Breadcrumb
          v-if="!terminal"
          :items="breadcrumb"
        />
      </AppHeader.Start>
      <AppHeader.Center />
      <AppHeader.End>
        <Button
          :label="account"
          variant="ghost"
          size="medium"
        >
          <template #leading>
            <Avatar
              :label="account"
              size="small"
              variant="square"
            />
          </template>
        </Button>
      </AppHeader.End>
    </AppHeader>

    <main class="flex min-h-0 flex-1 flex-col overflow-auto">
      <slot />
    </main>
  </div>
</template>
```

A create page uses **your** shell and wires the exit:

```vue create-application-view.vue
<script setup lang="ts">
  import CreationShell from '@/components/CreationShell.vue'
  import { useRouter } from 'vue-router'

  const router = useRouter()
  const cancel = () => router.push('/applications')
</script>

<template>
  <CreationShell
    :breadcrumb="[
      { label: 'Applications', href: '/applications' },
      { label: 'Create application' }
    ]"
    back-label="Back to Applications"
    account="jane.doe@example.com"
    @back="cancel"
  >
    <!-- the focused task: the body of a create/* block -->
  </CreationShell>
</template>
```

- The **back** button (and the breadcrumb links) are the _only_ way out: the exit is linear and
  explicit, so a half-finished task is never abandoned by an accidental rail click.
- Drop the back button and the crumb (`terminal`) only on a terminal screen (provisioning, success),
  where there is nowhere left to go back to. The avatar stays.

## The shared invariant — the user is never signed out

**Both shells keep the signed-in user visible, each in one place.** The account belongs to the
navigation: in the console shell it sits at the foot of the navigation and the header never shows it.
A focused flow drops the navigation, so that is the one case where the account moves up into the
top bar, at its end, and it moves back to the navigation when the flow returns to the console
(pattern SHELL-AC-1). A user who is
mid-create must still see they're signed in and reach their account; a header with no identity reads
as "logged out" and breaks trust.

- **Persistent shell:** `ConsoleLayout` shows the user once, from `account`: at the foot of the
  navigation (the account avatar at the foot of the icon bar with `activity-bar`, the
  account row at the rail's foot without it), opening your `account-menu`. Its header renders no
  avatar, and you never add one through `actions` or `header-leading` (an organization switcher there
  is a different control: it picks the workspace, not the person).
- **Never both.** The account is never in the console header and at the foot of the navigation at
  once, and never in a top bar while a navigation is on screen.
- **Focused shell:** the bar's avatar, at the end of the bar, is the identity while the navigation is
  gone. It opens the same account destinations as the console's account menu, so identity is
  continuous across shells.

Wire the focused avatar into the shell itself (as `CreationShell` does), so every creation page gets
it for free: a page must **not** have to remember to add it.

**An avatar button's name starts with the initials it draws** (WCAG 2.5.3, Label in Name). A
speech user says what they see, so a button that shows `JD` is named `JD, Jane Doe, Account menu`,
never only `Account menu`; with a photo, which draws no text, `Account menu` is enough.
`ConsoleLayout` and `AppHeader` already name their account buttons this way; an avatar button you
compose yourself does the same.

## Content layout (inside `ConsoleLayout`)

The layout frames the page; this is how the page body sits inside it. Every browse/list page and
every resource-detail page follows the **same** layout and spacing, so moving between modules never
feels like a different app.

### The page body owns its boundary; the layout pads nothing

`ConsoleLayout` renders the `<main>` and adds no padding, so the page body names its own inset and
measure with the `layout-*` utilities ([Page layout](../azion-ui-layout/SKILL.md)):

- **List, dashboard, settings, form:** `layout-boundary` + a column class (`layout-column` for data,
  `layout-column-form` for a settings form) on the body's outer blocks.
- **Detail page with tabs:** opens **flush** on a full-bleed `PageTabs`, kept sticky at the top of the
  layout's scrolling region; each tab's view then carries `layout-boundary` + its own column.
- **Workspace (an editor, pinned panes):** `data-layout-fill` on the body's root makes the `<main>` a
  fixed-height region that does not scroll, and the body's own panes scroll. Never size a body with
  `calc(100dvh - …)` (lint `azion-ui/no-viewport-height-calc`).

Never a bespoke `p-(--spacing-*)` page inset, never a `max-w-*` of your own, and never a `<main>`.

### First-level module list — the `PageHeader` leads, then one band

A **first-level** page is one the rail routes to directly (Applications, Workloads, Object Storage,
Deployments). It passes **no** breadcrumb, so its `PageHeader` is the only place the module's name
appears, and the module's create action lives in that heading. Below it, one band: the controls that
narrow the list and the table they narrow.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  Applications                                Documentation  + Create app…   │  ← PageHeader (create = medium)
│  Build, deploy, and manage your applications.                               │
│                                                                              │
│  [ property filter …                                    ]  ⟳  ⤓  ⚙          │  ← controls row (medium)
│  ╭────────────────────────────────────────────────────────────────────────╮  │
│  │  table (flush, borderless, inside the card)                            │  │
│  ╰────────────────────────────────────────────────────────────────────────╯  │
└──────────────────────────────────────────────────────────────────────────────┘
```

```vue applications-view.vue
<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-w-0 flex-col">
      <PageHeader
        size="medium"
        title="Applications"
        description="Build, deploy, and manage your applications."
      >
        <template #actions>
          <Button
            label="Documentation"
            variant="outline"
            size="medium"
            icon="az az-book"
            href="https://www.azion.com/en/documentation/"
            target="_blank"
          />
          <Button
            label="Create application"
            variant="primary"
            size="medium"
            icon="az az-plus"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <!-- ONE band: the controls and the rows they narrow -->
        <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <div class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                placeholder="Filter applications"
                aria-label="Filter applications"
              />
            </div>
            <CollectionPreferences v-bind="preferencesProps" />
          </div>
          <Card :padded="false">
            <template #default>
              <DataTable
                v-bind="tableProps"
                :bordered="false"
              />
            </template>
          </Card>
        </section>
      </section>
    </div>
  </div>
</template>
```

- **The heading names the module.** The trail starts at the second level, so at first level the
  `PageHeader` is the only place the name appears: never a lone crumb repeating it.
- **The create action is the heading's**: `primary`, at `medium` like every other heading action; everything on the
  controls row is `medium` too. Never move the create button onto the controls row.
- **The controls row and the table are ONE band**, stacked at the group step, not two sections.
- **The table is framed by the card, not itself:** `Card :padded="false"` + `Table :bordered="false"`:
  the card is the only border, so the table sits edge-to-edge.
- **`Documentation` is a first-level affordance only.** It introduces the module. An internal level is
  already inside the module, so it carries only the action that level can perform; reference material
  a band needs is a `documentation` link on that band's own section heading instead.
- The full list page (`useCollection`, the property filter, the preferences, the empty and no-match
  states) is [List pages](../azion-ui-lists/SKILL.md) and the `view/view-table` block.

## Second-level navigation — tabs, and where the primary button goes

A resource you navigate INTO (an application, a workload, a DNS zone, a database), and any module
whose contents split into more than one page, carries a **full-bleed tab bar** at the top of its body.
Each tab is **its own page**, not a filter.

**This is the rule that decides where the page's primary button lives, and there is exactly one
answer per page shape:**

| The page…                                     | Second-level nav   | The primary action sits…                                     | Size     |
| --------------------------------------------- | ------------------ | ------------------------------------------------------------ | -------- |
| **Has tabs** (detail page, or a split module) | full-bleed tab bar | **on the tab row**, trailing the tabs, at the end of the row | `medium` |
| **Has no tabs** (a plain first-level list)    | none               | **in the `PageHeader`'s actions**, above the controls row    | `medium` |

The reason is positional, not stylistic: on a tabbed page the action belongs to the **page**, so its
position must never move as tabs change: only its **label** does. On a page with no tabs the heading
names the page and owns what the page is for, so the create action rides it and the controls row
only narrows.

### Tabs → the button rides the tab row

The detail page's trail (`Applications › edge-app`) is `ConsoleLayout`'s `breadcrumbs`; the body
opens flush on the tab bar:

```vue application-detail.vue
<template>
  <!-- The page's only h1 is the resource name, visually hidden: the layout's
       breadcrumb shows it. The tab bar opens the body, full-bleed, and stays in
       view while the tab content scrolls under it. NO PageHeader above the tabs
       and NO main on this page. -->
  <h1 class="sr-only">{{ resource.name }}</h1>
  <div class="sticky top-0 z-1 bg-(--bg-canvas)">
    <PageTabs v-model="activeTab">
      <Tabs.Trigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :label="tab.label"
      />
      <template #actions>
        <Button
          v-if="activeView.action"
          :label="activeView.action.label"
          :icon="activeView.action.icon"
          :loading="actionPending"
          variant="primary"
          size="medium"
          @click="runTabAction"
        />
      </template>
    </PageTabs>
  </div>

  <!-- Each tab's view brings its own layout-boundary + column. -->
  <KeepAlive>
    <component
      :is="activeView.component"
      ref="viewEl"
      v-bind="activeView.props"
    />
  </KeepAlive>
</template>
```

- **Use `PageTabs` (`@aziontech/ui/page-tabs`), not a hand-built bar.** It is `Tabs` plus the
  strip: full-bleed with the page inset, ruled at the bottom, the row `items-center` so a 32px
  `size="medium"` button centres against the 30px tab items, the tab list free to shrink and scroll
  instead of pushing the action off the row, and the `#actions` region holding a medium button's
  height so switching between a tab with an action and one without never shifts the page.
- **The tab owns the flow; the row only positions the button.** Declare the action's _label and icon_
  on the tab entry and its _behaviour_ in the view, reached through the mounted view's
  `defineExpose`, so the drawer, the form, and the pending flag never leave the file that renders them. A tab with
  nothing to create simply declares no action.
- **The active tab lives in the path: each tab is a child route** of the resource's nested route
  (`/resources/:id`, `/resources/:id/settings`), so it survives reload and is linkable (below,
  decision NAV-2). `ConsoleLayout` keeps the page between the children, so focus stays on the tab
  and the trail does not move. Push the change (`router.push`) so Back returns to the previous tab.
- **A centred catalog centres its tabs with the prop, not a class.** A page whose content below is
  centred (the Marketplace: Templates / Integrations over a card grid) uses
  `<Tabs.List align="center">`; a `justify-center` class or a centring wrapper is a style override.
  Resource pages and settings keep the default `start` (and `PageTabs`).
- **Inside a tab, a list keeps its controls row for narrowing but takes no actions**: its create
  button was hoisted to the tab row. Two create buttons on one page is the failure this rule prevents.

### No tabs → the button rides the `PageHeader`

The first-level list above: the module's create action is in the heading's `#actions`
(`size="medium"`, lint `azion-ui/consistent-header-action-size`), and the controls row below it only
narrows the table.

### A tabbed page renders no `PageHeader` above its tabs

The tab bar is **navigation**, not a heading. The page names itself with one `h1`, the resource
name, placed before the tabs and visually hidden where the layout's breadcrumb already shows it
(`class="sr-only"`); a body that shows its own name row, because the compact header hides the
trail, makes that row's name the `h1` instead. This holds on every tab of the resource, Settings
included: never a `PageHeader`, a `Subheader` or a bare heading whose text is the last crumb. Each tab's own heading (if it needs one) lives inside
that tab's view, one level down: a small `PageHeader` with `heading-level="2"`, or a `Subheader` for a
band. A tab never renders a second `h1`, and a `PageHeader` folded into the bar would be a heading
block that renders no heading.

The one page shape that shows **both** is a first-level list whose tabs sit _in content, below_ the
heading, with no border and no full-bleed inset: that is a different element, not this bar with a
flag flipped.

### Each tab is a child route: one nested route, the tabs in the parent

Every tab of a resource is its own route, so it has its own URL, its own leave guard and its own
save (decision F14-OD-2). The tabs are the **children of one nested route**, and the parent route's
page renders everything that stays: the trail, the hidden `h1` and `PageTabs`. Only the child's
content changes, under one `Transition`:

<!-- snippet: partial -->

```ts router.ts
const resourceRoute = {
  path: 'resources/:id',
  component: () => import('./pages/resource-page.vue'),
  children: [
    { path: '', name: 'resource', component: () => import('./pages/resource-overview.vue') },
    { path: 'settings', name: 'resource-settings', component: () => import('./pages/resource-settings.vue') }
  ]
}
```

<!-- snippet: partial -->

```vue resource-page.vue
<script setup lang="ts">
  const route = useRoute()
  const router = useRouter()
  const activeTab = computed({
    get: () => (route.name === 'resource-settings' ? 'settings' : 'overview'),
    set: (tab: string) =>
      router.push(tab === 'settings' ? `${base.value}/settings` : base.value)
  })
  const { enterFrom } = useEnterFrom(['overview', 'settings'], activeTab)
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="trail" />
  <h1 class="sr-only">{{ resource.name }}</h1>
  <div class="sticky top-0 z-1 bg-(--bg-canvas)">
    <PageTabs v-model="activeTab">
      <Tabs.Trigger value="overview" label="Overview" />
      <Tabs.Trigger value="settings" label="Settings" />
    </PageTabs>
  </div>
  <RouterView v-slot="{ Component }">
    <Transition
      mode="out-in"
      enter-active-class="
        data-[enter-from=end]:animate-content-enter-from-end
        data-[enter-from=start]:animate-content-enter-from-start
        not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
      "
    >
      <div :key="route.path" :data-enter-from="enterFrom ?? undefined">
        <component :is="Component" />
      </div>
    </Transition>
  </RouterView>
</template>
```

- **`ConsoleLayout` keeps the page between the children.** It replays `animate-page-enter` on every
  path change, except between the child routes of one nested page with the same params, so the tabs
  stay still and only the content below them enters (`.specs/console-layout.md`, decision NAV-2).
- **The content slides by the tab order.** A later tab enters from the end, an earlier one from the
  start (`useEnterFrom`, decision NAV-3), the same slide `Tabs.Content` plays between in-page tabs.
- **A child route renders content only**: never `PageTabs`, the breadcrumb or the `h1`. Two sibling
  routes that each render the tab bar remount the whole page on every tab switch, and the tabs
  animate with the content.
- **The child keeps its own flow**: a form's leave guard (`useLeaveGuard`) and its `SaveBar` live
  in the child, so leaving Settings with unsaved edits still asks first.
- **`?tab=` is only a legacy redirect.** An old link written with the query (`/resources/:id?tab=settings`)
  redirects to its child route (a `beforeEnter` on the parent that calls `router.replace`), so bookmarks
  keep working; a page never reads its active tab from `?tab=`.

Each tab renders one of two bodies:

- **A list tab**: the list pattern above (controls row + flush borderless `Table`), with its create
  action **on the tab row**.
- **A settings tab**: the `ItemGroup` form: `SettingsGroup` bands each over a flush `Card` +
  `Item.List` of `SettingsRow` rows, committed as **one block** by a single `SaveBar` pinned below the
  scroll region (see [Forms](../azion-ui-form/SKILL.md) and [Loading, empty and error states](../azion-ui-states/SKILL.md)).

## Navigation levels: the rail navigates, the page has only tabs

> **Page navigation lives in the rail. The rail has two levels at most, and a page has only its
> `PageTabs`. Nothing inside a page navigates to another page.**

| Where         | Control                                       | Lists                                                                     |
| ------------- | --------------------------------------------- | ------------------------------------------------------------------------- |
| Rail, level 1 | `ConsoleLayout` `navigation`                  | products, and the resources of a product that has 3 or fewer, right there |
| Rail, level 2 | a drill level of the rail (`type: 'drill'`)   | the resources of a product that has more than 3                           |
| Page          | `PageTabs` of a resource or of a split module | the pages of that resource or module                                      |

The breadcrumb is not a level; it names where the reader is (below).

1. **Three or fewer resources: level 1. More: level 2.** A product with 3 or fewer resources lists
   them as rows under its name on level 1. A product with more than 3 is one row that drills into
   level 2, where its resources are listed. There is no third rail level. The count is a product's
   resources, never the rows under a group title: a category group (Build, Secure, Store, Observe)
   holds as many product rows as it has.
2. **A page has only its tabs.** A resource page carries one `PageTabs` row for its own pages and
   nothing else that navigates: no `SidebarMenu`, no side column of pages, no `ToggleGroup`, `Select`
   or second tab row that switches pages.
3. **Seven tabs at most.** A resource with more pages groups them: related pages become sections of
   one tab's page, under headings. A resource that still does not fit is split into two resources,
   each with its own rail row.
4. **The rail never routes into a resource.** A rail row leads to a page that needs no resource: a
   first-level page or a resource list. Pages that exist only inside a resource (the rules of a
   policy, the records of a zone, the settings of one application) are that resource's tabs, reached
   from its list row. Never rail rows, not even as shortcuts into a default resource.
5. **A destination appears once per screen.** Compare the `href`s (path without query and hash) of
   the rail rows (the open drill level included) and the tabs: no route appears twice.
6. **Active states agree with the route.** The rail and the tabs each mark exactly one row
   `aria-current="page"`, derived from the route, and the marked rows describe the same place. A
   control whose rows do not hold the current page marks none.
7. **A row's children live in its own level, never in sibling groups.** A page that has children
   (a product's resources, a Components index with every component) is one row on level 1, a drill
   row with no `href`: a click anywhere on it opens its level. Its children are listed there, in
   groups, after a first row that opens the page itself. Never list the row on level 1 and then its children as more groups
   of the same level: those groups read as peers of the row, and the menu has silently become three
   levels flattened into one list. A group title separates the siblings of one level only.

**Sites with a header and a sidebar** (a documentation site, a design-system site) follow the same
levels: the header picks the part of the site, the sidebar's level 1 lists that part's pages, and a
page with children drills into level 2. The header is never a sidebar level, and the sidebar never
grows a third level under it. Build the tree as `SidebarMenu` data (`groups`, `type: 'drill'` with
`groups`), derive `active-key` and `v-model:path` from the route, and route in `@navigate`.

**The counter-example.** A policy's Private access tab rendered four navigations at once: the rail
drilled into "Private access" with 12 rows (App segments, Segment groups, Server groups, Access
rules…), the breadcrumb `Policies › Teste`, the policy's `PageTabs`, and a vertical `SidebarMenu` in a
left column of the tab with 16 rows, the same pages again. The rail rows pointed at the default
policy, so the rail marked "Server groups" while the page showed "Access rules" of another policy;
three columns of navigation left the table about 45% of the width, cut at the right edge at 1440 px.
The fix: the rail drills into Security and lists its resources (Policies, Certificates, Network
lists…), Policies opens the policy list, and a policy shows its pages as at most 7 tabs, with related
pages as sections of one tab, and no menu in the page.

Rule `azion-ui-navigation-levels` states the invariant. The lint `azion-ui/no-page-navigation-menu` warns
on a `SidebarMenu` in a page body, `SidebarMenu` warns in development when its data has a third level
or a group of children listed beside their row, `ConsoleLayout` warns in development when an in-page
`SidebarMenu` repeats a rail row, and `npx @aziontech/ui check` with `/azion-ui-verify` fail a duplicate route
or disagreeing active rows at runtime.

## Drawers — opened from inside a screen, never the way in

> **A drawer opens over a screen the reader already reached, to add or edit one item of that screen.
> It is never the first surface of a product or a resource: opening, configuring or editing a
> resource navigates to its page. And when a form needs a resource that does not exist yet, a drawer
> creates it right there, so the reader never leaves the form to make it. The first drawer is
> `large`; at most one more drawer, `medium`, stacks on it. Nothing deeper.**

### The path down

Every step towards a thing is a page with a URL until the reader stands on the screen that owns it.
Only then does a drawer open, over that screen:

```
rail (level 1 ─▶ level 2) ─▶ resource list ─▶ resource page ─▶ tab ─▶ drawer (large) ─▶ nested drawer (medium)
└──────────────────── pages: routes, breadcrumb, back button ──────────────────┘  └────── overlays: no route ──────┘
```

The levels above (the rail's two levels and `PageTabs`) are routes. A drawer is not a level: it has no
route, no breadcrumb entry and no `aria-current` row, and closing it leaves the reader exactly where
they were.

### What a click opens

| The reader clicks…                                                                           | It opens                                                   | Why                                                                      |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| A product or module in the rail                                                              | its page (the list or the overview)                        | navigation, level 1                                                      |
| A resource in a list (its row or its name)                                                   | the resource's page, on its tabs                           | navigation, level 2                                                      |
| **Configure, Settings or Edit** on a product or a resource                                   | **the resource's page**, on its settings tab (`/settings`) | configuring is a destination: reload, link, back, more tabs              |
| Create a first-level resource                                                                | the create page, in the focused shell                      | [Create flows](../azion-ui-create-surface/SKILL.md)                      |
| Add or edit an item that lives inside the resource (a rule, an origin, a record), from a tab | a **`large` drawer** over that tab                         | the tab behind it is the context                                         |
| On a page, a field needs a resource that does not exist yet (a certificate for a workload)   | a **`large` drawer** that creates it, over that page       | create the missing piece where it is missing (below)                     |
| Inside a drawer, a field needs a resource or an item that does not exist yet                 | a **`medium` drawer** stacked on the first                 | the same, without losing typed work ([Forms](../azion-ui-form/SKILL.md)) |
| A yes-or-no guard (remove, discard)                                                          | `ConfirmDialog`, over the page or over any drawer          | a decision, not a surface                                                |

**The test:** _is the screen this thing belongs to already open behind the click?_ If yes, a drawer.
If the drawer would open over some other screen (configuring a product from the product list, from a
dashboard, from the rail), it is the wrong surface: navigate to the resource's page and let the
drawers start there. Variables are the one first-level drawer ([Create flows](../azion-ui-create-surface/SKILL.md)), and they
still pass the test: the drawer opens over the variables list, the screen that owns them.

### Create what is missing, where it is missing

> **When a form needs a resource that does not exist yet, the form offers to create it right there,
> in a drawer. This is a must, not an option: never make the reader leave the form, create the
> resource somewhere else and come back.**

The reader is on the Workload page, creating a workload. The Certificate field is empty because they
have not created a digital certificate yet. Without this rule they would have to cancel or abandon
the workload, go to Certificates, create one, come back and start again. With it, the Certificate
field offers **Create certificate**, a drawer opens over the workload form, they create the
certificate, the drawer closes, and the new certificate is already selected in the field. The
workload form is exactly as they left it.

- **Every field that points at another resource offers the create.** A `Select` shows a
  `Create <noun>` option in its `#footer`; a `create/create-resource-picker` band shows it as its
  New mode, and the New mode opens the drawer when the resource needs more than a name. With nothing
  to pick yet, the field still renders and says so: `No certificates yet.` plus the create option.
- **It applies to first-level resources too.** A certificate, a function, a firewall or an
  application is created on its own page when the reader starts from its module (`Create
  certificate` on the Certificates list). When another form needs it, the same form opens in a drawer
  instead. One form, two containers: the drawer holds the same sections and fields as the create
  page, so the reader sees the same thing in both places.
- **The size follows the depth, not the resource.** Opened from a page (a create page or a settings
  tab), the drawer is the first drawer: `large`. Opened from a field inside a drawer, it is the
  nested drawer: `medium`. Depth two still holds: a field inside the nested drawer never opens a
  third, it links to the resource's create page in a new tab.
- **Saving wires it back.** On save the drawer closes, the new resource is added to the field's
  options and selected, the field's error clears, and a toast confirms it. Cancel returns to the form
  with nothing changed.
- **It passes the test above.** The drawer opens over the form that needs the resource, which is the
  screen the reader is working on. It creates one missing piece of that work.
- **When the create does not fit a drawer.** A resource whose creation takes several steps (a
  project imported from a repository, a provisioning wizard) cannot become one drawer. Then the
  create option opens its create page in a new browser tab, and the field offers `Refresh` to load
  what was created there. The form tab is never navigated away.

**Why a page, not a drawer, for the first step.**

- **A drawer has no URL.** A configuration screen is something people reload, bookmark, send to a
  colleague and come back to with the back button. A drawer loses all four.
- **A drawer is worth its context.** It earns its place by keeping the owner visible behind it. Opened
  as the first step, it covers a screen that is not the owner, so the reader sees the wrong context
  and none of the right one.
- **Configuration grows.** A product's settings start as one form and become tabs (Settings, Rules,
  Domains, Logs). A page takes tabs; a drawer never carries `PageTabs`. A drawer that needs tabs, a
  breadcrumb or a second-level navigation is a page.

### Sizes and stacking

| Layer                       | `size`               | Width                              | Holds                                                       |
| --------------------------- | -------------------- | ---------------------------------- | ----------------------------------------------------------- |
| First drawer (the standard) | `large`, the default | 40% of the screen, at least 552 px | one item of the screen behind it, or a missing resource     |
| Nested drawer (at most one) | `medium`             | 30% of the screen, at least 472 px | the create of one resource or item the parent's field needs |
| —                           | `small`              | 408 px                             | not part of this stack: a narrow panel that holds no form   |

The large and medium widths are shares of the screen, so the page behind a drawer stays in view at
every desktop width, and large is always the widest. Below the `md` breakpoint every size becomes a
full-width sheet.

**One drawer is not an item drawer: the AI assistant.** The `ai/ai-chat-drawer` block opens
a conversation beside the page, not an item of it, so it stays `medium`: a chat reads as a narrow
column, and the page it talks about must stay visible. It never opens a nested drawer.

- **The standard drawer is the widest.** Every form drawer carries the shared form anatomy (Section
  bands over a flush card of rows, label and control side by side), and the row keeps label and
  control on one line only from the drawer's `@md` container width. `large` gives every form that
  room, so one item never reflows between drawers of different widths.
- **Depth two, never three.** The nested drawer is the last layer. A third layer means the flow is a
  page: open the create page in a new tab (the drawers keep their typing) or bind the field with the
  `create/create-resource-picker`. A nested drawer may create any missing resource whose create
  fits in one drawer, first-level ones included (above).
- **The child is one step narrower than the parent.** At `medium` over `large`, 352 px of the parent
  stays visible at its start edge, so the reader sees which form the child returns to. Never stack two
  drawers of the same size: the parent disappears and the stack reads as one drawer that replaced its
  content.
- **Each drawer is its own form.** Its own Save, its own `submitting` flag; saving the child appends
  and selects the new item in the parent's field and closes the child, and the parent keeps what was
  typed ([Forms](../azion-ui-form/SKILL.md), the nested drawer).
- **Focus returns down the stack.** Closing the child returns focus to the control that opened it in
  the parent; closing the parent returns it to the trigger on the page. `Escape` closes the top
  layer only.
- **No navigation inside a drawer.** No `PageTabs`, no breadcrumb, no menu. A link that
  leaves the screen opens in a new tab, so the open drawers keep their work.
- **Phones.** Below `md` each drawer is a bottom sheet and below `sm` a full-screen sheet; the nested
  one covers its parent fully. The depth limit still holds.

### Help inside a dialog or a drawer

The help region of the layout (`ConsoleLayout` and `AppLayout` `tools`, holding a `HelpPanel`) is part
of the page. While a modal `Dialog` or `Drawer` is open, its overlay covers that region, its focus
trap keeps focus out of it and `aria-modal` hides it from screen readers, so help opened from inside
the modal opens **behind** it, out of reach (in a compact layout the tools are a drawer of their own
and would stack one layer more than the depth rule allows).

- **Inside a modal, the help glyph shows its text in place.** A `Hint` for one sentence; a `Popover`
  for a few lines, ending in a "Learn more" `Link` that opens the docs in a new tab. Both are layers
  above the modal, so they open in front of it and `Escape` closes them before the modal.
- **Never open the tools region from inside a modal**, and never close the modal to show help: the
  person loses their place and, in a form, what they typed.
- **On the page, help stays in the tools region.** The header's help button and the help button in a
  band's `info` slot (`SettingsGroup`, `Subheader`) toggle the tools, which sit beside the work.

### What the market does, and where we differ

| System                      | Overlay stacking                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------- |
| Microsoft Fluent 2 (Drawer) | Do not open several overlay drawers at a time; overlays are used with caution       |
| Shopify Polaris (Modal)     | Do not nest modals; never launch one modal from another                             |
| Sainsbury's (Drawer)        | One drawer at a time, never stacked or nested                                       |
| Carbon for IBM Products     | Tearsheets stack, with stacked and double-stacked layers, each lower layer receding |
| Vaul (nested drawers)       | A nested drawer pushes its parent back so the parent stays visible behind it        |
| AWS Cloudscape (Drawer)     | Drawers hold supplementary work; a separate page is often the better surface        |

The common ground is that a drawer is a secondary surface on top of a page and that stacking is the
exception. We take that and set three numbers of our own:

- **One nested drawer, not zero.** Fluent and Polaris forbid stacking outright. We allow exactly one,
  because the quick-create of a missing item is the case where sending the reader away loses typed
  work.
- **Depth two, not three.** Carbon goes one layer further. At console widths a third layer would leave
  no part of the first visible, which is the reason to stack at all.
- **The standard drawer is the largest.** Fluent defaults to its smallest drawer for light side
  content. Ours hold full forms in the shared anatomy, so the default is the size that fits that
  anatomy, and the nested child steps down from it, the way Carbon and Vaul let the layer below recede.

## Breadcrumb — first level and second-level resource nav

In the console the trail is `ConsoleLayout`'s `breadcrumbs` prop, derived from the route meta. A
page that owns its trail (a loaded resource name, a control crumb) renders `ConsoleLayout.Breadcrumb`
with `items` instead: it replaces the layout's trail while the page is mounted. The trail is
top chrome that says _where you are_ below a module; it is not the page's title block, and it is
hidden while the layout is compact (the brand takes its place).

| Level                                              | Items                                                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **First level** — a module the rail routes to      | `[]` — no trail; the page's `PageHeader` names the module                                                |
| **Second level** — a resource you opened           | `[{ label: 'Applications', href: '/applications' }, { label: application.name }]`                        |
| **Second level** — a sub-page that is not a record | `[{ label: 'Deployments', href: '/deployments' }, { label: 'Async deployment' }]`                        |
| **Third level** — a typed sub-collection           | `[{ label: 'Edge DNS', href: '/edge-dns' }, { label: 'Zone', href: '/edge-dns' }, { label: zone.name }]` |
| **Focused creation flow** (the creation bar)       | `[{ label: 'Applications', href: '/applications' }, { label: 'Create application' }]`                    |

These rules hold across every row:

1. **A first-level page passes no trail.** Its `PageHeader` already names the module; a lone crumb
   repeating it is a duplicate.
2. **The second-level crumb is the resource's own name**, not the page type: `azion-ui-sample-vue`, not
   `Application detail`. That name is the page's identity, which is exactly why a tabbed detail page
   needs no heading repeating it.
3. **Every non-last crumb links; the last crumb is the current page and never links.** In a focused
   flow the crumb links are the way out alongside the back button, and the last crumb repeats the
   create button's label exactly.
4. **A tab is never a crumb.** Switching tabs does not change the breadcrumb: the tab is second-level
   _navigation within one page_, and it already has its own visible bar. It travels in its child route's path, not in
   the trail.
5. **A switcher that ends the trail reads as a crumb.** A resource that lives in several environments
   (or versions) ends its trail on the current one as a switcher: `Workloads › workload_01 ›
   Production ⌄`. The page composes it in the default slot of its `ConsoleLayout.Breadcrumb`
   (never `App.vue`'s `breadcrumbs` slot): `<Select variant="ghost" size="small">` with
   `aria-label` on `Select.Trigger` ("Switch environment"): no border or fill until hover, sized to
   its value. Never a bordered `Select` in
   the header, and never a trigger restyled with `!` overrides.

## Wiring Vue Router — `href` plus `@navigate`

Inside `ConsoleLayout` (and `DocLayout`) the navigation is already wired: give each row an `href` and
the layout follows it with the router and matches the active row against the route. The rest of this
section is for a `SidebarMenu` or `Breadcrumb` you render yourself inside a page.

`SidebarMenu` (and its `SidebarMenuNode` data), `Breadcrumb` items and `SidebarMenu.Item` take their destination in
**`href`**, and only there. There is no `to`, and a `path`, `to`, `url` or `route` key on a nav node
is not read: the row renders as a button with nowhere to go (lint `azion-ui/prefer-href-in-menu-node`). Do not
confuse it with `v-model:path` on `SidebarMenu`, which is the drill stack (ancestor node ids), not a URL.

With Vue Router, keep the rows real links and let the router do the navigation:

```vue page-sidebar.vue
<script setup lang="ts">
  import BreadcrumbRoot from '@aziontech/ui/breadcrumb-root'
  import type { SidebarMenuNode } from '@aziontech/ui/sidebar-menu'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  const router = useRouter()
  const route = useRoute()

  const groups = [
    {
      label: 'Build',
      items: [
        { id: 'applications', label: 'Applications', href: '/applications' },
        { id: 'functions', label: 'Functions', href: router.resolve({ name: 'functions' }).href }
      ]
    }
  ]
  const activeKey = computed(
    () =>
      groups.flatMap((group) => group.items).find((node) => route.path.startsWith(node.href))?.id ??
      ''
  )

  const follow = (event: MouseEvent, href: string) => {
    if (!href || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    router.push(href)
  }
</script>

<template>
  <SidebarMenuRoot
    :groups="groups"
    :active-key="activeKey"
    @navigate="(event: MouseEvent, node: SidebarMenuNode) => follow(event, node.href ?? '')"
  />
  <BreadcrumbRoot
    :items="[{ label: 'Applications', href: '/applications' }, { label: 'edge-app' }]"
    @navigate="follow"
  />
</template>
```

- A named route becomes `href` through `router.resolve(to).href`; never put the route object on the node.
- `active-key` follows the route, not the click, so Back / Forward and deep links select the right row.
- A modified click (Ctrl, ⌘, Shift, middle button) is left to the browser, so open-in-new-tab works.
- The layouts do the same for their own rows: they push in-app hrefs through the router, match the
  active row against the route and leave a modified click to the browser.

## Commit navigation — where the user lands after Create, Save, Deploy and Delete

One contract for every product, so no screen invents its own landing. Install the two app-wide
pieces **once**, in `main.ts`, beside the router:

```ts main.ts
// src/main.ts
import { installAsyncRuns } from '@aziontech/ui/use-async-run'
import { installLeaveGuard } from '@aziontech/ui/use-leave-guard'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({ history: createWebHistory(), routes: [] })
installLeaveGuard(router)
installAsyncRuns(router)
```

In `App.vue`, `useRouterLinks()` from `@aziontech/ui/use-router-links` sends every in-app `href`
a component renders through the router, so a `Button href` never reloads the page and the leave
guard runs.

`installLeaveGuard` takes any object with `beforeEach` (Vue Router's `Router` fits); every form,
version editor and drawer form calls `useLeaveGuard(form)` instead of `useUnsavedChanges` and binds
its `dialogProps` to one `ConfirmDialog` with **Keep editing**, **Discard changes** and, when it can
save, **Save changes**. A navigation the user already committed to runs through
`leaveWithoutAsking(() => router.replace(path))`, so it never asks. `installAsyncRuns` lets the
outcome toast's **Edit** open the run's `href`; the runs themselves start with
`useAsyncRun().startRun(options, work)`.

| #   | Moment                                                                              | What happens                                                                                                                                                                                                         | Where the user is after                                                                                                                                         |
| --- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N1  | **Create** a first-level resource (focused shell, `SaveBar variant="centered"`)     | Save creates and stops: it never deploys. Success toast names it: `"<name> created."`, with **no** Open action (the user is already there).                                                                          | `router.replace` (inside `leaveWithoutAsking`) to the resource page, its first tab; a versioned resource opens its draft version. Back never returns to `/new`. |
| N2  | **Cancel** a create                                                                 | The leave guard asks if the form is dirty.                                                                                                                                                                           | The page the flow came from (`?from=`, a same-origin path), else the product list. Never `router.back()`.                                                       |
| N3  | **Save** settings of a resource (a Settings tab, `SaveBar` mounted only when dirty) | Discard restores in place; Save saves. Success toast `"<name> saved."`. A setting that only takes effect on the next deploy says so in the SaveBar hint; Save still does not deploy.                                 | Stays.                                                                                                                                                          |
| N4  | **Save a draft version** (`detail/detail-version`)                                  | **Save** keeps the draft; **Save and build** (the primary) builds it into a Ready version; the editor shows the build state inline.                                                                                  | Stays.                                                                                                                                                          |
| N5  | **Deploy** a Ready version (resource page or version editor)                        | Opens `create/create-deploy-drawer`: the drawer is the review. Submit closes it and starts a run in the run store (`useAsyncRun`): a loading toast, then an outcome toast with exactly **Edit** and **Redeploy**.    | Stays. Never moved to a deployments page.                                                                                                                       |
| N6  | **`latest` deployment policy**                                                      | Every build deploys, so the draft's single primary reads **Build and deploy** (`deploys-on-build` on `detail/detail-version`) and the SaveBar hint says it deploys.                                                  | Stays.                                                                                                                                                          |
| N7  | **Add or edit an item** inside a resource (rule, record, origin)                    | A `large` drawer; Save closes it; toast `"<name> added."` / `"<name> saved."`. A dirty close asks through the same guard.                                                                                            | Stays on the tab.                                                                                                                                               |
| N8  | **Delete** from the resource page                                                   | `ConfirmDialog` (typed confirmation for a destructive one); toast `"<name> deleted."`.                                                                                                                               | `router.replace` (inside `leaveWithoutAsking`) to the product list.                                                                                             |
| N9  | **Delete** from a list row                                                          | The same dialog and toast.                                                                                                                                                                                           | Stays; the row is gone.                                                                                                                                         |
| N10 | **Leave with unsaved changes** (any page, version editor or drawer)                 | One route guard (`installLeaveGuard`) asks Keep editing / Discard changes / Save changes; a reload or tab close asks the browser to confirm.                                                                         | Where they chose to go, or stays.                                                                                                                               |
| N11 | **Switch version**                                                                  | The version `Select` at the end of the breadcrumb emits `version-change (event, versionId)`; Add version sits in its footer.                                                                                         | `router.push` to `/<product>/:id/versions/:versionId`.                                                                                                          |
| N12 | **A long run** (build, deploy, purge, import) started anywhere                      | `useAsyncRun().startRun(...)`: one toast per run id, loading then success or a permanent failure toast, each with **Edit** and **Redeploy** (a deploy) or **Try again**; it keeps reporting after the page unmounts. | Wherever the user went.                                                                                                                                         |

- **Edit and settings pages are console pages.** Only create, import and deploy-a-template flows use
  the focused shell; editing a resource, its settings tab, a version editor and a deploy's progress
  render inside `ConsoleLayout`.
- **A save never moves the user**, and a create always does (to what it created). Only Delete from
  the resource page and Create replace the history entry.
- **One toast per outcome, named.** The toast names the resource (`"edge-app created."`), never
  "Saved successfully", and a navigation already made makes an Open action redundant.

## Hard rules

- **One shell per page.** A page is either a persistent-console page or a focused-creation page:
  never both, never neither.
- **`ConsoleLayout` is the console shell, composed once.** One `ConsoleLayout` in `App.vue` around
  `RouterView` or in the one parent route of the console routes; every browse page is only the body of its default slot. Never hand-compose
  `AppLayout`, `Sidebar`, `SidebarMenu`, `AppHeader`, `SearchTrigger` or `Command` into a shell of your
  own, and never copy the chrome into a page.
- **A browse page renders no `<main>`.** The layout owns the single `<main>`; the body starts on its
  `PageHeader` (or its `PageTabs`). Only a focused flow, rendered outside the layout, owns a `<main>`.
- **Exactly one `AppHeader` per page.** The layout's on a browse page; the creation bar on a focused
  flow. Never render a second header inside the content.
- **The user is always visible, in one place.** `ConsoleLayout` takes `account` and shows it only at
  the foot of the navigation, never in its header; a focused flow, which has no navigation, keeps the
  avatar at the end of its bar. Never ship a screen where the user looks signed
  out.
- **An avatar button's name starts with its initials.** `JD, Jane Doe, Account menu` for a button
  that draws `JD`; never a name that leaves out the text the button shows.
- **Focused flows have no rail.** Route create flows outside `ConsoleLayout` (a route meta
  the `App.vue` reads); if such a page renders the rail, it is the wrong shell.
- **Focused flows have a back way out.** The creation bar without a working back button (or a
  terminal screen that justifies dropping it) strands the user.
- **The navigation is data.** Rows of `navigation` carry an `href` (never `to` / `path` / `route`);
  the active row follows the route, so `active-key` stays empty.
- **The breadcrumb names the level.** No trail at first level; `module › resource name` at second
  level; every non-last crumb links; a tab is never a crumb.
- **A tab is a child route.** The tabs live in the parent route's page, the child renders only the
  content below them, under one `Transition`; never a tab bar in each of two
  sibling routes.
- **The name shows once.** Where the last crumb shows the resource name, the page names itself
  with a visually hidden `h1` (`sr-only`); no visible heading above or below the tabs repeats it.
- **One search palette.** The layout's; add groups through its `search` slot and open it from a page
  with `useConsoleLayout().openSearch()`. Never a second `Command` or `SearchTrigger`.
- **The page body owns its boundary.** `layout-boundary` + a column class on a list, dashboard or
  form; a detail page opens flush on `PageTabs`. Never a bespoke `p-(--spacing-*)` inset or
  `max-w-*`.
- **A list table lives in a flush, borderless `Card`.** `Card :padded="false"` +
  `Table :bordered="false"`; the card is the only border. Never ship a bare bordered table, never wrap
  the table in a padded card, never bury the `PageHeader` in the card's `#header`.
- **A first-level module list opens on its `PageHeader`.** Title, one line of purpose, Documentation
  and the create action (`medium`); the controls row (`medium`) and the table follow as one band.
- **One place for the page's primary button, decided by whether the page has tabs.** Tabs: the tab
  row (`size="medium"`, `items-center`, height reserved). No tabs: the `PageHeader`'s actions
  (`size="medium"` too). Never both: a tab's own list must not re-render the create button its tab row
  already carries.
- **A tabbed page renders no `PageHeader`.** The tab bar is navigation; each tab's heading lives
  inside that tab's view. The active tab is a child route.
- **The rail navigates; the page has only tabs.** The rail holds two levels at most (a product's
  resources on level 1 when it has 3 or fewer, in a drill level when it has more); a page has only
  its `PageTabs`, at most 7, and no menu or other navigation. A destination appears once per screen,
  and the rail never routes into a resource (rule `azion-ui-navigation-levels`).
- **A drawer is never the way in.** Opening, configuring or editing a product or a resource navigates
  to its page; a drawer opens only over the screen that owns its item (a tab of the resource, the list
  that holds it). The first drawer is `large`, at most one `medium` drawer stacks on it, never a
  third, and no drawer carries tabs or navigation.
- **Commit navigation follows one table.** After Create: replace to the resource (a versioned one:
  its draft version), a toast that names it, no Open action. Save, Save and build and Deploy stay.
  Delete from the resource page replaces to the list. Leaving a dirty form, version editor or drawer
  asks through the one route guard (`installLeaveGuard` + `useLeaveGuard`). A version switch is a
  route change. See [Commit navigation](#commit-navigation--where-the-user-lands-after-create-save-deploy-and-delete).
- **Create what is missing, where it is missing.** A field that needs a resource that does not exist
  yet offers `Create <noun>`, which opens a drawer with that resource's create form over the form
  that needs it (`large` from a page, `medium` from a drawer) and selects the new resource on save.
  Never send the reader away to create it.

## Review output

For `/azion-ui-navigation <file>`, list gaps. Each:

```
✗ AppShell.vue:1  composes Sidebar + AppHeader + Command into a shell of its own
  rule: The console shell is ConsoleLayout, composed once in App.vue or in one parent route.
  fix: delete the shell; put ConsoleLayout (navigation data, breadcrumbs, account) around RouterView.

✗ ApplicationsView.vue:3  <main class="layout-column layout-boundary …">
  rule: A browse page renders no main — ConsoleLayout owns the landmark.
  fix: make the root a div with the same classes.

✗ CreateResource.vue:12  the create flow renders inside ConsoleLayout (the rail shows)
  rule: One shell per page — a create flow is the focused shell, which has no rail.
  fix: route it outside the layout (meta.shell = 'focused') and head it with the creation bar.

✗ NewResourceForm.vue:40  AppHeader.End is empty on a focused flow
  rule: The user is always visible — a header with no identity reads as signed out.
  fix: render the account avatar at the end of the bar (your CreationShell should anchor it).

✗ ConsoleShell.vue:31  an Avatar / profile menu in the ConsoleLayout `actions` slot
  rule: One place for the account — inside the console it lives at the foot of the navigation.
  fix: pass `account` and the `account-menu` slot to ConsoleLayout and drop the header avatar.

✗ router.ts:18  meta.breadcrumbs: [{ label: 'Applications' }] on the first-level list
  rule: A first-level page passes no trail — its PageHeader names the module.
  fix: drop the crumb; the trail starts at the second level.

✗ WorkloadDetail.vue:64  create button inside the Deployments tab's own controls row
  rule: One place for the primary button — a tabbed page puts it on the tab row, not per tab.
  fix: hoist it to the tab row (size="medium"), and reach the tab's flow via defineExpose.

✗ ApplicationDetail.vue:15  breadcrumb includes the active tab ("… › Build")
  rule: A tab is never a crumb — it is navigation within one page and travels in its child route.
  fix: end the trail at the resource name: [{ label: 'Applications', href }, { label: app.name }].

✗ PolicyPage.vue:22  in-page SidebarMenu lists 16 pages of the policy
  rule: Nothing inside a page navigates; page navigation is the rail, and a page has only its tabs.
  fix: drop the menu; show the policy's pages as at most 7 PageTabs, related pages as sections of one tab.

✗ navigation.ts:31  rail row /policy-pages/... routes into a resource
  rule: The rail never routes into a resource — those pages are reached through the resource.
  fix: point the row at the resource list (/policies); the pages live in the policy's tabs.

✗ ProductsView.vue:48  "Configure" on a product row opens a Drawer with the product's settings
  rule: A drawer is never the way in; configuring a resource navigates to its page.
  fix: route to the product's page on its settings tab (/products/:id/settings); drawers open from its tabs.

✗ ResourceDetail.vue:12  PageHeader :title="resource.name" above PageTabs, under the trail Resources › resource-01
  rule: The name shows once; the breadcrumb already shows it.
  fix: replace the PageHeader with <h1 class="sr-only">{{ resource.name }}</h1> before PageTabs.

✗ router.ts:40  /resources/:id and /resources/:id/edit are sibling routes, each page renders PageTabs
  rule: A tab is a child route; the tabs live in the parent.
  fix: nest Overview and Settings under /resources/:id; the parent renders the trail, the h1 and PageTabs, and its RouterView swaps only the content.

✗ WorkloadCreate.vue:64  Certificate Select has no create option; the empty state says "Create a certificate first" with a link to /certificates/new
  rule: Create what is missing, where it is missing.
  fix: a "Create certificate" option in the Select #footer opens a large Drawer with the certificate form; on save select the new certificate.

✗ RulesTab.vue:90  nested Drawer size="large" over a large Drawer
  rule: The nested drawer is one step narrower, so the parent stays visible behind it.
  fix: size="medium" on the child; the parent stays large.

✗ OriginDrawer.vue:120  a third Drawer opens from the nested one
  rule: Depth two, never three; a third layer means the flow is a page.
  fix: open the create page in a new tab, or bind the field with create/create-resource-picker.
```

End with: `navigation sound` or `N gaps — fix before polish`.

## References

- **Persistent console shell**: `ConsoleLayout` (`@aziontech/ui/console-layout`): the rail, the
  header, the ⌘K palette, the account and the single `<main>`, composed once in `App.vue`; its spec
  lists every prop, slot and event. `useConsoleLayout` (`@aziontech/ui/use-console-layout`) opens
  its palette from a page. Start from the `shell/shell-console` block (states `ListPage`, `DetailPage`,
  `Notifications`, `AccountSwitch`).
- **Focused creation shell**: the `top-bar/top-bar-creation` block (one `AppHeader` with back,
  brand, flow breadcrumb and avatar, no rail), carried by every `create/*` block; lift it into
  your own `CreationShell` when several flows share it.
- **The other app layouts**: `SiteLayout` (`@aziontech/ui/site-layout`) for the marketing site and
  `DocLayout` (`@aziontech/ui/doc-layout`) for documentation: same story, composed once around
  `RouterView`.
- **Page bodies**: `@aziontech/ui/page-header`, `@aziontech/ui/page-tabs`,
  `@aziontech/ui/breadcrumb` (resolve each via the MCP / catalog).
- **Companion skills:** [Page layout](../azion-ui-layout/SKILL.md) (the boundary and column of the body), [List pages](../azion-ui-lists/SKILL.md) (the
  index page around the table), [Forms](../azion-ui-form/SKILL.md) (what fills a focused flow), [Errors](../azion-ui-errors/SKILL.md) (where a
  failure on the page goes), `azion-ui-ux-heuristics` (states + feedback), [Loading, empty and error states](../azion-ui-states/SKILL.md) (locking +
  toast), `azion-ui-quick-cleanup` (components + tokens).

## How to check it works

- The page uses exactly one shell (persistent console **or** focused creation), matching its job.
- The console chrome is one `ConsoleLayout` in `App.vue` around `RouterView`, fed by `navigation`
  data with an `href` on every row; no hand-composed `AppLayout` / `Sidebar` / `AppHeader`
  shell, and no chrome copied into a page.
- A browse page is only a body: no `<main>`, header, rail or `Command` of its own; it opens the
  palette with `useConsoleLayout().openSearch()` when it needs it.
- Exactly one `AppHeader` renders on the page.
- The signed-in user is visible once: `account` on `ConsoleLayout` (foot of the navigation, nothing in
  the header), or the avatar at the end of the creation bar.
- Focused flows route outside `ConsoleLayout` (no rail) and have a working back way out (the back
  button / breadcrumb), dropped only on a terminal screen.
- The body carries `layout-boundary` + its column (or opens flush on `PageTabs`); no bespoke
  `p-(--spacing-*)` inset; a table sits in a flush borderless `Card`, and the `PageHeader` is out
  of the card.
- A first-level module list opens on its `PageHeader` (the create action `medium`) over one band:
  the controls row (`medium`) and the table.
- The page's primary button is in exactly one place: the tab row (`medium`) if the page has tabs,
  the `PageHeader` (`medium`) if it doesn't, never duplicated inside a tab's own list.
- A tabbed page renders no `PageHeader`, keeps the tab row `items-center` with the action's height
  reserved, and carries the active tab in its child route.
- The breadcrumb matches the level (no trail at first level; `module › resource name` at second
  level), every non-last crumb links, and no tab appears in the trail.
- On a page whose last crumb is the resource name, the name appears nowhere else as a visible
  heading; the page's `h1` is `sr-only`.
- Switching tabs moves only the content below the tabs; the
  tab bar does not re-enter.
- Page navigation is the rail, two levels at most (a product's resources on level 1 when it has
  3 or fewer, a drill level when it has more); a page has only its `PageTabs` (at most 7) and
  no menu or other in-page navigation; no route appears twice on the screen, and each
  control's `aria-current="page"` row agrees with the route.
- No rail row routes into a resource (a default policy, zone or application); those pages are
  reached through the resource's list row and its tabs.
- Opening, configuring or editing a product or a resource navigates to its page; no drawer is
  the first surface of a resource, and every drawer opens over the screen that owns its item.
- The first drawer is `size="large"`; a nested drawer is `size="medium"`, at most one, never a
  third; no drawer carries `PageTabs`, a breadcrumb or any other navigation.
- Every field that needs another resource offers to create it in a drawer when it does not exist
  yet, and selects it on save; the reader never leaves the form to create it.
- `installLeaveGuard(router)` and `installAsyncRuns(router)` run once; every form, version editor
  and drawer form uses `useLeaveGuard`; Create replaces to the new resource with a toast that names
  it and no Open action; Save, Save and build and Deploy stay; a version pick routes to its URL; a
  deploy, build or purge runs through `useAsyncRun` and its toast carries Edit and Redeploy (or Try again).
