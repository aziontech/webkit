# DetailResource (`detail/detail-resource`)

> The Overview tab of a resource detail page: the full-bleed tab bar, sticky while the layout scrolls, then the column that opens on the resource summary card. The resource overview follows it with Get started for a resource made from the CLI, and the same page plots its Versions tab (the versions table) and its Build tab (repository, build configuration and token bands); the service overview follows the summary with the production checklist and the deployment topology. The summary card on its own, in its resource, service and policy shapes, is the Resource, Service and Policy variants: a subject band with the primary link and the actions, a band of labelled facts, and a state band on the canvas fill. A deployment's own page (success, failure, queued) is the `detail/detail-deployment-logs` block and one function run is the `detail/detail-invocations` block. The FirstDeploy variant draws the summary cards before and during the first deploy, ResourceBuildConnected the Build tab with a connected repository, and ApplicationBuild the application page with a Build tab and the project drop target. The Application variant is a whole application page with Overview, Versions, Deployments and a Topology tab built on `FlowDiagram`, whose staged binds deploy through a `Drawer` and the Edit and Redeploy toast. The version page of a resource is the `detail/detail-version` block and the deploy drawers opened from these pages are the `create/create-deploy-drawer` block. The Deployments tab of a resource and of a service is the TableView controls row over a deployments table, scoped to the resource (the resource tab adds a small Deployments heading with Documentation and an outlined Deploy action); the service Settings tab is a variant of `edit/edit-resource`. Built from `PageHeader`, `PageTabs`, `Subheader`, `SettingsGroup`, `SettingsRow`, `SaveBar`, `Tabs`, `DataTable`, `EmptyState`, `PasswordInput`, `Card`, `DropdownMenu`, `Popover`, `Accordion`, `FlowDiagram`, `Item`, `Drawer`, `Alert`, `CodeBlock` and `ToggleGroup`; the summary card variants add `Button`, `IconButton`, `Tag`, `StatusIndicator`, `Avatar`, `CopyButton` and `Tooltip`. A page body for ConsoleLayout: the layout owns the rail, the header with the breadcrumb (a service's environment crumb is its `breadcrumbs` slot) and the main. The tab row's Deploy (`parts/deploy-action.vue`) takes a `label`, e.g. Build and deploy under the latest version policy. While the resource loads (`loading`) the resource page wire stands in for the page; a failed request (`error`) shows You don't have access for 401 or 403, not found for 404, and the failure with Retry otherwise.

- Surface: app
- Source: `blocks/detail/detail-resource/detail-resource.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-resource")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `ethanBrooksAvatar`, `jordanKimAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `womanAvatar`, `manAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), `FlowDiagramBind`, [FlowDiagram](../../components/flow-diagram.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [InputGroup](../../components/input-group.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusCode](../../components/status-code.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Timestamp](../../components/timestamp.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-async-run`, `use-collection`, `use-enter-from`, `use-locale`, `use-shortcuts`, `use-unsaved-changes`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

overview page; resource overview; detail page; summary page; application overview; página de visão geral; detalhe do recurso; página de resumo; details page with tabs; versions tab; build tab; detalhe com abas; resource summary; summary card; overview card; resource facts; status card; resumo do recurso; cartão de resumo; visão geral; details page; resource details; página de detalhes; application detail; application tabs; topology tab; deployment topology; detalhe da aplicação; topologia; first deploy; not deployed; connected repository; primeiro deploy; resource overview tabs; service details; policy details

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

A full-bleed `PageTabs` with one `Tabs.Trigger` per concern: Overview, Versions, Build, Deployments, first in the body and in a `sticky top-0` wrapper on the canvas fill, so it stays in view while the layout's content region scrolls the tab under it. On a tabbed page the primary action (an outlined Deploy) sits on the tab row at medium size. Each tab is its own route: a variant renders the open tab's panel (Application renders all of its panels), and a tab whose panel lives on another route shows an `EmptyState` with an Open link to it, so no tab is dead.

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

The page itself is a shell, as for the application: `ConsoleLayout.Breadcrumb` (module › resource name), a visually hidden `h1` of the name, `parts/resource-tab-bar.vue` when there are tabs, and the Overview content in `layout-column layout-boundary` → `layout-section-start` opening on the summary card. Sections that follow the card (usage tiles under a small `Subheader` such as Last 24 hours, Get started, the production checklist) come after it, `gap-(--layout-section-gap)` apart.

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

## Topology tab

- Use `FlowDiagram` (`nodes` + `edges`, with `FlowDiagramBind` in its `actions` slot) for the path a request takes to the resource (Application and ServiceOverview both do). A pick from a node's bind menu is pending on the node until its Apply control confirms it (Cancel or Escape drops it); only the confirmed `bind`, a change or a removal is staged on the node, counted beside Deploy and listed in the deploy `Drawer`; the run ends in the state-async-submit toast with Edit and Redeploy. A detail-production-checklist step that binds a slot (Bind Policy, Bind Error Page) scrolls to the topology and expands that node instead of opening a separate form.
- From a 64rem viewport the diagram is `orientation="horizontal"`, so the branches (Policy to Error Page, Resource to Origin and Storage) keep their connectors and the row scrolls sideways when it is wider than the page; below it stays `responsive` and stacks.
- Count the service's hostnames from one list: the `+N` popover, its heading and the Domains node read the same `serviceDomains`. The aliases are generated hostnames, so Custom domains stays None until the user adds one.
- Bind, create and remove act on staged state only. Nothing reaches Production until Deploy, and the deploy drawer lists every staged change before it runs.
- Show the staged count on the tab row next to Deploy, so it stays visible from every tab.
- The tab row's Deploy is `parts/deploy-action.vue`; its `label` prop (default `Deploy`) reads `Build and deploy` when the resource follows the `latest` version policy, so one action builds the draft and deploys it.
- The Versions table (`parts/resource-versions-table.vue`) takes its rows through `versions` (`ResourceVersionRow[]`, newest first) and falls back to the sample only when they are left out. `states` maps a state key to its `StatusIndicator` (Deployed, Ready and Archived by default), `latestId` marks Latest (the first row by default), `deployableStates` decides where Deploy is enabled, `loading` shows the table's loading rows and `versionHref` builds each name's `TableCellLink`; left out, the name is the same `TableCellLink` with `clickable`, a button that emits `open`, when `openable` is set, and plain text otherwise. A name in the table is never a `Button variant="link"` (LNK-1). A `PropertyFilter` filters by free text and by Version, Description, Status (the states) and Created, Columns is a checkbox menu that hides Description, Status or Created, and Download CSV exports the rows shown. It emits `refresh` `(event)`, `open` `(event, version)` from a name or Open configuration, and `deploy` `(event, version)`; it fetches nothing and fakes no reload.
- `azion-ui add detail/detail-resource` brings every part of this page (the Versions table `parts/resource-versions-table.vue` included) but not the version switcher: it lives in `detail/detail-version`, so run `azion-ui add detail/detail-version` for a version's own page and its switcher.
- Report the deploy through the package run store (`@aziontech/ui/use-async-run`): one state-async-submit toast with Edit and Redeploy that keeps reporting after the page unmounts, and clear the staged marks once it succeeds.
- A node that collects many resources adds to itself through the diagram's `actions` slot: the Domains node of ServiceOverview carries an outlined small `IconButton` (`az az-plus`) named Add domain inside a `Tooltip`, picked by `node.key === 'domains'`. Never hand-draw a node card to get the `+`.

## Data

The primary (ResourceOverview) takes the resource through a prop, owns the open tab as a model and emits its actions; it fetches nothing. `ResourceDetailResource`, `ResourceDetailTab` and `ResourceDetailProps` are exported from `detail-resource.vue`, and `sample.ts` holds the sample resource the block renders when `resource` is left out. The other variants are whole screens of their own (a service, a policy, an application with working tabs); their records are in `sample.ts` too.

| Prop / model  | Type                     | What it does                                                                                                                                                                               |
| ------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `resource`    | `ResourceDetailResource` | The summary: address, deployment and environment, status, creation, framework; its `name` builds the tab routes.                                                                           |
| `v-model:tab` | `ResourceDetailTab`      | The open tab (`overview` by default); a route-driven page binds it to the route.                                                                                                           |
| `loading`     | `boolean`                | True while the resource loads: the resource page wire (`parts/resource-page-skeleton.vue`, the ResourcePage wire of `state/state-page-skeleton`) stands in for the page, never the sample. |
| `error`       | `ResourceErrorInput`     | The failed request (`@aziontech/ui/utils/resource-error`). 401 or 403: You don't have access to the resource, with the request ID; 404: not found; anything else: the error with Retry.    |

| Event                | Payload          | When                                                        |
| -------------------- | ---------------- | ----------------------------------------------------------- |
| `resource-action`    | `(event, value)` | Copy URL (`copy-url`) or Settings (`settings`) in the menu. |
| `connect-repository` | `(event)`        | Connect Git repository under Source.                        |
| `retry`              | `(event)`        | Retry in the error state.                                   |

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
  const { data, pending, error, refresh } = useResource(route.params.id)
  const tab = computed({
    get: () => (route.params.tab ?? 'overview') as ResourceDetailTab,
    set: (next) => router.push(`/resources/${route.params.id}/${next}`)
  })
</script>

<template>
  <DetailResource
    v-model:tab="tab"
    :resource="data"
    :loading="pending && !data"
    :error="error"
    @retry="refresh()"
    @connect-repository="router.push(`/resources/${route.params.id}/build`)"
  />
