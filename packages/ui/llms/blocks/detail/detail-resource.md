# DetailResource (`detail/detail-resource`)

> The Overview tab of a resource detail page: the full-bleed tab bar, sticky while the layout scrolls, then the column that opens on the resource summary card. The resource overview follows it with Get started for a resource made from the CLI, and the same page plots its Versions tab (the versions table) and its Build tab (repository, build configuration and token bands); the service overview follows the summary with the production checklist and the deployment topology. The summary card on its own, in its resource, service and policy shapes, is the Resource, Service and Policy variants: a subject band with the primary link and the actions, a band of labelled facts, and a state band on the canvas fill. A deployment's own page (success, failure, queued) is the `detail/detail-deployment-logs` block and one function run is the `detail/detail-invocations` block. The FirstDeploy variant draws the summary cards before and during the first deploy, ResourceBuildConnected the Build tab with a connected repository, and ApplicationBuild the application page with a Build tab and the project drop target. The Application variant is a whole application page with the same five tabs, whose Overview follows the summary with a deployment topology built on `FlowDiagram`; its staged binds deploy through a `Drawer` and the Edit and Redeploy toast. The version page of a resource is the `detail/detail-version` block and the deploy drawers opened from these pages are the `create/create-deploy-drawer` block. The Deployments tab of a resource and of a service is the TableView controls row over a deployments table, scoped to the resource (the resource tab adds a small Deployments heading with Documentation and an outlined Deploy action); the Settings tab of a resource (the same five tabs: Overview, Versions, Build, Deployments, Settings) is the primary of `edit/edit-resource`, and the service Settings tab is one of its variants. Built from `PageHeader`, `PageTabs`, `Subheader`, `SettingsGroup`, `SettingsRow`, `SaveBar`, `Tabs`, `DataTable`, `EmptyState`, `PasswordInput`, `Card`, `DropdownMenu`, `Popover`, `Accordion`, `FlowDiagram`, `Item`, `Drawer`, `Alert`, `CodeBlock` and `ToggleGroup`; the summary card variants add `Button`, `IconButton`, `Tag`, `StatusIndicator`, `Avatar`, `CopyButton` and `Tooltip`. A page body for ConsoleLayout: the layout owns the rail, the header with the breadcrumb (a service's environment crumb is its `breadcrumbs` slot) and the main. The tab row's Deploy (`parts/deploy-action.vue`) takes a `label`, e.g. Build and deploy under the latest version policy. The Versions, Build, Deployments and Settings tabs take their panels from the `versions`, `build`, `deployments` and `settings` slots; a tab left without one shows an `EmptyState` whose Open link `tabHref` builds (`/resources/<name>/<tab>` by default). While the resource loads (`loading` with no `resource`) a full-page wire of the resource page stands in for it; a failed request (`error`) shows You don't have access for 401 or 403, Couldn't find for 404 with View resources, and Couldn't load with Retry otherwise, each with the request ID when there is one.

- Surface: app
- Source: `blocks/detail/detail-resource/detail-resource.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-resource")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `ethanBrooksAvatar`, `jordanKimAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `womanAvatar`, `manAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), `FlowDiagramBind`, [FlowDiagram](../../components/flow-diagram.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [InputGroup](../../components/input-group.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusCode](../../components/status-code.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Timestamp](../../components/timestamp.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-async-run`, `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-media-query`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

overview page; resource overview; detail page; summary page; application overview; página de visão geral; detalhe do recurso; página de resumo; details page with tabs; versions tab; build tab; detalhe com abas; resource summary; summary card; overview card; resource facts; status card; resumo do recurso; cartão de resumo; visão geral; details page; resource details; página de detalhes; application detail; application tabs; deployment topology; detalhe da aplicação; topologia; first deploy; not deployed; connected repository; primeiro deploy; resource overview tabs; service details; policy details; resource loading; resource not found; load error; carregando recurso; recurso não encontrado; tab content; tab routes; conteúdo da aba

The second-level page of one resource. The user arrives from a list row or a deploy flow to answer three questions about it: where it lives and whether it is serving, what it is made of, and what to do next. The page names the resource in the breadcrumb, splits its concerns into tabs, and opens the Overview tab on one summary card of facts, followed by whatever the resource needs next: Get started for a resource made from the CLI, the production checklist and topology for a service. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header with the breadcrumb, the ⌘K palette and the `main`.

## When to use

