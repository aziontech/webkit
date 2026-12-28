# DetailResource (`detail/detail-resource`)

> The page of one resource, opened from a list row or a deploy flow: its concerns in tabs and an Overview that opens on one summary card of facts, then the next step. It also draws a service, a policy and an application. To edit one version use `detail/detail-version`; for settings use `edit/edit-resource`.

- Surface: app
- Source: `blocks/detail/detail-resource/detail-resource.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-resource")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `ethanBrooksAvatar`, `jordanKimAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `womanAvatar`, `manAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTableEmpty`, `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), `FlowDiagramBind`, [FlowDiagram](../../components/flow-diagram.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [InputGroup](../../components/input-group.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusCode](../../components/status-code.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Timestamp](../../components/timestamp.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-async-run`, `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-media-query`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

On this page: [Asked as](#asked-as) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Building blocks](#building-blocks) · [Build tab](#build-tab) · [Breadcrumb and environment](#breadcrumb-and-environment) · [Deployment topology](#deployment-topology) · [Data](#data) · [Do](#do) · [Don't](#dont) · [Copy](#copy) · [Accessibility](#accessibility) · [States](#states) · [Related](#related) · [Variants](#variants) · [Files](#files)

## Asked as

43 request phrases: [detail-resource/api.md](detail-resource/api.md#asked-as).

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

- A. Tab bar — `PageTabs`, `Tabs`, `EmptyState` (required)
- B. Summary subject band — `Card`, `TableCellLink`, `Button`, `DropdownMenu`, `IconButton` (required)
- C. Summary facts band — `TableCellLink`, `Tag`, `StatusIndicator`, `Avatar` (required)
- D. Summary state band — `Button` (optional)
- E. Get started — `Subheader`, `ToggleGroup`, `Card`, `CodeBlock` (optional)

What each part takes: [detail-resource/api.md](detail-resource/api.md#building-blocks).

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

Prop / model: `resource`, `v-model:tab`, `loading`, `error`, `resourcesHref`, `tabHref`, `labels`.

The Versions, Build, Deployments and Settings tabs take their content from slots named after them. Left out, a tab shows the `EmptyState` with Open, linking to its route through `tabHref`, so the app either renders the tab in the page or sends the person to its own route, without editing the copy.

Slot: `versions`, `build`, `deployments`, `settings`.

Event: `resource-action`, `connect-repository`, `retry`.

`parts/resource-build-tab.vue` draws no tab bar, so it fits the `build` slot; `parts/resource-build-page.vue` is the same tab under its own tab bar. The tab takes `connected`, `saving`, `providersHref` (where Manage connected providers leads; empty hides it), `repository`, `framework` and `token` (an empty `framework` or `token` hides its row or band) and the stored `settings`, which may arrive after the tab mounts, and emits `connect`, `disconnect`, `deploy` and `save` with the settings. It asks before unsaved edits are lost (`useLeaveGuard`, scoped to the tab): with the router guard installed, a change of route or of `?tab=` opens the leave dialog; a page that switches its tabs without the router awaits the tab's exposed `confirmLeave()` first, as `resource-build-page.vue` does.

The Build pages (`parts/resource-build-page.vue` behind ResourceBuild, with a required `name`, `parts/application-build-page.vue` behind ApplicationBuild) report the repository's danger action:

Event: `disconnect`.

`parts/application-build-page.vue` also takes `application` (required), `versions`, `deployments`, `settings`, `token`, `saving`, `saveError` and `deploying` and binds `v-model:tab`; it sends no request and runs no timer. `saveError` shows in a danger `Alert` at the top of the Build form, scrolled into view and announced, until the next save starts. It emits `save` with the event and the build settings (they count as saved, and the leave guard lets go, when `saving` turns false with no `saveError`, or at once when the `save` handler sets no `saving`) and `deploy` with the event and the source the drawer names; the app runs the deploy and raises its toasts, as ApplicationBuild does with sample timings.

- The Versions table (`parts/resource-versions-table.vue`) takes `versions` (`ResourceVersionRow[]`, newest first), and says No versions yet when they are left out or empty and nothing loads. `states` maps a state key to its `StatusIndicator` (Deployed, Ready and Archived by default), `latestId` marks Latest (the first row by default), `deployableStates` decides where Deploy is enabled, `loading` shows loading rows and `versionHref` builds each name's `TableCellLink` and the link of Open configuration; left out, both emit `open` when `openable` is set, otherwise the name is plain text and the row menu holds Deploy alone. A `PropertyFilter` filters by free text, Version, Description, Status (the states) and Created; Columns is a checkbox menu that hides Description, Status or Created; Download CSV exports the rows shown. Filters that match nothing show a medium `ListState` (No matching versions) with Clear filters; a resource with no version reads No versions yet. It emits `refresh` `(event)`, `open` `(event, version)` from a name or Open configuration when `openable` is set, and `deploy` `(event, version)`; it fetches nothing and fakes no reload.

The tab row's Deploy is `parts/deploy-action.vue`; its `label` prop (default `Deploy`) reads `Build and deploy` when the resource follows the `latest` version policy, so one action builds the draft and deploys it.

### When a value is missing

List each fact the app has no value for in `unavailable`: it reads Not available instead of a claim.

Block field (`ResourceDetailResource`): `createdAt`, `createdBy`, `domain`, `deploymentId`, `environment`, `status`, `statusSeverity`, `framework`, `frameworkIcon`.

`azion-application.ts` turns an Azion application record into this shape. The block builds the tab addresses from `name` by default; pass `tabHref` to build them from an ID (`/resources/1774/build`), because a name can change.

Every prop, event and type, with the go-live code: [detail-resource/api.md](detail-resource/api.md#data).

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

In full on the API page: [detail-resource/api.md](detail-resource/api.md#copy).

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
- NoDeployment: `deploymentId: ''` (FirstDeploy shows the card before and during the first deploy): Not deployed yet in place of the address, None, None and Not deployed as muted values, no Visit.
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

## Variants

`ResourceOverview` (primary) · `Service` · `Policy` · `ResourceVersions` · `ResourceBuild` · `ServiceOverview` · `Application` · `FirstDeploy` · `ApplicationBuild` · `NoDeployment` · `Loading` · `Error` · `NotFound`. What each one shows: [detail-resource/api.md](detail-resource/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add detail/detail-resource`, or read every file on [detail-resource/code.md](detail-resource/code.md).