</template>
```

Then delete `sample.ts` and its import.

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
- Loading (`loading`): the resource page wire, tab bands over a heading and a card of rows, in one `role="status"` region.
- Error (`error`): the state-error-page look in the page body. A 401 or 403 reads You don't have access to the resource, with the request ID to quote; a 404 reads not found; anything else names the failure and offers Retry.
- NoDeployment: the same page for a resource never deployed (`deploymentId: ''`): the summary reads Not deployed yet in place of the address, with None, None and Not deployed as muted values and no Visit.
- FirstDeploy: the summary cards before and during the first deploy. A resource never deployed shows Not deployed yet in place of the address, None, Not deployed and Not yet as muted values, Connect Git repository and Project upload under Source, and no Visit; a service on its first deploy reads Deploying: Build with a loading `StatusIndicator`, and one that serves nothing reads Inactive.
- ResourceVersions: the Versions tab, a small Versions heading with New version over the controls row (a `PropertyFilter`, Refresh, Download CSV, Columns) and the versions table.
- ResourceBuild: the Build tab, the Git repository, Build configuration and Deployment bands, with a save bar once a command changes.
- ResourceBuildConnected: the Build tab of a resource with a connected repository, its link and a danger Disconnect, the Production branch and Preview branch rows, the Build configuration and Deployment bands, and the save bar once a value changes.

### Service

- Service: the service summary with its domains, environment menu, ID and the Deployment Settings band.
- ServiceOverview: a service (its environment crumb is the page's `ConsoleLayout.Breadcrumb`), Deploy on the tab row, the production checklist and the deployment topology on `FlowDiagram` (policy, error page and origin slots staged until Deploy).

### Policy

- Policy: the policy summary with the resource it protects, a Rules shortcut, its status, environment, rule count and modules.

### Application

- Application: a whole application page body, with working tabs. Overview is the summary card; Versions and Deployments are a small `Subheader` over a flush `DataTable`; Topology draws the request path with `FlowDiagram` (domain, workload, firewall, application, function instance). Binding or removing the firewall or the function only stages the change: the node turns dashed with a Staged status, a polite status line names it, and the tab row shows the count as a warning `Tag` beside Deploy. Deploy opens a `Drawer` that lists each staged change as from and to, then runs on its own: a loading toast, then the state-async-submit toast with **Edit** (back to the Topology tab) and **Redeploy**, never View deployments.
- ApplicationBuild: an application page body with Overview, Versions, Build and Deployments. Dragging files over the page raises the dashed drop target of `state/state-project-intake`; dropping them or Deploy opens a deploy `Drawer` naming the source, and the run reports through the state-async-submit toast with Edit and Redeploy. Leaving the Build tab with unsaved changes asks first in a `ConfirmDialog`.

## Related

- `view/view-table`: the list a row of which leads here.
- `detail/detail-get-started`: the section that follows the summary for a resource made from the CLI.
- `detail/detail-production-checklist`: the card on a service overview.
- `detail/detail-deployment-logs`: a deployment's own page, and the steps a create flow streams.
- `detail/detail-version`: where a row of the Versions tab leads.
- `create/create-deploy-drawer`: the drawer the Deploy action opens.
- `state/state-project-intake`: the drop target an application page raises while files hover over it.
- `detail/detail-invocations`: the page an invocation summary opens, with its request path, trace and logs; it owns the invocation summary card.
- `edit/edit-resource`: the service Settings tab.
- `shell/shell-console`: the `ConsoleLayout` this page body renders in; see `skills/azion-ui-navigation` and `skills/azion-ui-layout`.

## Variants

- `ResourceOverview` — primary (the code below)
- `Resource` — The summary card that opens a resource Overview tab: a subject band with the primary link and the actions, a band of labelled facts, and a state band on the canvas fill. It comes in three shapes — a resource, a service with its domains and environments, and a policy — each with its own facts and copy. Built from `Card`, `Button`, `IconButton`, `DropdownMenu`, `Popover`, `Tag`, `StatusIndicator`, `Avatar`, `CopyButton`, `Accordion`, `Alert` and `Tooltip`.
- `Service` — The service summary: the domain with its aliases in the overflow popover, the environment menu (shown below md only; from md up the breadcrumb carries the environment) and actions, the custom domains, status, service ID and creation, and the shared Deployment Settings band that expands into its policies.
- `Policy` — The policy summary: the resource it protects, a Rules shortcut and actions, then status, environment, rule count, last edit and the enabled modules, and what the policy inspects.
- `ResourceVersions` — The Versions tab of the same resource: the small Versions heading with New version, the controls row (a `PropertyFilter` over version, description, status and created, Refresh, Download CSV, Columns) and the paginated versions table, each row with its code-set name and Latest mark, the comment, the state as a StatusIndicator, who built it and when, and the Open configuration or Deploy actions.
- `ResourceBuild` — The Build tab of a resource made from the CLI: the small Build heading with an outlined Deploy, the Git repository band holding the Connect Git repository card, the Build configuration band with the read-only framework preset and the build and deploy commands, and the Deployment band with the API token. Editing a command raises the save bar.
- `ServiceOverview` — A service (its environment crumb is a transparent small select the page sets with `ConsoleLayout.Breadcrumb`): the outlined Deploy action sits on the tab row, the summary carries its Deployment Settings band (its own environment menu shows only below md, where the layout hides the breadcrumb), the production checklist expands into a drawer, and the deployment topology is a `FlowDiagram` from domains to storage, whose Domains node adds a domain from its `actions` slot: Policy, Error Page and Origin are bindable slots whose changes are staged, counted beside Deploy and listed in the deploy drawer, ending in the toast with Edit and Redeploy.
- `Application` — An application page body with working tabs: Overview (the summary card with the live address, Visit and actions, the deployment, status, active version, framework, source and creation facts, and a band that sends settings changes to the active version), Versions and Deployments (a small `Subheader` over a `DataTable` each), and Topology, where `FlowDiagram` draws domain, workload, firewall, application and function instance. Binding or removing a firewall or function is staged: the tab row counts the changes in a warning `Tag`, Deploy opens a `Drawer` listing them, and the run reports through the state-async-submit toast with Edit (back to Topology) and Redeploy.
- `NoDeployment` — The Overview of a resource that was created but never deployed: the summary reads Not deployed yet in place of the address, None for Deployment and Domains, Not deployed as its status and no Visit, the state band names the three ways to deploy (drop the project, connect Git, or the CLI), and Get started follows.
- `FirstDeploy` — The summary cards before and during the first deploy: a resource never deployed (Not deployed yet in place of the address, None for Deployment and Domains, Not deployed as its status, Not yet as its creation, Connect Git repository and Project upload under Source, and the state band naming the three ways to deploy), then two service cards whose Status reads Deploying: Build with a loading `StatusIndicator`, and Inactive.
- `ResourceBuildConnected` — The Build tab of a resource with a connected repository: the Git repository band holds the repository link with a danger Disconnect and the Production branch and Preview branch rows, then the Build configuration and Deployment bands. Editing a branch or a command raises the save bar.
- `ApplicationBuild` — An application page body with the Overview, Versions, Build and Deployments tabs and no topology: the Overview summary says every push to the production branch deploys and that a project can be dropped on the page; dragging files over the page raises the dashed state-project-intake drop target, and dropping them (or Deploy on the tab row) opens a deploy `Drawer` that names the source and runs through the state-async-submit toast with Edit and Redeploy. The Build tab edits the connected repository branches and the build commands behind a save bar, and leaving it with unsaved changes asks first in a `ConfirmDialog` (`useUnsavedChanges`).

Each variant is the same screen in another state: `get_block("detail/detail-resource", { variant })`, or the file under `blocks/detail/detail-resource/variants/`.

## Code (`ResourceOverview`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import ResourceErrorState from './parts/resource-error-state.vue'
  import ResourceGetStarted from './parts/resource-get-started.vue'
  import ResourcePageSkeleton from './parts/resource-page-skeleton.vue'
  import ResourceSummaryCard from './parts/resource-summary-card.vue'
  import ResourceTabBar from './parts/resource-tab-bar.vue'
  import TabRouteEmpty from './parts/tab-route-empty.vue'
  import { resourceTabs, sampleResource } from './sample'

  /** A tab of the resource page. */
  export type ResourceDetailTab = 'overview' | 'versions' | 'build' | 'deployments'

  /** The resource the page shows. */
  export interface ResourceDetailResource {
    /** Slug name, used in the tab routes and the CLI link command. */
    name: string
    /** The live address, without the scheme; Visit and both address links open it. */
    domain: string
    /** The deployment that serves the address; empty when it was never deployed, which shows the Not deployed yet state. */
    deploymentId: string
    /** The link of that deployment's page, from the app; empty shows the ID as text. */
    deploymentHref?: string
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
    /** The creator's photo URL; empty shows the initials. */
    createdByAvatar?: string
    /** The framework preset label. */
    framework: string
    /** The framework icon class, a colored icon such as az-color az-nextjs. */
    frameworkIcon: string
  }

  export interface ResourceDetailProps {
    /** The resource the page shows. Left out, the sample renders. */
    resource?: ResourceDetailResource
    /** True while the resource loads: the resource page wire stands in for the page. */
    loading?: boolean
    /** The failed request: 401 or 403 shows the permission state, 404 not found, anything else the error with Retry. */
    error?: ResourceErrorInput
  }

  const props = withDefaults(defineProps<ResourceDetailProps>(), {
    resource: undefined,
    loading: false,
    error: null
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

  const resource = computed<ResourceDetailResource>(() => props.resource ?? sampleResource)

  const subject = computed(() => props.resource?.name ?? 'this resource')

  const { enterFrom } = useEnterFrom(
    resourceTabs.map((tab) => tab.value),
    activeTab
  )

  const tabLabel = computed(
    () => resourceTabs.find((tab) => tab.value === activeTab.value)?.label ?? ''
  )
</script>

<template>
  <ResourcePageSkeleton
    v-if="loading"
    label="Loading resource."
  />
  <ResourceErrorState
    v-else-if="error"
    :error="error"
    :label="subject"
    @retry="(event) => emit('retry', event)"
  />
  <div
    v-else
    class="flex min-h-0 flex-1 flex-col"
  >
    <h1 class="sr-only">{{ resource.name }}</h1>
    <ResourceTabBar
      v-model="activeTab"
      :tabs="resourceTabs"
    />

    <Transition
      mode="out-in"
      enter-active-class="
        data-[enter-from=end]:animate-content-enter-from-end
        data-[enter-from=start]:animate-content-enter-from-start
        not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
      "
    >
      <div
        v-if="activeTab === 'overview'"
        :data-enter-from="enterFrom ?? undefined"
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
                  @action="(event, value) => emit('resource-action', event, value)"
                >
                  <template #source>
                    <Button
                      variant="link"
                      label="Connect Git repository"
                      @click="(event: MouseEvent) => emit('connect-repository', event)"
                    />
                  </template>
                  <p
                    class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
                  >
                    To deploy to Production,
                    <span class="hidden pointer-fine:inline"
                      >drop your project anywhere on this page,
                    </span>
                    connect Git, or run
                    <code class="text-body-code-sm text-(--text-default)">platform deploy</code>
                    via the CLI.
                  </p>
                </ResourceSummaryCard>

                <ResourceGetStarted :name="resource.name" />
              </section>
            </div>
          </div>
        </section>
      </div>
      <div
        v-else
        :key="activeTab"
        :data-enter-from="enterFrom ?? undefined"
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <TabRouteEmpty
          :label="tabLabel"
          :href="`/resources/${resource.name}/${activeTab}`"
        />
      </div>
    </Transition>
  </div>
</template>
```

## `sample.ts`

