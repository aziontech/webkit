# DetailResource API (`detail/detail-resource`)

> The sections of [DetailResource](../detail-resource.md) this page holds in full: Building blocks, Data, Live on API v6.

## Building blocks

### A. Tab bar — `PageTabs`, `Tabs`, `EmptyState` (required)

A full-bleed `PageTabs` with one `Tabs.Trigger` per concern: Overview, Versions, Build, Deployments, Settings, first in the body and in a `sticky top-0` wrapper on the canvas fill, so it stays in view while the layout's content region scrolls the tab under it. On a tabbed page the primary action (an outlined Deploy) sits on the tab row at medium size. Each tab is a child route of the resource page (`/resources/<id>` for Overview, `/resources/<id>/<tab>` for the others), as GitHub, Vercel and Stripe address theirs: the page route renders the block once, its children name the tab, so a tab switch keeps the tab bar mounted, only the panel animates, and `ConsoleLayout` leaves focus on the tab instead of moving it to the `h1` (`useAppNavigation` reads sibling children of one nested route as the same page). An old `?tab=` link redirects to its path. A variant renders the open tab's panel (Application renders all of its panels), and a tab whose panel the variant does not draw shows an `EmptyState` with an Open link to its child route, so no tab is dead. The primary takes each panel from the slot named after its tab and the Open address from `tabHref`. A resource has one tab set on every page: the Settings tab is the `edit/edit-resource` page, which draws the same five tabs, so moving between the overview and the settings keeps the bar in place.

### B. Summary subject band — `Card`, `TableCellLink`, `Button`, `DropdownMenu`, `IconButton` (required)

`Card :padded="false"` opens the tab. Its first band holds the resource glyph and its primary link, the live address as a `TableCellLink`, which opens it in a new tab and names it in its tooltip, then a secondary Visit `Button` that opens the same address in a new tab (`href`, `target="_blank"`) and an outlined Resource actions `IconButton` that opens a `DropdownMenu` placed `bottom-end` with Copy URL and, in its own group, Settings.

### C. Summary facts band — `TableCellLink`, `Tag`, `StatusIndicator`, `Avatar` (required)

A grid of label and value pairs, one column below `sm` so no value runs into the next: Deployment (the ID as a `TableCellLink` to `deploymentHref`, with a Production `Tag`), Domains, Status as a `StatusIndicator`, Created as a relative time with the author `Avatar`, Source and Framework. Each label is a small muted span over its value; a value that opens something is a `TableCellLink` (default text, underlined on hover, its own tooltip saying where it goes), never a blue `Link`, a `Button variant="link"` or a `Link` wrapped in a `Tooltip`. The route comes from the app (`deploymentHref`), never written in the block. Every fact uses `SummaryFacts` and `SummaryFact`; never hand-roll the grid or a `dl`. A service adds custom domains (with a transparent small `IconButton`, Add a custom domain, inside a `Tooltip`), environments and its ID with a `CopyButton`; a policy adds its rules and modules.

### Any other resource — compose the summary from the bands

`parts/resource-summary-card.vue` is the card of an application-shaped resource (deployment, domain, source, framework). Every other resource builds its own summary card from the same three bands, so every detail page reads the same:

1. `Card :padded="false"`.
2. `parts/summary-subject-band.vue`: the resource glyph (`az az-functions`, `az az-domains`), the primary link (`label`, `href`, `destination`), `visit` when the resource has an address, and the actions menu (`actions-label`, `menu`). Delete and the other resource actions go in the menu, in their own group; they never sit in a `PageHeader` above the card.
3. `parts/summary-facts.vue` with one `parts/summary-fact.vue` per fact, each `class="lg:col-span-2"` so six facts fill two rows of three: Status as a `StatusIndicator`, the resource's own facts, then the time facts. **Created** reads relative time, `by`, the author and the author's `Avatar` (or `parts/summary-modified.vue`), **Last modified** reads relative time from `useLocale().formatRelativeTime`. An ID gets a `CopyButton`; a fact that opens another resource is a `TableCellLink`; a missing value is the fact's `empty` word (None, Not attached).
4. `parts/summary-state-band.vue`: the one sentence on what the resource does now or what to do next (a warning, such as no certificate, goes here, not in an `Alert` above the card), and the documentation link (`docs`).

