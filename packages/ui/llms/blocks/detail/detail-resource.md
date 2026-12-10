# DetailResource (`detail/detail-resource`)

> The Overview tab of a resource detail page: the full-bleed tab bar, sticky while the layout scrolls, then the column that opens on the resource summary card. The resource overview follows it with Get started for a resource made from the CLI, and the same page plots its Versions tab (the versions table) and its Build tab (repository, build configuration and token bands); the service overview follows the summary with the production checklist and the deployment topology. The summary card on its own, in its resource, service and policy shapes, is the Resource, Service and Policy variants: a subject band with the primary link and the actions, a band of labelled facts, and a state band on the canvas fill. A deployment's own page (success, failure, queued) is the `detail/detail-deployment-logs` block and one function run is the `detail/detail-invocations` block. The FirstDeploy variant draws the summary cards before and during the first deploy, ResourceBuildConnected the Build tab with a connected repository, and ApplicationBuild the application page with a Build tab and the project drop target. The Application variant is a whole application page with Overview, Versions, Deployments and a Topology tab built on `FlowDiagram`, whose staged binds deploy through a `Drawer` and the Edit and Redeploy toast. The version page of a resource is the `detail/detail-version` block and the deploy drawers opened from these pages are the `create/create-deploy-drawer` block. The Deployments tab of a resource and of a service is the TableView controls row over a deployments table, scoped to the resource (the resource tab adds a small Deployments heading with Documentation and an outlined Deploy action); the service Settings tab is a variant of `edit/edit-resource`. Built from `PageHeader`, `PageTabs`, `Subheader`, `SettingsGroup`, `SettingsRow`, `SaveBar`, `Tabs`, `DataTable`, `EmptyState`, `PasswordInput`, `Card`, `DropdownMenu`, `Popover`, `Accordion`, `FlowDiagram`, `Item`, `Drawer`, `Alert`, `CodeBlock` and `ToggleGroup`; the summary card variants add `Button`, `IconButton`, `Tag`, `StatusIndicator`, `Avatar`, `CopyButton` and `Tooltip`. A page body for ConsoleLayout: the layout owns the rail, the header with the breadcrumb (a service's environment crumb is its `breadcrumbs` slot) and the main.

- Surface: app
- Source: `blocks/detail/detail-resource/detail-resource.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-resource")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), `FlowDiagramBind`, [FlowDiagram](../../components/flow-diagram.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [Popover](../../components/popover.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `use-shortcuts`, `use-unsaved-changes`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

overview page; resource overview; detail page; summary page; application overview; página de visão geral; detalhe do recurso; página de resumo; details page with tabs; versions tab; build tab; detalhe com abas; resource summary; summary card; overview card; resource facts; status card; resumo do recurso; cartão de resumo; visão geral; details page; resource details; página de detalhes; application detail; application tabs; topology tab; deployment topology; detalhe da aplicação; topologia; first deploy; not deployed; connected repository; primeiro deploy; resource overview tabs; service details; policy details; resource loading; resource not found; load error; carregando recurso; recurso não encontrado

The second-level page of one resource. The user arrives from a list row or a deploy flow to answer three questions about it: where it lives and whether it is serving, what it is made of, and what to do next. The page names the resource in the breadcrumb, splits its concerns into tabs, and opens the Overview tab on one summary card of facts, followed by whatever the resource needs next: Get started for a resource made from the CLI, the production checklist and topology for a service. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header with the breadcrumb, the ⌘K palette and the `main`.

## When to use

- Use detail-resource for the tabbed overview of one resource, service, policy or application.
- A user opens one resource, service, policy or application from its list or from a deploy flow.
- The resource has more than one concern (overview, versions, build, deployments) that each deserve a tab.
- The user needs the live address, the status and the latest deployment of a resource at a glance, with Visit and the resource actions one click away.

## When not to use

- Many resources of one type to compare and filter: use `view/view-table`.
- Editing one version's settings, source or rules: use `detail/detail-version`.
- Changing a resource's settings in a form: use `edit/edit-resource` or `settings/settings-form`.
- One deployment, as it streams in a create flow or on its own page (live, failed, queued): use `detail/detail-deployment-logs`.
- One function run end to end (summary, trace, logs): use `detail/detail-invocations`.
- A key and value list that belongs to the resource: use `detail/detail-dns-zone`.

## Building blocks

### A. Tab bar — `PageTabs`, `Tabs`, `EmptyState` (required)

A full-bleed `PageTabs` with one `Tabs.Trigger` per concern: Overview, Versions, Build, Deployments, first in the body and in a `sticky top-0` wrapper on the canvas fill, so it stays in view while the layout's content region scrolls the tab under it. On a tabbed page the primary action (an outlined Deploy) sits on the tab row at medium size. Each tab is its own route: a variant renders the open tab's panel (Application renders all of its panels), and a tab whose panel lives on another route shows an `EmptyState` with an Open link to it, so no tab is dead.

### B. Summary subject band — `Card`, `TableCellLink`, `Button`, `DropdownMenu`, `IconButton` (required)

`Card :padded="false"` opens the tab. Its first band holds the resource glyph and its primary link, the live address as a `TableCellLink`, which opens it in a new tab and names it in its tooltip, then a secondary Visit `Button` that opens the same address in a new tab (`href`, `target="_blank"`) and an outlined Resource actions `IconButton` that opens a `DropdownMenu` placed `bottom-end` with Copy URL and, in its own group, Settings.

### C. Summary facts band — `Link`, `Tag`, `StatusIndicator`, `Avatar`, `Tooltip` (required)

A grid of label and value pairs, one column below `sm` so no value runs into the next: Deployment (the ID as a small `Link` with a Production `Tag`), Domains, Status as a `StatusIndicator`, Created as a relative time with the author `Avatar`, Source and Framework. Each label is a small muted span over its value; links are `TableCellLink`s, whose tooltip says where they go. A service adds custom domains (with a transparent small `IconButton`, Add a custom domain, inside a `Tooltip`), environments and its ID with a `CopyButton`; a policy adds its rules and modules.

### D. Summary state band — `Button` (optional)

The last band, on the canvas fill, says what the user can do next in one sentence and ends on an outlined Documentation `Button`, e.g. how to deploy to production for a resource with nothing deployed.

### E. Get started — `Subheader`, `ToggleGroup`, `Card`, `CodeBlock` (optional)

For a resource made from the CLI, the `detail/detail-get-started` section follows the summary: a `Subheader` with the CLI or GitHub Actions `ToggleGroup`, then three numbered step `Card`s with a `CodeBlock` each.

## Breadcrumb and environment

- The trail is in the layout's header: `breadcrumbs` from the route meta (`module › resource name`, e.g. Resources › analytics-app), or the page's own `ConsoleLayout.Breadcrumb`. A page body never renders `Breadcrumb`, `AppHeader` or a `<main>`.
- A service ends the trail on its environment. That crumb is a control, so the page sets the trail itself: `ConsoleLayout.Breadcrumb` with the module and the service as `items` and, in its default slot, a `Select` with `variant="ghost"` and `size="small"` (no `w-full`: it sizes to its value like a crumb), labelled `Switch environment`, with a search `Input`, each environment tagged with its deployment policy and Add environment at its foot. The environment is part of the route, so picking one navigates and the page reads it. ServiceOverview and `shell/shell-console` (DetailPage) show it.
- The layout hides its breadcrumbs while compact, so below md the service summary's Deployment Settings band carries its own environment menu.

## Topology tab

- Use `FlowDiagram` (`nodes` + `edges`, with `FlowDiagramBind` in its `actions` slot) for the path a request takes to the resource (Application and ServiceOverview both do). A pick from a node's bind menu is pending on the node until its Apply control confirms it (Cancel or Escape drops it); only the confirmed `bind`, a change or a removal is staged on the node, counted beside Deploy and listed in the deploy `Drawer`; the run ends in the state-async-submit toast with Edit and Redeploy. A detail-production-checklist step that binds a slot (Bind Policy, Bind Error Page) scrolls to the topology and expands that node instead of opening a separate form.
- From a 64rem viewport the diagram is `orientation="horizontal"`, so the branches (Policy to Error Page, Resource to Origin and Storage) keep their connectors and the row scrolls sideways when it is wider than the page; below it stays `responsive` and stacks.
- Count the service's hostnames from one list: the `+N` popover, its heading and the Domains node read the same `serviceDomains`. The aliases are generated hostnames, so Custom domains stays None until the user adds one.
- Bind, create and remove act on staged state only. Nothing reaches Production until Deploy, and the deploy drawer lists every staged change before it runs.
- Show the staged count on the tab row next to Deploy, so it stays visible from every tab.
- Report the deploy through the state-async-submit toast (Edit and Redeploy) and clear the staged marks once it succeeds.
- A node that collects many resources adds to itself through the diagram's `actions` slot: the Domains node of ServiceOverview carries an outlined small `IconButton` (`az az-plus`) named Add domain inside a `Tooltip`, picked by `node.key === 'domains'`. Never hand-draw a node card to get the `+`.

## Data

The primary (ResourceOverview) takes the resource through a prop, owns the open tab as a model and emits its actions; it fetches nothing. `ResourceDetailResource`, `ResourceDetailTab` and `ResourceDetailProps` are exported from `detail-resource.vue`, and `sample.ts` holds the sample resource the block renders when `resource` is left out. The other variants are whole screens of their own (a service, a policy, an application with working tabs); their records are in `sample.ts` too.

| Prop / model  | Type                     | What it does                                                                                                     |
| ------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `resource`    | `ResourceDetailResource` | The summary: address, deployment and environment, status, creation, framework; its `name` builds the tab routes. |
| `v-model:tab` | `ResourceDetailTab`      | The open tab (`overview` by default); a route-driven page binds it to the route.                                 |
| `loading`     | `boolean`                | The resource is loading: with no `resource` passed, the summary and Get started hold skeletons in a busy region. |
| `error`       | `string`                 | Why the resource failed to load: a danger `Alert` with Retry in place of the summary; the tabs stay.             |

| Event                | Payload          | When                                                        |
| -------------------- | ---------------- | ----------------------------------------------------------- |
| `resource-action`    | `(event, value)` | Copy URL (`copy-url`) or Settings (`settings`) in the menu. |
| `connect-repository` | `(event)`        | Connect Git repository under Source.                        |
| `retry`              | `(event)`        | Retry in the load error `Alert`.                            |

The Build pages (`parts/resource-build-page.vue` behind ResourceBuild and ResourceBuildConnected, `parts/application-build-page.vue` behind ApplicationBuild) report the repository's danger action:

| Event        | Payload   | When                                                                                              |
| ------------ | --------- | ------------------------------------------------------------------------------------------------- |
| `disconnect` | `(event)` | Disconnect beside the connected repository. Confirm with an `AlertDialog`: pushes stop deploying. |

To go live, render the block from a page that owns the request and the route:

```vue
<script setup lang="ts">
  import DetailResource, { type ResourceDetailTab } from './detail-resource.vue'

  const route = useRoute()
  const router = useRouter()
  const { data } = useResource(route.params.id)
  const tab = computed({
    get: () => (route.params.tab ?? 'overview') as ResourceDetailTab,
    set: (next) => router.push(`/resources/${route.params.id}/${next}`)
  })
</script>

<template>
  <DetailResource
    v-if="data"
    v-model:tab="tab"
    :resource="data"
    @connect-repository="router.push(`/resources/${route.params.id}/build`)"
  />
</template>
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
| `connect-repository` | opens the Build route                     | none                       |
| `v-model:tab`        | the route                                 | none                       |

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

Routes: the sample builds the tab routes from `name`; a v6 page builds them from the application
`id` (`/resources/1774/build`), because a name can change. `modules` and `debug` belong to the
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
- Don't spread the facts across several cards; one summary card holds them in bands.
- Don't hide the live address behind the actions menu; it is the card's primary link.
- Don't render empty facts as blank space; show the action that fills them, e.g. Connect Git repository under Source, or a muted word (None, Not deployed) when nothing can fill them yet.
- Don't show Visit for a resource that has no address yet.

## Copy