```ts
import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
import johnSmithAvatar from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
import ethanBrooksAvatar from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
import jordanKimAvatar from '@aziontech/ui/assets/placeholder-avatar-4.jpg'
import priyaPatelAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
import samLeeAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
import womanAvatar from '@aziontech/ui/assets/placeholder-avatar-7.jpg'
import manAvatar from '@aziontech/ui/assets/placeholder-avatar-8.jpg'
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
  deploymentHref: '/deployments/1213275262',
  environment: 'Production',
  status: 'Ready',
  statusSeverity: 'success',
  createdAt: new Date(referenceTime - 14 * 86_400_000),
  createdBy: 'John Smith',
  createdByAvatar: johnSmithAvatar,
  framework: 'Next.js',
  frameworkIcon: 'az-color az-nextjs'
}

export const webAppResource: ResourceDetailResource = {
  name: 'web-app',
  domain: 'web-app-y6u7i8.example.com',
  deploymentId: '1213284258',
  deploymentHref: '/deployments/1213284258',
  environment: 'Production',
  status: 'Ready',
  statusSeverity: 'success',
  createdAt: new Date(referenceTime - 28 * 86_400_000),
  createdBy: 'Riley Carter',
  createdByAvatar: womanAvatar,
  framework: 'Nuxt',
  frameworkIcon: 'az-color az-nuxt'
}

export const neverDeployedResource: ResourceDetailResource = {
  name: 'docs-site',
  domain: 'docs-site-q4w5e6.example.com',
  deploymentId: '',
  deploymentHref: '',
  environment: 'Production',
  status: 'Not deployed',
  statusSeverity: 'neutral',
  createdAt: new Date(referenceTime - 2 * 3_600_000),
  createdBy: 'Jane Doe',
  createdByAvatar: janeDoeAvatar,
  framework: 'Astro',
  frameworkIcon: 'az-color az-astro'
}

export const buildToken = 'azn_build_example_k3p9qa7f2m8x4w1c6v5b'

export const buildRepository = 'acme/analytics-app'

export const buildCommandDefaults = {
  buildCommand: 'platform build',
  deployCommand: 'platform deploy --local'
}

export const buildSettingsSample = {
  productionBranch: 'main',
  productionBranchMatch: 'is' as const,
  previewBranch: 'develop',
  previewBranchMatch: 'is' as const,
  buildCommand: '',
  buildCommandOverride: false,
  deployCommand: '',
  deployCommandOverride: false
}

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

export const ethanBrooks = { name: 'Ethan Brooks', avatar: ethanBrooksAvatar }

export const serviceCreatedAt = new Date(Date.UTC(2026, 8, 22, 14, 30)).toISOString()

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
  /** The creator's photo URL; empty shows the initials. */
  createdByAvatar?: string
  /** When it was created, as an ISO 8601 string. */
  createdAt: string
}

export const firstDeployServices: FirstDeployService[] = [
  {
    id: '1020731',
    domain: 'store-front-k3p9qa.example.com',
    deployStep: 'Build',
    live: false,
    createdBy: 'Jane Doe',
    createdByAvatar: janeDoeAvatar,
    createdAt: '2026-11-12T10:00:00Z'
  },
  {
    id: '1020655',
    domain: 'docs-site-w2x7mb.example.com',
    deployStep: '',
    live: false,
    createdBy: 'Sam Lee',
    createdByAvatar: samLeeAvatar,
    createdAt: '2026-09-22T14:30:00Z'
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
  deploymentHref: '/deployments/4182093317',
  version: 'BX7Q2LMA'
}

export const applicationFacts = [
  { label: 'Active version', value: application.version, code: true },
  { label: 'Framework', value: 'Vite' },
  { label: 'Source', value: 'acme/storefront (main)' },
  {
    label: 'Created',
    value: '',
    createdAt: '2026-10-27T12:00:00Z',
    author: 'Mara Lin',
    authorAvatar: womanAvatar
  }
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
  deploymentHref: '/deployments/4182093317',
  version: 'BX7Q2LMA',
  repository: 'acme/storefront',
  createdBy: 'Priya Patel',
  createdByAvatar: priyaPatelAvatar,
  createdAt: '2026-11-10T09:00:00Z'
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
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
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
    authorAvatar: manAvatar,
    createdAt: '2026-11-05T17:37:18.145Z'
  },
  {
    id: 'APA7237R',
    name: 'APA7237R',
    state: 'ready',
    description: 'Add rule "Security headers"',
    author: 'Riley Carter',
    authorAvatar: womanAvatar,
    createdAt: '2026-11-03T14:37:18.145Z'
  },
  {
    id: 'AQO0RYO8',
    name: 'AQO0RYO8',
    state: 'ready',
    description: 'Bypass cache for /api/*',
    author: 'Ethan Brooks',
    authorAvatar: ethanBrooksAvatar,
    createdAt: '2026-11-02T14:37:18.145Z'
  },
  {
    id: 'AS1UHU4P',
    name: 'AS1UHU4P',
    state: 'ready',
    description: 'Add rule "Redirect /blog to docs"',
    author: 'Jordan Kim',
    authorAvatar: jordanKimAvatar,
    createdAt: '2026-11-01T14:37:18.145Z'
  },
  {
    id: 'ATFO7PL6',
    name: 'ATFO7PL6',
    state: 'ready',
    description: 'Add function "image-resize"',
    author: 'Taylor Reed',
    authorAvatar: womanAvatar,
    createdAt: '2026-10-31T14:37:18.145Z'
  },
  {
    id: 'AUTHXL1N',
    name: 'AUTHXL1N',
    state: 'ready',
    description: 'Reorder rules',
    author: 'John Smith',
    authorAvatar: johnSmithAvatar,
    createdAt: '2026-10-30T14:37:18.145Z'
  },
  {
    id: 'AW7BNGI4',
    name: 'AW7BNGI4',
    state: 'ready',
    description: 'Add rule "Security headers"',
    author: 'Sam Lee',
    authorAvatar: samLeeAvatar,
    createdAt: '2026-10-29T14:37:18.145Z'
  },
  {
    id: 'AXL5DBYL',
    name: 'AXL5DBYL',
    state: 'ready',
    description: 'Bypass cache for /api/*',
    author: 'Priya Patel',
    authorAvatar: priyaPatelAvatar,
    createdAt: '2026-10-28T14:37:18.145Z'
  },
  {
    id: 'AYYZ37F2',
    name: 'AYYZ37F2',
    state: 'ready',
    description: 'Add rule "Redirect /blog to docs"',
    author: 'Chris Taylor',
    authorAvatar: manAvatar,
    createdAt: '2026-10-27T14:37:18.145Z'
  },
  {
    id: 'A1CST2VJ',
    name: 'A1CST2VJ',
    state: 'ready',
    description: 'Add function "image-resize"',
    author: 'Riley Carter',
    authorAvatar: womanAvatar,
    createdAt: '2026-10-26T14:37:18.145Z'
  },
  {
    id: 'A2QMIYC0',
    name: 'A2QMIYC0',
    state: 'ready',
    description: 'Reorder rules',
    author: 'Ethan Brooks',
    authorAvatar: ethanBrooksAvatar,
    createdAt: '2026-10-24T14:37:18.145Z'
  },
  {
    id: 'A44G8TSH',
    name: 'A44G8TSH',
    state: 'ready',
    description: 'Add rule "Security headers"',
    author: 'Jordan Kim',
    authorAvatar: jordanKimAvatar,
    createdAt: '2026-10-24T14:37:18.145Z'
  },
  {
    id: 'A5I9YP8Y',
    name: 'A5I9YP8Y',
    state: 'archived',
    description: 'Bypass cache for /api/*',
    author: 'Taylor Reed',
    authorAvatar: womanAvatar,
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
import { type AsyncRunMessage, useAsyncRun } from '@aziontech/ui/use-async-run'
import { computed, type ComputedRef, reactive, readonly, type Ref, ref } from 'vue'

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
  /** The id of the run and of the toast that follows it in the package run store. */
  toastId: string
  /** Takes the person back to the topology from the Edit action of the toast. */
  onEdit: () => void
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
      status: removing ? 'Staged' : '',
      severity: removing ? 'warning' : 'neutral',
      dashed: true,
      message: removing ? `Deploy to remove this ${target.kind.toLowerCase()}.` : target.unbound
    }
  }
  return {
    ...base,
    title: value,
    boundValue: value,
    status: pick === undefined ? 'Active' : 'Staged',
    severity: pick === undefined ? 'success' : 'warning',
    dashed: pick !== undefined,
    message:
      pick === undefined
        ? target.bound || ''
        : `Deploy to apply this ${target.kind.toLowerCase()}.`,
    fields: pick === undefined ? target.fields : undefined
  }
}

function liveMessage(options: UseTopologyStagingOptions, changes: unknown): AsyncRunMessage {
  const count = typeof changes === 'number' ? changes : 0
  return {
    title: `${options.name} is live.`,
    description: count
      ? `${count} topology ${count === 1 ? 'change' : 'changes'} now serve Production.`
      : 'Production serves the active version.'
  }
}

function applyStaged(deployed: Record<string, string>, staged: Record<string, string>): void {
  for (const [key, value] of Object.entries(staged)) {
    deployed[key] = value
    delete staged[key]
  }
}

function stagingEdits(
  targets: Record<string, TopologyTarget>,
  deployed: Record<string, string>,
  staged: Record<string, string>,
  stagedNote: Ref<string>
): Pick<UseTopologyStagingReturn, 'bind' | 'unbind' | 'createTarget'> {
  const bind = (key: string, value: string) => {
    if (value === deployed[key]) delete staged[key]
    else staged[key] = value
    stagedNote.value = `${value} staged on ${targets[key].kind.toLowerCase()}.`
  }
  const unbind = (key: string) => {
    if (staged[key] !== undefined && staged[key] !== '') delete staged[key]
    else if (deployed[key]) staged[key] = ''
    stagedNote.value = `${targets[key].kind} staged for removal.`
  }
  const createTarget = (key: string) => {
    stagedNote.value = `Opens the create flow for a new ${targets[key].kind.toLowerCase()}.`
  }
  return { bind, unbind, createTarget }
}

export function useTopologyStaging(options: UseTopologyStagingOptions): UseTopologyStagingReturn {
  const { targets } = options
  const deployed = reactive<Record<string, string>>({ ...options.bound })
  const staged = reactive<Record<string, string>>({})
  const stagedCount = computed(() => Object.keys(staged).length)
  const stagedNote = ref('')
  const deploying = ref(false)
  const { startRun } = useAsyncRun()

  const slotNode = (key: string): FlowDiagramNodeData =>
    topologySlotNode(key, targets[key], staged[key], deployed[key])

  const stagedChanges = computed(() =>
    Object.entries(staged).map(([key, value]) => ({
      key,
      kind: targets[key].kind,
      from: deployed[key] || 'Not bound',
      to: value || 'Removed'
    }))
  )

  const { bind, unbind, createTarget } = stagingEdits(targets, deployed, staged, stagedNote)

  const sampleServer = () =>
    new Promise<number>((resolve) => {
      deploying.value = true
      const changes = stagedChanges.value.length
      setTimeout(() => {
        applyStaged(deployed, staged)
        deploying.value = false
        stagedNote.value = ''
        resolve(changes)
      }, 1500)
    })

  const deploy = () => {
    startRun(
      {
        id: options.toastId,
        kind: 'deploy',
        label: options.name,
        success: (changes) => liveMessage(options, changes),
        onEdit: options.onEdit
      },
      sampleServer
    )
  }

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
  }

  const props = defineProps<ApplicationDeploymentsTabProps>()

  const empty = computed<boolean>(() => props.deployments.length === 0)

  const deploymentColumns: TableColumn[] = [
    { accessorKey: 'id', header: 'Deployment', principal: true, hideable: false },
    { accessorKey: 'version', header: 'Version', minWidth: 96 },
    { accessorKey: 'environment', header: 'Environment', minWidth: 104 },
    { accessorKey: 'status', header: 'Status', minWidth: 104 },
    { accessorKey: 'createdAt', header: 'Created', minWidth: 96 }
  ]
</script>

<template>
  <section
    :data-empty="empty || undefined"
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap) data-[empty]:flex-1"
  >
    <Subheader
      title="Deployments"
      size="small"
    />
    <Card
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <DataTable
          :data="deployments"
          :columns="deploymentColumns"
          row-key="id"
          :bordered="false"
          aria-label="Deployments"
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
              title="No deployments yet"
              description="Deploy this application and each run lands here."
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
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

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
  }

  const props = defineProps<ApplicationVersionsTabProps>()

  const empty = computed<boolean>(() => props.versions.length === 0)

  const versionColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Version', principal: true, hideable: false },
    { accessorKey: 'description', header: 'Description', grow: 2 },
    { accessorKey: 'state', header: 'Status', minWidth: 104 },
    { accessorKey: 'createdAt', header: 'Created', minWidth: 96 }
  ]
  const versionSeverity: Record<string, TagSeverity> = {
    Active: 'success',
    Ready: 'neutral',
    Draft: 'warning'
  }
</script>

<template>
  <section
    :data-empty="empty || undefined"
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap) data-[empty]:flex-1"
  >
    <Subheader
      title="Versions"
      size="small"
    >
      <template #actions>
        <Button
          label="New version"
          variant="outline"
          size="medium"
          icon="az az-plus"
        />
      </template>
    </Subheader>
    <Card
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <DataTable
          :data="versions"
          :columns="versionColumns"
          row-key="id"
          :bordered="false"
          aria-label="Versions"
        >
          <template #cell-createdAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #cell-name="{ value }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate text-body-code-sm">{{ value }}</span>
              <Tag
                v-if="value === latest"
                label="Latest"
                severity="info"
                size="small"
                icon="az az-circle-arrow-up"
                class="shrink-0"
              />
            </span>
          </template>
          <template #cell-state="{ value }">
            <StatusIndicator
              :label="value"
              :severity="versionSeverity[value]"
            />
          </template>
          <template #empty>
            <EmptyState
              size="medium"
              icon="az az-history"
              title="No versions yet"
              description="Every deploy creates a version of this application."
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

## `parts/resource-error-state.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusCode from '@aziontech/ui/status-code'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    toResourceError
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  export interface ResourceErrorStateProps {
    /** The failed request: a message, or the typed error with its status and request ID. */
    error: ResourceErrorInput
    /** The resource the page asked for, named in the copy. */
    label: string
  }

  const props = defineProps<ResourceErrorStateProps>()

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const kind = computed(() => resourceErrorKind(props.error))
  const details = computed(() => toResourceError(props.error) ?? {})

  const code = computed(() => {
    if (details.value.status) return details.value.status
    if (kind.value === 'not-found') return 404
    return ''
  })

  const title = computed(() => {
    if (kind.value === 'permission') return `You don't have access to ${props.label}`
    if (kind.value === 'not-found') return `Couldn't find ${props.label}`
    return details.value.title ?? `Couldn't load ${props.label}`
  })

  const description = computed(() => {
    if (kind.value === 'permission')
      return 'Ask an account owner to grant you access. Quote the request ID if you contact support.'
    if (kind.value === 'not-found')
      return details.value.detail ?? 'It may have been deleted, or the link may be out of date.'
    return details.value.detail ?? 'Something went wrong on our side. Try again in a moment.'
  })
</script>

<template>
  <div
    class="flex min-h-0 w-full flex-1 flex-col items-center justify-center px-(--spacing-md) py-(--spacing-xl)"
    :data-type="kind"
    data-testid="resource-error-state"
  >
    <h1 class="sr-only">{{ label }}</h1>
    <div class="w-full max-w-(--container-md)">
      <EmptyState
        :title="title"
        :description="description"
        :severity="kind === 'generic' ? 'danger' : 'neutral'"
        :icon="code ? '' : 'az az-triangle-alert'"
      >
        <template
          v-if="code"
          #icon
        >
          <StatusCode :code="code" />
        </template>
        <template #actions>
          <Button
            v-if="kind === 'generic'"
            label="Retry"
            variant="secondary"
            size="medium"
            icon="az az-refresh"
            @click="(event: MouseEvent) => emit('retry', event)"
          />
          <p
            v-if="details.requestId"
            class="m-0 inline-flex items-center justify-center gap-(--spacing-2xs) text-body-xs text-(--text-muted)"
          >
            ID
            <bdi class="text-label-code-sm text-(--text-default)">{{ details.requestId }}</bdi>
            <CopyButton
              :value="details.requestId"
              aria-label="Copy the request ID"
              copied-label="Request ID copied"
              size="small"
            />
          </p>
        </template>
      </EmptyState>
    </div>
  </div>