The page itself is a shell, as for the application: `ConsoleLayout.Breadcrumb` (module › resource name), a visually hidden `h1` of the name, `parts/resource-tab-bar.vue` when there are tabs, and the Overview content in a `layout-section-start` inside `layout-column layout-boundary`, opening on the summary card. Sections that follow the card (usage tiles under a small `Subheader` such as Last 24 hours, Get started, the production checklist) come after it, `gap-(--layout-section-gap)` apart.

### D. Summary state band — `Button` (optional)

The last band, on the canvas fill, says what the user can do next in one sentence and ends on an outlined Documentation `Button`, e.g. how to deploy to production for a resource with nothing deployed.

### E. Get started — `Subheader`, `ToggleGroup`, `Card`, `CodeBlock` (optional)

For a resource made from the CLI, the `detail/detail-get-started` section follows the summary: a `Subheader` with the CLI or GitHub Actions `ToggleGroup`, then three numbered step `Card`s with a `CodeBlock` each.

## Data

The primary (ResourceOverview) takes the resource through a prop, owns the open tab as a model and emits its actions; it fetches nothing. `ResourceDetailResource`, `ResourceDetailTab` and `ResourceDetailProps` are exported from `detail-resource.vue`, and `sample.ts` holds the sample resource the block renders when `resource` is left out. The other variants are whole screens of their own (a service, a policy, an application with working tabs); their records are in `sample.ts` too.

The parts of those screens report their controls instead of acting on their own: the service summary card takes `service` (ID, domains, custom domains, environments, author with photo, creation date) and emits `select` from its actions menu, `add-domain` and `add-environment`; the application Versions tab reads its states (`active`, `ready`, `draft`) from the catalog and emits `add-version`; the resource versions table emits `refresh`, `open` and `deploy`; the resource Build page emits `save (event, settings)`, `deploy` and `connect`, and takes `saving` from the parent, counting the settings as saved when it turns false. The state band sentence is one catalog entry (`deployHint`, `buildHint`) with `{drop}`, `{command}` and `{branch}` placeholders, so a translation can move the command anywhere in the sentence.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `resource` | `ResourceDetailResource` | The summary: address, deployment and environment, status, creation, framework; its `name` builds the tab addresses. |
| `v-model:tab` | `ResourceDetailTab` | The open tab (`overview` by default); a route-driven page binds it to the `tab` query. |
| `loading` | `boolean` | The resource is loading: with no `resource` passed, the resource page wire (`parts/resource-page-skeleton.vue`, the ResourcePage wire of `state/state-page-skeleton`) stands in for the page, never the sample. |
| `error` | `ResourceErrorInput` | The failed request (`@aziontech/ui/utils/resource-error`). 401 or 403: You don't have access, with the request ID; 404: Couldn't find, with View resources; anything else: Couldn't load with Retry. |
| `resourcesHref` | `string` | The address of the resource list, for View resources on the not-found state (default `/resources`). |
| `tabHref` | `(tab: ResourceDetailTab) => string` | Builds the address the Open link of a tab with no slot content leads to. Left out, it is `/resources/<name>/<tab>`. |

The Versions, Build, Deployments and Settings tabs take their content from slots named after them. Left out, a tab shows the `EmptyState` with Open, linking to its route through `tabHref`, so the app either renders the tab in the page or sends the person to its own route, without editing the copy.

| Slot | Scope | What goes in it |
| --- | --- | --- |
| `versions` | `{ resource }` | The Versions tab: a small Versions heading over `parts/resource-versions-table.vue`, as ResourceVersions draws it. |
| `build` | `{ resource }` | The Build tab: the repository, build configuration and token bands. |
| `deployments` | `{ resource }` | The Deployments tab: the controls row over the deployments table, scoped to the resource. |
| `settings` | `{ resource }` | The Settings tab, for an app that keeps it on this page instead of the `edit/edit-resource` route. |

