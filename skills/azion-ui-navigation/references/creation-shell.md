# The focused creation shell

The bar a create, import or deploy-a-template flow renders instead of the console navigation, how to
route it and how to share it. It is a reference file of [Navigation](../SKILL.md); read it when you
build a flow with a start and an end.

## Route the flow outside the console layout

For a **single task**: create a resource, import, deploy a template, a wizard step. Editing an
existing resource and watching its deploy stay inside `ConsoleLayout` as page bodies. The rail is gone
so nothing competes with the form. The only chrome is one `AppHeader`: a **back** button, the Azion
brand, the flow breadcrumb and the account avatar.

There is no layout component for it today. It is the `top-bar/top-bar-creation` block, and every
`create/*` block (`create-page`, `create-wizard`, `create-hub`, `create-deploy-template`) already
renders that bar above its own `<main>`. Route these flows **outside** `ConsoleLayout`
(`meta: { shell: 'focused' }`, which the `App.vue` of [The console shell](console-shell.md) reads), so
the rail never renders: a focused flow is a whole screen, the one kind of page that owns its header
and its `<main>`. Signed-out screens (`auth/auth-sign-in`, headed by `top-bar/top-bar-auth`) are
routed outside the layout the same way.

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

## Share the bar between your own flows

When several flows of your own share the bar, write a shell of your own **beside** the copied block
(`npx @aziontech/ui add top-bar/top-bar-creation`). It imports the copy and fills its props; never
edit or move the copy. A `create/*` block that already renders the bar needs no such shell.

<!-- snippet: partial -->

```vue CreationShell.vue
<!-- components/CreationShell.vue: a file of the app that renders the copied
     bar above the page's main. Not an Azion UI import. -->
<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'

  import TopBarCreation, {
    type CreationBarAccount,
    type CreationBarCrumb
  } from '@/views/top-bar-creation.vue'

  interface Props {
    /** The flow's trail: the module with an href, then the current page. Empty on a terminal screen. */
    breadcrumb?: CreationBarCrumb[]
    /** Where the back button goes. Empty on a terminal screen. */
    backHref?: string
    /** Names where the back button goes, e.g. Back to Applications. */
    backLabel?: string
    /** The signed-in account, shown on the avatar. */
    account: CreationBarAccount
  }

  withDefaults(defineProps<Props>(), { breadcrumb: () => [], backHref: '', backLabel: '' })
  const emit = defineEmits<{
    'account-select': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()
  defineSlots<{ default(): unknown }>()
</script>

<template>
  <div class="flex h-dvh flex-col bg-(--bg-canvas)">
    <TopBarCreation
      :breadcrumb="breadcrumb"
      :back-href="backHref"
      :back-label="backLabel"
      :account="account"
      @account-select="(event, value) => emit('account-select', event, value)"
    />
    <main class="flex min-h-0 flex-1 flex-col overflow-auto">
      <slot />
    </main>
  </div>
</template>
```

A create page uses **your** shell and names the exit. The back button is a link, so
`useRouterLinks()` in `App.vue` routes it and the leave guard asks first
([Commit navigation](commit-navigation.md)):

<!-- snippet: partial -->

```vue create-application-view.vue
<script setup lang="ts">
  import CreationShell from '@/components/CreationShell.vue'

  import { account } from '../navigation'
</script>

<template>
  <CreationShell
    :breadcrumb="[
      { label: 'Applications', href: '/applications' },
      { label: 'Create application' }
    ]"
    back-href="/applications"
    back-label="Back to Applications"
    :account="account"
  >
    <!-- the focused task: your own form -->
  </CreationShell>
</template>
```

- The **back** button (and the breadcrumb links) are the _only_ way out: the exit is linear and
  explicit, so a half-finished task is never abandoned by an accidental rail click.
- Drop the back button and the crumb (an empty `back-href` and `breadcrumb`) only on a terminal screen
  (provisioning, success), where there is nowhere left to go back to. The avatar stays.
- **Focused shell:** the bar's avatar, at the end of the bar, is the identity while the navigation is
  gone. It opens the same account destinations as the console's account menu, so identity is
  continuous across shells.

Wire the focused avatar into the shell itself (as `CreationShell` does), so every creation page gets
it for free: a page must **not** have to remember to add it.