</template>
```

## `parts/resource-get-started.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CodeBlock from '@aziontech/ui/code-block'
  import Link from '@aziontech/ui/link'
  import Subheader from '@aziontech/ui/subheader'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  export interface ResourceGetStartedProps {
    /** The resource slug the CLI links to. */
    name: string
  }

  const props = defineProps<ResourceGetStartedProps>()

  const PATHS = [
    { label: 'CLI', value: 'cli' },
    { label: 'GitHub Actions', value: 'actions' }
  ]

  const cliSteps = computed(() => [
    {
      title: 'Install the CLI',
      description:
        'Install it globally. It builds with your framework preset and ships the build in one step.',
      tabs: [
        {
          label: 'npm',
          value: 'npm',
          language: 'bash',
          code: 'npm install -g platform-cli'
        },
        {
          label: 'yarn',
          value: 'yarn',
          language: 'bash',
          code: 'yarn global add platform-cli'
        },
        { label: 'pnpm', value: 'pnpm', language: 'bash', code: 'pnpm add -g platform-cli' },
        {
          label: 'brew',
          value: 'brew',
          language: 'bash',
          code: 'brew install platform-cli'
        }
      ]
    },
    {
      title: 'Link your project',
      description:
        'Authenticate, then link the local project to this resource so every deploy lands on it.',
      tabs: [
        {
          label: 'Link',
          value: 'link',
          language: 'bash',
          code: `platform login
platform link \\
  --name ${props.name}`
        }
      ]
    },
    {
      title: 'Deploy and visit your site',
      description:
        'Build and ship. The CLI prints the domain when it finishes, and sync reconciles platform.json with what the console shows.',
      tabs: [
        {
          label: 'Deploy',
          value: 'deploy',
          language: 'bash',
          code: `platform deploy --auto --local
platform sync`
        }
      ]
    }
  ])

  const ACTIONS_STEPS = [
    {
      title: 'Store your personal token',
      description:
        'Create a personal token in Account settings and keep it as the repository secret the workflow authenticates with.',
      tabs: [
        {
          label: 'Secret',
          value: 'secret',
          language: 'bash',
          code: `gh secret set \\
  PLATFORM_TOKEN`
        }
      ]
    },
    {
      title: 'Add the deploy workflow',
      description:
        'One job that installs the CLI and deploys the build. Every push to the production branch runs it.',
      tabs: [
        {
          label: 'deploy.yml',
          value: 'workflow',
          fileName: '.github/workflows/deploy.yml',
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
      title: 'Push to deploy',
      description:
        'Every push to the production branch builds and ships. The deployment lands on the Overview tab as it runs.',
      tabs: [{ label: 'Push', value: 'push', language: 'bash', code: 'git push origin main' }]
    }
  ]

  const path = ref('cli')
  const steps = computed(() => (path.value === 'actions' ? ACTIONS_STEPS : cliSteps.value))
</script>

<template>
  <div class="@container flex min-w-0 flex-col gap-(--spacing-md)">
    <Subheader title="Get started">
      <template #description>
        Two ways to build and deploy this resource. Select one and follow the steps, or read the
        <Link
          href="https://example.com/docs/cli"
          target="_blank"
          inline
          >CLI docs</Link
        >.
      </template>
      <template #actions>
        <ToggleGroup
          v-model="path"
          :options="PATHS"
          size="large"
          aria-label="Deploy with"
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
                    class="flex size-6 shrink-0 items-center justify-center rounded-(--radius-full) bg-(--secondary) text-label-sm text-(--secondary-foreground)"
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
                    show-label
                    :copy-aria-label="`Copy the commands for ${step.title}`"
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

## `parts/resource-page-skeleton.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'

  export interface ResourcePageSkeletonProps {
    /** What is loading, read once by assistive technology. */
    label?: string
  }

  withDefaults(defineProps<ResourcePageSkeletonProps>(), {
    label: 'Loading.'
  })

  const tabs = ['5rem', '4.5rem', '6rem', '5.5rem']
  const rows = ['62%', '48%', '56%', '40%', '52%']
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
    data-testid="resource-page-skeleton"
  >
    <span class="sr-only">{{ label }}</span>

    <div class="border-b border-(--border-default)">
      <div class="layout-boundary flex items-center gap-(--spacing-lg) py-(--spacing-sm)">
        <Skeleton
          v-for="(width, index) in tabs"
          :key="index"
          :width="width"
          height="1rem"
        />
      </div>
    </div>

    <div class="layout-column layout-boundary flex min-w-0 flex-col">
      <div
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
      >
        <div class="flex flex-col gap-(--spacing-xs)">
          <Skeleton
            width="12rem"
            height="1.25rem"
          />
          <Skeleton
            width="20rem"
            height="0.875rem"
          />
        </div>

        <Card :padded="false">
          <template #default>
            <div class="flex flex-col divide-y divide-(--border-default)">
              <div
                v-for="(width, index) in rows"
                :key="index"
                class="flex items-center gap-(--spacing-md) p-(--spacing-md)"
              >
                <Skeleton
                  width="7rem"
                  height="0.875rem"
                />
                <div class="flex min-w-0 flex-1">
                  <Skeleton
                    :width="width"
                    height="0.875rem"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>
  </div>
</template>
```

## `parts/resource-summary-card.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed } from 'vue'

  import type { ResourceDetailResource } from '../detail-resource.vue'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummaryStateBand from './summary-state-band.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface ResourceSummaryCardProps {
    /** The resource the card sums up. */
    resource: ResourceDetailResource
  }

  const props = defineProps<ResourceSummaryCardProps>()

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{
    source(): unknown
    default(): unknown
  }>()

  const address = computed(() => `https://${props.resource.domain}`)
  const deployed = computed(() => props.resource.deploymentId !== '')

  const menu = [
    [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }],
    [{ value: 'settings', label: 'Settings', icon: 'az az-settings' }]
  ]
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="deployed ? resource.domain : ''"
        :href="deployed ? address : ''"
        :visit="deployed ? address : ''"
        actions-label="Resource actions"
        :menu="menu"
        @select="(event, value) => emit('action', event, value)"
      >
        <template
          v-if="!deployed"
          #subject
        >
          <span class="truncate text-body-sm text-(--text-muted)">Not deployed yet</span>
        </template>
      </SummarySubjectBand>

      <SummaryFacts>
        <SummaryFact
          label="Deployment"
          empty="None"
          class="lg:col-span-2"
        >
          <template v-if="deployed">
            <TableCellLink
              :label="resource.deploymentId"
              :href="resource.deploymentHref"
              destination="Deployments"
            />
            <Tag
              :label="resource.environment"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </template>
        </SummaryFact>

        <SummaryFact
          label="Domains"
          empty="None"
          class="lg:col-span-2"
        >
          <div
            v-if="deployed"
            class="flex min-w-0"
          >
            <TableCellLink
              :label="resource.domain"
              :href="address"
            />
          </div>
        </SummaryFact>

        <SummaryFact
          label="Status"
          empty="Not deployed"
          value-class=""
          class="lg:col-span-2"
        >
          <StatusIndicator
            v-if="deployed"
            :severity="resource.statusSeverity"
            :label="resource.status"
          />
        </SummaryFact>

        <SummaryFact
          label="Created"
          class="lg:col-span-2"
        >
          <span
            data-testid="resource-detail__created"
            class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
          >
            <Avatar
              :src="resource.createdByAvatar"
              :alt="resource.createdBy"
              :label="resource.createdBy"
              size="small"
              variant="square"
              class="shrink-0"
            />
            <span
              dir="auto"
              class="truncate text-(--text-default)"
              >{{ resource.createdBy }}</span
            >
            <span class="shrink-0 text-(--text-muted)">
              <Timestamp
                :value="resource.createdAt"
                format="relative"
              />
            </span>
          </span>
        </SummaryFact>

        <SummaryFact
          label="Source"
          value-class="gap-(--spacing-sm)"
          class="lg:col-span-2"
        >
          <slot name="source" />
        </SummaryFact>

        <SummaryFact
          label="Framework"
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

      <SummaryStateBand docs="https://example.com/docs/cli">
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
  <div class="sticky top-0 z-10 bg-(--bg-canvas)">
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

  export interface SummaryStateBandProps {
    /** The documentation the band links to. */
    docs: string
  }

  defineProps<SummaryStateBandProps>()

  defineSlots<{ default(): unknown }>()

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
        label="Documentation"
        aria-label="Documentation (opens in a new tab)"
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
  }

  withDefaults(defineProps<SummarySubjectBandProps>(), {
    label: '',
    href: '',
    destination: '',
    visit: '',
    visitDisabledReason: '',
    showMenuIcons: true,
    container: true
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{
    subject?(): unknown
    'subject-trailing'?(): unknown
    actions?(): unknown
  }>()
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
        label="Visit"
        :aria-label="visitDisabledReason ? 'Visit' : 'Visit (opens in a new tab)'"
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

  export interface TabRouteEmptyProps {
    /** The tab label. */
    label: string
    /** The route the tab opens on. */
    href: string
  }

  defineProps<TabRouteEmptyProps>()
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <div class="layout-section-start">
      <EmptyState
        size="medium"
        icon="az az-external-link"
        :title="label"
        :description="`${label} opens on its own page.`"
      >
        <template #actions>
          <Button
            :label="`Open ${label}`"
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
  }

  const props = defineProps<ProductionProgressTagProps>()

  const doneCount = computed(() => props.steps.filter((step) => step.done).length)
  const complete = computed(() => props.steps.length > 0 && doneCount.value === props.steps.length)
</script>

<template>
  <Tag
    :label="complete ? 'Ready for production' : `${doneCount} of ${steps.length}`"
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

  import ProductionProgressTag, { type ProductionStep } from './production-progress-tag.vue'

  export interface ProductionChecklistCardProps {
    /** The steps of the checklist. */
    steps: ProductionStep[]
  }

  const props = defineProps<ProductionChecklistCardProps>()

  const emit = defineEmits<{
    expand: [event: MouseEvent]
  }>()

  const complete = computed(() => props.steps.length > 0 && props.steps.every((step) => step.done))
</script>

<template>
  <Card
    :padded="false"
    :data-complete="complete || null"
  >
    <template #header>
      <div class="flex min-w-0 flex-1 items-center gap-(--spacing-sm)">
        <h2 class="truncate text-label-md text-(--text-default)">Ship to production</h2>

        <ProductionProgressTag :steps="steps" />
      </div>

      <IconButton
        icon="az az-app-window"
        aria-label="Expand the production checklist"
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
              <span class="sr-only">{{ step.done ? 'Done' : 'Not started' }}</span>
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

  import ProductionProgressTag, { type ProductionStep } from './production-progress-tag.vue'

  export interface ProductionChecklistDrawerProps {
    /** The steps of the checklist. */
    steps: ProductionStep[]
  }

  defineProps<ProductionChecklistDrawerProps>()

  const open = defineModel<boolean>('open', { required: true })

  const emit = defineEmits<{
    step: [event: MouseEvent, id: string]
  }>()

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
            <DrawerTitle>Ship to production</DrawerTitle>
            <ProductionProgressTag :steps="steps" />
          </div>
          <p class="text-body-sm text-(--text-muted)">
            The create put this service live on a generated hostname. These are the gates between
            that and production.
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
                :label="step.doneNote || 'Done'"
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
            label="Done"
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

  import { productionSteps, serviceEdges, serviceTargets, serviceTopology } from '../sample'
  import type { UseTopologyStagingReturn } from '../use-topology-staging'
  import ProductionChecklistCard from './production-checklist-card.vue'
  import ProductionChecklistDrawer from './production-checklist-drawer.vue'
  import ServiceSummaryCard from './service-summary-card.vue'
  import TopologyPanel from './topology-panel.vue'

  export interface ServiceOverviewTabProps {
    /** The staged topology of the service. */
    staging: UseTopologyStagingReturn
  }

  const props = defineProps<ServiceOverviewTabProps>()

  const environment = defineModel<string>('environment', { required: true })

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
        <ServiceSummaryCard v-model:environment="environment" />
        <ProductionChecklistCard
          :steps="productionSteps"
          @expand="detailOpen = true"
        />
        <ProductionChecklistDrawer
          v-model:open="detailOpen"
          :steps="productionSteps"
          @step="showStep"
        />
        <TopologyPanel
          ref="topologyEl"
          v-model:open-keys="expanded"
          tag="div"
          class="flex scroll-mt-(--spacing-lg) flex-col gap-(--layout-group-gap)"
          description="How a request reaches this service in Production. Bind, change or remove a policy, an error page or the origin here; the change is staged until you deploy."
          :nodes="topologyNodes"
          :edges="serviceEdges"
          :staged-count="staging.stagedCount.value"
          :staged-note="staging.stagedNote.value"
          @bind="staging.bind"
          @remove="staging.unbind"
          @create="staging.createTarget"
        >
          <template #node-actions="{ node }">
            <Tooltip
              v-if="node.id === 'domains'"
              content="Add domain"
            >
              <IconButton
                icon="az az-plus"
                variant="outline"
                size="small"
                aria-label="Add domain"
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
  import Timestamp from '@aziontech/ui/timestamp'
  import Tooltip from '@aziontech/ui/tooltip'

  import {
    ethanBrooks as creator,
    serviceCreatedAt as createdAt,
    serviceDomains as domains
  } from '../sample'
  import ServiceDeploymentSettings from './service-deployment-settings.vue'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  const environments = [{ name: 'Production' }, { name: 'Preview' }]
  const environment = defineModel<string>('environment', { required: true })

  const menu = [
    [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }],
    [
      { value: 'manage-domains', label: 'Manage domains', icon: 'az az-globe' },
      { value: 'settings', label: 'Settings', icon: 'az az-settings' }
    ]
  ]

  const MENU_TRIGGER_CLASS =
    'flex h-8 min-w-0 items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm) text-label-sm text-(--text-default) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance motion-reduce:transition-none hover:border-(--border-strong)'
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        label="service-01.example.com"
        href="https://service-01.example.com"
        visit="https://service-01.example.com"
        actions-label="Service actions"
        :menu="menu"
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
                :aria-label="`Show all ${domains.length} generated hostnames`"
              />
            </Popover.Trigger>

            <Popover.Content>
              <div
                class="flex flex-col gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) pb-(--spacing-xs) pt-(--spacing-sm)"
              >
                <p class="text-label-sm text-(--text-muted)">
                  {{ domains.length }} generated hostnames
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
                >{{ domains.length }} generated hostnames</span
              >
            </Popover.Content>
          </Popover>
        </template>
        <template #actions>
          <div class="contents md:hidden">
            <Tooltip
              content="Select an environment to see its deployment and settings, or add another one"
            >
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

                <DropdownMenu.Group label="Environments">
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
                    label="Add environment"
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
              <span class="text-label-sm text-(--text-muted)">Custom domains</span>
              <Tooltip content="Add a custom domain">
                <IconButton
                  icon="az az-circle-plus"
                  variant="ghost"
                  size="small"
                  aria-label="Add a custom domain"
                />
              </Tooltip>
            </span>
          </template>
          <span class="truncate text-body-sm text-(--text-muted)"> None </span>
        </SummaryFact>

        <SummaryFact
          label="Status"
          value-class=""
        >
          <StatusIndicator
            severity="success"
            label="Live"
          />
        </SummaryFact>

        <SummaryFact label="Service ID">
          <span class="truncate text-body-sm tabular-nums text-(--text-default)"> 1020655 </span>
          <CopyButton
            variant="outline"
            value="1020655"
            aria-label="Copy service ID"
            class="shrink-0"
            size="small"
          />
        </SummaryFact>

        <SummaryFact label="Created">
          <span
            data-testid="resource-detail__created"
            class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
          >
            <Avatar
              :src="creator.avatar"
              :alt="creator.name"
              :label="creator.name"
              size="small"
              variant="square"
              class="shrink-0"
            />
            <span
              dir="auto"
              class="truncate text-(--text-default)"
              >{{ creator.name }}</span
            >
            <span class="shrink-0 text-(--text-muted)">
              <Timestamp
                :value="createdAt"
                format="relative"
              />
            </span>
          </span>
        </SummaryFact>
      </SummaryFacts>

      <ServiceDeploymentSettings />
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

  const ENABLED = ['Canary', 'Skew protection']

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
              <span class="text-label-md text-(--text-default)">Deployment Settings</span>
            </span>
          </Accordion.Trigger>

          <div :class="DEPLOYMENT_SETTINGS_SUMMARY_CLASS">
            <Tag
              label="Shared by 3 services"
              severity="warning"
              size="medium"
              class="shrink-0"
            />
            <div class="pointer-events-auto">
              <TableCellLink
                label="acme-production"
                href="/account/build-deployment"
                destination="Build and deployment settings"
              />
            </div>
          </div>
        </div>

        <Accordion.Content>
          <div>
            <Alert
              severity="warning"
              size="small"
              label="Deploying with this setting also publishes to service-05, service-09."
            />
          </div>

          <div
            class="grid grid-cols-1 gap-(--spacing-lg) px-(--spacing-md) pt-(--spacing-xs) pb-(--spacing-md) sm:grid-cols-2 lg:grid-cols-4"
          >
            <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <span class="text-label-sm text-(--text-muted)">Binding policy</span>
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <span class="truncate text-body-sm text-(--text-default)"> Strict </span>
              </span>
            </div>
            <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <span class="text-label-sm text-(--text-muted)">Deployment policy</span>
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <span class="truncate text-body-sm text-(--text-default)"> Single </span>
              </span>
            </div>
            <div
              v-for="label in ENABLED"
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
                <span class="truncate text-body-sm text-(--text-default)"> Enabled </span>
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
  }

  withDefaults(defineProps<TopologyPanelProps>(), {
    tag: 'section'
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
      title="Deployment topology"
      :description="description"
      size="small"
    />
    <div class="rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised)">
      <FlowDiagram
        v-model:open-keys="openKeys"
        :nodes="nodes"
        :edges="edges"
        :orientation="orientation"
        aria-label="Deployment topology"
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
      {{ stagedCount ? `${stagedNote} ${stagedCount} staged. Deploy to apply.` : stagedNote }}
    </p>
  </component>
</template>
```

## `parts/application-build-form.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PasswordInput from '@aziontech/ui/password-input'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { buildCommandDefaults, buildToken } from '../sample'
  import BuildBranchRow, { type BuildBranchRowMatch } from './build-branch-row.vue'
  import BuildCommandRow from './build-command-row.vue'
  import BuildRepositoryRow from './build-repository-row.vue'

  /** The build settings of the application. */
  export interface ApplicationBuildSettings {
    /** Pushes to the matching branches deploy to Production. */
    productionBranch: string
    /** How a pushed branch is compared with the production branch. */
    productionBranchMatch: BuildBranchRowMatch
    /** Pushes to the matching branches deploy a preview. */
    previewBranch: string
    /** How a pushed branch is compared with the preview branch. */
    previewBranchMatch: BuildBranchRowMatch
    /** The command that builds the application while it is overridden. */
    buildCommand: string
    /** The build command replaces the default one. */
    buildCommandOverride: boolean
    /** The command that deploys the build while it is overridden. */
    deployCommand: string
    /** The deploy command replaces the default one. */
    deployCommandOverride: boolean
  }

  export interface ApplicationBuildFormProps {
    /** The connected repository, owner and name; empty, the Git repository band shows the connect state. */
    repository?: string
    /** The hint of the Git repository band while no repository is connected. */
    connectHint?: string
    /** The Git provider authorization is in flight; Continue with GitHub spins. */
    connecting?: boolean
    /** The settings differ from the saved ones. */
    dirty: boolean
    /** A save is in flight. */
    saving: boolean
  }

  const props = withDefaults(defineProps<ApplicationBuildFormProps>(), {
    repository: '',
    connectHint: 'Connect a provider to build this application from a repository.',
    connecting: false
  })

  const connected = computed(() => props.repository !== '')

  const build = defineModel<ApplicationBuildSettings>('form', { required: true })

  const emit = defineEmits<{
    save: []
    discard: []
    'save-shortcut': []
    disconnect: [event: MouseEvent]
    connect: [event: MouseEvent]
  }>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <div class="flex min-w-0 flex-col">
    <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
      <Subheader
        title="Build"
        :description="
          connected
            ? 'How code reaches this application, and what the CLI builds it with.'
            : 'This application has no repository. Connect one here, or keep deploying from your terminal.'
        "
        size="small"
      />

      <form
        class="mt-(--layout-section-gap) flex min-w-0 flex-col"
        aria-label="Build settings"
        novalidate
        @submit.prevent="emit('save')"
      >
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="saving"
        >
          <legend class="sr-only">Build settings</legend>
          <SettingsGroup
            label="Git repository"
            :hint="
              connected
                ? 'The repository this application builds from, and the branches a push deploys.'
                : connectHint
            "
            anchor="git-repository"
          >
            <EmptyState
              v-if="!connected"
              key="connect"
              :heading-level="3"
              bordered
              size="medium"
              title="Connect your repository"
              description="Select a Git provider to connect your repository and start the deployment process."
              class="w-full"
            >
              <template #icon>
                <span class="relative flex size-10 items-center justify-center">
                  <span
                    aria-hidden="true"
                    class="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-5"
                  />
                  <span
                    aria-hidden="true"
                    class="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-10"
                  />
                  <span
                    class="relative flex size-10 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
                  >
                    <i
                      class="az az-github text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </span>
              </template>
              <template #actions>
                <Button
                  type="button"
                  label="Continue with GitHub"
                  icon="az az-github"
                  variant="secondary"
                  size="large"
                  class="self-center"
                  :loading="connecting"
                  @click="(event: MouseEvent) => emit('connect', event)"
                />
              </template>
            </EmptyState>
            <Card
              v-else
              key="repository"
              :padded="false"
            >
              <template #default>
                <Item.List>
                  <BuildRepositoryRow
                    :repository="repository"
                    @disconnect="(event: MouseEvent) => emit('disconnect', event)"
                  />
                  <BuildBranchRow
                    v-model="build.productionBranch"
                    v-model:match="build.productionBranchMatch"
                    title="Production branch"
                    hint="Pushes to the matching branches build and deploy to Production."
                  />
                  <BuildBranchRow
                    v-model="build.previewBranch"
                    v-model:match="build.previewBranchMatch"
                    title="Preview branch"
                    hint="Pushes to the matching branches deploy a preview with its own URL. Production is untouched."
                  />
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>

          <SettingsGroup
            label="Build configuration"
            hint="How the CLI builds this application."
            anchor="build-configuration"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <BuildCommandRow
                    v-model="build.buildCommand"
                    v-model:override="build.buildCommandOverride"
                    title="Build command"
                    hint="The command that builds the application."
                    :default-command="buildCommandDefaults.buildCommand"
                  />
                  <BuildCommandRow
                    v-model="build.deployCommand"
                    v-model:override="build.deployCommandOverride"
                    title="Deploy command"
                    hint="The command that deploys the build."
                    :default-command="buildCommandDefaults.deployCommand"
                  />
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>

          <SettingsGroup
            v-if="connected"
            label="Deployment"
            hint="The personal token the workflow authenticates with, kept as a repository secret."
            anchor="deployment"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    title="API token"
                    description="Stored as the PLATFORM_TOKEN GitHub secret."
                    stackable
                  >
                    <div class="flex w-full items-center gap-(--spacing-xs)">
                      <div class="min-w-0 flex-1">
                        <PasswordInput
                          :model-value="buildToken"
                          aria-label="API token"
                          autocomplete="off"
                          monospace
                          readonly
                        />
                      </div>
                      <CopyButton
                        variant="outline"
                        size="large"
                        :value="buildToken"
                        aria-label="Copy API token"
                      />
                    </div>
                  </SettingsRow>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>
        </fieldset>
      </form>
    </div>

    <Transition
      enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <SaveBar
        v-if="dirty || saving"
        shortcut="meta+s"
        @save="emit('save-shortcut')"
      >
        <span
          v-if="saving"
          data-testid="application-build-form__saving"
          >Saving changes…</span
        >
        <template v-else>You have unsaved changes.</template>
        <template #actions>
          <Button
            type="button"
            label="Discard"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="emit('discard')"
          />
          <Button
            variant="primary"
            size="medium"
            :loading="saving"
            @click="emit('save')"
            :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
          >
            Save
            <Kbd
              meta
              size="small"
              aria-hidden="true"
              >S</Kbd
            >
          </Button>
        </template>
      </SaveBar>
    </Transition>
  </div>
</template>
```

## `parts/build-branch-row.vue`

```ts
<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import InputGroup from '@aziontech/ui/input-group'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'

  /** How a pushed branch name is compared with the value. */
  export type BuildBranchRowMatch = 'is' | 'starts-with' | 'matches'

  export interface BuildBranchRowProps {
    /** The setting name; the branch field takes it as its accessible name. */
    title: string
    /** What a push to the matching branches does, in the click-open note beside the title. */
    hint?: string
  }

  withDefaults(defineProps<BuildBranchRowProps>(), {
    hint: ''
  })

  const branch = defineModel<string>({ default: '' })
  const match = defineModel<BuildBranchRowMatch>('match', { default: 'is' })

  const matchOptions: { value: BuildBranchRowMatch; label: string }[] = [
    { value: 'is', label: 'Branch is' },
    { value: 'starts-with', label: 'Branch starts with' },
    { value: 'matches', label: 'Branch matches' }
  ]
</script>

<template>
  <SettingsRow
    :title="title"
    :hint="hint"
    variant="stacked"
  >
    <InputGroup
      size="large"
      class="w-full"
    >
      <InputGroup.Addon aria-hidden="true">
        <i class="az az-git-branch" />
      </InputGroup.Addon>
      <Select
        v-model="match"
        :options="matchOptions"
        size="large"
        :aria-label="`${title} match`"
        class="max-w-44 shrink-0"
      >
        <Select.Trigger />
        <Select.Content />
      </Select>
      <Input
        v-model="branch"
        size="large"
        class="min-w-0 flex-1"
        :aria-label="title"
        :spellcheck="false"
        autocomplete="off"
      />
    </InputGroup>
  </SettingsRow>
</template>
```

## `parts/build-command-row.vue`

```ts
<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  export interface BuildCommandRowProps {
    /** The setting name; the field takes it as its accessible name. */
    title: string
    /** What the command does, in the click-open note beside the title. */
    hint?: string
    /** The command the CLI runs while the setting is not overridden, shown in the empty field. */
    defaultCommand: string
  }

  withDefaults(defineProps<BuildCommandRowProps>(), {
    hint: ''
  })

  const command = defineModel<string>({ default: '' })
  const override = defineModel<boolean>('override', { default: false })
</script>

<template>
  <SettingsRow
    :title="title"
    :hint="hint"
    variant="stacked"
  >
    <div class="flex w-full min-w-0 items-center gap-(--spacing-sm)">
      <Input
        :model-value="override ? command : ''"
        size="large"
        class="min-w-0 flex-1"
        :aria-label="title"
        :placeholder="defaultCommand"
        :disabled="!override"
        :spellcheck="false"
        autocomplete="off"
        @update:model-value="command = $event"
      />
      <label
        class="flex shrink-0 cursor-pointer items-center gap-(--spacing-xs) text-label-sm text-(--text-default)"
      >
        Override
        <Switch
          v-model="override"
          :aria-label="`Override ${title.toLowerCase()}`"
        />
      </label>
    </div>
  </SettingsRow>
</template>
```

## `parts/build-repository-row.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Item from '@aziontech/ui/item'
  import { computed } from 'vue'

  export interface BuildRepositoryRowProps {
    /** The connected repository, owner and name; the owner is the account it is connected with. */
    repository: string
  }

  const props = defineProps<BuildRepositoryRowProps>()

  const emit = defineEmits<{
    disconnect: [event: MouseEvent]
  }>()

  const account = computed(() => props.repository.split('/')[0] ?? '')
</script>

<template>
  <Item size="small">
    <Item.Media>
      <span
        class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border-(length:--border-width-default) border-(--border-muted) bg-(--bg-surface-raised)"
      >
        <i
          class="az az-github text-body-lg text-(--text-default)"
          aria-hidden="true"
        />
      </span>
    </Item.Media>
    <Item.Content>
      <Item.Title>{{ repository }}</Item.Title>
      <Item.Description>Connected with {{ account }}</Item.Description>
    </Item.Content>
    <Item.Actions>
      <Button
        type="button"
        label="Disconnect"
        variant="outline"
        size="medium"
        @click="(event: MouseEvent) => emit('disconnect', event)"
      />
    </Item.Actions>
  </Item>
</template>
```

## `parts/application-build-overview.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'

  import { buildApplication as APP } from '../sample'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummaryStateBand from './summary-state-band.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface ApplicationBuildOverviewProps {
    /** The production branch, named in the facts and the state band. */
    branch: string
  }

  defineProps<ApplicationBuildOverviewProps>()

  const menu = [
    [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }],
    [{ value: 'settings', label: 'Settings', icon: 'az az-settings' }]
  ]