- Use detail-resource for the detail page of every resource the console lists: an application, a function, a domain, a workload, a policy, a certificate, a bucket. The page a list row opens is this page, whatever the resource is.
- A user opens one resource from its list or from a deploy flow.
- The resource has concerns beyond its summary (versions, build, code, settings, deployments): each one is a tab. A resource with only its summary keeps the summary card and drops the tab bar.
- The user needs the live address, the status and the latest change of a resource at a glance, with Visit and the resource actions one click away.

## When not to use

- Many resources of one type to compare and filter: use `view/view-table`.
- Editing one version's settings, source or rules: use `detail/detail-version`.
- Changing a resource's settings in a form: use `edit/edit-resource` or `settings/settings-form`.
- One deployment, as it streams in a create flow or on its own page (live, failed, queued): use `detail/detail-deployment-logs`.
- One function run end to end (summary, trace, logs): use `detail/detail-invocations`.
- Records the resource holds and edits as a list (the records of a DNS zone): use `detail/detail-dns-zone`.
- A drawer, a dialog or a settings card that shows a few facts beside a form: use `KeyValueList` there. On the resource's own page the facts are the summary card's.

## Building blocks

### A. Tab bar — `PageTabs`, `Tabs`, `EmptyState` (required)

A full-bleed `PageTabs` with one `Tabs.Trigger` per concern: Overview, Versions, Build, Deployments, Settings, first in the body and in a `sticky top-0` wrapper on the canvas fill, so it stays in view while the layout's content region scrolls the tab under it. On a tabbed page the primary action (an outlined Deploy) sits on the tab row at medium size. Each tab is a child route of the resource page (`/resources/<id>` for Overview, `/resources/<id>/<tab>` for the others), as GitHub, Vercel and Stripe address theirs: the page route renders the block once, its children name the tab, so a tab switch keeps the tab bar mounted, only the panel animates, and `ConsoleLayout` leaves focus on the tab instead of moving it to the `h1` (`useAppNavigation` reads sibling children of one nested route as the same page). An old `?tab=` link redirects to its path. A variant renders the open tab's panel (Application renders all of its panels), and a tab whose panel the variant does not draw shows an `EmptyState` with an Open link to its child route, so no tab is dead. The primary takes each panel from the slot named after its tab and the Open address from `tabHref`. A resource has one tab set on every page: the Settings tab is the `edit/edit-resource` page, which draws the same five tabs, so moving between the overview and the settings keeps the bar in place.

### B. Summary subject band — `Card`, `TableCellLink`, `Button`, `DropdownMenu`, `IconButton` (required)

`Card :padded="false"` opens the tab. Its first band holds the resource glyph and its primary link, the live address as a `TableCellLink`, which opens it in a new tab and names it in its tooltip, then a secondary Visit `Button` that opens the same address in a new tab (`href`, `target="_blank"`) and an outlined Resource actions `IconButton` that opens a `DropdownMenu` placed `bottom-end` with Copy URL and, in its own group, Settings.

### C. Summary facts band — `TableCellLink`, `Tag`, `StatusIndicator`, `Avatar` (required)

A grid of label and value pairs, one column below `sm` so no value runs into the next: Deployment (the ID as a `TableCellLink` to `deploymentHref`, with a Production `Tag`), Domains, Status as a `StatusIndicator`, Created as a relative time with the author `Avatar`, Source and Framework. Each label is a small muted span over its value; a value that opens something is a `TableCellLink` (default text, underlined on hover, its own tooltip saying where it goes), never a blue `Link`, a `Button variant="link"` or a `Link` wrapped in a `Tooltip` (LNK-1). The route comes from the app (`deploymentHref`), never written in the block. Every fact uses `SummaryFacts` and `SummaryFact`; never hand-roll the grid or a `dl`. A service adds custom domains (with a transparent small `IconButton`, Add a custom domain, inside a `Tooltip`), environments and its ID with a `CopyButton`; a policy adds its rules and modules.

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

## Build tab