- **Translate or reword through `labels`:** every string lives in `resource-copy.ts`; pass `labels` with any key (`{ tabOverview: 'Visão geral' }`) to replace it.
- **Breadcrumb:** module, then the resource name as created, e.g. "Resources" › "analytics-app".
- **Tabs:** one or two nouns, e.g. "Overview", "Versions", "Build", "Deployments".
- **Fact labels:** a short noun, sentence case, no colon, e.g. "Deployment", "Domains", "Status", "Created", "Source", "Framework".
- **Created:** relative time and author, e.g. "2 weeks ago by John Smith".
- **Actions:** a verb, e.g. "Visit", "Deploy", "Redeploy"; menu options "Copy URL", "Settings".
- **Link tooltips:** say where the link goes, e.g. "Open analytics-app-z1x2c3.example.com in a new tab".
- **State band:** one sentence on the next step, e.g. "To deploy to Production, drop your project anywhere on this page, connect Git, or run platform deploy via the CLI."
- **Failure banner:** what failed and what still serves, without an em dash, e.g. "A rule with the same behavior is already bound to this service, so the manifest was refused."
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The body renders no landmark of its own: the layout's single `main` holds the tab bar and the tab content, and the rail and header are the layout's.
- The page names itself with a visually hidden `h1` of the resource name (the layout's breadcrumb shows it), so the tab panels' headings sit under it.
- The tab bar is a tablist; arrow keys move between tabs and the active tab is announced.
- Links that open a new tab add "(opens in a new tab)" in visually hidden text; decorative icons are `aria-hidden`.
- Every icon-only button has an `aria-label` and a `Tooltip` with the same words, e.g. "Resource actions", "Add domain".
- Status uses a `StatusIndicator` with a text label, never color alone.
- In the build variants (Application build, Resource build, Resource build connected), `⌘ S` (`Ctrl S` off Apple) saves while the `SaveBar` shows unsaved changes, the same as Save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

Grouped by the resource type the page shows. A deployment's own page is `detail/detail-deployment-logs` (DeploymentDetail, DeploymentError, DeploymentQueued) and one function invocation is `detail/detail-invocations`.

### Resource

- ResourceOverview: the Overview tab of a resource made from the CLI (`resource`, `tab` is `overview`), the summary card followed by Get started; any other `tab` shows the Open link to its own route.
- Resource: the summary card alone, in its resource shape.
- NoDeployment: the same page for a resource never deployed (`deploymentId: ''`): the summary reads Not deployed yet in place of the address, with None, None and Not deployed as muted values and no Visit.
- FirstDeploy: the summary cards before and during the first deploy. A resource never deployed shows Not deployed yet in place of the address, None, Not deployed and Not yet as muted values, Connect Git repository and Project upload under Source, and no Visit; a service on its first deploy reads Deploying · Build with a loading `StatusIndicator`, and one that serves nothing reads Inactive.
- ResourceVersions: the Versions tab, a small Versions heading with Add version over the controls row and the versions table.
- ResourceBuild: the Build tab, the Git repository, Build configuration and Deployment bands, with a save bar once a command changes.
- ResourceBuildConnected: the Build tab of a resource with a connected repository, its link and a danger Disconnect, the Production branch and Preview branch rows, the Build configuration and Deployment bands, and the save bar once a value changes.
- Loading: `loading` with no `resource` yet. The tab bar stays; the column draws the summary card and Get started as `Skeleton` wires inside a busy status region named "Loading the resource.", and the sample never shows. With a `resource` already set, `loading` keeps the page as it is.
- Error: `error` set to the message. The tab bar stays and the column holds a danger `Alert` with the message and Retry, which emits `retry`; the parent sets `loading` and clears `error` while it fetches again.
- NotFound: a resource link that points nowhere. The trail ends on the missing name through `ConsoleLayout.Breadcrumb` and the body is a bordered `EmptyState`, Resource not found, with View resources back to the list.

### Service

- Service: the service summary with its domains, environment menu, ID and the Deployment Settings band.
- ServiceOverview: a service (its environment crumb is the page's `ConsoleLayout.Breadcrumb`), Deploy on the tab row, the production checklist and the deployment topology on `FlowDiagram` (policy, error page and origin slots staged until Deploy).

### Policy

- Policy: the policy summary with the resource it protects, a Rules shortcut, its status, environment, rule count and modules.

### Application

- Application: a whole application page body, with working tabs. Overview is the summary card; Versions and Deployments are a small `Subheader` over a flush `DataTable`; Topology draws the request path with `FlowDiagram` (domain, workload, firewall, application, function instance). Binding or removing the firewall or the function only stages the change: the node turns dashed with a Staged status, a polite status line names it, and the tab row shows the count as a warning `Tag` beside Deploy. Deploy opens a `Drawer` that lists each staged change as from and to, then runs on its own: a loading toast, then the state-async-submit toast with **Edit** (back to the Topology tab) and **Redeploy**, never View deployments.
- ApplicationBuild: an application page body with Overview, Versions, Build and Deployments. Dragging files over the page raises the dashed drop target of `state/state-project-intake`; dropping them or Deploy opens a deploy `Drawer` naming the source, and the run reports through the state-async-submit toast with Edit and Redeploy. Leaving the Build tab with unsaved changes asks first in a `ConfirmDialog`.

## Related

- `view/view-table` — the list a row of which leads here.
- `detail/detail-get-started` — the section that follows the summary for a resource made from the CLI.
- `detail/detail-production-checklist` — the card on a service overview.
- `detail/detail-deployment-logs` — a deployment's own page, and the steps a create flow streams.
- `detail/detail-version` — where a row of the Versions tab leads.
- `create/create-deploy-drawer` — the drawer the Deploy action opens.
- `state/state-project-intake` — the drop target an application page raises while files hover over it.
- `detail/detail-invocations` — the page an invocation summary opens, with its request path, trace and logs; it owns the invocation summary card.
- `edit/edit-resource` — the service Settings tab.
- `shell/shell-console` — the `ConsoleLayout` this page body renders in; see `skills/azion-ui-navigation` and `skills/azion-ui-layout`.

## Variants

- `ResourceOverview` — primary (the code below)
- `Resource` — The summary card that opens a resource Overview tab: a subject band with the primary link and the actions, a band of labelled facts, and a state band on the canvas fill. It comes in three shapes — a resource, a service with its domains and environments, and a policy — each with its own facts and copy. Built from `Card`, `Button`, `IconButton`, `DropdownMenu`, `Popover`, `Tag`, `StatusIndicator`, `Avatar`, `CopyButton`, `Accordion`, `Alert` and `Tooltip`.
- `Service` — The service summary: the domain with its aliases in the overflow popover, the environment menu (shown below md only; from md up the breadcrumb carries the environment) and actions, the custom domains, status, service ID and creation, and the shared Deployment Settings band that expands into its policies.
- `Policy` — The policy summary: the resource it protects, a Rules shortcut and actions, then status, environment, rule count, last edit and the enabled modules, and what the policy inspects.
- `ResourceVersions` — The Versions tab of the same resource: the small Versions heading with Add version, the controls row (Filter, search, Refresh, Download CSV, Columns) and the paginated versions table, each row with its code-set name and Latest mark, the comment, the state Tag, who built it and when, and the Open configuration or Deploy actions.
- `ResourceBuild` — The Build tab of a resource made from the CLI: the small Build heading with an outlined Deploy, the Git repository band holding the Connect Git repository card, the Build configuration band with the read-only framework preset and the build and deploy commands, and the Deployment band with the API token. Editing a command raises the save bar.
- `ServiceOverview` — A service (its environment crumb is a transparent small select the page sets with `ConsoleLayout.Breadcrumb`): the outlined Deploy action sits on the tab row, the summary carries its Deployment Settings band (its own environment menu shows only below md, where the layout hides the breadcrumb), the production checklist expands into a drawer, and the deployment topology is a `FlowDiagram` from domains to storage, whose Domains node adds a domain from its `actions` slot: Policy, Error Page and Origin are bindable slots whose changes are staged, counted beside Deploy and listed in the deploy drawer, ending in the toast with Edit and Redeploy.
- `Application` — An application page body with working tabs: Overview (the summary card with the live address, Visit and actions, the deployment, status, active version, framework, source and creation facts, and a band that sends settings changes to the active version), Versions and Deployments (a small `Subheader` over a `DataTable` each), and Topology, where `FlowDiagram` draws domain, workload, firewall, application and function instance. Binding or removing a firewall or function is staged: the tab row counts the changes in a warning `Tag`, Deploy opens a `Drawer` listing them, and the run reports through the state-async-submit toast with Edit (back to Topology) and Redeploy.
- `NoDeployment` — The Overview of a resource that was created but never deployed: the summary reads Not deployed yet in place of the address, None for Deployment and Domains, Not deployed as its status and no Visit, the state band names the three ways to deploy (drop the project, connect Git, or the CLI), and Get started follows.
- `FirstDeploy` — The summary cards before and during the first deploy: a resource never deployed (Not deployed yet in place of the address, None for Deployment and Domains, Not deployed as its status, Not yet as its creation, Connect Git repository and Project upload under Source, and the state band naming the three ways to deploy), then two service cards whose Status reads Deploying · Build with a loading `StatusIndicator`, and Inactive.
- `ResourceBuildConnected` — The Build tab of a resource with a connected repository: the Git repository band holds the repository link with a danger Disconnect and the Production branch and Preview branch rows, then the Build configuration and Deployment bands. Editing a branch or a command raises the save bar.
- `ApplicationBuild` — An application page body with the Overview, Versions, Build and Deployments tabs and no topology: the Overview summary says every push to the production branch deploys and that a project can be dropped on the page; dragging files over the page raises the dashed state-project-intake drop target, and dropping them (or Deploy on the tab row) opens a deploy `Drawer` that names the source and runs through the state-async-submit toast with Edit and Redeploy. The Build tab edits the connected repository branches and the build commands behind a save bar, and leaving it with unsaved changes asks first in a `ConfirmDialog` (`useUnsavedChanges`).
- `Loading` — The first paint of a resource page (`loading` with no `resource`): the tab bar stays and the column draws the summary card and Get started as `Skeleton` wires inside a busy status region; the sample never shows.
- `Error` — A resource that failed to load (`error`): the tab bar stays and the column holds a danger `Alert` with the message and Retry, which emits `retry`.
- `NotFound` — A resource link that points nowhere: the trail ends on the missing name and the body is a bordered `EmptyState`, Resource not found, saying it may have been deleted, with View resources back to the list.

Each variant is the same screen in another state: `get_block("detail/detail-resource", { variant })`, or the file under `blocks/detail/detail-resource/variants/`.

## Code (`ResourceOverview`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import ResourceGetStarted from './parts/resource-get-started.vue'
  import ResourceLoadState from './parts/resource-load-state.vue'
  import ResourceSummaryCard from './parts/resource-summary-card.vue'
  import ResourceTabBar from './parts/resource-tab-bar.vue'
  import TabRouteEmpty from './parts/tab-route-empty.vue'
  import { RESOURCE_COPY, type ResourceCopy, resourceTabsOf } from './resource-copy'
  import { sampleResource } from './sample'

  /** A tab of the resource page. */
  export type ResourceDetailTab = 'overview' | 'versions' | 'build' | 'deployments'

  /** The resource the page shows. */
  export interface ResourceDetailResource {
    /** Slug name, used in the tab routes and the CLI link command. */
    name: string
    /** The live address, without the scheme; Visit and both address links open it. */
    domain: string
    /** The deployment that serves the address, linked to its page; empty when it was never deployed, which shows the Not deployed yet state. */
    deploymentId: string
    /** The environment of that deployment, shown as a tag. */
    environment: string
    /** The status label. */
    status: string
    /** The status color. */
    statusSeverity: StatusIndicatorSeverity
    /** When the resource was created, shown as a relative time. */
    createdAt: Date
    /** Who created it, shown with an avatar. */
    createdBy: string
    /** The framework preset label. */
    framework: string
    /** The framework icon class, a colored icon such as az-color az-nextjs. */
    frameworkIcon: string
    /** The facts the data source cannot supply; each reads Not available instead of a value, None or Not deployed, and an unavailable framework is hidden. */
    unavailable?: ResourceDetailFact[]
    /** When it last changed, as an ISO 8601 string; with created unavailable, the card shows Last modified in its place. */
    modifiedAt?: string
    /** Who changed it last. */
    modifiedBy?: string
  }

  /** A fact of the summary card the data source may not supply. */
  export type ResourceDetailFact = 'deployment' | 'domains' | 'status' | 'created' | 'framework'

  /** The page copy; any key replaces the English default. */
  export type ResourceDetailLabels = Partial<ResourceCopy>

  export interface ResourceDetailProps {
    /** The resource the page shows. Left out, the sample renders. */
    resource?: ResourceDetailResource
    /** The resource is loading; with no resource yet, the page draws its skeleton. */
    loading?: boolean
    /** The message the failed state shows, with Retry; empty when the load did not fail. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ResourceDetailLabels
  }

  const props = withDefaults(defineProps<ResourceDetailProps>(), {
    resource: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'resource-action': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
    'connect-repository': [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const activeTab = defineModel<ResourceDetailTab>('tab', { default: 'overview' })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const blocked = computed(() => props.error !== '' || (props.loading && !props.resource))
  const resource = computed<ResourceDetailResource>(() => props.resource ?? sampleResource)
  const heading = computed(
    () => props.resource?.name ?? (blocked.value ? copy.value.resource : resource.value.name)
  )

  const { formatRelativeTime } = useLocale()
  const created = computed(() =>
    copy.value.byline(formatRelativeTime(resource.value.createdAt), resource.value.createdBy)
  )

  const resourceTabs = computed(() => resourceTabsOf(copy.value))
  const tabLabel = computed(
    () => resourceTabs.value.find((tab) => tab.value === activeTab.value)?.label ?? ''
  )
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <h1 class="sr-only">{{ heading }}</h1>
    <ResourceTabBar
      v-model="activeTab"
      :tabs="resourceTabs"
    />

    <Transition
      mode="out-in"
      enter-active-class="animate-content-enter motion-reduce:animate-none"
    >
      <div
        v-if="blocked"
        :key="error ? 'error' : 'loading'"
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <ResourceLoadState
          :error="error"
          :labels="labels"
          @retry="(event) => emit('retry', event)"
        />
      </div>
      <div
        v-else-if="activeTab === 'overview'"
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <section class="min-h-0 flex-1">
          <div class="flex min-h-full flex-col">
            <div class="layout-column layout-boundary flex min-w-0 flex-col">
              <section
                class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
              >
                <ResourceSummaryCard
                  :resource="resource"
                  :created="created"
                  :labels="labels"
                  @action="(event, value) => emit('resource-action', event, value)"
                >
                  <template #source>
                    <Button
                      variant="link"
                      :label="copy.connectRepository"
                      @click="(event: MouseEvent) => emit('connect-repository', event)"
                    />
                  </template>
                  <p
                    class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
                  >
                    {{ copy.deployHintLead }}
                    <span class="hidden pointer-fine:inline">{{ copy.deployHintDrop }} </span>
                    {{ copy.deployHintRun }}
                    <code class="text-body-code-sm text-(--text-default)">platform deploy</code>
                    {{ copy.viaCli }}
                  </p>
                </ResourceSummaryCard>

                <ResourceGetStarted
                  :name="resource.name"
                  :labels="labels"
                />
              </section>
            </div>
          </div>
        </section>
      </div>
      <div
        v-else
        :key="activeTab"
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <TabRouteEmpty
          :label="tabLabel"
          :href="`/resources/${resource.name}/${activeTab}`"
          :labels="labels"
        />
      </div>
    </Transition>
  </div>
</template>
```

## `sample.ts`

```ts
import type { FlowDiagramEdgeData, FlowDiagramNodeData } from '@aziontech/ui/flow-diagram-root'
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type { ResourceDetailResource, ResourceDetailTab } from './detail-resource.vue'
import type { ApplicationDeploymentRow } from './parts/application-deployments-tab.vue'
import type { ApplicationVersionRow } from './parts/application-versions-tab.vue'
import type { ProductionStep } from './parts/production-progress-tag.vue'
import type { TopologyTarget } from './use-topology-staging'

const referenceTime = Date.UTC(2026, 10, 10, 12)

export const sampleNow = new Date(referenceTime).toISOString()

export const sampleResource: ResourceDetailResource = {
  name: 'analytics-app',
  domain: 'analytics-app-z1x2c3.example.com',
  deploymentId: '1213275262',
  environment: 'Production',
  status: 'Ready',
  statusSeverity: 'success',
  createdAt: new Date(referenceTime - 14 * 86_400_000),
  createdBy: 'John Smith',
  framework: 'Next.js',
  frameworkIcon: 'az-color az-nextjs'
}

export const webAppResource: ResourceDetailResource = {
  name: 'web-app',
  domain: 'web-app-y6u7i8.example.com',
  deploymentId: '1213284258',
  environment: 'Production',
  status: 'Ready',
  statusSeverity: 'success',
  createdAt: new Date(referenceTime - 28 * 86_400_000),
  createdBy: 'Riley Carter',
  framework: 'Nuxt',
  frameworkIcon: 'az-color az-nuxt'
}

export const neverDeployedResource: ResourceDetailResource = {
  name: 'docs-site',
  domain: 'docs-site-q4w5e6.example.com',
  deploymentId: '',
  environment: 'Production',
  status: 'Not deployed',
  statusSeverity: 'neutral',
  createdAt: new Date(referenceTime - 2 * 3_600_000),
  createdBy: 'Jane Doe',
  framework: 'Astro',
  frameworkIcon: 'az-color az-astro'
}

export const buildToken = 'azn_build_example_k3p9qa7f2m8x4w1c6v5b'

export const resourceTabs: { value: ResourceDetailTab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'versions', label: 'Versions' },
  { value: 'build', label: 'Build' },
  { value: 'deployments', label: 'Deployments' }
]

export const policyModules = [
  'Rate limiting',
  'Request inspection',
  'IP filtering',
  'Bot detection'
]

export const serviceDomains = [
  'service-01.example.com',
  'service-01-alias-1.example.com',
  'service-01-alias-2.example.com',
  'service-01-alias-3.example.com',
  'service-01-alias-4.example.com',
  'service-01-alias-5.example.com',
  'service-01-alias-6.example.com',
  'service-01-alias-7.example.com'
]

export const serviceEnvironments = [
  { name: 'Production', policy: 'Single' },
  { name: 'Preview', policy: 'Versioned' }
]

/** A service card of the first deploy. */
export interface FirstDeployService {
  /** The service ID. */
  id: string
  /** The generated domain. */
  domain: string
  /** The deploy step in flight; empty when none runs. */
  deployStep: string
  /** The service serves traffic. */
  live: boolean
  /** Who created it. */
  createdBy: string
  /** When it was created, already formatted. */
  createdAt: string
}

export const firstDeployServices: FirstDeployService[] = [
  {
    id: '1020731',
    domain: 'store-front-k3p9qa.example.com',
    deployStep: 'Build',
    live: false,
    createdBy: 'Jane Doe',
    createdAt: 'Nov 12'
  },
  {
    id: '1020655',
    domain: 'docs-site-w2x7mb.example.com',
    deployStep: '',
    live: false,
    createdBy: 'Sam Lee',
    createdAt: 'Sep 22'
  }
]

export const productionSteps: ProductionStep[] = [
  {
    id: 'domain',
    icon: 'az az-globe',
    title: 'Add a custom domain',
    description:
      'Serve this service on a domain of your own, with a free HTTPS certificate, instead of the generated hostname.',
    actionLabel: 'Add domain',
    done: false
  },
  {
    id: 'policy',
    icon: 'az az-shield',
    title: 'Enable a security policy',
    description:
      'Bind a policy so requests are inspected before they reach the resource. Rate limiting, request inspection, and IP filtering.',
    actionLabel: 'Bind Policy',
    done: false
  },
  {
    id: 'errorPage',
    icon: 'az az-file',
    title: 'Set custom error pages',
    description: 'Answer 4xx and 5xx with your own page instead of the default response.',
    actionLabel: 'Bind Error Page',
    done: false
  }
]

export const serviceTargets: Record<string, TopologyTarget> = {
  policy: {
    kind: 'Policy',
    icon: 'az az-shield',
    options: [
      { value: 'payments-api', label: 'payments-api' },
      { value: 'api-hardening', label: 'api-hardening' },
      { value: 'partner-gateway', label: 'partner-gateway' },
      { value: 'production-policy', label: 'production-policy' },
      { value: 'canary-policy', label: 'canary-policy' }
    ],
    unbound: 'Requests reach the resource without inspection.'
  },
  errorPage: {
    kind: 'Error Page',
    icon: 'az az-file',
    options: [
      { value: 'Branded 404', label: 'Branded 404' },
      { value: 'Maintenance window', label: 'Maintenance window' },
      { value: 'Server error', label: 'Server error' },
      { value: 'Blocked by policy', label: 'Blocked by policy' },
      { value: 'Rate limited', label: 'Rate limited' }
    ],
    unbound: 'Errors answer with the default page.'
  },
  origin: {
    kind: 'Origin',
    icon: 'az az-link',
    options: [
      { value: 'web-app-storage', label: 'web-app-storage' },
      { value: 'api-primary', label: 'api-primary' },
      { value: 'assets-storage', label: 'assets-storage' },
      { value: 'api-failover', label: 'api-failover' },
      { value: 'uploads', label: 'uploads' }
    ],
    removable: false,
    bound:
      'Provisioned with this service. It is the resource’s origin, so it can be re-pointed but not removed.',
    fields: [
      { label: 'ID', value: '1599818521' },
      { label: 'Type', value: 'Storage' },
      { label: 'Address', value: 'web-app-assets' }
    ]
  }
}

export const serviceTopology: Record<string, FlowDiagramNodeData> = {
  domains: {
    id: 'domains',
    eyebrow: 'Domains',
    icon: 'az az-globe',
    title: 'service-01.example.com',
    status: `${serviceDomains.length} hostnames`,
    severity: 'neutral',
    fields: [
      {
        label: 'Generated domain',
        value: 'service-01.example.com',
        copyable: true,
        href: 'https://service-01.example.com'
      },
      { label: 'Generated hostnames', value: String(serviceDomains.length) },
      { label: 'Custom domains', value: 'None' }
    ]
  },
  service: {
    id: 'service',
    eyebrow: 'Service',
    icon: 'az az-server',
    title: 'service-01',
    status: 'Live',
    severity: 'success',
    href: '/services/1020655',
    fields: [
      { label: 'ID', value: '1020655' },
      {
        label: 'Domain',
        value: 'service-01.example.com',
        copyable: true,
        href: 'https://service-01.example.com'
      },
      { label: 'Environment', value: 'Production' }
    ]
  },
  resource: {
    id: 'resource',
    eyebrow: 'Resource',
    icon: 'az az-box',
    title: 'web-app',
    status: 'Active',
    severity: 'success',
    href: '/resources/1170472732',
    fields: [
      { label: 'ID', value: '1170472732' },
      { label: 'Repository', value: 'acme/web-app' },
      { label: 'Branch', value: 'main' }
    ]
  },
  storage: {
    id: 'storage',
    eyebrow: 'Storage',
    icon: 'az az-inbox',
    title: 'web-app-assets',
    status: 'Public',
    severity: 'info',
    href: '/storage/web-app-assets',
    fields: [
      { label: 'Access', value: 'Public' },
      { label: 'Files', value: '24' },
      { label: 'Size', value: '1.2 MB' }
    ]
  }
}

export const serviceEdges: FlowDiagramEdgeData[] = [
  { from: 'domains', to: 'service' },
  { from: 'service', to: 'policy' },
  { from: 'policy', to: 'resource' },
  { from: 'policy', to: 'errorPage' },
  { from: 'resource', to: 'origin' },
  { from: 'origin', to: 'storage' }
]

export const application = {
  name: 'storefront-app',
  host: 'storefront-app-k3m9.example.com',
  deployment: '4182093317',
  version: 'BX7Q2LMA'
}

export const applicationFacts = [
  { label: 'Active version', value: application.version, code: true },
  { label: 'Framework', value: 'Vite' },
  { label: 'Source', value: 'acme/storefront (main)' },
  { label: 'Created', value: '', createdAt: '2026-10-27T12:00:00Z', author: 'Mara Lin' }
]

export const applicationVersions: ApplicationVersionRow[] = [
  {
    id: 'BX7Q2LMA',
    name: 'BX7Q2LMA',
    description: 'Cache product images for 7 days',
    state: 'Active',
    createdAt: '2026-11-10T09:00:00Z'
  },
  {
    id: 'BW1K8RTE',
    name: 'BW1K8RTE',
    description: 'Add rule "Redirect old checkout"',
    state: 'Ready',
    createdAt: '2026-11-09T12:00:00Z'
  },
  {
    id: 'BV4N6PXD',
    name: 'BV4N6PXD',
    description: 'Bypass cache for /api/*',
    state: 'Ready',
    createdAt: '2026-11-06T12:00:00Z'
  }
]

export const applicationDeployments: ApplicationDeploymentRow[] = [
  {
    id: '4182093317',
    version: 'BX7Q2LMA',
    environment: 'Production',
    status: 'Live',
    createdAt: '2026-11-10T09:00:00Z'
  },
  {
    id: '4181877250',
    version: 'BW1K8RTE',
    environment: 'Preview',
    status: 'Live',
    createdAt: '2026-11-09T12:00:00Z'
  },
  {
    id: '4180412906',
    version: 'BW1K8RTE',
    environment: 'Production',
    status: 'Failed',
    createdAt: '2026-11-09T12:00:00Z'
  }
]

export const applicationDeploymentSeverity: Record<string, StatusIndicatorSeverity> = {
  Live: 'success',
  Failed: 'danger',
  Building: 'info'
}

export const applicationTargets: Record<string, TopologyTarget> = {
  firewall: {
    kind: 'Firewall',
    icon: 'az az-shield',
    options: [
      { value: 'edge-guard', label: 'edge-guard' },
      { value: 'strict-waf', label: 'strict-waf' }
    ],
    unbound: 'Requests reach the application without inspection.'
  },
  function: {
    kind: 'Function instance',
    icon: 'az az-code',
    options: [
      { value: 'geo-redirect', label: 'geo-redirect' },
      { value: 'ab-split', label: 'ab-split' }
    ],
    unbound: 'No function runs before the cache.'
  }
}

export const applicationTopology: Record<string, FlowDiagramNodeData> = {
  domain: {
    id: 'domain',
    eyebrow: 'Domain',
    icon: 'az az-globe',
    title: 'shop.example.com',
    status: 'Live',
    severity: 'success'
  },
  workload: {
    id: 'workload',
    eyebrow: 'Workload',
    icon: 'az az-sitemap',
    title: 'storefront',
    status: 'Active',
    severity: 'success'
  },
  application: {
    id: 'application',
    eyebrow: 'Application',
    icon: 'az az-box',
    title: 'storefront-app',
    status: 'Active',
    severity: 'success'
  }
}

export const applicationEdges: FlowDiagramEdgeData[] = [
  { from: 'domain', to: 'workload' },
  { from: 'workload', to: 'firewall' },
  { from: 'firewall', to: 'application' },
  { from: 'application', to: 'function' }
]

export const buildApplication = {
  name: 'storefront-app',
  host: 'storefront-app-k3m9.example.com',
  deployment: '4182093317',
  version: 'BX7Q2LMA',
  repository: 'acme/storefront'
}

export const buildApplicationVersions: ApplicationVersionRow[] = [
  {
    id: 'BX7Q2LMA',
    name: 'BX7Q2LMA',
    description: 'Cache product images for 7 days',
    state: 'Active',
    createdAt: '2026-11-10T09:00:00Z'
  },
  {
    id: 'BW1K8RTE',
    name: 'BW1K8RTE',
    description: 'Redirect the old checkout path',
    state: 'Ready',
    createdAt: '2026-11-09T12:00:00Z'
  },
  {
    id: 'BV4N6PXD',
    name: 'BV4N6PXD',
    description: 'Bypass cache for /api/*',
    state: 'Ready',
    createdAt: '2026-11-06T12:00:00Z'
  }
]

export const buildApplicationDeployments: ApplicationDeploymentRow[] = [
  {
    id: '4182093317',
    version: 'BX7Q2LMA',
    environment: 'Production',
    status: 'Ready',
    createdAt: '2026-11-10T09:00:00Z'
  },
  {
    id: '4181877250',
    version: 'BW1K8RTE',
    environment: 'Preview',
    status: 'Ready',
    createdAt: '2026-11-09T12:00:00Z'
  },
  {
    id: '4180412906',
    version: 'BW1K8RTE',
    environment: 'Production',
    status: 'Error',
    createdAt: '2026-11-09T12:00:00Z'
  }
]

export const buildDeploymentSeverity: Record<string, StatusIndicatorSeverity> = {
  Ready: 'success',
  Error: 'danger',
  Building: 'info'
}

/** One row of the resource Versions tab. */
export interface ResourceVersionRow {
  /** Stable key. */
  id: string
  /** The code-set name. */
  name: string
  /** A key of the version states. */
  state: string
  /** What the version changed. */
  description: string
  /** Who built it. */
  author: string
  /** When it was built, as ISO 8601. */
  createdAt: string
}

export const resourceVersions: ResourceVersionRow[] = [
  {
    id: 'ANWDC7RA',
    name: 'ANWDC7RA',
    state: 'active',
    description: 'Reorder rules',
    author: 'Chris Taylor',
    createdAt: '2026-11-05T17:37:18.145Z'
  },
  {
    id: 'APA7237R',
    name: 'APA7237R',
    state: 'ready',
    description: 'Add rule "Security headers"',
    author: 'Riley Carter',
    createdAt: '2026-11-03T14:37:18.145Z'
  },
  {
    id: 'AQO0RYO8',
    name: 'AQO0RYO8',
    state: 'ready',
    description: 'Bypass cache for /api/*',
    author: 'Ethan Brooks',
    createdAt: '2026-11-02T14:37:18.145Z'
  },
  {
    id: 'AS1UHU4P',
    name: 'AS1UHU4P',
    state: 'ready',
    description: 'Add rule "Redirect /blog to docs"',
    author: 'Jordan Kim',
    createdAt: '2026-11-01T14:37:18.145Z'
  },
  {
    id: 'ATFO7PL6',
    name: 'ATFO7PL6',
    state: 'ready',
    description: 'Add function "image-resize"',
    author: 'Taylor Reed',
    createdAt: '2026-10-31T14:37:18.145Z'
  },
  {
    id: 'AUTHXL1N',
    name: 'AUTHXL1N',
    state: 'ready',
    description: 'Reorder rules',
    author: 'John Smith',
    createdAt: '2026-10-30T14:37:18.145Z'
  },
  {
    id: 'AW7BNGI4',
    name: 'AW7BNGI4',
    state: 'ready',
    description: 'Add rule "Security headers"',
    author: 'Sam Lee',
    createdAt: '2026-10-29T14:37:18.145Z'
  },
  {
    id: 'AXL5DBYL',
    name: 'AXL5DBYL',
    state: 'ready',
    description: 'Bypass cache for /api/*',
    author: 'Priya Patel',
    createdAt: '2026-10-28T14:37:18.145Z'
  },
  {
    id: 'AYYZ37F2',
    name: 'AYYZ37F2',
    state: 'ready',
    description: 'Add rule "Redirect /blog to docs"',
    author: 'Chris Taylor',
    createdAt: '2026-10-27T14:37:18.145Z'
  },
  {
    id: 'A1CST2VJ',
    name: 'A1CST2VJ',
    state: 'ready',
    description: 'Add function "image-resize"',
    author: 'Riley Carter',
    createdAt: '2026-10-26T14:37:18.145Z'
  },
  {
    id: 'A2QMIYC0',
    name: 'A2QMIYC0',
    state: 'ready',
    description: 'Reorder rules',
    author: 'Ethan Brooks',
    createdAt: '2026-10-24T14:37:18.145Z'
  },
  {
    id: 'A44G8TSH',
    name: 'A44G8TSH',
    state: 'ready',
    description: 'Add rule "Security headers"',
    author: 'Jordan Kim',
    createdAt: '2026-10-24T14:37:18.145Z'
  },
  {
    id: 'A5I9YP8Y',
    name: 'A5I9YP8Y',
    state: 'archived',
    description: 'Bypass cache for /api/*',
    author: 'Taylor Reed',
    createdAt: '2026-10-22T14:37:18.145Z'
  }
]

export const resourceVersionStates: Record<
  string,
  { label: string; severity?: TagSeverity; variant?: TagVariant }
> = {
  active: { label: 'Deployed', variant: 'primary' },
  ready: { label: 'Ready', severity: 'success' },
  archived: { label: 'Archived', severity: 'neutral' }
}
```

## `use-topology-staging.ts`

```ts
import type {
  FlowDiagramBindOption,
  FlowDiagramNodeData,
  FlowDiagramNodeField
} from '@aziontech/ui/flow-diagram-root'
import { toast } from '@aziontech/ui/toast'
import { computed, type ComputedRef, onScopeDispose, reactive, readonly, type Ref, ref } from 'vue'

import { RESOURCE_COPY, type ResourceCopy } from './resource-copy'

/** A slot of the topology that a resource can be bound to. */
export interface TopologyTarget {
  /** The kind of resource the slot takes, such as Firewall. */
  kind: string
  /** The kind glyph class. */
  icon: string
  /** The resources the slot can bind. */
  options: FlowDiagramBindOption[]
  /** What the node says while nothing is bound. */
  unbound?: string
  /** What the node says about the deployed binding. */
  bound?: string
  /** False when the binding can be changed but not removed. */
  removable?: boolean
  /** The facts of the deployed binding. */
  fields?: FlowDiagramNodeField[]
}

/** One staged change, as the deploy drawer lists it. */
export interface TopologyStagedChange {
  /** The slot key. */
  key: string
  /** The kind of resource. */
  kind: string
  /** The deployed binding, or Not bound. */
  from: string
  /** The staged binding, or Removed. */
  to: string
}

export interface UseTopologyStagingOptions {
  /** The bindable slots, by key. */
  targets: Record<string, TopologyTarget>
  /** What is bound in Production, by slot key; empty when nothing is. */
  bound: Record<string, string>
  /** The name of what is deployed, used in the toasts. */
  name: string
  /** The id of the toast that follows the deployment. */
  toastId: string
  /** Dismisses the toast when the page is left. */
  dismissOnLeave?: boolean
  /** Takes the person back to the topology from the Edit action of the toast. */
  onEdit: () => void
  /** The copy of the staged notes and toasts; left out, the English defaults. */
  copy?: ResourceCopy
}

export interface UseTopologyStagingReturn {
  /** How many changes wait for the next deploy. */
  stagedCount: ComputedRef<number>
  /** The staged changes, as the deploy drawer lists them. */
  stagedChanges: ComputedRef<TopologyStagedChange[]>
  /** The last thing that was staged, announced under the diagram. */
  stagedNote: Readonly<Ref<string>>
  /** A deployment is in flight. */
  deploying: Readonly<Ref<boolean>>
  /** The diagram node of one slot, with its staged or deployed binding. */
  slotNode: (key: string) => FlowDiagramNodeData
  /** Stages a binding on a slot. */
  bind: (key: string, value: string) => void
  /** Stages the removal of a binding, or drops a staged one. */
  unbind: (key: string) => void
  /** Announces the create flow of a slot. */
  createTarget: (key: string) => void
  /** Deploys the staged changes to Production. */
  deploy: () => void
}

function topologySlotNode(
  copy: ResourceCopy,
  key: string,
  target: TopologyTarget,
  pick: string | undefined,
  deployedValue: string | undefined
): FlowDiagramNodeData {
  const removing = pick === ''
  const value = pick === undefined ? deployedValue : pick
  const base = {
    id: key,
    eyebrow: target.kind,
    icon: target.icon,
    bindable: true,
    bindOptions: target.options,
    removable: target.removable !== false
  }
  if (!value) {
    return {
      ...base,
      status: removing ? copy.staged : '',
      severity: removing ? 'warning' : 'neutral',
      dashed: true,
      message: removing ? copy.deployToRemove(target.kind.toLowerCase()) : target.unbound
    }
  }
  return {
    ...base,
    title: value,
    boundValue: value,
    status: pick === undefined ? copy.active : copy.staged,
    severity: pick === undefined ? 'success' : 'warning',
    dashed: pick !== undefined,
    message:
      pick === undefined ? target.bound || '' : copy.deployToApply(target.kind.toLowerCase()),
    fields: pick === undefined ? target.fields : undefined
  }
}

function announceLive(
  copy: ResourceCopy,
  options: UseTopologyStagingOptions,
  changes: number,
  onEdit: () => void,
  onRedeploy: () => void
): void {
  toast.success(copy.liveToast(options.name), {
    id: options.toastId,
    description: changes ? copy.topologyChangesLive(changes) : copy.liveActiveVersion,
    duration: 0,
    closable: true,
    actions: [
      { label: copy.edit, onClick: onEdit },
      { label: copy.redeploy, onClick: onRedeploy }
    ]
  })
}

function applyStaged(deployed: Record<string, string>, staged: Record<string, string>): void {
  for (const [key, value] of Object.entries(staged)) {
    deployed[key] = value
    delete staged[key]
  }
}

function stagingEdits(
  copy: ResourceCopy,
  targets: Record<string, TopologyTarget>,
  deployed: Record<string, string>,
  staged: Record<string, string>,
  stagedNote: Ref<string>
): Pick<UseTopologyStagingReturn, 'bind' | 'unbind' | 'createTarget'> {
  const bind = (key: string, value: string) => {
    if (value === deployed[key]) delete staged[key]
    else staged[key] = value
    stagedNote.value = copy.stagedOn(value, targets[key].kind.toLowerCase())
  }
  const unbind = (key: string) => {
    if (staged[key] !== undefined && staged[key] !== '') delete staged[key]
    else if (deployed[key]) staged[key] = ''
    stagedNote.value = copy.stagedForRemoval(targets[key].kind)
  }
  const createTarget = (key: string) => {
    stagedNote.value = copy.opensCreateFlow(targets[key].kind.toLowerCase())
  }
  return { bind, unbind, createTarget }
}

export function useTopologyStaging(options: UseTopologyStagingOptions): UseTopologyStagingReturn {
  const { targets } = options
  const copy = options.copy ?? RESOURCE_COPY
  const deployed = reactive<Record<string, string>>({ ...options.bound })
  const staged = reactive<Record<string, string>>({})
  const stagedCount = computed(() => Object.keys(staged).length)
  const stagedNote = ref('')
  const deploying = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const slotNode = (key: string): FlowDiagramNodeData =>
    topologySlotNode(copy, key, targets[key], staged[key], deployed[key])

  const stagedChanges = computed(() =>
    Object.entries(staged).map(([key, value]) => ({
      key,
      kind: targets[key].kind,
      from: deployed[key] || copy.notBound,
      to: value || copy.removed
    }))
  )

  const { bind, unbind, createTarget } = stagingEdits(copy, targets, deployed, staged, stagedNote)

  const editStaged = () => {
    toast.dismiss(options.toastId)
    options.onEdit()
  }

  const deploy = () => {
    deploying.value = true
    const changes = stagedChanges.value.length
    toast.loading(copy.deployingToast(options.name), {
      id: options.toastId,
      description: copy.deployingToastDescription
    })
    clearTimeout(timer)
    timer = setTimeout(() => {
      applyStaged(deployed, staged)
      deploying.value = false
      stagedNote.value = ''
      announceLive(copy, options, changes, editStaged, deploy)
    }, 1500)
  }

  onScopeDispose(() => {
    clearTimeout(timer)
    if (options.dismissOnLeave) toast.dismiss(options.toastId)
  })

  return {
    stagedCount,
    stagedChanges,
    stagedNote: readonly(stagedNote),
    deploying: readonly(deploying),
    slotNode,
    bind,
    unbind,
    createTarget,
    deploy
  }
}
```

## `azion-application.ts`

```ts
import type { ResourceDetailFact, ResourceDetailResource } from './detail-resource.vue'

/** An application as API v6 returns it: the fields the summary card can show. */
export interface AzionApplication {
  /** Application id; the page builds its routes from it. */
  id: string | number
  /** Application name. */
  name: string
  /** Who changed the application last. */
  last_editor: string
  /** When the application changed last, as an ISO time. */
  last_modified: string
}

export const AZION_APPLICATION_UNAVAILABLE: readonly ResourceDetailFact[] = [
  'deployment',
  'domains',
  'status',
  'created',
  'framework'
]

export const toResourceDetailResource = (
  application: AzionApplication
): ResourceDetailResource => ({
  name: application.name,
  domain: '',
  deploymentId: '',
  environment: '',
  status: '',
  statusSeverity: 'neutral',
  createdAt: new Date(application.last_modified),
  createdBy: application.last_editor,
  framework: '',
  frameworkIcon: '',
  unavailable: [...AZION_APPLICATION_UNAVAILABLE],
  modifiedAt: application.last_modified,
  modifiedBy: application.last_editor
})
```

## `parts/application-deployments-tab.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  /** One deployment row of the Deployments tab. */
  export interface ApplicationDeploymentRow {
    /** The deployment id. */
    id: string
    /** The version it deployed. */
    version: string
    /** The environment it went to. */
    environment: string
    /** The status label, a key of the severity map. */
    status: string
    /** When it ran, as ISO 8601. */
    createdAt: string
  }

  export interface ApplicationDeploymentsTabProps {
    /** The deployments of the application. */
    deployments: ApplicationDeploymentRow[]
    /** The status color, by status label. */
    severity: Record<string, StatusIndicatorSeverity>
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationDeploymentsTabProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const deploymentColumns = computed<TableColumn[]>(() => [
    { accessorKey: 'id', header: copy.value.deployment, principal: true, hideable: false },
    { accessorKey: 'version', header: copy.value.version },
    { accessorKey: 'environment', header: copy.value.environment },
    { accessorKey: 'status', header: copy.value.status, minWidth: 104 },
    { accessorKey: 'createdAt', header: copy.value.created, minWidth: 96 }
  ])
</script>

<template>
  <section
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap)"
  >
    <Subheader
      :title="copy.deployments"
      size="small"
    />
    <Card :padded="false">
      <template #default>
        <DataTable
          :data="deployments"
          :columns="deploymentColumns"
          row-key="id"
          :bordered="false"
          :aria-label="copy.deployments"
        >
          <template #cell-createdAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #cell-status="{ value }">
            <StatusIndicator
              :severity="severity[value]"
              :label="value"
            />
          </template>
          <template #empty>
            <EmptyState
              size="medium"
              icon="az az-cloud-upload"
              :title="copy.noDeploymentsTitle"
              :description="copy.noDeploymentsDescription"
            />
          </template>
          <template #pagination>
            <DataTablePagination :page-size="10" />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
```

## `parts/application-versions-tab.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  /** One version row of the Versions tab. */
  export interface ApplicationVersionRow {
    /** Stable key. */
    id: string
    /** The version name. */
    name: string
    /** What the version changed. */
    description: string
    /** Active, Ready or Draft. */
    state: string
    /** When it was created, as ISO 8601. */
    createdAt: string
  }

  export interface ApplicationVersionsTabProps {
    /** The versions of the application. */
    versions: ApplicationVersionRow[]
    /** The name of the newest version, marked Latest. */
    latest: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationVersionsTabProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const versionColumns = computed<TableColumn[]>(() => [
    { accessorKey: 'name', header: copy.value.version, principal: true, hideable: false },
    { accessorKey: 'description', header: copy.value.description, grow: 2 },
    { accessorKey: 'state', header: copy.value.status, minWidth: 104 },
    { accessorKey: 'createdAt', header: copy.value.created, minWidth: 96 }
  ])
  const versionSeverity: Record<string, TagSeverity> = {
    Active: 'success',
    Ready: 'neutral',
    Draft: 'warning'
  }
</script>

<template>
  <section
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap)"
  >
    <Subheader
      :title="copy.versions"
      size="small"
    >
      <template #actions>
        <Button
          :label="copy.addVersion"
          variant="outline"
          size="medium"
          icon="az az-plus"
        />
      </template>
    </Subheader>
    <Card :padded="false">
      <template #default>
        <DataTable
          :data="versions"
          :columns="versionColumns"
          row-key="id"
          :bordered="false"
          :aria-label="copy.versions"
        >
          <template #cell-createdAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #cell-name="{ value }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate text-body-code-sm">{{ value }}</span>
              <span
                v-if="value === latest"
                class="shrink-0 text-body-sm text-(--text-muted)"
                >{{ copy.latest }}</span
              >
            </span>
          </template>
          <template #cell-state="{ value }">
            <Tag
              :label="value"
              :severity="versionSeverity[value]"
              size="small"
            />
          </template>
          <template #empty>
            <EmptyState
              size="medium"
              icon="az az-history"
              :title="copy.noVersionsTitle"
              :description="copy.noVersionsDescription"
            />
          </template>
          <template #pagination>
            <DataTablePagination :page-size="10" />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
```

## `parts/resource-get-started.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CodeBlock, { type CodeBlockTab } from '@aziontech/ui/code-block'
  import Link from '@aziontech/ui/link'
  import Subheader from '@aziontech/ui/subheader'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  export interface ResourceGetStartedProps {
    /** The resource slug the CLI links to. */
    name: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceGetStartedProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const paths = computed(() => [
    { label: copy.value.pathCli, value: 'cli' },
    { label: copy.value.pathActions, value: 'actions' }
  ])

  const INSTALL_COMMANDS = [
    { value: 'npm', code: 'npm install -g platform-cli' },
    { value: 'yarn', code: 'yarn global add platform-cli' },
    { value: 'pnpm', code: 'pnpm add -g platform-cli' },
    { value: 'brew', code: 'brew install platform-cli' }
  ]

  const WORKFLOW_FILE = '.github/workflows/deploy.yml'

  type GetStartedStep = { title: string; description: string; tabs: CodeBlockTab[] }

  const cliSteps = computed<GetStartedStep[]>(() => [
    {
      title: copy.value.installTitle,
      description: copy.value.installDescription,
      tabs: INSTALL_COMMANDS.map((command) => ({
        label: command.value,
        value: command.value,
        language: 'bash',
        code: command.code
      }))
    },
    {
      title: copy.value.linkTitle,
      description: copy.value.linkDescription,
      tabs: [
        {
          label: copy.value.linkTab,
          value: 'link',
          language: 'bash',
          code: `platform login
platform link \\
  --name ${props.name}`
        }
      ]
    },
    {
      title: copy.value.deployStepTitle,
      description: copy.value.deployDescription,
      tabs: [
        {
          label: copy.value.deployTab,
          value: 'deploy',
          language: 'bash',
          code: `platform deploy --auto --local
platform sync`
        }
      ]
    }
  ])

  const actionsSteps = computed<GetStartedStep[]>(() => [
    {
      title: copy.value.tokenTitle,
      description: copy.value.tokenDescription,
      tabs: [
        {
          label: copy.value.tokenTab,
          value: 'secret',
          language: 'bash',
          code: `gh secret set \\
  PLATFORM_TOKEN`
        }
      ]
    },
    {
      title: copy.value.workflowTitle,
      description: copy.value.workflowDescription,
      tabs: [
        {
          label: WORKFLOW_FILE.split('/').pop() ?? WORKFLOW_FILE,
          value: 'workflow',
          fileName: WORKFLOW_FILE,
          language: 'yaml',
          code: `on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm install -g platform-cli
      - run: platform login --token \${{ secrets.PLATFORM_TOKEN }}
      - run: platform deploy --auto --local`
        }
      ]
    },
    {
      title: copy.value.pushTitle,
      description: copy.value.pushDescription,
      tabs: [
        { label: copy.value.pushTab, value: 'push', language: 'bash', code: 'git push origin main' }
      ]
    }
  ])

  const path = ref('cli')
  const steps = computed(() => (path.value === 'actions' ? actionsSteps.value : cliSteps.value))
</script>

<template>
  <div class="@container flex min-w-0 flex-col gap-(--spacing-md)">
    <Subheader :title="copy.getStartedTitle">
      <template #description>
        {{ copy.getStartedDescription }}
        <Link
          href="https://example.com/docs/cli"
          target="_blank"
          inline
          >{{ copy.cliDocs }}</Link
        >.
      </template>
      <template #actions>
        <ToggleGroup
          v-model="path"
          :options="paths"
          size="large"
          :aria-label="copy.deployWith"
        />
      </template>
    </Subheader>

    <div class="grid min-w-0 gap-(--spacing-lg) @4xl:grid-cols-3">
      <div
        v-for="(step, index) in steps"
        :key="step.title"
        class="relative flex min-w-0"
      >
        <span
          v-if="index > 0"
          aria-hidden="true"
          class="absolute end-full top-9 hidden w-(--spacing-lg) border-t border-dashed border-(--border-default) @4xl:block"
        />
        <div class="flex min-w-0 flex-1">
          <Card
            :padded="false"
            class="w-full"
          >
            <template #default>
              <div class="flex min-w-0 flex-col gap-(--spacing-sm) p-(--spacing-lg)">
                <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <span
                    class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
                  >
                    {{ index + 1 }}
                  </span>
                  <h3 class="min-w-0 text-title-sm text-(--text-default)">
                    {{ step.title }}
                  </h3>
                </div>
                <p class="text-pretty text-body-sm text-(--text-muted)">
                  {{ step.description }}
                </p>
                <div class="mt-(--spacing-2xs) min-w-0">
                  <CodeBlock
                    :tabs="step.tabs"
                    :show-line-numbers="false"
                    :copy-aria-label="copy.copyStepCommands(step.title)"
                    class="w-full"
                  />
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>
    </div>
  </div>
</template>
```

## `parts/resource-load-state.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  export interface ResourceLoadStateProps {
    /** The message the failed state shows; empty while the page loads. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceLoadStateProps>(), {
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const facts = ['58%', '44%', '66%', '50%', '40%', '62%']
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <section
      class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
    >
      <Alert
        v-if="error"
        severity="danger"
        :label="error"
        :action-label="copy.retry"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <div
        v-else
        role="status"
        aria-busy="true"
        data-testid="resource-detail-wire"
      >
        <span class="sr-only">{{ copy.loadingResource }}</span>
        <div
          class="flex flex-col gap-(--layout-section-gap)"
          aria-hidden="true"
        >
          <Card :padded="false">
            <template #default>
              <div class="flex flex-col divide-y divide-(--border-default)">
                <div class="flex items-center gap-(--spacing-sm) p-(--spacing-md)">
                  <Skeleton
                    width="2rem"
                    height="2rem"
                  />
                  <Skeleton
                    width="16rem"
                    height="1.25rem"
                  />
                </div>
                <div
                  class="grid grid-cols-1 gap-(--spacing-md) p-(--spacing-md) sm:grid-cols-2 lg:grid-cols-3"
                >
                  <div
                    v-for="(width, index) in facts"
                    :key="index"
                    class="flex min-w-0 flex-col gap-(--spacing-xs)"
                  >
                    <Skeleton
                      width="5rem"
                      height="0.75rem"
                    />
                    <Skeleton
                      :width="width"
                      height="0.875rem"
                    />
                  </div>
                </div>
                <div class="p-(--spacing-md)">
                  <Skeleton
                    width="70%"
                    height="0.875rem"
                  />
                </div>
              </div>
            </template>
          </Card>
          <div class="flex flex-col gap-(--layout-group-gap)">
            <Skeleton
              width="6rem"
              height="1rem"
            />
            <Skeleton height="8rem" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
```

## `parts/resource-summary-card.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import type { ResourceDetailFact, ResourceDetailResource } from '../detail-resource.vue'
  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummaryModified from './summary-modified.vue'
  import SummaryStateBand from './summary-state-band.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface ResourceSummaryCardProps {
    /** The resource the card sums up. */
    resource: ResourceDetailResource
    /** When and by whom it was created, already formatted. */
    created: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceSummaryCardProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{
    source(): unknown
    default(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const address = computed(() => `https://${props.resource.domain}`)
  const missing = (fact: ResourceDetailFact) => props.resource.unavailable?.includes(fact) ?? false
  const deployed = computed(() => !missing('deployment') && props.resource.deploymentId !== '')
  const addressed = computed(() => deployed.value && !missing('domains'))
  const createdKnown = computed(() => !missing('created'))

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [{ value: 'settings', label: copy.value.settings, icon: 'az az-settings' }]
  ])
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="addressed ? resource.domain : ''"
        :href="addressed ? address : ''"
        :visit="addressed ? address : ''"
        :actions-label="copy.resourceActions"
        :menu="menu"
        :labels="labels"
        @select="(event, value) => emit('action', event, value)"
      >
        <template
          v-if="!addressed"
          #subject
        >
          <span class="truncate text-body-sm text-(--text-muted)">{{
            missing('deployment') || missing('domains')
              ? copy.addressUnavailable
              : copy.notDeployedYet
          }}</span>
        </template>
      </SummarySubjectBand>

      <SummaryFacts>
        <SummaryFact
          :label="copy.deployment"
          :empty="missing('deployment') ? copy.notAvailable : copy.none"
          class="lg:col-span-2"
        >
          <template v-if="deployed">
            <div class="flex min-w-0">
              <Tooltip
                :content="copy.openInDeployments(resource.deploymentId)"
                class="w-full"
              >
                <Link
                  :label="resource.deploymentId"
                  :href="`/deployments/${resource.deploymentId}`"
                  size="small"
                />
              </Tooltip>
            </div>
            <Tag
              :label="resource.environment"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </template>
        </SummaryFact>

        <SummaryFact
          :label="copy.domains"
          :empty="missing('domains') ? copy.notAvailable : copy.none"
          class="lg:col-span-2"
        >
          <div
            v-if="addressed"
            class="flex min-w-0"
          >
            <TableCellLink
              :label="resource.domain"
              :href="address"
            />
          </div>
        </SummaryFact>

        <SummaryFact
          :label="copy.status"
          :empty="missing('status') ? copy.notAvailable : copy.notDeployed"
          value-class=""
          class="lg:col-span-2"
        >
          <StatusIndicator
            v-if="deployed && !missing('status')"
            :severity="resource.statusSeverity"
            :label="resource.status"
          />
        </SummaryFact>

        <SummaryFact
          v-if="!createdKnown"
          key="modified"
          :label="copy.lastModified"
          :empty="copy.notAvailable"
          class="lg:col-span-2"
        >
          <SummaryModified
            v-if="resource.modifiedAt"
            :at="resource.modifiedAt"
            :by="resource.modifiedBy ?? ''"
            :labels="labels"
          />
        </SummaryFact>
        <SummaryFact
          v-else
          key="created"
          :label="copy.created"
          class="lg:col-span-2"
        >
          <span
            dir="auto"
            data-testid="resource-detail__created"
            class="truncate text-body-sm text-(--text-default)"
          >
            {{ created }}
          </span>
          <Avatar
            :alt="resource.createdBy"
            :label="resource.createdBy"
            size="small"
            variant="square"
            class="shrink-0"
          />
        </SummaryFact>

        <SummaryFact
          :label="copy.source"
          value-class="gap-(--spacing-sm)"
          class="lg:col-span-2"
        >
          <slot name="source" />
        </SummaryFact>

        <SummaryFact
          v-if="!missing('framework')"
          key="framework"
          :label="copy.framework"
          class="lg:col-span-2"
        >
          <i
            :class="resource.frameworkIcon"
            class="shrink-0 text-body-lg"
            aria-hidden="true"
          />
          <span class="truncate text-body-sm text-(--text-default)">
            {{ resource.framework }}
          </span>
        </SummaryFact>
      </SummaryFacts>

      <SummaryStateBand
        docs="https://example.com/docs/cli"
        :labels="labels"
      >
        <slot />
      </SummaryStateBand>
    </template>
  </Card>
</template>
```

## `parts/resource-tab-bar.vue`

```ts
<script setup lang="ts">
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'

  defineProps<{
    /** The tabs, in order. */
    tabs: { value: string; label: string }[]
    /** The tab that holds unsaved changes; empty when none does. */
    dirtyTab?: string
  }>()

  const model = defineModel<string>({ required: true })

  defineSlots<{ actions?(): unknown }>()
</script>

<template>
  <div class="sticky top-0 z-1 bg-(--bg-canvas)">
    <PageTabs v-model="model">
      <Tabs.Trigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :label="tab.label"
        :dirty="Boolean(dirtyTab) && tab.value === dirtyTab"
      />
      <template
        v-if="$slots.actions"
        #actions
      >
        <slot name="actions" />
      </template>
    </PageTabs>
  </div>
</template>
```

## `parts/summary-fact.vue`

```ts
<script setup lang="ts">
  export interface SummaryFactProps {
    /** The muted label over the value. */
    label?: string
    /** The utilities the value row adds, such as its gap. */
    valueClass?: string
    /** The muted text shown when no value is given, such as None. */
    empty?: string
  }

  withDefaults(defineProps<SummaryFactProps>(), {
    label: '',
    valueClass: 'gap-(--spacing-xs)',
    empty: ''
  })

  defineSlots<{
    default?(): unknown
    label?(): unknown
  }>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
    <slot name="label">
      <span class="text-label-sm text-(--text-muted)">{{ label }}</span>
    </slot>
    <div
      class="flex min-h-7 min-w-0 items-center"
      :class="valueClass"
    >
      <slot>
        <span class="truncate text-body-sm text-(--text-muted)">{{ empty }}</span>
      </slot>
    </div>
  </div>
</template>
```

## `parts/summary-facts.vue`

```ts
<script setup lang="ts">
  export interface SummaryFactsProps {
    /** The grid columns from sm up. */
    columns?: string
  }

  withDefaults(defineProps<SummaryFactsProps>(), {
    columns: 'sm:grid-cols-3 lg:grid-cols-6'
  })

  defineSlots<{ default(): unknown }>()
</script>

<template>
  <div
    class="@container/band border-t border-(--border-muted) px-(--spacing-md) py-(--spacing-md) grid grid-cols-1 gap-(--spacing-sm)"
    :class="columns"
  >
    <slot />
  </div>
</template>
```

## `parts/summary-state-band.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  export interface SummaryStateBandProps {
    /** The documentation the band links to. */
    docs: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<SummaryStateBandProps>(), { labels: () => ({}) })

  defineSlots<{ default(): unknown }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const STATE_BAND_CLASS =
    '@container/band flex min-h-(--size-12) flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) border-t border-(--border-muted) bg-(--bg-canvas) px-(--spacing-md) ' +
    'py-(--spacing-xs)'
</script>

<template>
  <div :class="STATE_BAND_CLASS">
    <slot />

    <div class="w-full shrink-0 @lg/band:ms-auto @lg/band:w-fit">
      <Button
        class="w-full"
        :label="copy.documentation"
        :aria-label="copy.documentationNewTab"
        variant="outline"
        size="medium"
        icon="az az-book"
        :href="docs"
        target="_blank"
      />
    </div>
  </div>
</template>
```

## `parts/summary-subject-band.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  /** One item of the actions menu. */
  export interface SummaryMenuItem {
    /** The value the menu emits. */
    value: string
    /** The item label. */
    label: string
    /** The leading glyph class. */
    icon: string
  }

  export interface SummarySubjectBandProps {
    /** The glyph before the subject. */
    icon: string
    /** The primary link label. */
    label?: string
    /** Where the primary link goes. */
    href?: string
    /** Where the primary link goes, named in its tooltip. */
    destination?: string
    /** The address Visit opens in a new tab; empty draws no Visit. */
    visit?: string
    /** Why Visit is unavailable yet; set, Visit stays in place but disabled with this reason. */
    visitDisabledReason?: string
    /** The accessible name and tooltip of the actions menu. */
    actionsLabel: string
    /** The groups of the actions menu. */
    menu: SummaryMenuItem[][]
    /** Whether the items of the actions menu carry their glyph. */
    showMenuIcons?: boolean
    /** Whether the band is a container query container. */
    container?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<SummarySubjectBandProps>(), {
    label: '',
    href: '',
    destination: '',
    visit: '',
    visitDisabledReason: '',
    showMenuIcons: true,
    container: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{
    subject?(): unknown
    'subject-trailing'?(): unknown
    actions?(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <div
    :class="container && '@container/band'"
    class="flex min-h-(--size-14) flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) px-(--spacing-md) py-(--spacing-xs)"
  >
    <div class="flex min-w-0 flex-1 basis-(--container-2xs) items-center gap-(--spacing-xs)">
      <i
        :class="icon"
        class="shrink-0 text-body-lg text-(--text-muted)"
        aria-hidden="true"
      />
      <slot name="subject">
        <div class="flex min-w-0">
          <TableCellLink
            :label="label"
            :href="href"
            :destination="destination"
          />
        </div>
      </slot>
      <slot name="subject-trailing" />
    </div>

    <div class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)">
      <Button
        v-if="visit"
        :label="copy.visit"
        :aria-label="visitDisabledReason ? copy.visit : copy.visitNewTab"
        :href="visitDisabledReason ? '' : visit"
        :target="visitDisabledReason ? '_self' : '_blank'"
        :disabled="Boolean(visitDisabledReason)"
        :disabled-reason="visitDisabledReason"
        variant="secondary"
        size="medium"
        icon="az az-external-link"
      />
      <slot name="actions" />
      <DropdownMenu
        side="bottom"
        align="end"
        @select="(event, value) => emit('select', event, value)"
      >
        <DropdownMenu.Trigger>
          <Tooltip :content="actionsLabel">
            <IconButton
              icon="az az-ellipsis"
              variant="outline"
              size="medium"
              :aria-label="actionsLabel"
            />
          </Tooltip>
        </DropdownMenu.Trigger>
        <DropdownMenu.Group
          v-for="(group, index) in menu"
          :key="index"
        >
          <DropdownMenu.Item
            v-for="item in group"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          >
            <template
              v-if="showMenuIcons"
              #leading
            >
              <i
                :class="item.icon"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu>
    </div>
  </div>
</template>
```

## `parts/tab-route-empty.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  export interface TabRouteEmptyProps {
    /** The tab label. */
    label: string
    /** The route the tab opens on. */
    href: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<TabRouteEmptyProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <div class="layout-section-start">
      <EmptyState
        size="medium"
        icon="az az-external-link"
        :title="label"
        :description="copy.tabOpensOwnPage(label)"
      >
        <template #actions>
          <Button
            :label="copy.openTab(label)"
            variant="outline"
            size="small"
            :href="href"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
```

## `parts/production-progress-tag.vue`

```ts
<script setup lang="ts">
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  /** One gate of the production checklist. */
  export interface ProductionStep {
    /** Stable key; a topology slot key when the step binds one. */
    id: string
    /** The step glyph class. */
    icon: string
    /** The step title. */
    title: string
    /** What the step does. */
    description: string
    /** The label of the step action. */
    actionLabel: string
    /** The step is done. */
    done: boolean
    /** What the done tag says. */
    doneNote?: string
  }

  export interface ProductionProgressTagProps {
    /** The steps of the checklist. */
    steps: ProductionStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProductionProgressTagProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const doneCount = computed(() => props.steps.filter((step) => step.done).length)
  const complete = computed(() => props.steps.length > 0 && doneCount.value === props.steps.length)
</script>

<template>
  <Tag
    :label="complete ? copy.productionReady : copy.productionProgress(doneCount, steps.length)"
    :severity="complete ? 'success' : 'neutral'"
    size="small"
    class="shrink-0"
  />
</template>
```

## `parts/production-checklist-card.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import ProductionProgressTag, { type ProductionStep } from './production-progress-tag.vue'

  export interface ProductionChecklistCardProps {
    /** The steps of the checklist. */
    steps: ProductionStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProductionChecklistCardProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    expand: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const complete = computed(() => props.steps.length > 0 && props.steps.every((step) => step.done))
</script>

<template>
  <Card
    :padded="false"
    :data-complete="complete || null"
  >
    <template #header>
      <div class="flex min-w-0 flex-1 items-center gap-(--spacing-sm)">
        <h2 class="truncate text-label-md text-(--text-default)">{{ copy.productionTitle }}</h2>

        <ProductionProgressTag
          :steps="steps"
          :labels="labels"
        />
      </div>

      <IconButton
        icon="az az-app-window"
        :aria-label="copy.productionExpand"
        variant="outline"
        size="small"
        class="shrink-0"
        @click="(event: MouseEvent) => emit('expand', event)"
      />
    </template>

    <template #default>
      <div
        v-if="!complete"
        class="flex flex-col"
      >
        <div
          v-for="step in steps"
          :key="`${step.id}:${step.done ? 'done' : 'todo'}`"
          :data-done="step.done || null"
          class="group/step transition-colors duration-fast-02 ease-productive-entrance data-done:bg-(--primary-mask) motion-reduce:transition-none"
        >
          <Item
            size="small"
            clickable
          >
            <Item.Media>
              <i
                :class="step.icon"
                class="text-body-sm leading-none text-(--text-muted) group-data-done/step:text-(--primary)"
                aria-hidden="true"
              />
            </Item.Media>

            <Item.Content>
              <Item.Title>
                {{ step.title }}
              </Item.Title>
            </Item.Content>

            <Item.Actions>
              <i
                v-if="step.done"
                class="az az-check text-body-sm leading-none text-(--primary)"
                aria-hidden="true"
              />
              <span class="sr-only">{{ step.done ? copy.stepDone : copy.stepNotStarted }}</span>
            </Item.Actions>
          </Item>
        </div>
      </div>
    </template>
  </Card>
</template>
```

## `parts/production-checklist-drawer.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Item from '@aziontech/ui/item'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import ProductionProgressTag, { type ProductionStep } from './production-progress-tag.vue'

  export interface ProductionChecklistDrawerProps {
    /** The steps of the checklist. */
    steps: ProductionStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProductionChecklistDrawerProps>(), { labels: () => ({}) })

  const open = defineModel<boolean>('open', { required: true })

  const emit = defineEmits<{
    step: [event: MouseEvent, id: string]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const STEP_MEDIA_CLASS =
    'flex size-8 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) text-(--text-default) transition-colors duration-fast-02 ' +
    'ease-productive-entrance ' +
    'group-data-done/item:border-(--primary) group-data-done/item:bg-transparent group-data-done/item:text-(--primary) ' +
    'motion-reduce:transition-none'
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
          <div class="flex min-w-0 items-center gap-(--spacing-sm)">
            <DrawerTitle>{{ copy.productionTitle }}</DrawerTitle>
            <ProductionProgressTag
              :steps="steps"
              :labels="labels"
            />
          </div>
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.productionDescription }}
          </p>
        </div>
      </PanelHeader>

      <PanelBody>
        <div class="flex flex-col gap-(--spacing-sm)">
          <Item
            v-for="step in steps"
            :key="`${step.id}:${step.done ? 'done' : 'todo'}`"
            size="medium"
            :data-done="step.done || null"
          >
            <Item.Media>
              <span
                :class="STEP_MEDIA_CLASS"
                aria-hidden="true"
              >
                <i
                  :class="step.done ? 'az az-check' : step.icon"
                  class="text-body-sm leading-none"
                />
              </span>
            </Item.Media>

            <Item.Content>
              <Item.Title>
                {{ step.title }}
              </Item.Title>
              <Item.Description>
                {{ step.description }}
              </Item.Description>
            </Item.Content>

            <Item.Footer>
              <Tag
                v-if="step.done"
                icon="az az-check"
                :label="step.doneNote || copy.stepDone"
                severity="neutral"
                size="medium"
              />
              <Button
                v-else
                :label="step.actionLabel || step.title"
                variant="outline"
                size="small"
                @click="(event: MouseEvent) => emit('step', event, step.id)"
              />
            </Item.Footer>
          </Item>
        </div>
      </PanelBody>

      <PanelFooter>
        <div class="flex w-full items-center justify-end gap-(--spacing-sm)">
          <Button
            :label="copy.closeChecklist"
            variant="primary"
            size="medium"
            @click="open = false"
          />
        </div>
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
```

## `parts/service-overview-tab.vue`

```ts
<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import { productionSteps, serviceEdges, serviceTargets, serviceTopology } from '../sample'
  import type { UseTopologyStagingReturn } from '../use-topology-staging'
  import ProductionChecklistCard from './production-checklist-card.vue'
  import ProductionChecklistDrawer from './production-checklist-drawer.vue'
  import ServiceSummaryCard from './service-summary-card.vue'
  import TopologyPanel from './topology-panel.vue'

  export interface ServiceOverviewTabProps {
    /** The staged topology of the service. */
    staging: UseTopologyStagingReturn
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceOverviewTabProps>(), { labels: () => ({}) })

  const environment = defineModel<string>('environment', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const detailOpen = ref(false)
  const expanded = ref<string[]>([])
  const topologyEl = ref<InstanceType<typeof TopologyPanel> | null>(null)

  const topologyNodes = computed(() => [
    serviceTopology.domains,
    serviceTopology.service,
    props.staging.slotNode('policy'),
    serviceTopology.resource,
    props.staging.slotNode('errorPage'),
    props.staging.slotNode('origin'),
    serviceTopology.storage
  ])

  const reveal = () => topologyEl.value?.reveal()

  const showStep = (_event: MouseEvent, key: string) => {
    detailOpen.value = false
    if (!(key in serviceTargets)) return
    if (!expanded.value.includes(key)) expanded.value = [...expanded.value, key]
    reveal()
  }

  defineExpose({
    /** Scrolls the topology into view. */
    reveal
  })
</script>

<template>
  <div>
    <div class="layout-column layout-boundary flex min-w-0 flex-col">
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <ServiceSummaryCard
          v-model:environment="environment"
          :labels="labels"
        />
        <ProductionChecklistCard
          :steps="productionSteps"
          :labels="labels"
          @expand="detailOpen = true"
        />
        <ProductionChecklistDrawer
          v-model:open="detailOpen"
          :steps="productionSteps"
          :labels="labels"
          @step="showStep"
        />
        <TopologyPanel
          ref="topologyEl"
          v-model:open-keys="expanded"
          tag="div"
          class="flex scroll-mt-(--spacing-lg) flex-col gap-(--layout-group-gap)"
          :description="copy.serviceTopologyDescription"
          :nodes="topologyNodes"
          :edges="serviceEdges"
          :staged-count="staging.stagedCount.value"
          :staged-note="staging.stagedNote.value"
          :labels="labels"
          @bind="staging.bind"
          @remove="staging.unbind"
          @create="staging.createTarget"
        >
          <template #node-actions="{ node }">
            <Tooltip
              v-if="node.id === 'domains'"
              :content="copy.addDomain"
            >
              <IconButton
                icon="az az-plus"
                variant="outline"
                size="small"
                :aria-label="copy.addDomain"
                href="/domains/create"
              />
            </Tooltip>
          </template>
        </TopologyPanel>
      </section>
    </div>
  </div>
</template>
```

## `parts/service-summary-card.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item-root'
  import Popover from '@aziontech/ui/popover'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import { serviceDomains as domains } from '../sample'
  import ServiceDeploymentSettings from './service-deployment-settings.vue'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface ServiceSummaryCardProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceSummaryCardProps>(), { labels: () => ({}) })

  const environment = defineModel<string>('environment', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const environments = [{ name: 'Production' }, { name: 'Preview' }]
  const SERVICE_ID = '1020655'
  const SERVICE_AUTHOR = 'Ethan Brooks'
  const SERVICE_CREATED_AT = 'Sep 22'

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [
      { value: 'manage-domains', label: copy.value.manageDomains, icon: 'az az-globe' },
      { value: 'settings', label: copy.value.settings, icon: 'az az-settings' }
    ]
  ])

  const MENU_TRIGGER_CLASS =
    'flex h-8 min-w-0 items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm) text-label-sm text-(--text-default) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance motion-reduce:transition-none hover:border-(--border-strong)'
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="domains[0]"
        :href="`https://${domains[0]}`"
        :visit="`https://${domains[0]}`"
        :actions-label="copy.serviceActions"
        :menu="menu"
        :labels="labels"
      >
        <template #subject-trailing>
          <Popover
            side="bottom"
            align="start"
            size="small"
          >
            <Popover.Trigger>
              <Button
                class="shrink-0"
                variant="outline"
                size="small"
                :label="`+${domains.length - 1}`"
                :aria-label="copy.showAllHostnames(domains.length)"
              />
            </Popover.Trigger>

            <Popover.Content>
              <div
                class="flex flex-col gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) pb-(--spacing-xs) pt-(--spacing-sm)"
              >
                <p class="text-label-sm text-(--text-muted)">
                  {{ copy.generatedHostnames(domains.length) }}
                </p>
              </div>

              <div
                class="max-h-(--container-xs) overflow-auto overscroll-contain p-(--spacing-2xs)"
              >
                <Item
                  v-for="domain in domains"
                  :key="domain"
                  :href="`https://${domain}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="option"
                >
                  <span class="truncate">{{ domain }}</span>
                  <i
                    class="az az-external-link ms-auto shrink-0 text-body-xs leading-none"
                    aria-hidden="true"
                  />
                </Item>
              </div>

              <span
                class="sr-only"
                role="status"
                >{{ copy.generatedHostnames(domains.length) }}</span
              >
            </Popover.Content>
          </Popover>
        </template>
        <template #actions>
          <div class="contents md:hidden">
            <Tooltip :content="copy.environmentMenuHint">
              <DropdownMenu
                side="bottom"
                align="end"
                @select="
                  (_event, value) => {
                    if (value !== '__add-environment__') environment = String(value)
                  }
                "
              >
                <DropdownMenu.Trigger>
                  <span :class="MENU_TRIGGER_CLASS">
                    <i
                      class="az az-layers shrink-0 text-(--text-muted)"
                      aria-hidden="true"
                    />
                    <span class="truncate">{{ environment }}</span>
                    <i
                      class="az az-chevron-down shrink-0 text-(--text-muted)"
                      aria-hidden="true"
                    />
                  </span>
                </DropdownMenu.Trigger>

                <DropdownMenu.Group :label="copy.environmentsGroup">
                  <DropdownMenu.Item
                    v-for="option in environments"
                    :key="option.name"
                    :value="option.name"
                    :label="option.name"
                    :selected="option.name === environment"
                  />
                </DropdownMenu.Group>

                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="__add-environment__"
                    :label="copy.addEnvironment"
                  >
                    <template #leading>
                      <i
                        class="az az-plus"
                        aria-hidden="true"
                      />
                    </template>
                  </DropdownMenu.Item>
                </DropdownMenu.Group>
              </DropdownMenu>
            </Tooltip>
          </div>
        </template>
      </SummarySubjectBand>

      <SummaryFacts columns="sm:grid-cols-4">
        <SummaryFact>
          <template #label>
            <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
              <span class="text-label-sm text-(--text-muted)">{{ copy.customDomains }}</span>
              <Tooltip :content="copy.addCustomDomain">
                <IconButton
                  icon="az az-circle-plus"
                  variant="ghost"
                  size="small"
                  :aria-label="copy.addCustomDomain"
                />
              </Tooltip>
            </span>
          </template>
          <span class="truncate text-body-sm text-(--text-muted)"> {{ copy.none }} </span>
        </SummaryFact>

        <SummaryFact
          :label="copy.status"
          value-class=""
        >
          <StatusIndicator
            severity="success"
            :label="copy.live"
          />
        </SummaryFact>

        <SummaryFact :label="copy.serviceId">
          <span class="truncate text-body-sm tabular-nums text-(--text-default)">
            {{ SERVICE_ID }}
          </span>
          <CopyButton
            variant="outline"
            :value="SERVICE_ID"
            :aria-label="copy.copyServiceId"
            class="shrink-0"
            size="small"
          />
        </SummaryFact>

        <SummaryFact :label="copy.created">
          <span class="truncate text-body-sm text-(--text-default)">
            {{ copy.byline(SERVICE_CREATED_AT, SERVICE_AUTHOR) }}
          </span>
          <Avatar
            :alt="SERVICE_AUTHOR"
            :label="SERVICE_AUTHOR"
            size="small"
            variant="square"
            class="shrink-0"
          />
        </SummaryFact>
      </SummaryFacts>

      <ServiceDeploymentSettings :labels="labels" />
    </template>
  </Card>
</template>
```

## `parts/service-deployment-settings.vue`

```ts
<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Alert from '@aziontech/ui/alert'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  export interface ServiceDeploymentSettingsProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceDeploymentSettingsProps>(), {
    labels: () => ({})
  })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const SETTINGS_NAME = 'acme-production'
  const enabled = computed(() => [copy.value.canary, copy.value.skewProtection])

  const DEPLOYMENT_SETTINGS_SUMMARY_CLASS =
    'flex flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs) px-(--spacing-md) pb-(--spacing-md) ' +
    '@lg/band:pointer-events-none @lg/band:absolute @lg/band:inset-y-0 @lg/band:end-0 @lg/band:max-w-[calc(100%-12rem)] @lg/band:justify-end @lg/band:px-0 @lg/band:pe-(--spacing-md) ' +
    '@lg/band:pb-0'
</script>

<template>
  <div
    class="@container/band flex min-h-(--size-12) flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) border-t border-(--border-muted) bg-(--bg-canvas)"
  >
    <Accordion
      type="single"
      icon-position="leading"
      collapsible
    >
      <Accordion.Item value="deployment-settings">
        <div class="relative">
          <Accordion.Trigger :heading-level="3">
            <span class="flex min-h-12 items-center">
              <span class="text-label-md text-(--text-default)">{{ copy.deploymentSettings }}</span>
            </span>
          </Accordion.Trigger>

          <div :class="DEPLOYMENT_SETTINGS_SUMMARY_CLASS">
            <Tag
              :label="copy.sharedServices(3)"
              severity="warning"
              size="medium"
              class="shrink-0"
            />
            <div class="pointer-events-auto">
              <TableCellLink
                :label="SETTINGS_NAME"
                href="/account/build-deployment"
                :destination="copy.buildDeploymentSettings"
              />
            </div>
          </div>
        </div>

        <Accordion.Content>
          <div>
            <Alert
              severity="warning"
              size="small"
              :label="copy.sharedSettingWarning('service-05, service-09')"
            />
          </div>

          <div
            class="grid grid-cols-1 gap-(--spacing-lg) px-(--spacing-md) pt-(--spacing-xs) pb-(--spacing-md) sm:grid-cols-2 lg:grid-cols-4"
          >
            <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <span class="text-label-sm text-(--text-muted)">{{ copy.bindingPolicy }}</span>
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <span class="truncate text-body-sm text-(--text-default)">
                  {{ copy.bindingPolicyStrict }}
                </span>
              </span>
            </div>
            <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <span class="text-label-sm text-(--text-muted)">{{ copy.deploymentPolicy }}</span>
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <span class="truncate text-body-sm text-(--text-default)">
                  {{ copy.deploymentPolicySingle }}
                </span>
              </span>
            </div>
            <div
              v-for="label in enabled"
              :key="label"
              class="flex min-w-0 flex-col gap-(--spacing-2xs)"
            >
              <span class="text-label-sm text-(--text-muted)">{{ label }}</span>
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <svg
                  class="h-(--size-4) w-(--size-4) shrink-0 text-(--success-foreground)"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  fill-rule="evenodd"
                  aria-hidden="true"
                >
                  <path
                    d="M8 0a8 8 0 100 16A8 8 0 008 0z M11.53 5.47a.75.75 0 010 1.06l-4 4a.75.75 0 01-1.06 0l-2-2a.75.75 0 011.06-1.06L7 8.94l3.47-3.47a.75.75 0 011.06 0z"
                  />
                </svg>
                <span class="truncate text-body-sm text-(--text-default)">
                  {{ copy.enabled }}
                </span>
              </span>
            </div>
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  </div>
</template>
```

## `parts/topology-panel.vue`

```ts
<script setup lang="ts">
  import FlowDiagramBind from '@aziontech/ui/flow-diagram-bind'
  import type {
    FlowDiagramEdgeData,
    FlowDiagramNodeData,
    FlowDiagramOrientation
  } from '@aziontech/ui/flow-diagram-root'
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import Subheader from '@aziontech/ui/subheader'
  import { computed, onMounted, onScopeDispose, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  export interface TopologyPanelProps {
    /** The element the panel renders as. */
    tag?: 'section' | 'div'
    /** What the topology shows and what can change in it. */
    description: string
    /** The nodes of the diagram. */
    nodes: FlowDiagramNodeData[]
    /** The connectors of the diagram. */
    edges: FlowDiagramEdgeData[]
    /** How many changes wait for the next deploy. */
    stagedCount: number
    /** The last thing that was staged. */
    stagedNote: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<TopologyPanelProps>(), {
    tag: 'section',
    labels: () => ({})
  })

  const openKeys = defineModel<string[]>('openKeys', { required: true })

  const emit = defineEmits<{
    bind: [key: string, value: string]
    remove: [key: string]
    create: [key: string]
  }>()

  defineSlots<{
    'node-actions'?(props: { node: FlowDiagramNodeData }): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const panelEl = ref<HTMLElement | null>(null)

  const wide = ref(false)
  let media: MediaQueryList | null = null
  const onMediaChange = () => {
    wide.value = Boolean(media?.matches)
  }
  onMounted(() => {
    media = globalThis.matchMedia?.('(min-width: 64rem)') ?? null
    onMediaChange()
    media?.addEventListener('change', onMediaChange)
  })
  onScopeDispose(() => media?.removeEventListener('change', onMediaChange))
  const orientation = computed<FlowDiagramOrientation>(() =>
    wide.value ? 'horizontal' : 'responsive'
  )

  defineExpose({
    /** Scrolls the panel into view. */
    reveal: () => panelEl.value?.scrollIntoView({ block: 'start' })
  })
</script>

<template>
  <component
    :is="tag"
    ref="panelEl"
  >
    <Subheader
      :title="copy.topologyTitle"
      :description="description"
      size="small"
    />
    <div class="rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised)">
      <FlowDiagram
        v-model:open-keys="openKeys"
        :nodes="nodes"
        :edges="edges"
        :orientation="orientation"
        :aria-label="copy.topologyTitle"
      >
        <template #actions="{ node }">
          <slot
            name="node-actions"
            :node="node"
          />
          <FlowDiagramBind
            v-if="node.bindable"
            :label="node.eyebrow"
            :options="node.bindOptions"
            :value="node.boundValue"
            :removable="node.removable"
            @bind="(_event, value) => emit('bind', node.id, value)"
            @remove="() => emit('remove', node.id)"
            @create="() => emit('create', node.id)"
          />
        </template>
      </FlowDiagram>
    </div>
    <p
      role="status"
      class="m-0 text-body-sm text-(--text-muted)"
    >
      {{ stagedCount ? copy.topologyStaged(stagedNote, stagedCount) : stagedNote }}
    </p>
  </component>
</template>
```

## `resource-copy.ts`

```ts
import type { ResourceDetailTab } from './detail-resource.vue'

export const RESOURCE_COPY = {
  resource: 'Resource',
  tabOverview: 'Overview',
  tabVersions: 'Versions',
  tabBuild: 'Build',
  tabDeployments: 'Deployments',
  tabOpensOwnPage: (tab: string) => `${tab} opens on its own page.`,
  openTab: (tab: string) => `Open ${tab}`,
  retry: 'Retry',
  loadingResource: 'Loading the resource.',

  resourceActions: 'Resource actions',
  serviceActions: 'Service actions',
  applicationActions: 'Application actions',
  copyUrl: 'Copy URL',
  settings: 'Settings',
  manageDomains: 'Manage domains',
  visit: 'Visit',
  visitNewTab: 'Visit (opens in a new tab)',
  visitAfterFirstDeploy: 'Available once the first deploy finishes',
  visitAfterActive: 'Available once the service is active',
  documentation: 'Documentation',
  documentationNewTab: 'Documentation (opens in a new tab)',

  addressUnavailable: 'Address not available',
  notDeployedYet: 'Not deployed yet',
  notAvailable: 'Not available',
  none: 'None',
  notDeployed: 'Not deployed',
  deployment: 'Deployment',
  domains: 'Domains',
  status: 'Status',
  lastModified: 'Last modified',
  created: 'Created',
  source: 'Source',
  framework: 'Framework',
  environment: 'Environment',
  production: 'Production',
  ready: 'Ready',
  live: 'Live',
  inactive: 'Inactive',
  deployingStep: (step: string) => `Deploying · ${step}`,
  byline: (when: string, who: string) => `${when} by ${who}`,
  openInDeployments: (deployment: string) => `Open ${deployment} in Deployments`,
  customDomains: 'Custom domains',
  addCustomDomain: 'Add a custom domain',
  serviceId: 'Service ID',
  copyServiceId: 'Copy service ID',
  showAllHostnames: (count: number) => `Show all ${count} generated hostnames`,
  generatedHostnames: (count: number) =>
    count === 1 ? '1 generated hostname' : `${count} generated hostnames`,
  environmentMenuHint:
    'Select an environment to see its deployment and settings, or add another one',

  deployHintLead: 'To deploy to Production,',
  deployHintDrop: 'drop your project anywhere on this page,',
  deployHintRun: 'connect Git, or run',
  viaCli: 'via the CLI.',
  buildHintLead: 'Every push to',
  buildHintMiddle: 'deploys this application to Production. To ship from your machine,',
  buildHintDrop: 'drop your project anywhere on this page or',
  buildHintRun: 'run',
  openVersionHint:
    'Settings, cache and rules live on a version. Open the active version to change them, then deploy it.',
  openActiveVersion: 'Open active version',

  deploymentSettings: 'Deployment Settings',
  sharedServices: (count: number) => `Shared · ${count} services`,
  buildDeploymentSettings: 'Build and deployment settings',
  sharedSettingWarning: (services: string) =>
    `Deploying with this setting also publishes to ${services}.`,
  bindingPolicy: 'Binding policy',
  bindingPolicyStrict: 'Strict',
  deploymentPolicy: 'Deployment policy',
  deploymentPolicySingle: 'Single',
  canary: 'Canary',
  skewProtection: 'Skew protection',
  enabled: 'Enabled',

  breadcrumbServices: 'Services',
  switchEnvironment: 'Switch environment',
  environmentNoMatch: (query: string) => `No environments match “${query}”.`,
  searchEnvironments: 'Search environments',
  environmentsGroup: 'Environments',
  addEnvironment: 'Add environment',

  breadcrumbResources: 'Resources',
  notFoundTitle: 'Resource not found',
  notFoundDescription: (name: string) =>
    `There is no resource named ${name}. It may have been deleted, or the link may be out of date.`,
  viewResources: 'View resources',

  getStartedTitle: 'Get started',
  getStartedDescription:
    'Two ways to build and deploy this resource. Select one and follow the steps, or read the',
  cliDocs: 'CLI docs',
  deployWith: 'Deploy with',
  pathCli: 'CLI',
  pathActions: 'GitHub Actions',
  copyStepCommands: (step: string) => `Copy the commands for ${step}`,
  installTitle: 'Install the CLI',
  installDescription:
    'Install it globally. It builds with your framework preset and ships the build in one step.',
  linkTitle: 'Link your project',
  linkDescription:
    'Authenticate, then link the local project to this resource so every deploy lands on it.',
  linkTab: 'Link',
  deployTitle: (name: string) => `Deploy ${name}`,
  deployStepTitle: 'Deploy and visit your site',
  deployDescription:
    'Build and ship. The CLI prints the domain when it finishes, and sync reconciles platform.json with what the console shows.',
  deployTab: 'Deploy',
  tokenTitle: 'Store your personal token',
  tokenDescription:
    'Create a personal token in Account settings and keep it as the repository secret the workflow authenticates with.',
  tokenTab: 'Secret',
  workflowTitle: 'Add the deploy workflow',
  workflowDescription:
    'One job that installs the CLI and deploys the build. Every push to the production branch runs it.',
  pushTitle: 'Push to deploy',
  pushDescription:
    'Every push to the production branch builds and ships. The deployment lands on the Overview tab as it runs.',
  pushTab: 'Push',

  versions: 'Versions',
  version: 'Version',
  description: 'Description',
  deployments: 'Deployments',
  addVersion: 'Add version',
  latest: 'Latest',
  noVersionsTitle: 'No versions yet',
  noVersionsDescription: 'Every deploy creates a version of this application.',
  noDeploymentsTitle: 'No deployments yet',
  noDeploymentsDescription: 'Deploy this application and each run lands here.',
  filter: 'Filter',
  searchVersions: 'Search versions',
  refresh: 'Refresh',
  downloadCsv: 'Download CSV',
  columns: 'Columns',
  versionActions: 'Version actions',
  openConfiguration: 'Open configuration',

  build: 'Build',
  buildDescription: 'How code reaches this application, and what the CLI builds it with.',
  resourceBuildDescription: 'How code reaches this resource, and what the CLI builds it with.',
  resourceBuildNoRepository:
    'This resource has no repository. Connect one here, or keep deploying from your terminal.',
  buildSettings: 'Build settings',
  gitRepository: 'Git repository',
  applicationRepositoryHint:
    'The repository this application builds from, and the branches a push deploys.',
  gitRepositoryHint: 'The repository this resource builds from, and the branches a push deploys.',
  gitRepositoryConnectHint: 'Connect a provider to build this resource from a repository.',
  connectedRepository: 'Connected repository',
  disconnect: 'Disconnect',
  productionBranch: 'Production branch',
  productionBranchDescription: 'Pushes to this branch build and deploy to Production.',
  previewBranch: 'Preview branch',
  previewBranchDescription:
    'Pushes to this branch deploy a preview with its own URL. Production is untouched.',
  connectRepository: 'Connect Git repository',
  connectRepositoryDescription:
    'Select a Git provider, then select the repository this resource builds from. Until then, new code reaches it from the CLI only.',
  continueWithGithub: 'Continue with GitHub',
  manageProviders: 'Manage connected providers',
  buildConfiguration: 'Build configuration',
  buildConfigurationHint: 'How the CLI builds this application.',
  resourceBuildConfigurationHint: 'How the CLI builds this resource.',
  frameworkPreset: 'Framework preset',
  frameworkPresetDescription: 'The preset the CLI builds with.',
  frameworkPresetLocked: "Detected from platform.config and can't be changed here.",
  buildCommand: 'Build command',
  buildCommandDescription: 'The command that builds the application.',
  resourceBuildCommandDescription: 'The command that builds the resource.',
  deployCommand: 'Deploy command',
  deployCommandDescription: 'The command that deploys the build.',
  deploymentTokenHint:
    'The personal token the workflow authenticates with, kept as a repository secret.',
  apiToken: 'API token',
  apiTokenDescription: 'Stored as the PLATFORM_TOKEN GitHub secret.',
  copyApiToken: 'Copy API token',
  buildSettingsChanged: 'Build settings changed.',
  buildSettingsChangedHint: 'Saving applies them to the next build.',
  resourceBuildSettingsChangedHint:
    'Saving applies them to the next push and build of this resource.',
  buildConfigurationChanged: 'Build configuration changed.',
  buildConfigurationChangedHint: 'Saving applies it to the next build of this resource.',
  buildSettingsSaved: 'Build settings saved.',
  discard: 'Discard',
  save: 'Save',

  deploy: 'Deploy',
  cancel: 'Cancel',
  edit: 'Edit',
  redeploy: 'Redeploy',
  stagedChanges: (count: number) => (count === 1 ? '1 change' : `${count} changes`),
  dropTitle: 'Drop your project to deploy it',
  dropDescription: (name: string) =>
    `We build a new version of ${name}, then you choose where it goes live.`,
  droppedFiles: 'dropped files',
  branchSource: (branch: string) => `the ${branch} branch`,
  deployDrawerDescription: (name: string, source: string) =>
    `We build a new version of ${name} from ${source}, then it goes live in Production. The deployment that is live keeps serving until the new one is ready.`,
  deployingToast: (name: string) => `Deploying ${name}…`,
  deployingToastDescription: 'It keeps running if you leave this page.',
  liveToast: (name: string) => `${name} is live.`,
  liveToastBuilt: (source: string) => `A new version built from ${source} serves Production.`,
  liveActiveVersion: 'Production serves the active version.',
  topologyChangesLive: (count: number) =>
    count === 1
      ? '1 topology change now serve Production.'
      : `${count} topology changes now serve Production.`,

  topologyTitle: 'Deployment topology',
  serviceTopologyDescription:
    'How a request reaches this service in Production. Bind, change or remove a policy, an error page or the origin here; the change is staged until you deploy.',
  addDomain: 'Add domain',
  topologyStaged: (note: string, count: number) => `${note} ${count} staged. Deploy to apply.`,
  topologyChanges: 'Topology changes',
  changeFromTo: (from: string, to: string) => `${from} to ${to}`,
  staged: 'Staged',
  active: 'Active',
  notBound: 'Not bound',
  removed: 'Removed',
  deployToRemove: (kind: string) => `Deploy to remove this ${kind}.`,
  deployToApply: (kind: string) => `Deploy to apply this ${kind}.`,
  stagedOn: (value: string, kind: string) => `${value} staged on ${kind}.`,
  stagedForRemoval: (kind: string) => `${kind} staged for removal.`,
  opensCreateFlow: (kind: string) => `Opens the create flow for a new ${kind}.`,

  productionTitle: 'Ship to production',
  productionReady: 'Ready for production',
  productionProgress: (done: number, total: number) => `${done} of ${total}`,
  productionExpand: 'Expand the production checklist',
  productionDescription:
    'The create put this service live on a generated hostname. These are the gates between that and production.',
  stepDone: 'Done',
  stepNotStarted: 'Not started',
  closeChecklist: 'Done'
}

export type ResourceCopy = typeof RESOURCE_COPY

export const resourceTabsOf = (
  copy: ResourceCopy
): { value: ResourceDetailTab; label: string }[] => [
  { value: 'overview', label: copy.tabOverview },
  { value: 'versions', label: copy.tabVersions },
  { value: 'build', label: copy.tabBuild },
  { value: 'deployments', label: copy.tabDeployments }
]
```