| Event | Payload | When |
| --- | --- | --- |
| `resource-action` | `(event, value)` | Copy URL (`copy-url`) or Settings (`settings`) in the menu. |
| `connect-repository` | `(event)` | Connect Git repository under Source. |
| `retry` | `(event)` | Retry in the error state. |

The Build pages (`parts/resource-build-page.vue` behind ResourceBuild and ResourceBuildConnected, `parts/application-build-page.vue` behind ApplicationBuild) report the repository's danger action:

| Event | Payload | When |
| --- | --- | --- |
| `disconnect` | `(event)` | Disconnect beside the connected repository. Confirm with an `AlertDialog`: pushes stop deploying. |

`parts/application-build-page.vue` also takes `saving`, `saveError` and `deploying` and binds `v-model:tab`; it sends no request and runs no timer. It emits `save` with the event and the build settings (they count as saved, and the leave guard lets go, when `saving` turns false with no `saveError`, or at once when the `save` handler sets no `saving`) and `deploy` with the event and the source the drawer names; the app runs the deploy and raises its toasts, as ApplicationBuild does with sample timings.

To go live, render the block from a page that owns the request and the route:

```vue
<script setup lang="ts">
  import DetailResource, { type ResourceDetailTab } from './detail-resource.vue'

  const route = useRoute()
  const router = useRouter()
  const { data, pending, error, refresh } = useResource(route.params.id)
  const tab = computed({
    get: () => (route.meta.tab ?? 'overview') as ResourceDetailTab,
    set: (next) =>
      router.push(`/resources/${route.params.id}${next === 'overview' ? '' : `/${next}`}`)
  })
</script>

<template>
  <DetailResource
    v-model:tab="tab"
    :resource="data"
    :loading="pending && !data"
    :error="error"
    @retry="refresh()"
    @connect-repository="tab = 'build'"
  />
</template>
```

The page is the parent of one child route per tab; a child renders nothing of its own (the block draws every panel), it only names the tab (`TabOutlet` renders nothing), and the parent redirects the old `?tab=` links. While `tab` is `settings` the page renders `edit/edit-resource` in place of this block, with the same tab bar:

```ts
const tabs = ['versions', 'build', 'deployments', 'settings'] as const
const routes = [
  {
    path: '/resources/:id',
    component: ResourcePage,
    beforeEnter: (to) =>
      typeof to.query.tab === 'string' && to.path === `/resources/${to.params.id}`
        ? { path: `${to.path}/${to.query.tab}`, query: {}, replace: true }
        : true,
    children: [
      { path: '', component: TabOutlet, meta: { tab: 'overview' } },
      ...tabs.map((tab) => ({ path: tab, component: TabOutlet, meta: { tab } }))
    ]
  }
]
```

Then delete `sample.ts` and its import.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review; a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `resource` | the application item | `GET`, path not pinned yet |
| `retry` | the same item again | `GET` |
| `resource-action` | Copy URL copies; Settings opens its route | none |
| `connect-repository` | opens the Build tab | none |
| `v-model:tab` | the `tab` query | none |

An application in v6 has `id`, `name`, `modules`, `debug`, `last_editor` and `last_modified`. The summary card keeps every fact the pattern needs; `azion-application.ts` fills what v6 supplies and lists the rest in `unavailable`, so each reads Not available instead of a claim:

| Block field (`ResourceDetailResource`) | v6 field (`AzionApplication`) | When v6 has no such field |
| --- | --- | --- |
| `name` | `name` | always present |
| `modifiedAt`, `modifiedBy` | `last_modified`, `last_editor` | always present; the card shows Last modified in place of Created |
| `createdAt`, `createdBy` | none | `created` unavailable: the Last modified fact takes its place |
| `domain` | none | the subject reads Address not available; Visit is hidden |
| `deploymentId`, `environment` | none | Deployment reads Not available, never None |
| `status`, `statusSeverity` | none | Status reads Not available, never Not deployed |
| `framework`, `frameworkIcon` | none | the Framework fact is hidden |

Addresses: the block builds the tab addresses from `name` by default; a v6 page passes `tabHref` to build them from the application `id` (`/resources/1774/build`), because a name can change. `modules` and `debug` belong to the version Settings tab (`detail/detail-version`), not to this summary.