</script>

<template>
  <section
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
  >
    <Card :padded="false">
      <template #default>
        <SummarySubjectBand
          icon="az az-globe"
          :label="APP.host"
          :href="`https://${APP.host}`"
          :visit="`https://${APP.host}`"
          actions-label="Application actions"
          :menu="menu"
        />

        <SummaryFacts>
          <SummaryFact
            label="Deployment"
            class="lg:col-span-2"
          >
            <TableCellLink
              :label="APP.deployment"
              :href="APP.deploymentHref"
              destination="Deployments"
            />
            <Tag
              label="Production"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </SummaryFact>
          <SummaryFact
            label="Domains"
            value-class=""
            class="lg:col-span-2"
          >
            <span class="truncate text-body-sm text-(--text-default)">{{ APP.host }}</span>
          </SummaryFact>
          <SummaryFact
            label="Status"
            value-class=""
            class="lg:col-span-2"
          >
            <StatusIndicator
              severity="success"
              label="Ready"
            />
          </SummaryFact>
          <SummaryFact
            label="Created"
            class="lg:col-span-2"
          >
            <span
              data-testid="resource-detail__created"
              class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
            >
              <Avatar
                :src="APP.createdByAvatar"
                :alt="APP.createdBy"
                :label="APP.createdBy"
                size="small"
                variant="square"
                class="shrink-0"
              />
              <span
                dir="auto"
                class="truncate text-(--text-default)"
                >{{ APP.createdBy }}</span
              >
              <span class="shrink-0 text-(--text-muted)">
                <Timestamp
                  :value="APP.createdAt"
                  format="relative"
                />
              </span>
            </span>
          </SummaryFact>
          <SummaryFact
            label="Source"
            value-class="gap-(--spacing-sm)"
            class="lg:col-span-2"
          >
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <i
                class="az az-github shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="truncate text-body-sm text-(--text-default)">{{ APP.repository }}</span>
            </span>
            <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
              <i
                class="az az-git-branch shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="truncate text-body-sm text-(--text-default)">{{ branch }}</span>
            </span>
          </SummaryFact>
          <SummaryFact
            label="Framework"
            class="lg:col-span-2"
          >
            <i
              class="az-color az-vue shrink-0 text-body-lg"
              aria-hidden="true"
            />
            <span class="truncate text-body-sm text-(--text-default)">Vue</span>
          </SummaryFact>
        </SummaryFacts>

        <SummaryStateBand docs="https://example.com/docs/cli">
          <p
            class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
          >
            Every push to
            <code class="text-body-code-sm text-(--text-default)">{{ branch }}</code>
            deploys this application to Production. To ship from your machine,
            <span class="hidden pointer-fine:inline"
              >drop your project anywhere on this page or
            </span>
            run
            <code class="text-body-code-sm text-(--text-default)">platform deploy</code>
            via the CLI.
          </p>
        </SummaryStateBand>
      </template>
    </Card>
  </section>
