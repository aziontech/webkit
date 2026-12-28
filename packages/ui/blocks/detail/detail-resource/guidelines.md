# DetailResource

The second-level page of one resource, opened from a list row or a deploy flow, answering where it lives, whether it is serving, what it is made of and what to do next: named in the breadcrumb, its concerns in tabs, the Overview opening on one summary card of facts. A body for the default slot of `ConsoleLayout`, which owns the rail, the header with the breadcrumb, the ⌘K palette and the `main`.

## When to use

- The detail page of every resource the console lists (application, function, domain, workload, policy, certificate, bucket), whether a list row or a deploy flow opens it.
- Each concern beyond the summary (versions, build, code, settings, deployments) is a tab; a resource with only its summary drops the tab bar.
- The user needs the live address, the status and the latest change at a glance, with Visit and the resource actions one click away.

## When not to use

- Many resources of one type to compare and filter: `view/view-table`.
- Editing one version's settings, source or rules: `detail/detail-version`.
- Changing a resource's settings in a form: `edit/edit-resource` or `settings/settings-form`.
- One deployment, streaming in a create flow or on its own page (live, failed, queued): `detail/detail-deployment-logs`.
- One function run end to end (summary, trace, logs): `detail/detail-invocations`.
- Records the resource holds and edits as a list (a DNS zone's records): `detail/detail-dns-zone`.
- A few facts beside a form in a drawer, a dialog or a settings card: `KeyValueList`; on the resource's own page the facts are the summary card's.

## Building blocks

### A. Tab bar — `PageTabs`, `Tabs`, `EmptyState` (required)

A full-bleed `PageTabs` with one `Tabs.Trigger` per concern: Overview, Versions, Build, Deployments, Settings, first in the body and in a `sticky top-0` wrapper on the canvas fill, so it stays in view while the layout's content region scrolls the tab under it. On a tabbed page the primary action (an outlined Deploy) sits on the tab row at medium size. Each tab is a child route of the resource page (`/resources/<id>` for Overview, `/resources/<id>/<tab>` for the others), as GitHub, Vercel and Stripe address theirs: the page route renders the block once, its children name the tab, so a tab switch keeps the tab bar mounted, only the panel animates, and `ConsoleLayout` leaves focus on the tab instead of moving it to the `h1` (`useAppNavigation` reads sibling children of one nested route as the same page). An old `?tab=` link redirects to its path. A variant renders the open tab's panel (Application renders all of its panels), and a tab whose panel the variant does not draw shows an `EmptyState` with an Open link to its child route, so no tab is dead. The primary takes each panel from the slot named after its tab and the Open address from `tabHref`. A resource has one tab set on every page: the Settings tab is the `edit/edit-resource` page, which draws the same five tabs, so moving between the overview and the settings keeps the bar in place.

### B. Summary subject band — `Card`, `TableCellLink`, `Button`, `DropdownMenu`, `IconButton` (required)

`Card :padded="false"` opens the tab. Its first band holds the resource glyph and its primary link, the live address as a `TableCellLink`, which opens it in a new tab and names it in its tooltip, then a secondary Visit `Button` that opens the same address in a new tab (`href`, `target="_blank"`; hidden while the band is narrower than `md`, where the address link does the same, unless it is disabled with a reason) and an outlined Resource actions `IconButton` that opens a `DropdownMenu` placed `bottom-end` with Copy URL and, in its own group, Settings.

### C. Summary facts band — `TableCellLink`, `Tag`, `StatusIndicator`, `Avatar` (required)

A grid of label and value pairs; below `sm` two short facts share a row, a long one takes the whole row, and a name is never cut: Deployment (the ID as a `TableCellLink` to `deploymentHref`, with a Production `Tag`), Domains, Status as a `StatusIndicator`, Created as a relative time with the author `Avatar`, Source and Framework. Each label is a small muted span over its value; a value that opens something is a `TableCellLink` (default text, underlined on hover, its own tooltip saying where it goes), never a blue `Link`, a `Button variant="link"` or a `Link` wrapped in a `Tooltip`. The route comes from the app (`deploymentHref`), never written in the block. Every fact uses `SummaryFacts` and `SummaryFact`; never hand-roll the grid or a `dl`. A service adds custom domains (with a ghost small `IconButton`, Add a custom domain, inside a `Tooltip`), environments and its ID with a `CopyButton`; a policy adds its rules and modules.

#### Any other resource — compose the summary from the bands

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

## Build tab

- **The connected repository is a provider row** (`parts/build-repository-row.vue`, like the Source control rows of `settings/settings-form`): an `Item`, the provider glyph in a bordered tile, the repository as plain title over `Connected with <account>` (its owner), an outline medium Disconnect, never a danger fill (its confirmation dialog carries the danger).
- **A branch is a rule, not a name.** Production branch and Preview branch (`parts/build-branch-row.vue`) are one `InputGroup`: the `az az-git-branch` glyph in an `InputGroup.Addon`, a `Select` of Branch is, Branch starts with, Branch matches (`v-model:match`, default `is`), a monospace branch `Input`. Every matching branch's pushes deploy.
- **A command keeps its default until overridden.** Build command and Deploy command (`parts/build-command-row.vue`) stay disabled and empty, the CLI default as placeholder, until their Override `Switch` (`v-model:override`); an empty override still runs the default. Sans face: a command is typed, not copied.
- Both rows are `SettingsRow variant="stacked"` with the explanation in `hint` (the help glyph beside the title), not a description line, so the field spans the card. Set `BUILD_COMMAND_DEFAULTS` (`resource-defaults.ts`) to the defaults the project's preset resolves to.
- **The save bar is the `edit/edit-resource` one**: the floating `SaveBar`, sibling of the `layout-column-form` column, spans the scroll region, never nested in the column; it reads `You have unsaved changes.`, then `Saving changes…`; the Build `Tabs.Trigger` takes `dirty` off the same flag.

## Breadcrumb and environment

- The trail lives in the layout's header: route meta `breadcrumbs` (`module › resource name`, e.g. Resources › analytics-app) or the page's `ConsoleLayout.Breadcrumb`; a page body never renders `Breadcrumb`, `AppHeader` or a `<main>`.
- A service's trail ends on its environment, a control, so the page sets it: `ConsoleLayout.Breadcrumb` with module and service as `items`, its default slot a `Select` (`variant="ghost"`, `size="small"`, no `w-full`, sized like a crumb) labelled `Switch environment`: a search `Input`, each environment tagged with its deployment policy, Add environment at its foot. The environment is in the route; picking one navigates (ServiceOverview, `shell/shell-console` DetailPage). Below md the layout hides breadcrumbs, so the service summary's Deployment Settings band carries its own environment menu.

## Deployment topology

- It sits on the Overview under the summary card; resource, service and application keep the five tabs (Overview, Versions, Build, Deployments, Settings), never a Topology tab. `FlowDiagram` (`nodes` + `edges`, `FlowDiagramBind` in its `actions` slot) draws the request path (Application, ServiceOverview): `orientation="horizontal"` from a 64rem viewport, so the branches (Policy to Error Page, Resource to Origin and Storage) keep their connectors and the row scrolls sideways when wider than the page; `responsive` (stacked) below.
- A bind-menu pick stays pending on the node until its Apply control confirms it (Cancel or Escape drops it). Bind, create and remove only stage: a confirmed `bind`, change or removal is marked on the node, counted beside Deploy on the tab row (seen from every tab) and listed in the deploy `Drawer` before it runs; nothing reaches Production until Deploy.
- A detail-production-checklist step that binds a slot (Bind Policy, Bind Error Page) scrolls to the topology and expands that node, never a separate form.
- A node collecting many resources adds through the `actions` slot (never a hand-drawn node card): the ServiceOverview Domains node (`node.key === 'domains'`) carries an outlined small `IconButton` (`az az-plus`) named Add domain in a `Tooltip`.
- The `+N` popover, its heading and the Domains node count one `serviceDomains`; aliases are generated hostnames, so Custom domains stays None until the user adds one.
- Report the deploy through the run store (`@aziontech/ui/use-async-run`): one state-async-submit toast with Edit and Redeploy, reporting after the page unmounts. `useTopologyStaging` takes a `request` sending the staged changes: bindings apply, the live toast shows and staged marks clear only once it resolves; a rejection keeps every change staged and swaps in a failed toast with the error and Redeploy.
- `azion-ui add detail/detail-resource` brings every part (the Versions table included) but not the version switcher: run `azion-ui add detail/detail-version` for a version's page and its switcher.

## Data

The primary (ResourceOverview) takes the resource through a prop, owns the open tab as a model and emits its actions; it fetches nothing. `ResourceDetailResource`, `ResourceDetailTab` and `ResourceDetailProps` are exported from `detail-resource.vue`, and `sample.ts` holds the resource the preview passes. With `resource` left out and nothing loading or failed, the page shows its not-found state. The other variants are whole screens of their own (a service, a policy, an application with working tabs); their records are in `sample.ts` too. No part reads `sample.ts`: the variants and your page pass the data, and the fixed diagram edges, command defaults and status colors are in `resource-defaults.ts`.

The parts of those screens report their controls instead of acting on their own: the service summary card takes `service` (required: ID, domains, custom domains, environments, author with photo, creation date, and `deploymentSetting`: its name, `href` (left out, the name is plain text), policies, canary, skew protection and the services it is `sharedWith`; left out, the card draws no Deployment Settings band, and the shared tag and warning show only when `sharedWith` names one) and emits `select` from its actions menu, `add-domain` and `add-environment`; the application Versions tab reads its states (`active`, `ready`, `draft`) from the catalog and emits `add-version`; the application tab panels, the application Build page and their variants emit `application-action (event, value)` (`copy-url`, `settings`) and `add-version`; the first deploy cards and the Application build overview emit `select`, which FirstDeploy reports as `resource-action` and `service-action (event, value, service)`; the Policy variant emits `policy-action` and `open-rules`; the production checklist card emits `expand` from its button and from every step; the resource versions table emits `refresh`, `open` and `deploy`; the resource Build page emits `save (event, settings)`, `deploy` and `connect`, and takes `saving` from the parent, counting the settings as saved when it turns false. The state band sentence is one catalog entry (`deployHint`, `buildHint`) with `{drop}`, `{command}` and `{branch}` placeholders, so a translation can move the command anywhere in the sentence.

| Prop / model    | Type                                 | What it does                                                                                                                                                                                               |
| --------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resource`      | `ResourceDetailResource`             | The summary: address, deployment and environment, status, creation, framework; its `name` builds the tab addresses.                                                                                        |
| `v-model:tab`   | `ResourceDetailTab`                  | The open tab (`overview` by default); a route-driven page sets it from the open child route (see the routes below).                                                                                        |
| `loading`       | `boolean`                            | The resource is loading: with no `resource` passed, the resource page wire (`parts/resource-page-skeleton.vue`, the ResourcePage wire of `state/state-page-skeleton`) stands in for the page.              |
| `error`         | `ResourceErrorInput`                 | The failed request (`@aziontech/ui/utils/resource-error`). 401 or 403: You don't have access, with the request ID; 404: Could not find, with View resources; anything else: Could not load with Try again. |
| `resourcesHref` | `string`                             | The address of the resource list, for View resources on the not-found state (default `/resources`).                                                                                                        |
| `tabHref`       | `(tab: ResourceDetailTab) => string` | Builds the address the Open link of a tab with no slot content leads to. Left out, it is `/resources/<name>/<tab>`.                                                                                        |
| `labels`        | `ResourceDetailLabels`               | Copy that replaces the English defaults, key by key.                                                                                                                                                       |

The Versions, Build, Deployments and Settings tabs take their content from slots named after them. Left out, a tab shows the `EmptyState` with Open, linking to its route through `tabHref`, so the app either renders the tab in the page or sends the person to its own route, without editing the copy.

| Slot          | Scope          | What goes in it                                                                                                                                                                             |
| ------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `versions`    | `{ resource }` | The Versions tab: `parts/resource-versions-tab.vue`, a small Versions heading with New version over `parts/resource-versions-table.vue`.                                                    |
| `build`       | `{ resource }` | The Build tab: `parts/resource-build-tab.vue`, the repository, build configuration and token bands with their save bar.                                                                     |
| `deployments` | `{ resource }` | The Deployments tab: `parts/application-deployments-tab.vue` inside a `layout-column layout-boundary` column, with the deployments of this resource. `deploymentHref` makes each id a link. |
| `settings`    | `{ resource }` | The Settings tab, for an app that keeps it on this page instead of the `edit/edit-resource` route.                                                                                          |

| Event                | Payload          | When                                                        |
| -------------------- | ---------------- | ----------------------------------------------------------- |
| `resource-action`    | `(event, value)` | Copy URL (`copy-url`) or Settings (`settings`) in the menu. |
| `connect-repository` | `(event)`        | Connect Git repository under Source.                        |
| `retry`              | `(event)`        | Try again in the error state.                               |

`parts/resource-build-tab.vue` draws no tab bar, so it fits the `build` slot; `parts/resource-build-page.vue` is the same tab under its own tab bar. The tab takes `connected`, `saving`, `providersHref` (where Manage connected providers leads; empty hides it), `repository`, `framework` and `token` (an empty `framework` or `token` hides its row or band) and the stored `settings`, which may arrive after the tab mounts, and emits `connect`, `disconnect`, `deploy` and `save` with the settings. It asks before unsaved edits are lost (`useLeaveGuard`, scoped to the tab): with the router guard installed, a change of route or of `?tab=` opens the leave dialog; a page that switches its tabs without the router awaits the tab's exposed `confirmLeave()` first, as `resource-build-page.vue` does.

The Build pages (`parts/resource-build-page.vue` behind ResourceBuild, with a required `name`, `parts/application-build-page.vue` behind ApplicationBuild) report the repository's danger action:

| Event        | Payload   | When                                                                                             |
| ------------ | --------- | ------------------------------------------------------------------------------------------------ |
| `disconnect` | `(event)` | Disconnect beside the connected repository. Confirm in a `ConfirmDialog`: pushes stop deploying. |

`parts/application-build-page.vue` also takes `application` (required), `versions`, `deployments`, `settings`, `token`, `saving`, `saveError` and `deploying` and binds `v-model:tab`; it sends no request and runs no timer. `saveError` shows in a danger `Alert` at the top of the Build form, scrolled into view and announced, until the next save starts. It emits `save` with the event and the build settings (they count as saved, and the leave guard lets go, when `saving` turns false with no `saveError`, or at once when the `save` handler sets no `saving`) and `deploy` with the event and the source the drawer names; the app runs the deploy and raises its toasts, as ApplicationBuild does with sample timings.

- The Versions table (`parts/resource-versions-table.vue`) takes `versions` (`ResourceVersionRow[]`, newest first), and says No versions yet when they are left out or empty and nothing loads. `states` maps a state key to its `StatusIndicator` (Deployed, Ready and Archived by default), `latestId` marks Latest (the first row by default), `deployableStates` decides where Deploy is enabled, `loading` shows loading rows and `versionHref` builds each name's `TableCellLink` and the link of Open configuration; left out, both emit `open` when `openable` is set, otherwise the name is plain text and the row menu holds Deploy alone. A `PropertyFilter` filters by free text, Version, Description, Status (the states) and Created; Columns is a checkbox menu that hides Description, Status or Created; Download CSV exports the rows shown. Filters that match nothing show a medium `ListState` (No matching versions) with Clear filters; a resource with no version reads No versions yet. It emits `refresh` `(event)`, `open` `(event, version)` from a name or Open configuration when `openable` is set, and `deploy` `(event, version)`; it fetches nothing and fakes no reload.

The tab row's Deploy is `parts/deploy-action.vue`; its `label` prop (default `Deploy`) reads `Build and deploy` when the resource follows the `latest` version policy, so one action builds the draft and deploys it.

To go live, render the block from a page that owns the request and the route:

```vue
<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useResource } from '@/api'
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

