# DetailResource (`detail/detail-resource`)

> The Overview tab of a resource detail page: the full-bleed tab bar, sticky while the layout scrolls, then the column that opens on the resource summary card. The resource overview follows it with Get started for a resource made from the CLI, and the same page plots its Versions tab (the versions table) and its Build tab (repository, build configuration and token bands); the service overview follows the summary with the production checklist and the deployment topology. The summary card on its own, in its resource, service and policy shapes, is the Resource, Service and Policy variants: a subject band with the primary link and the actions, a band of labelled facts, and a state band on the canvas fill. A deployment's own page (success, failure, queued) is the `detail/detail-deployment-logs` block and one function run is the `detail/detail-invocations` block. The FirstDeploy variant draws the summary cards before and during the first deploy, ResourceBuildConnected the Build tab with a connected repository, and ApplicationBuild the application page with a Build tab and the project drop target. The Application variant is a whole application page with the same five tabs, whose Overview follows the summary with a deployment topology built on `FlowDiagram`; its staged binds deploy through a `Drawer` and the Edit and Redeploy toast. The version page of a resource is the `detail/detail-version` block and the deploy drawers opened from these pages are the `create/create-deploy-drawer` block. The Deployments tab of a resource and of a service is the TableView controls row over a deployments table, scoped to the resource (the resource tab adds a small Deployments heading with Documentation and an outlined Deploy action); the Settings tab of a resource (the same five tabs: Overview, Versions, Build, Deployments, Settings) is the primary of `edit/edit-resource`, and the service Settings tab is one of its variants. Built from `PageHeader`, `PageTabs`, `Subheader`, `SettingsGroup`, `SettingsRow`, `SaveBar`, `Tabs`, `DataTable`, `EmptyState`, `PasswordInput`, `Card`, `DropdownMenu`, `Popover`, `Accordion`, `FlowDiagram`, `Item`, `Drawer`, `Alert`, `CodeBlock` and `ToggleGroup`; the summary card variants add `Button`, `IconButton`, `Tag`, `StatusIndicator`, `Avatar`, `CopyButton` and `Tooltip`. A page body for ConsoleLayout: the layout owns the rail, the header with the breadcrumb (a service's environment crumb is its `breadcrumbs` slot) and the main. The tab row's Deploy (`parts/deploy-action.vue`) takes a `label`, e.g. Build and deploy under the latest version policy. The Versions, Build, Deployments and Settings tabs take their panels from the `versions`, `build`, `deployments` and `settings` slots; a tab left without one shows an `EmptyState` whose Open link `tabHref` builds (`/resources/<name>/<tab>` by default). While the resource loads (`loading` with no `resource`) a full-page wire of the resource page stands in for it; a failed request (`error`) shows You don't have access for 401 or 403, Couldn't find for 404 with View resources, and Couldn't load with Retry otherwise, each with the request ID when there is one.

- Surface: app
- Source: `blocks/detail/detail-resource/detail-resource.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-resource")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `ethanBrooksAvatar`, `jordanKimAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `womanAvatar`, `manAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), `FlowDiagramBind`, [FlowDiagram](../../components/flow-diagram.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [InputGroup](../../components/input-group.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusCode](../../components/status-code.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Timestamp](../../components/timestamp.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-async-run`, `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-media-query`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

43 request phrases: [detail-resource/api.md](detail-resource/api.md#asked-as).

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

- A. Tab bar — `PageTabs`, `Tabs`, `EmptyState` (required)
- B. Summary subject band — `Card`, `TableCellLink`, `Button`, `DropdownMenu`, `IconButton` (required)
- C. Summary facts band — `TableCellLink`, `Tag`, `StatusIndicator`, `Avatar` (required)
- Any other resource — compose the summary from the bands
- D. Summary state band — `Button` (optional)
- E. Get started — `Subheader`, `ToggleGroup`, `Card`, `CodeBlock` (optional)

What each part takes: [detail-resource/api.md](detail-resource/api.md#building-blocks).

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

In full on the API page: [detail-resource/api.md](detail-resource/api.md#data).

## Live on API v6

In full on the API page: [detail-resource/api.md](detail-resource/api.md#live-on-api-v6).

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

In full on the API page: [detail-resource/api.md](detail-resource/api.md#copy).

## Accessibility

In full on the API page: [detail-resource/api.md](detail-resource/api.md#accessibility).

## States

In full on the API page: [detail-resource/api.md](detail-resource/api.md#states).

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

`ResourceOverview` (primary) · `Resource` · `Service` · `Policy` · `ResourceVersions` · `ResourceBuild` · `ServiceOverview` · `Application` · `NoDeployment` · `FirstDeploy` · `ResourceBuildConnected` · `ApplicationBuild` · `Loading` · `Error` · `NotFound`. What each one shows: [detail-resource/api.md](detail-resource/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add detail/detail-resource`, or read every file on [detail-resource/code.md](detail-resource/code.md).