</template>
```

## `parts/application-build-page.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { useAsyncRun } from '@aziontech/ui/use-async-run'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

  import {
    buildApplication as APP,
    buildApplicationDeployments as deployments,
    buildApplicationVersions as versions,
    buildDeploymentSeverity as deploymentSeverity,
    buildSettingsSample,
    resourceTabs as tabs
  } from '../sample'
  import ApplicationBuildForm, { type ApplicationBuildSettings } from './application-build-form.vue'
  import ApplicationBuildOverview from './application-build-overview.vue'
  import ApplicationDeploymentsTab from './application-deployments-tab.vue'
  import ApplicationVersionsTab from './application-versions-tab.vue'
  import DeployDrawer from './deploy-drawer.vue'
  import ProjectDropTarget from './project-drop-target.vue'
  import ResourceTabBar from './resource-tab-bar.vue'

  const emit = defineEmits<{
    disconnect: [event: MouseEvent]
  }>()

  const currentTab = ref('overview')

  const build = reactive<ApplicationBuildSettings>({ ...buildSettingsSample })
  const saving = ref(false)

  const commitSave = () =>
    new Promise<void>((resolve) => {
      saving.value = true
      setTimeout(() => {
        guard.commit()
        saving.value = false
        toast.success('Build settings saved.')
        resolve()
      }, 800)
    })

  const guard = useUnsavedChanges(() => build, {
    onDiscard: (baseline) => Object.assign(build, baseline),
    onSave: commitSave
  })
  guard.commit()
  const dirty = guard.isDirty
  const onSaveShortcut = () => {
    if (!dirty.value || saving.value) return
    commitSave()
  }
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  const activeTab = computed({
    get: () => currentTab.value,
    set: async (value) => {
      if (!value || value === currentTab.value) return
      if (currentTab.value === 'build' && !(await guard.confirmLeave())) return
      currentTab.value = value
    }
  })

  const dragDepth = ref(0)
  const dragging = computed(() => dragDepth.value > 0)
  const dropped = ref('')

  const hasFiles = (event: DragEvent) =>
    Array.from(event.dataTransfer?.types ?? []).includes('Files')

  const onDragenter = (event: DragEvent) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepth.value += 1
  }

  const onDragover = (event: DragEvent) => {
    if (hasFiles(event)) event.preventDefault()
  }

  const onDragleave = (event: DragEvent) => {
    if (!hasFiles(event)) return
    dragDepth.value = Math.max(0, dragDepth.value - 1)
  }

  const deployOpen = ref(false)
  const deploying = ref(false)

  const onDrop = (event: DragEvent) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepth.value = 0
    const [first] = Array.from(event.dataTransfer?.files ?? [])
    const path = (first as (File & { webkitRelativePath?: string }) | undefined)?.webkitRelativePath
    dropped.value = path?.split('/')[0] || first?.name || 'dropped files'
    deployOpen.value = true
  }

  const dropZoneEl = ref<HTMLElement | null>(null)
  onMounted(() => {
    dropZoneEl.value?.addEventListener('dragenter', onDragenter)
    dropZoneEl.value?.addEventListener('dragover', onDragover)
    dropZoneEl.value?.addEventListener('dragleave', onDragleave)
    dropZoneEl.value?.addEventListener('drop', onDrop)
  })
  onBeforeUnmount(() => {
    dropZoneEl.value?.removeEventListener('dragenter', onDragenter)
    dropZoneEl.value?.removeEventListener('dragover', onDragover)
    dropZoneEl.value?.removeEventListener('dragleave', onDragleave)
    dropZoneEl.value?.removeEventListener('drop', onDrop)
  })

  const openDeploy = () => {
    dropped.value = ''
    deployOpen.value = true
  }

  const deploySource = computed(() => dropped.value || `the ${build.productionBranch} branch`)

  const RUN_TOAST = 'application-build-deploy'
  const { startRun } = useAsyncRun()

  const sampleServer = () =>
    new Promise<void>((resolve) => {
      deploying.value = true
      setTimeout(() => {
        deploying.value = false
        resolve()
      }, 1500)
    })

  const runDeploy = () => {
    deployOpen.value = false
    startRun(
      {
        id: RUN_TOAST,
        kind: 'deploy',
        label: APP.name,
        success: {
          title: `${APP.name} is live.`,
          description: `A new version built from ${deploySource.value} serves Production.`
        },
        onEdit: () => (currentTab.value = 'build')
      },
      sampleServer
    )
  }
</script>

<template>
  <div
    ref="dropZoneEl"
    class="flex min-h-0 flex-1 flex-col"
  >
    <ResourceTabBar
      v-model="activeTab"
      :tabs="tabs"
      :dirty-tab="dirty ? 'build' : ''"
    >
      <template #actions>
        <Button
          label="Deploy"
          variant="outline"
          size="medium"
          icon="az az-cloud-upload"
          :loading="deploying"
          @click="openDeploy"
        />
      </template>
    </ResourceTabBar>

    <section class="relative flex min-h-0 flex-1 flex-col">
      <ProjectDropTarget
        :name="APP.name"
        :dragging="dragging"
      />

      <ApplicationBuildForm
        v-if="activeTab === 'build'"
        :form="build"
        :repository="APP.repository"
        :dirty="dirty"
        :saving="saving"
        @save="commitSave"
        @save-shortcut="onSaveShortcut"
        @discard="guard.discard()"
        @disconnect="(event: MouseEvent) => emit('disconnect', event)"
      />

      <div
        v-else
        class="layout-column layout-boundary flex min-w-0 flex-1 flex-col"
      >
        <ApplicationBuildOverview
          v-if="activeTab === 'overview'"
          :branch="build.productionBranch"
        />

        <ApplicationVersionsTab
          v-else-if="activeTab === 'versions'"
          :versions="versions"
          :latest="APP.version"
        />

        <ApplicationDeploymentsTab
          v-else
          :deployments="deployments"
          :severity="deploymentSeverity"
        />
      </div>
    </section>

    <DeployDrawer
      v-model:open="deployOpen"
      :title="`Deploy ${APP.name}`"
      @deploy="runDeploy"
    >
      <template #description>
        We build a new version of {{ APP.name }} from {{ deploySource }}, then it goes live in
        Production. The deployment that is live keeps serving until the new one is ready.
      </template>
      <dl class="m-0 grid grid-cols-[auto_1fr] gap-x-(--spacing-md) gap-y-(--spacing-xs)">
        <dt class="text-label-sm text-(--text-muted)">Source</dt>
        <dd class="m-0 truncate text-body-sm text-(--text-default)">{{ deploySource }}</dd>
        <dt class="text-label-sm text-(--text-muted)">Environment</dt>
        <dd class="m-0">
          <Tag
            label="Production"
            severity="neutral"
            size="small"
          />
        </dd>
      </dl>
    </DeployDrawer>

    <ConfirmDialog v-bind="leaveDialog">
      <template #actions>
        <Button
          :label="leaveLabels.keepEditing"
          variant="ghost"
          size="medium"
          :disabled="leaveDialog.loading"
          @click="guard.keepEditing"
        />
        <Button
          :label="leaveLabels.discard"
          variant="outline"
          size="medium"
          :disabled="leaveDialog.loading"
          @click="guard.discardAndLeave"
        />
        <Button
          :label="leaveLabels.save"
          variant="primary"
          size="medium"
          :loading="leaveDialog.loading"
          @click="guard.saveAndLeave"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
```

## `parts/application-overview.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'

  import { application as APP, applicationFacts as facts } from '../sample'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  const emit = defineEmits<{
    'open-version': [event: MouseEvent]
  }>()

  const menu = [
    [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }],
    [{ value: 'settings', label: 'Settings', icon: 'az az-settings' }]
  ]
</script>

<template>
  <section
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
  >
    <Card :padded="false">
      <template #default>
        <SummarySubjectBand
          icon="az az-box"
          :label="APP.host"
          :href="`https://${APP.host}`"
          :visit="`https://${APP.host}`"
          actions-label="Application actions"
          :menu="menu"
          :show-menu-icons="false"
          :container="false"
        />

        <SummaryFacts>
          <SummaryFact
            label="Deployment"
            class="lg:col-span-2"
          >
            <TableCellLink
              :label="APP.deployment"
              :href="APP.deploymentHref"
              destination="Deployments"
            />
            <Tag
              label="Production"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </SummaryFact>
          <SummaryFact
            label="Status"
            value-class=""
            class="lg:col-span-2"
          >
            <StatusIndicator
              severity="success"
              label="Ready"
            />
          </SummaryFact>
          <SummaryFact
            v-for="fact in facts"
            :key="fact.label"
            :label="fact.label"
          >
            <template v-if="fact.createdAt">
              <span
                data-testid="resource-detail__created"
                class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
              >
                <Avatar
                  :src="fact.authorAvatar"
                  :alt="fact.author"
                  :label="fact.author"
                  size="small"
                  variant="square"
                  class="shrink-0"
                />
                <span
                  dir="auto"
                  class="truncate text-(--text-default)"
                  >{{ fact.author }}</span
                >
                <span class="shrink-0 text-(--text-muted)">
                  <Timestamp
                    :value="fact.createdAt"
                    format="relative"
                  />
                </span>
              </span>
            </template>
            <span
              v-else
              class="truncate text-body-sm text-(--text-default) data-[code]:text-body-code-sm"
              :data-code="fact.code || null"
              >{{ fact.value }}</span
            >
          </SummaryFact>
        </SummaryFacts>

        <div
          class="flex flex-wrap items-center justify-between gap-(--spacing-sm) border-t border-(--border-muted) bg-(--bg-canvas) px-(--spacing-md) py-(--spacing-sm)"
        >
          <p class="m-0 text-body-sm text-(--text-muted)">
            Settings, cache and rules live on a version. Open the active version to change them,
            then deploy it.
          </p>
          <Button
            label="Open active version"
            variant="outline"
            size="small"
            @click="(event: MouseEvent) => emit('open-version', event)"
          />
        </div>
      </template>
    </Card>
  </section>
</template>
```

## `parts/deploy-action.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Tag from '@aziontech/ui/tag'

  export interface DeployActionProps {
    /** How many topology changes wait for the next deploy; a warning tag counts them. */
    stagedCount?: number
    /** A deployment is in flight. */
    loading?: boolean
    /** The button's label, e.g. `Build and deploy` under the latest version policy. */
    label?: string
  }

  withDefaults(defineProps<DeployActionProps>(), {
    stagedCount: 0,
    loading: false,
    label: 'Deploy'
  })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
  }>()
</script>

<template>
  <div class="flex items-center gap-(--spacing-xs)">
    <Tag
      v-if="stagedCount"
      :label="`${stagedCount} ${stagedCount === 1 ? 'change' : 'changes'}`"
      severity="warning"
      size="small"
    />
    <Button
      :label="label"
      variant="outline"
      size="medium"
      icon="az az-cloud-upload"
      :loading="loading"
      @click="(event: MouseEvent) => emit('deploy', event)"
    />
  </div>
</template>
```

## `parts/deploy-drawer.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'

  export interface DeployDrawerProps {
    /** The drawer title. */
    title: string
  }

  defineProps<DeployDrawerProps>()

  const open = defineModel<boolean>('open', { required: true })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
  }>()

  defineSlots<{
    description(): unknown
    default(): unknown
  }>()
</script>