The page is the parent of one child route per tab; a child renders nothing of its own (the block draws every panel), it only names the tab (`TabOutlet` is the app's component that renders nothing), and the parent redirects the old `?tab=` links. While `tab` is `settings` the page renders `edit/edit-resource` in place of this block, with the same tab bar:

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

Then delete `sample.ts` and `variants/`.

## Live on API v6

The paths below come from a review of the API v6, not from a pinned contract: check each one
against the API reference before you wire it. A path marked not pinned yet has no confirmed endpoint.

| Prop / event         | API v6 (per the review)                   | Method                     |
| -------------------- | ----------------------------------------- | -------------------------- |
| `resource`           | the application item                      | `GET`, path not pinned yet |
| `retry`              | the same item again                       | `GET`                      |
| `resource-action`    | Copy URL copies; Settings opens its route | none                       |
| `connect-repository` | opens the Build tab                       | none                       |
| `v-model:tab`        | the open child route                      | none                       |

An application in v6 has `id`, `name`, `modules`, `debug`, `last_editor` and `last_modified`. The
summary card keeps every fact the pattern needs; `azion-application.ts` fills what v6 supplies
and lists the rest in `unavailable`, so each reads Not available instead of a claim:

| Block field (`ResourceDetailResource`) | v6 field (`AzionApplication`)  | When v6 has no such field                                        |
| -------------------------------------- | ------------------------------ | ---------------------------------------------------------------- |
| `name`                                 | `name`                         | always present                                                   |
| `modifiedAt`, `modifiedBy`             | `last_modified`, `last_editor` | always present; the card shows Last modified in place of Created |
| `createdAt`, `createdBy`               | none                           | `created` unavailable: the Last modified fact takes its place    |
| `domain`                               | none                           | the subject reads Address not available; Visit is hidden         |
| `deploymentId`, `environment`          | none                           | Deployment reads Not available, never None                       |
| `status`, `statusSeverity`             | none                           | Status reads Not available, never Not deployed                   |
| `framework`, `frameworkIcon`           | none                           | the Framework fact is hidden                                     |

Addresses: the block builds the tab addresses from `name` by default; a v6 page passes `tabHref`
to build them from the application `id` (`/resources/1774/build`), because a name can change. `modules` and `debug` belong to the
version Settings tab (`detail/detail-version`), not to this summary.

## Do

- Keep the content in `layout-column` with its boundary inset, under the full-bleed tab bar.
- Open the Overview tab on the summary card; every other section comes after it.
- Name the resource in the breadcrumb, not in a `PageHeader` title above the card.
- Put the one primary action (Deploy) on the tab row, medium and outlined; keep Visit in the summary.
- Give Versions and Deployments the `view/view-table` shape scoped to this resource: a small section heading, pages of 10, an `EmptyState` for none yet.
- Raise toasts with `toast` only; the app mounts the one region (`ToastPlugin`, or one root `Toaster` as in `shell/shell-console`); this page body never renders a `Toaster`.

## Don't

- Don't put the tab name in the breadcrumb, or repeat the resource name as a large heading.
- Don't add a second primary button to the tab row or the summary card.
- Don't build a `PageHeader` over a `Card` of `KeyValueList` (a settings card or drawer shape), swap in a `KeyValueList` for one resource type, hand-roll the facts grid or spread facts across cards: one summary card in bands, `SummaryFacts` and `SummaryFact`, Created and Last modified as relative time.
- Don't hide the live address behind the actions menu; it is the card's primary link.
- Don't leave an empty fact blank: show the action that fills it (Connect Git repository under Source), or a muted word (None, Not deployed) when nothing can yet.
- Don't show Visit for a resource with no address yet.

## Copy

- **Translate or reword through `labels`:** every string lives in `resource-copy.ts`; pass `labels` with any key (`{ tabOverview: 'Visão geral' }`) to replace it.
- **Breadcrumb:** module, then the resource name as created, e.g. "Resources" › "analytics-app".
- **Tabs:** one or two nouns, e.g. "Overview", "Versions", "Build", "Deployments", "Settings".
- **Fact labels:** a short noun, sentence case, no colon, e.g. "Deployment", "Domains", "Status", "Created", "Source", "Framework".
- **Created:** relative time and author, e.g. "2 weeks ago by John Smith".
- **Actions:** a verb, e.g. "Visit", "Deploy", "Redeploy"; menu options "Copy URL", "Settings".
- **Link tooltips:** say where the link goes, e.g. "Open analytics-app-z1x2c3.example.com in a new tab".
- **State band:** one sentence on the next step, e.g. "To deploy to Production, drop your project anywhere on this page, connect Git, or run platform deploy via the CLI."
- **Failure banner:** what failed and what still serves, without an em dash, e.g. "A rule with the same behavior is already bound to this service, so the manifest was refused."
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The body renders no landmark: the layout owns the rail, header and single `main` holding tab bar and content.
- A visually hidden `h1` of the resource name (the layout's breadcrumb shows it), rendered by the tab bar part before the tabs, heads the page: a tab's `PageHeader` takes `heading-level="2"` and a band in it is a `Subheader`.
- The tab bar is a tablist; arrow keys move between tabs and the active tab is announced.
- New-tab links add visually hidden "(opens in a new tab)"; decorative icons are `aria-hidden`.
- Every icon-only button has an `aria-label` and a `Tooltip` with the same words ("Resource actions", "Add domain").
- Status is a `StatusIndicator` with a text label, never color alone.
- In the build variants (Application build, Resource build), `⌘ S` (`Ctrl S` off Apple) saves like Save only while the `SaveBar` shows unsaved changes; Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

Grouped by resource type; a deployment's page (DeploymentDetail, DeploymentError, DeploymentQueued) is `detail/detail-deployment-logs`.

### Resource

- ResourceOverview: a CLI-made resource's Overview (`resource`, `tab` is `overview`): the summary card then Get started; any other `tab` shows the Open link to its child route. For a repository-connected resource, put the repository and branch in the `source` slot of `parts/resource-summary-card.vue` and say in its state band that a push deploys.
- Loading: `loading`, no `resource` yet: the resource page wire (tab bands over a heading and a card of rows) in one busy `role="status"` region; with a `resource`, `loading` changes nothing.
- Error: `error` set, the state-error-page look in the body: 401 or 403 You don't have access, with the request ID to quote; 404 Could not find, with View resources; else Could not load with Try again, which emits `retry` (the parent sets `loading` and clears `error` while refetching).
- NoDeployment (`deploymentId: ''`; FirstDeploy shows the card before and during the first deploy): Not deployed yet in place of the address, None, None and Not deployed as muted values, no Visit.
- FirstDeploy: the summary cards before and during the first deploy: Not deployed yet for the address, None, Not deployed and Not yet as muted values, no Visit, Connect Git repository and Project upload under Source; a deploying service reads Deploying: Build (loading `StatusIndicator`), one serving nothing Inactive.
- ResourceVersions: a small Versions heading with New version over the controls row (`PropertyFilter`, Refresh, Download CSV, Columns) and the versions table.
- ResourceBuild: with no repository, the Git repository, Build configuration and Deployment bands, a save bar once a command changes.
  - Connected (`connected`; press Continue with GitHub in the preview): the provider row with Disconnect, the Production branch and Preview branch rows, the Build configuration and Deployment bands, a save bar once a value changes.
- NotFound: a link to no resource: the trail ends on the missing name (`ConsoleLayout.Breadcrumb`), the body is the 404 Could not find with View resources. Its part `ResourceNotFound` (on `ResourceErrorState`, copied by `azion-ui add`) serves any route naming a missing record (detail, edit form, deploy run): pass `name` (from the link), `resources-href` (your list, default `/resources`, for the trail and View resources) and `:show-breadcrumb="false"` when the page sets its own `ConsoleLayout.Breadcrumb`, so the header does not get two.

### Service

- Service: the service summary with its domains, environment menu, ID and the Deployment Settings band.
- ServiceOverview: the environment crumb as the page's `ConsoleLayout.Breadcrumb`, Deploy on the tab row, the production checklist and the topology on `FlowDiagram` (policy, error page and origin slots staged until Deploy).

### Policy

- Policy: the policy summary with the resource it protects, a Rules shortcut, its status, environment, rule count and modules.

### Application

- Application: a whole application page, five tabs; `application` (`ApplicationOverviewApplication`: name, host, deployment, version, and optional framework, source and creation; a fact left out is hidden) feeds heading, summary card, topology node and deploy drawer; key it by the application: it reads the name once for its toasts. Overview: summary card, then the `FlowDiagram` topology (domain, workload, firewall, application, function instance); Versions and Deployments: a small `Subheader` over a flush `DataTable`; Build and Settings open their own routes. Binding or removing the firewall or function stages it: dashed node, Staged status, a polite status line naming it, the count as a warning `Tag` beside Deploy. Deploy opens a `Drawer` listing each change from and to, then a loading toast, then the state-async-submit toast with **Edit** (back to the Overview topology) and **Redeploy**, never View deployments.
- ApplicationBuild: an application page, five tabs. Dragged files raise the dashed drop target of `state/state-project-intake`; a drop or Deploy opens a deploy `Drawer` naming the source, reported by the state-async-submit toast with Edit and Redeploy. Leaving the Build tab unsaved asks first in a `ConfirmDialog`. With no repository the Git repository band holds the application's connect card: a bordered `EmptyState`, Connect your repository, Continue with GitHub centred under it (`ResourceBuildRepository` `bordered`).

## Related

- `view/view-table`: the list whose rows lead here.
- `detail/detail-get-started`: follows the summary of a resource made from the CLI.
- `detail/detail-production-checklist`: the card on a service overview.
- `detail/detail-deployment-logs`: a deployment's page and a create flow's streamed steps.
- `detail/detail-version`: where a Versions row leads.
- `create/create-deploy-drawer`: the drawer Deploy opens.
- `state/state-project-intake`: the drop target of an application page.
- `detail/detail-invocations`: an invocation's page (request path, trace, logs) and its summary card.
- `edit/edit-resource`: the Settings tab of a resource (the same five tabs) and of a service.
- `shell/shell-console`: the `ConsoleLayout` this body renders in (`skills/azion-ui-navigation`, `skills/azion-ui-layout`).
