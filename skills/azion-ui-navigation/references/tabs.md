# Tabs and the primary button

The page of a resource, or of a module split into several pages: the tab bar, the route behind each
tab, and the page's one primary button. It is a reference file of [Navigation](../SKILL.md); read it
when a page has more than one page inside it.

A resource you navigate INTO (an application, a workload, a DNS zone, a database), and any module
whose contents split into more than one page, carries a **full-bleed tab bar** at the top of its body.
Each tab is **its own page**, not a filter.

The primary action sits on the tab row, trailing the tabs. The reason is positional, not stylistic: on
a tabbed page the action belongs to the **page**, so its position must never move as tabs change: only
its **label** does. On a page without tabs the heading names the page and owns what the page is for,
so the create action rides it (lint `azion-ui/consistent-header-action-size`) and the controls row
only narrows the table ([Page bodies and module lists](page-body.md)).

## Each tab is a child route: one nested route, the tabs in the parent

Every tab of a resource is its own route, so it has its own URL, its own leave guard and its own
save. The tabs are the **children of one nested route**, and the parent route's
page renders everything that stays: the trail, the hidden `h1` and `PageTabs`. Only the child's
content changes, under one `Transition`:

<!-- snippet: partial -->

```ts router.ts
const resourceRoute = {
  path: 'resources/:id',
  component: () => import('./pages/resource-page.vue'),
  children: [
    { path: '', name: 'resource', component: () => import('./pages/resource-overview.vue') },
    {
      path: 'rules',
      name: 'resource-rules',
      component: () => import('./pages/resource-rules.vue'),
      meta: { tab: 'rules', action: { label: 'Create rule', icon: 'az az-plus' } }
    },
    {
      path: 'settings',
      name: 'resource-settings',
      component: () => import('./pages/resource-settings.vue'),
      meta: { tab: 'settings' }
    }
  ]
}
```

<!-- snippet: partial -->

```vue resource-page.vue
<script setup lang="ts">
  const route = useRoute()
  const router = useRouter()
  const tabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'rules', label: 'Rules' },
    { value: 'settings', label: 'Settings' }
  ]
  const activeTab = computed({
    get: () => tabs.find((tab) => tab.value === route.meta.tab)?.value ?? 'overview',
    set: (tab: string) =>
      router.push({
        name: tab === 'overview' ? 'resource' : `resource-${tab}`,
        params: route.params
      })
  })
  const { enterFrom } = useEnterFrom(
    tabs.map((tab) => tab.value),
    activeTab
  )

  const action = computed(() => route.meta.action as { label: string; icon: string } | undefined)
  const tabEl = ref<{ runAction?: () => void } | null>(null)
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="trail" />
  <!-- The page's only h1. NO PageHeader above the tabs and NO main on this page. -->
  <h1 class="sr-only">{{ resource.name }}</h1>
  <!-- Full-bleed, and in view while the tab content scrolls under it. -->
  <div class="sticky top-0 z-10 bg-(--bg-canvas)">
    <PageTabs v-model="activeTab">
      <Tabs.Trigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :label="tab.label"
      />
      <template #actions>
        <Button
          v-if="action"
          :label="action.label"
          :icon="action.icon"
          variant="primary"
          size="medium"
          @click="tabEl?.runAction?.()"
        />
      </template>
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
        <!-- Each tab brings its own layout-boundary + column. -->
        <component
          :is="Component"
          ref="tabEl"
        />
      </div>
    </Transition>
  </RouterView>
</template>
```

The trail (`Applications › edge-app`) goes to `ConsoleLayout`'s header; the body opens flush on the
tab bar.

## The routes

- **`ConsoleLayout` keeps the page between the children.** It replays `animate-page-enter` on every
  path change, except between the child routes of one nested page with the same params, so the tabs
  stay still and only the content below them enters.
- **The content slides by the tab order.** A later tab enters from the end, an earlier one from the
  start (`useEnterFrom`), the same slide `Tabs.Content` plays between in-page tabs.
- **A child route renders content only**: never `PageTabs`, the breadcrumb or the `h1`. Two sibling
  routes that each render the tab bar remount the whole page on every tab switch, and the tabs
  animate with the content.
- **The child keeps its own flow**: a form's leave guard (`useLeaveGuard`) and its `SaveBar` live
  in the child, so leaving Settings with unsaved edits still asks first.
- **`?tab=` is only a legacy redirect.** An old link written with the query
  (`/resources/:id?tab=settings`) redirects to its child route (a `beforeEnter` on the parent that
  calls `router.replace`), so bookmarks keep working; a page never reads its active tab from `?tab=`.

## The tab bar and its button

- **Use `PageTabs` (`@aziontech/ui/page-tabs`), not a hand-built bar.** It is `Tabs` plus the
  strip: full-bleed with the page inset, ruled at the bottom, the row `items-center` so a 32px
  `size="medium"` button centres against the 30px tab items, the tab list free to shrink and scroll
  instead of pushing the action off the row, and the `#actions` region holding a medium button's
  height so switching between a tab with an action and one without never shifts the page.
- **The tab owns the flow; the row only positions the button.** Declare the action's _label and icon_
  in the child route's `meta` and its _behaviour_ in the child, which exposes it
  (`defineExpose({ runAction })`), so the drawer, the form and the pending flag never leave the file
  that renders them. A tab with nothing to create declares no action.
- **The active tab lives in the path: each tab is a child route** of the resource's nested route
  (`/resources/:id`, `/resources/:id/settings`), so it survives reload and is linkable. Focus stays on
  the tab and the trail does not move. Push the change (`router.push`) so Back returns to the previous
  tab.
- **A centred catalog centres its tabs with the prop, not a class.** A page whose content below is
  centred (the Marketplace: Templates / Integrations over a card grid) uses
  `<Tabs.List align="center">`; a `justify-center` class or a centring wrapper is a style override.
  Resource pages and settings keep the default `start` (and `PageTabs`).
- **Inside a tab, a list keeps its controls row for narrowing but takes no actions**: its create
  button was hoisted to the tab row. Two create buttons on one page is the failure this rule prevents.

## A tabbed page renders no `PageHeader` above its tabs

The tab bar is **navigation**, not a heading. The page names itself with one `h1`, the resource name,
placed before the tabs and visually hidden where the layout's breadcrumb already shows it
(`class="sr-only"`); a body that shows its own name row, because a narrow compact header hides the
trail, makes that row's name the `h1` instead. This holds on every tab of the resource, Settings
included: never a `PageHeader`, a `Subheader` or a bare heading whose text is the last crumb. Each
tab's own heading (if it needs one) lives inside that tab's view, one level down: a small `PageHeader`
with `heading-level="2"`, or a `Subheader` for a band. A tab never renders a second `h1`, and a
`PageHeader` folded into the bar would be a heading block that renders no heading.

The one page shape that shows **both** is a first-level list whose tabs sit _in content, below_ the
heading, with no border and no full-bleed inset: that is a different element, not this bar with a
flag flipped.

## What a tab renders

Each tab renders one of two bodies:

- **A list tab**: the list of [Page bodies and module lists](page-body.md) (controls row + flush
  borderless `Table`), with its create action **on the tab row**.
- **A settings tab**: the `ItemGroup` form: `SettingsGroup` bands each over a flush `Card` +
  `Item.List` of `SettingsRow` rows, committed as **one block** by a single `SaveBar` pinned below the
  scroll region (see [Forms](../../azion-ui-form/SKILL.md) and
  [Loading, empty and error states](../../azion-ui-states/SKILL.md)).