<template>
  <Drawer
    v-model:open="open"
    side="end"
    size="large"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <DrawerTitle>{{ title }}</DrawerTitle>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <DrawerDescription>
            <slot name="description" />
          </DrawerDescription>
          <slot />
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            label="Cancel"
            variant="outline"
            @click="open = false"
          />
          <Button
            label="Deploy"
            variant="primary"
            icon="az az-cloud-upload"
            @click="(event: MouseEvent) => emit('deploy', event)"
          />
        </div>
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
```

## `parts/first-deploy-service-card.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed } from 'vue'

  import type { FirstDeployService } from '../sample'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface FirstDeployServiceCardProps {
    /** The service the card sums up. */
    service: FirstDeployService
  }

  const props = defineProps<FirstDeployServiceCardProps>()

  const address = computed(() => `https://${props.service.domain}`)
  const statusLabel = computed(() => {
    if (props.service.deployStep) return `Deploying: ${props.service.deployStep}`
    return props.service.live ? 'Live' : 'Inactive'
  })
  const visitDisabledReason = computed(() => {
    if (props.service.deployStep) return 'Available once the first deploy finishes'
    return props.service.live ? '' : 'Available once the service is active'
  })
  const statusSeverity = computed(() => {
    if (props.service.deployStep) return 'info'
    return props.service.live ? 'success' : 'neutral'
  })

  const menu = [
    [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }],
    [{ value: 'settings', label: 'Settings', icon: 'az az-settings' }]
  ]
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="service.domain"
        :href="address"
        :visit="address"
        :visit-disabled-reason="visitDisabledReason"
        actions-label="Service actions"
        :menu="menu"
      />

      <SummaryFacts columns="sm:grid-cols-4">
        <SummaryFact
          label="Custom domains"
          value-class=""
          empty="None"
        />

        <SummaryFact
          label="Status"
          value-class=""
        >
          <StatusIndicator
            :severity="statusSeverity"
            :loading="Boolean(service.deployStep)"
            :label="statusLabel"
          />
        </SummaryFact>

        <SummaryFact label="Service ID">
          <span class="truncate text-body-sm tabular-nums text-(--text-default)">{{
            service.id
          }}</span>
          <CopyButton
            variant="outline"
            :value="service.id"
            aria-label="Copy service ID"
            class="shrink-0"
            size="small"
          />
        </SummaryFact>

        <SummaryFact label="Created">
          <span
            data-testid="resource-detail__created"
            class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
          >
            <Avatar
              :src="service.createdByAvatar"
              :alt="service.createdBy"
              :label="service.createdBy"
              size="small"
              variant="square"
              class="shrink-0"
            />
            <span
              dir="auto"
              class="truncate text-(--text-default)"
              >{{ service.createdBy }}</span
            >
            <span class="shrink-0 text-(--text-muted)">
              <Timestamp
                :value="service.createdAt"
                format="relative"
              />
            </span>
          </span>
        </SummaryFact>
      </SummaryFacts>
    </template>
  </Card>
</template>
```

## `parts/project-drop-target.vue`

```ts
<script setup lang="ts">
  export interface ProjectDropTargetProps {
    /** The application a dropped project builds. */
    name: string
    /** Files hover the page. */
    dragging: boolean
  }

  defineProps<ProjectDropTargetProps>()

  const DROP_ZONE_CLASS =
    'pointer-events-none absolute inset-[var(--drop-zone-inset,0)] z-40 overflow-hidden rounded-(--shape-card) border-2 border-dashed border-(--border-selected) bg-(--bg-canvas) ' +
    '[--drop-zone-inset:var(--layout-boundary-inline)]'
</script>

<template>
  <Transition
    enter-active-class="animate-fade-in motion-reduce:animate-none"
    leave-active-class="animate-fade-out motion-reduce:animate-none"
  >
    <div
      v-if="dragging"
      aria-hidden="true"
      :class="DROP_ZONE_CLASS"
    >
      <div
        class="sticky top-0 flex h-dvh max-h-full flex-col items-center justify-center gap-(--spacing-md) p-(--spacing-lg) text-center"
      >
        <span
          class="flex size-12 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
        >
          <i
            class="az az-cloud-upload text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </span>
        <div class="flex max-w-(--container-md) flex-col gap-(--spacing-2xs)">
          <p class="text-title-sm text-(--text-default)">Drop your project to deploy it</p>
          <p class="text-pretty text-body-sm text-(--text-muted)">
            We build a new version of {{ name }}, then you choose where it goes live.
          </p>
        </div>
      </div>
    </div>
  </Transition>
</template>
```

## `parts/resource-build-page.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref } from 'vue'

  import {
    buildCommandDefaults,
    buildSettingsSample,
    buildToken,
    resourceTabs as tabs
  } from '../sample'
  import BuildCommandRow from './build-command-row.vue'
  import ResourceBuildRepository from './resource-build-repository.vue'
  import ResourceTabBar from './resource-tab-bar.vue'
  import TabRouteEmpty from './tab-route-empty.vue'

  export interface ResourceBuildPageProps {
    /** A repository is connected: the Git repository band lists it with its branches instead of the connect card. */
    connected?: boolean
  }

  withDefaults(defineProps<ResourceBuildPageProps>(), {
    connected: false
  })

  const emit = defineEmits<{
    disconnect: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const activeTab = ref('build')
  const tabLabel = computed(() => tabs.find((tab) => tab.value === activeTab.value)?.label ?? '')

  const settings = reactive({ ...buildSettingsSample })
  const saving = ref(false)
  const baseline = ref(JSON.stringify(settings))
  const dirty = computed(() => JSON.stringify(settings) !== baseline.value)

  const save = () => {
    saving.value = true
    setTimeout(() => {
      baseline.value = JSON.stringify(settings)
      saving.value = false
    }, 800)
  }

  const onSaveShortcut = () => {
    if (!dirty.value || saving.value) return
    save()
  }

  const discard = () => {
    Object.assign(settings, JSON.parse(baseline.value) as typeof settings)
  }
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <ResourceTabBar
      v-model="activeTab"
      :tabs="tabs"
    />

    <div
      v-if="activeTab === 'build'"
      class="relative flex min-h-0 flex-1 flex-col"
    >
      <section class="min-h-0 flex-1">
        <div class="flex min-h-full flex-col">
          <div class="flex min-w-0 flex-col">
            <div
              class="layout-column-form layout-boundary flex min-w-0 flex-col"
            >
              <PageHeader
                title="Build"
                :description="
                  connected
                    ? 'How code reaches this resource, and what the CLI builds it with.'
                    : 'This resource has no repository. Connect one here, or keep deploying from your terminal.'
                "
                size="small"
              >
                <template #actions>
                  <Button
                    label="Deploy"
                    icon="az az-cloud-upload"
                    variant="outline"
                    size="medium"
                  />
                </template>
              </PageHeader>

              <div class="mt-(--layout-section-gap) flex min-w-0 flex-col">
                <ResourceBuildRepository
                  :settings="settings"
                  :connected="connected"
                  :saving="saving"
                  @disconnect="(event: MouseEvent) => emit('disconnect', event)"
                />

                <SettingsGroup
                  label="Build configuration"
                  hint="How the CLI builds this resource."
                  anchor="build-configuration"
                >
                  <form
                    aria-label="Build configuration"
                    novalidate
                    @submit.prevent="save"
                  >
                    <Card :padded="false">
                      <template #default>
                        <fieldset
                          class="m-0 flex min-w-0 flex-col border-0 p-0"
                          :disabled="saving"
                        >
                          <legend class="sr-only">Build configuration</legend>
                          <Item.List>
                            <SettingsRow
                              title="Framework preset"
                              description="The preset the CLI builds with."
                            >
                              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                                <div class="flex flex-1">
                                  <Tooltip
                                    content="Detected from platform.config and can't be changed here."
                                    class="w-full"
                                  >
                                    <Input
                                      model-value="Next.js"
                                      size="large"
                                      readonly
                                      aria-label="Framework preset"
                                    />
                                  </Tooltip>
                                </div>
                              </div>
                            </SettingsRow>

                            <BuildCommandRow
                              v-model="settings.buildCommand"
                              v-model:override="settings.buildCommandOverride"
                              title="Build command"
                              hint="The command that builds the resource."
                              :default-command="buildCommandDefaults.buildCommand"
                            />

                            <BuildCommandRow
                              v-model="settings.deployCommand"
                              v-model:override="settings.deployCommandOverride"
                              title="Deploy command"
                              hint="The command that deploys the build."
                              :default-command="buildCommandDefaults.deployCommand"
                            />
                          </Item.List>
                        </fieldset>
                      </template>
                    </Card>
                  </form>
                </SettingsGroup>

                <SettingsGroup
                  label="Deployment"
                  hint="The personal token the workflow authenticates with, kept as a repository secret."
                  anchor="deployment"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          title="API token"
                          description="Stored as the PLATFORM_TOKEN GitHub secret."
                          stackable
                        >
                          <div class="flex w-full items-center gap-(--spacing-xs)">
                            <div class="min-w-0 flex-1">
                              <PasswordInput
                                :model-value="buildToken"
                                aria-label="API token"
                                autocomplete="off"
                                monospace
                                readonly
                              />
                            </div>
                            <CopyButton
                              variant="outline"
                              size="large"
                              :value="buildToken"
                              aria-label="Copy API token"
                            />
                          </div>
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>
              </div>
            </div>

            <Transition
              enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
              enter-from-class="translate-y-2 opacity-0"
              leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
              leave-to-class="translate-y-2 opacity-0"
            >
              <SaveBar
                v-if="dirty || saving"
                shortcut="meta+s"
                @save="onSaveShortcut"
              >
                <template v-if="connected">
                  Build settings changed.
                  <span class="text-(--text-muted)"
                    >Saving applies them to the next push and build of this resource.</span
                  >
                </template>
                <template v-else>
                  Build configuration changed.
                  <span class="text-(--text-muted)"
                    >Saving applies it to the next build of this resource.</span
                  >
                </template>
                <template #actions>
                  <Button
                    type="button"
                    label="Discard"
                    variant="outline"
                    size="medium"
                    :disabled="saving"
                    @click="discard"
                  />
                  <Button
                    variant="primary"
                    size="medium"
                    :loading="saving"
                    @click="save"
                    :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
                  >
                    Save
                    <Kbd
                      meta
                      size="small"
                      aria-hidden="true"
                      >S</Kbd
                    >
                  </Button>
                </template>
              </SaveBar>
            </Transition>
          </div>
        </div>
      </section>
    </div>
    <div
      v-else
      class="relative flex min-h-0 flex-1 flex-col"
    >
      <TabRouteEmpty
        :label="tabLabel"
        :href="`/resources/analytics-app/${activeTab}`"
      />
    </div>
  </div>
</template>
```

## `parts/resource-build-repository.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'

  import { buildRepository } from '../sample'
  import BuildBranchRow, { type BuildBranchRowMatch } from './build-branch-row.vue'
  import BuildRepositoryRow from './build-repository-row.vue'

  /** The branches a push deploys. */
  export interface ResourceBuildBranches {
    /** Pushes to the matching branches deploy to Production. */
    productionBranch: string
    /** How a pushed branch is compared with the production branch. */
    productionBranchMatch: BuildBranchRowMatch
    /** Pushes to the matching branches deploy a preview. */
    previewBranch: string
    /** How a pushed branch is compared with the preview branch. */
    previewBranchMatch: BuildBranchRowMatch
  }

  export interface ResourceBuildRepositoryProps {
    /** A repository is connected: the band lists it with its branches instead of the connect card. */
    connected: boolean
    /** A save is in flight. */
    saving: boolean
  }

  defineProps<ResourceBuildRepositoryProps>()

  const emit = defineEmits<{
    disconnect: [event: MouseEvent]
  }>()

  const settings = defineModel<ResourceBuildBranches>('settings', { required: true })

</script>

<template>
  <SettingsGroup
    label="Git repository"
    :hint="
      connected
        ? 'The repository this resource builds from, and the branches a push deploys.'
        : 'Connect a provider to build this resource from a repository.'
    "
    anchor="git-repository"
  >
    <Card
      key="repository"
      v-if="connected"
      :padded="false"
    >
      <template #default>
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="saving"
        >
          <legend class="sr-only">Git repository</legend>
          <Item.List>
            <BuildRepositoryRow
              :repository="buildRepository"
              @disconnect="(event: MouseEvent) => emit('disconnect', event)"
            />

            <BuildBranchRow
              v-model="settings.productionBranch"
              v-model:match="settings.productionBranchMatch"
              title="Production branch"
              hint="Pushes to the matching branches build and deploy to Production."
            />

            <BuildBranchRow
              v-model="settings.previewBranch"
              v-model:match="settings.previewBranchMatch"
              title="Preview branch"
              hint="Pushes to the matching branches deploy a preview with its own URL. Production is untouched."
            />
          </Item.List>
        </fieldset>
      </template>
    </Card>
    <Card
      v-else
      key="connect"
    >
      <template #default>
        <div
          class="flex rounded-(--shape-card) border border-dashed border-(--border-default) bg-(--bg-surface-raised) lg:min-h-0 lg:flex-1"
        >
          <EmptyState
            :heading-level="3"
            size="medium"
            title="Connect Git repository"
            description="Select a Git provider, then select the repository this resource builds from. Until then, new code reaches it from the CLI only."
            class="w-full"
          >
            <template #icon>
              <span class="relative flex size-10 items-center justify-center">
                <span
                  aria-hidden="true"
                  class="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-xl,12px)] border border-(--border-strong) bg-(--bg-canvas) opacity-5"
                />
                <span
                  aria-hidden="true"
                  class="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-10"
                />
                <span
                  class="relative flex size-10 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
                >
                  <i
                    class="az az-github text-body-md leading-none text-(--text-default)"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </template>
            <template #actions>
              <Button
                label="Continue with GitHub"
                icon="az az-github"
                variant="secondary"
                size="large"
              />
              <Link
                label="Manage connected providers"
                href="https://example.com/settings/integrations"
                size="large"
              />
            </template>
          </EmptyState>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/resource-versions-controls.vue`

```ts
<script setup lang="ts">
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'

  export interface ResourceVersionsControlOption {
    /** Value toggled by the menu row. */
    value: string
    /** Row label. */
    label: string
  }

  export interface ResourceVersionsControlsProps {
    /** The properties the filter offers. */
    properties: FilteringProperty[]
    /** The columns the Columns menu can hide. */
    columns: ResourceVersionsControlOption[]
    /** The list is reloading. */
    loading: boolean
    /** Download CSV is ready. */
    canExport: boolean
  }

  defineProps<ResourceVersionsControlsProps>()

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    export: [event: MouseEvent]
  }>()

  const query = defineModel<PropertyFilterQuery>('query', {
    default: () => ({ tokens: [], operation: 'and' })
  })
  const hidden = defineModel<string[]>('hidden', { default: () => [] })

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]

  const pickColumn = (_event: Event, value: string | number) => {
    hidden.value = toggle(hidden.value, String(value))
  }