- **The connected repository is a provider row**, `parts/build-repository-row.vue`, the same shape as the Source control rows of `settings/settings-form`: an `Item` with the provider glyph in a bordered tile, the repository name as its plain title, `Connected with <account>` under it (the repository's owner) and an outline medium Disconnect. Disconnect is not a danger fill: the confirmation dialog it opens carries the danger.
- **A branch is a rule, not a name.** Production branch and Preview branch are `parts/build-branch-row.vue`: one `InputGroup` holding the `az az-git-branch` glyph in an `InputGroup.Addon`, a `Select` with Branch is, Branch starts with and Branch matches (`v-model:match`, `is` by default), and the branch in a monospace `Input`. Pushes to every branch the rule matches deploy.
- **A command keeps its default until it is overridden.** Build command and Deploy command are `parts/build-command-row.vue`: the field is disabled and empty, the default the CLI runs shows as its placeholder, and an Override `Switch` after it enables the field (`v-model:override`). An empty overridden field still runs the default. The field takes the sans face: the command is something to type, not a value to copy.
- Both rows are `SettingsRow variant="stacked"`, with what the setting does in `hint` (the help glyph beside the title) instead of a description line, so the field takes the full measure of the card.
- The defaults come from `buildCommandDefaults` in `sample.ts`; feed the ones the project's preset resolves to.
- **The save bar is the settings save bar.** The Build tab saves like every resource Settings tab (`edit/edit-resource`): the floating `SaveBar` is the sibling of the `layout-column-form` column, never inside it, so it spans the scroll region; it says `You have unsaved changes.` and `Saving changes…` while the save runs; and the Build `Tabs.Trigger` carries the `dirty` mark off the same flag. `test/standards/save-bar-placement.test.mjs` fails a floating bar nested in a page column.

## Breadcrumb and environment

- The trail is in the layout's header: `breadcrumbs` from the route meta (`module › resource name`, e.g. Resources › analytics-app), or the page's own `ConsoleLayout.Breadcrumb`. A page body never renders `Breadcrumb`, `AppHeader` or a `<main>`.
- A service ends the trail on its environment. That crumb is a control, so the page sets the trail itself: `ConsoleLayout.Breadcrumb` with the module and the service as `items` and, in its default slot, a `Select` with `variant="ghost"` and `size="small"` (no `w-full`: it sizes to its value like a crumb), labelled `Switch environment`, with a search `Input`, each environment tagged with its deployment policy and Add environment at its foot. The environment is part of the route, so picking one navigates and the page reads it. ServiceOverview and `shell/shell-console` (DetailPage) show it.
- The layout hides its breadcrumbs while compact, so below md the service summary's Deployment Settings band carries its own environment menu.

## Deployment topology

- The topology sits on the Overview, under the summary card; a resource, a service and an application all keep the same five tabs (Overview, Versions, Build, Deployments, Settings), and none adds a Topology tab.
- Use `FlowDiagram` (`nodes` + `edges`, with `FlowDiagramBind` in its `actions` slot) for the path a request takes to the resource (Application and ServiceOverview both do). A pick from a node's bind menu is pending on the node until its Apply control confirms it (Cancel or Escape drops it); only the confirmed `bind`, a change or a removal is staged on the node, counted beside Deploy and listed in the deploy `Drawer`; the run ends in the state-async-submit toast with Edit and Redeploy. A detail-production-checklist step that binds a slot (Bind Policy, Bind Error Page) scrolls to the topology and expands that node instead of opening a separate form.
- From a 64rem viewport the diagram is `orientation="horizontal"`, so the branches (Policy to Error Page, Resource to Origin and Storage) keep their connectors and the row scrolls sideways when it is wider than the page; below it stays `responsive` and stacks.
- Count the service's hostnames from one list: the `+N` popover, its heading and the Domains node read the same `serviceDomains`. The aliases are generated hostnames, so Custom domains stays None until the user adds one.
- Bind, create and remove act on staged state only. Nothing reaches Production until Deploy, and the deploy drawer lists every staged change before it runs.
- Show the staged count on the tab row next to Deploy, so it stays visible from every tab.
- Report the deploy through the package run store (`@aziontech/ui/use-async-run`): one state-async-submit toast with Edit and Redeploy that keeps reporting after the page unmounts, and clear the staged marks once it succeeds. `useTopologyStaging` takes a `request` function that sends the staged changes to the API: the bindings apply and the live toast shows only once it resolves; a rejection keeps every change staged and swaps the toast for a failed one with the error and Redeploy.
- The tab row's Deploy is `parts/deploy-action.vue`; its `label` prop (default `Deploy`) reads `Build and deploy` when the resource follows the `latest` version policy, so one action builds the draft and deploys it.
- The Versions table (`parts/resource-versions-table.vue`) takes its rows through `versions` (`ResourceVersionRow[]`, newest first) and falls back to the sample only when they are left out and nothing loads. `states` maps a state key to its `StatusIndicator` (Deployed, Ready and Archived by default), `latestId` marks Latest (the first row by default), `deployableStates` decides where Deploy is enabled, `loading` shows the table's loading rows and `versionHref` builds each name's `TableCellLink`; left out, the name is a link-style button that emits `open` when `openable` is set, and plain text otherwise. A `PropertyFilter` filters by free text and by Version, Description, Status (the states) and Created, Columns is a checkbox menu that hides Description, Status or Created, and Download CSV exports the rows shown. It emits `refresh` `(event)`, `open` `(event, version)` from a name or Open configuration, and `deploy` `(event, version)`; it fetches nothing and fakes no reload.
- `azion-ui add detail/detail-resource` brings every part of this page (the Versions table `parts/resource-versions-table.vue` included) but not the version switcher: it lives in `detail/detail-version`, so run `azion-ui add detail/detail-version` for a version's own page and its switcher.
- A node that collects many resources adds to itself through the diagram's `actions` slot: the Domains node of ServiceOverview carries an outlined small `IconButton` (`az az-plus`) named Add domain inside a `Tooltip`, picked by `node.key === 'domains'`. Never hand-draw a node card to get the `+`.

## Data

The primary (ResourceOverview) takes the resource through a prop, owns the open tab as a model and emits its actions; it fetches nothing. `ResourceDetailResource`, `ResourceDetailTab` and `ResourceDetailProps` are exported from `detail-resource.vue`, and `sample.ts` holds the sample resource the block renders when `resource` is left out. The other variants are whole screens of their own (a service, a policy, an application with working tabs); their records are in `sample.ts` too.

The parts of those screens report their controls instead of acting on their own: the service summary card takes `service` (ID, domains, custom domains, environments, author with photo, creation date) and emits `select` from its actions menu, `add-domain` and `add-environment`; the application Versions tab reads its states (`active`, `ready`, `draft`) from the catalog and emits `add-version`; the resource versions table emits `refresh`, `open` and `deploy`; the resource Build page emits `save (event, settings)`, `deploy` and `connect`, and takes `saving` from the parent, counting the settings as saved when it turns false. The state band sentence is one catalog entry (`deployHint`, `buildHint`) with `{drop}`, `{command}` and `{branch}` placeholders, so a translation can move the command anywhere in the sentence.

| Prop / model    | Type                                 | What it does                                                                                                                                                                                                    |
| --------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resource`      | `ResourceDetailResource`             | The summary: address, deployment and environment, status, creation, framework; its `name` builds the tab addresses.                                                                                             |
| `v-model:tab`   | `ResourceDetailTab`                  | The open tab (`overview` by default); a route-driven page binds it to the `tab` query.                                                                                                                          |
| `loading`       | `boolean`                            | The resource is loading: with no `resource` passed, the resource page wire (`parts/resource-page-skeleton.vue`, the ResourcePage wire of `state/state-page-skeleton`) stands in for the page, never the sample. |
| `error`         | `ResourceErrorInput`                 | The failed request (`@aziontech/ui/utils/resource-error`). 401 or 403: You don't have access, with the request ID; 404: Couldn't find, with View resources; anything else: Couldn't load with Retry.            |
| `resourcesHref` | `string`                             | The address of the resource list, for View resources on the not-found state (default `/resources`).                                                                                                             |
| `tabHref`       | `(tab: ResourceDetailTab) => string` | Builds the address the Open link of a tab with no slot content leads to. Left out, it is `/resources/<name>/<tab>`.                                                                                             |

The Versions, Build, Deployments and Settings tabs take their content from slots named after them. Left out, a tab shows the `EmptyState` with Open, linking to its route through `tabHref`, so the app either renders the tab in the page or sends the person to its own route, without editing the copy.

| Slot          | Scope          | What goes in it                                                                                                    |
| ------------- | -------------- | ------------------------------------------------------------------------------------------------------------------ |
| `versions`    | `{ resource }` | The Versions tab: a small Versions heading over `parts/resource-versions-table.vue`, as ResourceVersions draws it. |
| `build`       | `{ resource }` | The Build tab: the repository, build configuration and token bands.                                                |
| `deployments` | `{ resource }` | The Deployments tab: the controls row over the deployments table, scoped to the resource.                          |
| `settings`    | `{ resource }` | The Settings tab, for an app that keeps it on this page instead of the `edit/edit-resource` route.                 |

| Event                | Payload          | When                                                        |
| -------------------- | ---------------- | ----------------------------------------------------------- |
| `resource-action`    | `(event, value)` | Copy URL (`copy-url`) or Settings (`settings`) in the menu. |
| `connect-repository` | `(event)`        | Connect Git repository under Source.                        |
| `retry`              | `(event)`        | Retry in the error state.                                   |

The Build pages (`parts/resource-build-page.vue` behind ResourceBuild and ResourceBuildConnected, `parts/application-build-page.vue` behind ApplicationBuild) report the repository's danger action:

| Event        | Payload   | When                                                                                              |
| ------------ | --------- | ------------------------------------------------------------------------------------------------- |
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

This repository holds no pinned API v6 contract. Every mapping below is per the console review;
a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the
API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

| Prop / event         | API v6 (per the review)                   | Method                     |
| -------------------- | ----------------------------------------- | -------------------------- |
| `resource`           | the application item                      | `GET`, path not pinned yet |
| `retry`              | the same item again                       | `GET`                      |
| `resource-action`    | Copy URL copies; Settings opens its route | none                       |
| `connect-repository` | opens the Build tab                       | none                       |
| `v-model:tab`        | the `tab` query                           | none                       |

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

- Keep the content in `layout-column` with its boundary inset, and let the tab bar run full-bleed above it.
- Open the Overview tab on the summary card; every other section of the tab comes after it.
- Name the resource in the breadcrumb, not in a `PageHeader` title above the card.
- Put the one primary page action (Deploy) on the tab row, medium and outlined; keep Visit in the summary.
- Give Versions and Deployments the same table shape as `view/view-table`, scoped to this resource, with a small section heading, pages of 10 and an `EmptyState` for none yet.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't put the tab name in the breadcrumb, or repeat the resource name as a large heading.
- Don't add a second primary button to the tab row or the summary card.
- Don't build a resource's page as a `PageHeader` over a `Card` of `KeyValueList`. That is the shape of a settings card or a drawer; the resource page is the shell and the summary card, for every resource.
- Don't hand-roll the facts grid or swap in a `KeyValueList` for one resource type: use `SummaryFacts` and `SummaryFact`, with Created and Last modified as relative time.
- Don't spread the facts across several cards; one summary card holds them in bands.
- Don't hide the live address behind the actions menu; it is the card's primary link.
- Don't render empty facts as blank space; show the action that fills them, e.g. Connect Git repository under Source, or a muted word (None, Not deployed) when nothing can fill them yet.
- Don't show Visit for a resource that has no address yet.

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

- The body renders no landmark of its own: the layout's single `main` holds the tab bar and the tab content, and the rail and header are the layout's.
- The page names itself with a visually hidden `h1` of the resource name (the layout's breadcrumb shows it), rendered by the tab bar part before the tabs, so the tab panels' headings sit under it: a tab's `PageHeader` takes `heading-level="2"` and a band inside it is a `Subheader`.
- The tab bar is a tablist; arrow keys move between tabs and the active tab is announced.
- Links that open a new tab add "(opens in a new tab)" in visually hidden text; decorative icons are `aria-hidden`.
- Every icon-only button has an `aria-label` and a `Tooltip` with the same words, e.g. "Resource actions", "Add domain".
- Status uses a `StatusIndicator` with a text label, never color alone.
- In the build variants (Application build, Resource build, Resource build connected), `⌘ S` (`Ctrl S` off Apple) saves while the `SaveBar` shows unsaved changes, the same as Save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

Grouped by the resource type the page shows. A deployment's own page is `detail/detail-deployment-logs` (DeploymentDetail, DeploymentError, DeploymentQueued) and one function invocation is `detail/detail-invocations`.

### Resource

- ResourceOverview: the Overview tab of a resource made from the CLI (`resource`, `tab` is `overview`), the summary card followed by Get started; any other `tab` shows the Open link to its child route.
- Resource: the summary card alone, in its resource shape.
- Loading: `loading` with no `resource` yet. The resource page wire, tab bands over a heading and a card of rows, in one busy `role="status"` region; the sample never shows, and with a `resource` already set `loading` keeps the page as it is.
- Error: `error` set. The state-error-page look in the page body. A 401 or 403 reads You don't have access, with the request ID to quote; a 404 reads Couldn't find, with View resources; anything else reads Couldn't load and offers Retry, which emits `retry`; the parent sets `loading` and clears `error` while it fetches again.
- NoDeployment: the same page for a resource never deployed (`deploymentId: ''`): the summary reads Not deployed yet in place of the address, with None, None and Not deployed as muted values and no Visit.
- FirstDeploy: the summary cards before and during the first deploy. A resource never deployed shows Not deployed yet in place of the address, None, Not deployed and Not yet as muted values, Connect Git repository and Project upload under Source, and no Visit; a service on its first deploy reads Deploying: Build with a loading `StatusIndicator`, and one that serves nothing reads Inactive.
- ResourceVersions: the Versions tab, a small Versions heading with New version over the controls row (a `PropertyFilter`, Refresh, Download CSV, Columns) and the versions table.
- ResourceBuild: the Build tab, the Git repository, Build configuration and Deployment bands, with a save bar once a command changes.
- ResourceBuildConnected: the Build tab of a resource with a connected repository, its provider row with Disconnect, the Production branch and Preview branch rows, the Build configuration and Deployment bands, and the save bar once a value changes.
- NotFound: a resource link that points nowhere. The trail ends on the missing name through `ConsoleLayout.Breadcrumb` and the body is the 404 error state, Couldn't find, with View resources back to the list.

  The NotFound screen is the part `ResourceNotFound`, built on the error state `ResourceErrorState`, which `azion-ui add` copies with the block, so any page whose route names a record that does not exist (a detail, an edit form, a deploy run) can draw it in place of its body. Pass `name` (the id or name from the link), `resources-href` with the address of your list (default `/resources`, used by the trail and by View resources), and `:show-breadcrumb="false"` when the page already sets its own trail through `ConsoleLayout.Breadcrumb`, so the header does not get two.

### Service

- Service: the service summary with its domains, environment menu, ID and the Deployment Settings band.
- ServiceOverview: a service (its environment crumb is the page's `ConsoleLayout.Breadcrumb`), Deploy on the tab row, the production checklist and the deployment topology on `FlowDiagram` (policy, error page and origin slots staged until Deploy).

### Policy

- Policy: the policy summary with the resource it protects, a Rules shortcut, its status, environment, rule count and modules.

### Application

- Application: a whole application page body, with the five resource tabs. Overview is the summary card, then the deployment topology; Versions and Deployments are a small `Subheader` over a flush `DataTable`; Build and Settings open their own routes. The topology draws the request path with `FlowDiagram` (domain, workload, firewall, application, function instance). Binding or removing the firewall or the function only stages the change: the node turns dashed with a Staged status, a polite status line names it, and the tab row shows the count as a warning `Tag` beside Deploy. Deploy opens a `Drawer` that lists each staged change as from and to, then runs on its own: a loading toast, then the state-async-submit toast with **Edit** (back to the topology on the Overview) and **Redeploy**, never View deployments.
  It takes `application` (`ApplicationOverviewApplication`: name, host, deployment, version) and shows that application in the heading, the summary card, the topology node and the deploy drawer; left out, the sample `storefront-app` renders. Key it by the application, since it reads the name once for its toasts.
- ApplicationBuild: an application page body with Overview, Versions, Build, Deployments and Settings. Dragging files over the page raises the dashed drop target of `state/state-project-intake`; dropping them or Deploy opens a deploy `Drawer` naming the source, and the run reports through the state-async-submit toast with Edit and Redeploy. Leaving the Build tab with unsaved changes asks first in a `ConfirmDialog`. With no repository connected, the Git repository band holds the application's own connect card: a bordered `EmptyState`, Connect your repository, with Continue with GitHub centred under it (`ResourceBuildRepository` with `bordered`).

## Related

- `view/view-table`: the list a row of which leads here.
- `detail/detail-get-started`: the section that follows the summary for a resource made from the CLI.
- `detail/detail-production-checklist`: the card on a service overview.
- `detail/detail-deployment-logs`: a deployment's own page, and the steps a create flow streams.
- `detail/detail-version`: where a row of the Versions tab leads.
- `create/create-deploy-drawer`: the drawer the Deploy action opens.
- `state/state-project-intake`: the drop target an application page raises while files hover over it.
- `detail/detail-invocations`: the page an invocation summary opens, with its request path, trace and logs; it owns the invocation summary card.
- `edit/edit-resource`: the Settings tab of a resource (the same five tabs) and of a service.
- `shell/shell-console`: the `ConsoleLayout` this page body renders in; see `skills/azion-ui-navigation` and `skills/azion-ui-layout`.

## Variants

- `ResourceOverview` — primary (the files below)
- `Resource` — The summary card that opens a resource Overview tab: a subject band with the primary link and the actions, a band of labelled facts, and a state band on the canvas fill. It comes in three shapes — a resource, a service with its domains and environments, and a policy — each with its own facts and copy. Built from `Card`, `Button`, `IconButton`, `DropdownMenu`, `Popover`, `Tag`, `StatusIndicator`, `Avatar`, `CopyButton`, `Accordion`, `Alert` and `Tooltip`.
- `Service` — The service summary: the domain with its aliases in the overflow popover, the environment menu (shown below md only; from md up the breadcrumb carries the environment) and actions, the custom domains, status, service ID and creation, and the shared Deployment Settings band that expands into its policies.
- `Policy` — The policy summary: the resource it protects, a Rules shortcut and actions, then status, environment, rule count, last edit and the enabled modules, and what the policy inspects.
- `ResourceVersions` — The Versions tab of the same resource: the small Versions heading with New version, the controls row (a `PropertyFilter` over version, description, status and created, Refresh, Download CSV, Columns) and the paginated versions table, each row with its code-set name and Latest mark, the comment, the state as a StatusIndicator, who built it and when, and the Open configuration or Deploy actions. A version name links to its page with `versionHref`, or emits `open` when the table is `openable`.
- `ResourceBuild` — The Build tab of a resource made from the CLI: the small Build heading with an outlined Deploy, the Git repository band holding the Connect Git repository card, the Build configuration band with the read-only framework preset and the build and deploy commands, and the Deployment band with the API token. Editing a command raises the save bar.
- `ServiceOverview` — A service (its environment crumb is a transparent small select the page sets with `ConsoleLayout.Breadcrumb`): the outlined Deploy action sits on the tab row, the summary carries its Deployment Settings band (its own environment menu shows only below md, where the layout hides the breadcrumb), the production checklist expands into a drawer, and the deployment topology is a `FlowDiagram` from domains to storage, whose Domains node adds a domain from its `actions` slot: Policy, Error Page and Origin are bindable slots whose changes are staged, counted beside Deploy and listed in the deploy drawer, ending in the toast with Edit and Redeploy.
- `Application` — An application page body with the five resource tabs: Overview (the summary card with the live address, Visit and actions, the deployment, status, active version, framework, source and creation facts, and a band that sends settings changes to the active version, then the deployment topology, where `FlowDiagram` draws domain, workload, firewall, application and function instance), Versions and Deployments (a small `Subheader` over a `DataTable` each), and Build and Settings, which open their own routes. Binding or removing a firewall or function is staged: the tab row counts the changes in a warning `Tag`, Deploy opens a `Drawer` listing them, and the run reports through the state-async-submit toast with Edit (back to the topology on the Overview) and Redeploy.
- `NoDeployment` — The Overview of a resource that was created but never deployed: the summary reads Not deployed yet in place of the address, None for Deployment and Domains, Not deployed as its status and no Visit, the state band names the three ways to deploy (drop the project, connect Git, or the CLI), and Get started follows.
- `FirstDeploy` — The summary cards before and during the first deploy: a resource never deployed (Not deployed yet in place of the address, None for Deployment and Domains, Not deployed as its status, Not yet as its creation, Connect Git repository and Project upload under Source, and the state band naming the three ways to deploy), then two service cards whose Status reads Deploying: Build with a loading `StatusIndicator`, and Inactive.
- `ResourceBuildConnected` — The Build tab of a resource with a connected repository: the Git repository band holds the repository row (connected with its account) with Disconnect and the Production branch and Preview branch rows, each with how a branch matches (is, starts with, matches), then the Build configuration band, whose commands run the default until Override is on, and the Deployment band. Editing a branch or a command raises the save bar.
- `ApplicationBuild` — An application page body with the Overview, Versions, Build, Deployments and Settings tabs and no topology: the Overview summary says every push to the production branch deploys and that a project can be dropped on the page; dragging files over the page raises the dashed state-project-intake drop target, and dropping them (or Deploy on the tab row) opens a deploy `Drawer` that names the source and runs through the state-async-submit toast with Edit and Redeploy. The Build tab edits the connected repository branches and the build commands behind a save bar, and leaving it with unsaved changes asks first in a `ConfirmDialog` (`useUnsavedChanges`).
- `Loading` — The first paint of a resource page (`loading` with no `resource`): a full-page wire of the tab bar, the summary card and Get started as `Skeleton` shapes inside a busy status region, named for screen readers; the sample never shows.
- `Error` — A resource that failed to load (`error` with a 503 status): the page shows Couldn't load with the reason, a Retry that emits `retry`, and the request ID with a copy button. A 401 or 403 reads You don't have access, and a 404 reads Couldn't find with View resources.
- `NotFound` — A resource link that points nowhere: the trail ends on the missing name and the body is the 404 error state, Couldn't find, saying it may have been deleted or the link may be out of date, with View resources back to the list.

Each variant is the same screen in another state: `get_block("detail/detail-resource", { variant })`, or the file under `blocks/detail/detail-resource/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add detail/detail-resource`.

- `blocks/detail/detail-resource/detail-resource.vue` (`ResourceOverview`)
- `blocks/detail/detail-resource/sample.ts`
- `blocks/detail/detail-resource/use-topology-staging.ts`
- `blocks/detail/detail-resource/azion-application.ts`
- `blocks/detail/detail-resource/parts/application-deployments-tab.vue`
- `blocks/detail/detail-resource/parts/application-versions-tab.vue`
- `blocks/detail/detail-resource/parts/resource-summary-card.vue`
- `blocks/detail/detail-resource/parts/summary-modified.vue`
- `blocks/detail/detail-resource/parts/resource-tab-bar.vue`
- `blocks/detail/detail-resource/parts/summary-fact.vue`
- `blocks/detail/detail-resource/parts/summary-facts.vue`
- `blocks/detail/detail-resource/parts/summary-state-band.vue`
- `blocks/detail/detail-resource/parts/summary-subject-band.vue`
- `blocks/detail/detail-resource/parts/tab-route-empty.vue`
- `blocks/detail/detail-resource/parts/production-progress-tag.vue`
- `blocks/detail/detail-resource/parts/production-checklist-card.vue`
- `blocks/detail/detail-resource/parts/production-checklist-drawer.vue`
- `blocks/detail/detail-resource/parts/service-overview-tab.vue`
- `blocks/detail/detail-resource/parts/service-summary-card.vue`
- `blocks/detail/detail-resource/parts/service-deployment-settings.vue`
- `blocks/detail/detail-resource/parts/topology-panel.vue`
- `blocks/detail/detail-resource/parts/application-tab-panels.vue`
- `blocks/detail/detail-resource/parts/application-overview.vue`
- `blocks/detail/detail-resource/parts/resource-get-started.vue`
- `blocks/detail/detail-resource/parts/resource-not-found.vue`
- `blocks/detail/detail-resource/resource-copy.ts`
- `blocks/detail/detail-resource/parts/resource-error-state.vue`
- `blocks/detail/detail-resource/parts/resource-page-skeleton.vue`
- `blocks/detail/detail-resource/parts/application-build-form.vue`
- `blocks/detail/detail-resource/parts/build-branch-row.vue`
- `blocks/detail/detail-resource/parts/build-command-row.vue`
- `blocks/detail/detail-resource/parts/build-repository-row.vue`
- `blocks/detail/detail-resource/parts/build-token-group.vue`
- `blocks/detail/detail-resource/parts/application-build-overview.vue`
- `blocks/detail/detail-resource/parts/application-build-page.vue`
- `blocks/detail/detail-resource/parts/deploy-action.vue`
- `blocks/detail/detail-resource/parts/deploy-drawer.vue`
- `blocks/detail/detail-resource/parts/first-deploy-service-card.vue`
- `blocks/detail/detail-resource/parts/project-drop-target.vue`
- `blocks/detail/detail-resource/parts/resource-build-page.vue`
- `blocks/detail/detail-resource/parts/resource-build-git-mark.vue`
- `blocks/detail/detail-resource/parts/resource-build-repository.vue`
- `blocks/detail/detail-resource/parts/resource-versions-controls.vue`
- `blocks/detail/detail-resource/parts/resource-versions-table.vue`
- `blocks/detail/detail-resource/parts/service-environment-switch.vue`
- `blocks/detail/detail-resource/parts/topology-changes.vue`
- `blocks/detail/detail-resource/parts/summary-created.vue`