</script>

<template>
  <header class="flex items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow">
      <PropertyFilter
        v-model:query="query"
        :properties="properties"
        :show-clear="false"
        placeholder="Filter versions"
        aria-label="Filter versions"
      />
    </div>
    <div class="flex shrink-0 items-center gap-(--spacing-xs)">
      <Tooltip
        content="Refresh"
        class="shrink-0"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="loading"
          aria-label="Refresh"
          @click="(event: MouseEvent) => emit('refresh', event)"
        />
      </Tooltip>
      <Tooltip
        content="Download CSV"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="!canExport"
          aria-label="Download CSV"
          @click="(event: MouseEvent) => emit('export', event)"
        />
      </Tooltip>
      <DropdownMenu
        side="bottom"
        align="end"
        @select="pickColumn"
      >
        <DropdownMenu.Trigger>
          <Tooltip
            content="Columns"
            class="shrink-0"
          >
            <IconButton
              icon="az az-columns-3"
              variant="outline"
              size="medium"
              aria-label="Columns"
            />
          </Tooltip>
        </DropdownMenu.Trigger>
        <DropdownMenu.Group label="Show columns">
          <DropdownMenu.Item
            v-for="column in columns"
            :key="column.value"
            type="checkbox"
            :value="column.value"
            :label="column.label"
            :selected="!hidden.includes(column.value)"
          />
        </DropdownMenu.Group>
      </DropdownMenu>
    </div>
  </header>
</template>
```

## `parts/resource-versions-table.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import {
    type FilteringProperty,
    matchesQuery,
    type PropertyFilterQuery
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import {
    type ResourceVersionRow,
    resourceVersions as sampleVersions,
    resourceVersionStates as sampleStates
  } from '../sample'
  import ResourceVersionsControls from './resource-versions-controls.vue'

  /** How a version state reads as a tag. */
  export interface ResourceVersionState {
    /** Tag label, also the Status filter value. */
    label: string
    /** Tag severity. */
    severity?: TagSeverity
    /** Tag variant. */
    variant?: TagVariant
  }

  export interface ResourceVersionsTableProps {
    /** The versions, newest first; left out, the sample versions render. */
    versions?: ResourceVersionRow[]
    /** The tag of each state key; left out, Deployed, Ready and Archived. */
    states?: Record<string, ResourceVersionState>
    /** Id of the latest version, marked Latest; left out, the first row. */
    latestId?: string
    /** State keys a version can be deployed from. */
    deployableStates?: string[]
    /** The list is reloading: the table shows its loading rows. */
    loading?: boolean
    /** Name of the Download CSV file. */
    exportName?: string
    /** The link of a version's page; left out, the name is a button when `openable`, otherwise text. */
    versionHref?: (version: ResourceVersionRow) => string
    /** With no `versionHref`, the name is a button that emits `open`, drawn like every other name in the table. */
    openable?: boolean
  }

  const props = withDefaults(defineProps<ResourceVersionsTableProps>(), {
    versions: undefined,
    states: undefined,
    latestId: undefined,
    deployableStates: () => ['ready', 'active'],
    loading: false,
    exportName: 'versions.csv',
    versionHref: undefined,
    openable: false
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    open: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
    deploy: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
  }>()

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Version', sortable: true, principal: true, hideable: false },
    { accessorKey: 'description', header: 'Description', grow: 2 },
    { accessorKey: 'state', header: 'Status', sortable: true, minWidth: 104 },
    { accessorKey: 'createdAt', header: 'Created', sortable: true, minWidth: 80 },
    { id: 'actions', type: 'action', hideable: false }
  ]
  const hideableColumns = columns
    .filter((column) => column.hideable !== false && column.accessorKey)
    .map((column) => ({ value: column.accessorKey!, label: String(column.header) }))

  const versions = computed(() => props.versions ?? sampleVersions)
  const versionStates = computed(() => props.states ?? sampleStates)
  const stateOptions = computed(() =>
    Object.entries(versionStates.value).map(([value, state]) => ({ value, label: state.label }))
  )
  const latestId = computed(() => props.latestId ?? versions.value[0]?.id)
  const stateOf = (key: string): ResourceVersionState => versionStates.value[key] ?? { label: key }

  const query = ref<PropertyFilterQuery>({ tokens: [], operation: 'and' })
  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Version' },
    { key: 'description', label: 'Description' },
    { key: 'state', label: 'Status', options: stateOptions.value },
    { key: 'createdAt', label: 'Created', type: 'date' }
  ])
  const page = ref(1)
  const tableEl = ref<TableExposed | null>(null)
  const columnVisibility = ref<Record<string, boolean>>({})
  const hidden = computed({
    get: () =>
      Object.entries(columnVisibility.value).flatMap(([key, shown]) => (shown ? [] : [key])),
    set: (keys: string[]) => {
      columnVisibility.value = Object.fromEntries(keys.map((key) => [key, false]))
    }
  })

  const matchingVersions = computed(() =>
    versions.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        columns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingVersions.value.length === 0)

  const rowAction = (
    event: MouseEvent | KeyboardEvent,
    value: string | number,
    row: ResourceVersionRow
  ) => (value === 'deploy' ? emit('deploy', event, row) : emit('open', event, row))
</script>

<template>
  <section
    :data-empty="empty || undefined"
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
  >
    <ResourceVersionsControls
      v-model:query="query"
      v-model:hidden="hidden"
      :properties="properties"
      :columns="hideableColumns"
      :loading="loading"
      :can-export="!!tableEl"
      @refresh="(event) => emit('refresh', event)"
      @export="tableEl?.exportCsv({ filename: exportName })"
    />

    <Card
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <DataTable
          ref="tableEl"
          v-model:column-visibility="columnVisibility"
          :data="matchingVersions"
          :columns="columns"
          row-key="id"
          sortable
          :bordered="false"
          :loading="loading"
        >
          <template #cell-name="{ value, row }">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <TableCellLink
                :label="value"
                :href="versionHref?.(row)"
                :clickable="openable"
                @click="(event: MouseEvent) => emit('open', event, row)"
              />
              <Tag
                v-if="row.id === latestId"
                label="Latest"
                severity="info"
                size="small"
                icon="az az-circle-arrow-up"
                class="shrink-0"
              />
            </div>
          </template>

          <template #cell-description="{ value }">
            <span class="truncate text-body-sm text-(--text-muted)">{{ value }}</span>
          </template>

          <template #cell-state="{ value }">
            <StatusIndicator
              :label="stateOf(value).label"
              :severity="stateOf(value).severity"
              :loading="value === 'building' || value === 'deploying'"
            />
          </template>

          <template #cell-createdAt="{ row }">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Tooltip :content="row.author">
                <Avatar
                  :src="row.authorAvatar"
                  :alt="row.author"
                  :label="row.author"
                  size="small"
                  variant="square"
                />
              </Tooltip>
              <span class="truncate text-body-sm text-(--text-muted)">{{
                ago(row.createdAt)
              }}</span>
            </div>
          </template>

          <template #cell-actions="{ row }">
            <DropdownMenu
              side="bottom"
              align="end"
              @select="(event, value) => rowAction(event, value, row)"
            >
              <DropdownMenu.Trigger>
                <Tooltip content="Version actions">
                  <IconButton
                    icon="az az-ellipsis"
                    variant="outline"
                    size="small"
                    aria-label="Version actions"
                  />
                </Tooltip>
              </DropdownMenu.Trigger>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="open"
                  label="Open configuration"
                >
                  <template #leading>
                    <i
                      class="az az-eye"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  value="deploy"
                  label="Deploy"
                  :disabled="!deployableStates.includes(row.state)"
                >
                  <template #leading>
                    <i
                      class="az az-cloud-upload"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenu.Item>
              </DropdownMenu.Group>
            </DropdownMenu>
          </template>
          <template #pagination>
            <DataTablePagination
              v-model:page="page"
              :page-size="10"
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
```

## `parts/service-environment-switch.vue`

```ts
<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  import { serviceEnvironments as environments } from '../sample'

  export interface ServiceEnvironmentSwitchProps {
    /** The service name, the last crumb before the environment. */
    service: string
  }

  defineProps<ServiceEnvironmentSwitchProps>()

  const environment = defineModel<string>('environment', { required: true })

  const environmentQuery = ref('')
  const environmentMatches = computed(() => {
    const needle = environmentQuery.value.trim().toLowerCase()
    if (!needle) return environments
    return environments.filter((option) => option.name.toLowerCase().includes(needle))
  })
</script>

<template>
  <ConsoleLayout.Breadcrumb
    :items="[
      { label: 'Services', href: '/services' },
      { label: service, href: '/services/1020655' }
    ]"
  >
    <Select
      :model-value="environment"
      :display-value="(value) => String(value ?? '')"
      variant="ghost"
      size="small"
      @update:model-value="
        (value) => {
          if (value !== '__add-environment__') environment = String(value)
        }
      "
      @update:open="
        (open) => {
          if (!open) environmentQuery = ''
        }
      "
    >
      <Select.Trigger aria-label="Switch environment" />
      <Select.Content :no-match="`No environments match “${environmentQuery}”.`">
        <template #search>
          <Input
            v-model="environmentQuery"
            size="small"
            placeholder="Search environments"
            aria-label="Search environments"
            @keydown.home.stop
            @keydown.end.stop
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </template>
        <Select.Group
          v-if="environmentMatches.length"
          label="Environments"
        >
          <Select.Item
            v-for="option in environmentMatches"
            :key="option.name"
            :value="option.name"
          >
            {{ option.name }}
            <template #tag>
              <Tag
                :label="option.policy"
                severity="neutral"
                size="small"
              />
            </template>
          </Select.Item>
        </Select.Group>
        <template #footer>
          <Select.Item
            value="__add-environment__"
            class="w-full"
          >
            <span class="flex items-center gap-(--spacing-xs)">
              <i
                class="az az-circle-plus"
                aria-hidden="true"
              />
              Add environment
            </span>
          </Select.Item>
        </template>
      </Select.Content>
    </Select>
  </ConsoleLayout.Breadcrumb>
</template>
```

## `parts/summary-modified.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  export interface SummaryModifiedProps {
    /** When it last changed, as an ISO 8601 string. */
    at: string
    /** Who changed it. */
    by: string
    /** Their photo URL; empty shows the initials. */
    byAvatar?: string
  }

  const props = withDefaults(defineProps<SummaryModifiedProps>(), { byAvatar: '' })

  const { formatRelativeTime } = useLocale()
  const ago = computed(() => (props.at ? formatRelativeTime(new Date(props.at)) : ''))
</script>

<template>
  <span class="truncate text-body-sm text-(--text-default)"> {{ ago }} by {{ by }} </span>
  <Avatar
    :src="byAvatar"
    :alt="by"
    :label="by"
    size="small"
    variant="square"
    class="shrink-0"
  />
</template>
```

## `parts/topology-changes.vue`

```ts
<script setup lang="ts">
  import type { TopologyStagedChange } from '../use-topology-staging'

  export interface TopologyChangesProps {
    /** The id of the heading that names the list. */
    headingId: string
    /** The staged changes. */
    changes: TopologyStagedChange[]
    /** What the list says when nothing is staged. */
    emptyText: string
  }

  defineProps<TopologyChangesProps>()
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="flex flex-col gap-(--spacing-xs)"
  >
    <h3
      :id="headingId"
      class="m-0 text-label-md text-(--text-default)"
    >
      Topology changes
    </h3>
    <ul
      v-if="changes.length"
      class="m-0 flex list-none flex-col gap-(--spacing-xs) p-0"
    >
      <li
        v-for="change in changes"
        :key="change.key"
        class="flex flex-wrap items-center justify-between gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
      >
        <span class="text-body-sm text-(--text-default)">{{ change.kind }}</span>
        <span class="text-body-sm text-(--text-muted)">{{ change.from }} to {{ change.to }}</span>
      </li>
    </ul>
    <p
      v-else
      class="m-0 text-body-sm text-(--text-muted)"
    >
      {{ emptyText }}
    </p>
  </section>
</template>
```
