# DetailVersion (`detail/detail-version`)

> One version of a resource, opened from its Versions tab, as a page body for ConsoleLayout: the layout's trail is the `breadcrumbs` prop (Resources and the resource by default) ending on a transparent select that switches between the resource versions (picking one emits the cancelable `open-version`, then `version-change`, so the app routes to the version's URL), each with its state StatusIndicator, or creates a new one (the page sets it with `ConsoleLayout.Breadcrumb`; below md the body's own row carries it with a Back button); the root carries `data-layout-fill`, so the layout's main gives the workspace the height under the header. In the body a horizontal `Resizable` holds the version workspace, a tab bar from the `tabs` prop (Settings, Source, Device Groups, Cache Settings, Functions Instances and Rules Engine by default) carrying the state StatusIndicator and a Version actions menu, the open tab in a fading `ScrollArea`, and the version bar pinned to the bottom that names the state and holds the `SplitButton` of the `actions` prop on a draft (Save and build, or Build and deploy under the latest policy; a `building` draft shows the run and Cancel build) or New version and Redeploy on a built version, and a collapsible Version history pane with the current version, its changes and the earlier built versions. The primary opens on the Settings tab; the Source, Device Groups, Cache Settings and Functions Instances variants open on their tab (a controlled list from the `lists` prop with the controls row and an add or edit `Drawer` that emits `item-submit` and `item-remove` and keeps an `error` inline), Creating draws the workspace as `Skeleton` wires while a new version is copied, NotFound is the `EmptyState` for a version that does not exist, and the Rules Engine tab is the `edit/edit-rule-builder` block. Built from `ConfirmDialog`, `PageHeader`, `PageTabs`, `SettingsGroup`, `SettingsRow`, `Select`, `Resizable`, `Tabs`, `StatusIndicator`, `Tag`, `DropdownMenu`, `ScrollArea`, `Card`, `Item`, `Timeline`, `Link`, `Input`, `Switch`, `SplitButton`, `Button`, `Avatar`, `Field`, `Textarea`, `DataTable`, `PropertyFilter`, `Drawer`, `MultiSelect`, `NumberInput`, `SchemaForm`, `CodeEditor`, `Breadcrumb`, `Alert`, `EmptyState` and `ListState`; the Settings form edits `v-model:settings` and its leave guard's baseline is `savedSettings`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. The version bar's actions come from one state machine, `versionActions(state)` over draft, building, failed, ready, deploying, deployed, archived and unknown (an unmapped state: read-only, no action); a SplitButton menu item runs its action at once, and Deploy, Archive and Delete version emit `action` with `(event, { action, versionId })`. While the version loads (`loading`) the resource page wire stands in for the page; a failed request (`error`) shows You don't have access for 401 or 403, not found for 404, and the failure with Retry otherwise. Every string comes from `version-copy.ts`; `labels` replaces it key by key, `readonlyReason` sets the read-only notice, and `liveUnknownReason` says why the page cannot tell which version serves, so a built version offers Deploy, behind a confirm, in place of Revert. The list tabs also emit `refresh` and `columns` with the list.

- Surface: app
- Source: `blocks/detail/detail-version/detail-version.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-version")`
- Components: [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `ethanBrooksAvatar`, `placeholderAvatar4`, `priyaPatelAvatar`, `samLeeAvatar`, `rileyCarterAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [FileSize](../../components/file-size.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Resizable](../../components/resizable.md), [SchemaForm](../../components/schema-form.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [SplitButton](../../components/split-button.md), [StatusCode](../../components/status-code.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Timeline](../../components/timeline.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-bottom-bar-inset`, `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-media-query`, `use-reference-labels`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

version detail; resource version; draft version; version history; version switcher; versioned settings; detalhe da versão; histórico de versões; versão rascunho; revert version; rollback version; reverter versão; revertir versión; environment switcher; environment crumb; switch environment; seletor de ambiente; creating version; version not found; device groups; cache settings list; functions instances; version source files; criando versão; versão não encontrada; grupos de dispositivos; instâncias de função; version loading; version load error; carregando versão; erro ao carregar versão; read-only version; read-only settings; versão somente leitura; live version unknown; which version is deployed; no deployed version; versão em produção desconhecida; versión desplegada desconocida; building version; cancel build

One version of a resource, opened from its Versions tab. The user is here to change a draft and ship it, or to read what a built version holds and redeploy it or branch a new version from it. The page keeps the version they are on in the breadcrumb, where they can switch to another, puts the version's settings in tabs, pins the state and the save or deploy action to the bottom, and opens the version history beside the work when they need to see what changed. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header with the breadcrumb, the ⌘K palette and the `main`. The workspace pins its own bars, so its root carries `data-layout-fill`: the layout's `main` stops scrolling, the root fills it (`h-dvh` only sizes a standalone preview) and its panes scroll.

## When to use

- A resource whose configuration is versioned: drafts are edited, built and deployed, and built versions are read-only.
- The user opens a row of the Versions tab of `detail/detail-resource`, or creates a new version.
- The version has several areas of settings (Settings, Source, Device Groups, Cache Settings, Functions Instances, Rules Engine) that share one save and deploy action.

## When not to use

- The overview of the resource itself, its domains and deployments: use `detail/detail-resource`.
- A resource without versions whose settings save in place: use `edit/edit-resource` or `settings/settings-form`.
- The Rules Engine tab content: use `edit/edit-rule-builder`.
- Deploying from a list without opening a version: use `create/create-deploy-drawer`.

## Building blocks

### A. Version switcher — `ConsoleLayout`, `Select`, `Input`, `StatusIndicator`, `Tag`, `IconButton`, `Tooltip` (required)

The page sets the trail with `ConsoleLayout.Breadcrumb`: `items` are the `breadcrumbs` prop (Resources and the resource when it is left out), and the slot ends on the version switcher, a `Select` with `variant="ghost"`, `size="small"` and `aria-label="Switch version"`, no `w-full`. The version is part of the route, so picking one navigates: the block emits `open-version` (cancelable, the same contract as a history link) and then `version-change` with `(event, versionId)` and the app routes to `/<product>/:id/versions/:versionId` (`router.push`, so Back returns to the version before). The event is cancelable; unless the app calls `event.preventDefault()`, the block also moves `v-model:version-id`. A dirty draft asks first (see Leaving a dirty draft). Its content has a small search `Input`, a Versions group where each option carries its state `StatusIndicator` (Draft, Deployed, Ready), a no-match line, and a footer option that creates a new version. The version is never a page title.

The layout hides its breadcrumbs while compact, so the body opens on a row (`md:hidden`, its own `nav` named Breadcrumb) that carries a Back `IconButton` to the resource's Versions tab and the same `Select` crumbs, full width: the version, and in EnvironmentCrumb the environment before it. A phone keeps every switch the desktop breadcrumb offers.

### B. Workspace — `Resizable` (required)

A horizontal `Resizable` named "Version workspace": the version settings pane, a handle named "Resize the version history", and the collapsible Version history pane. History is closed by default.

### C. Version tab bar — `PageTabs`, `Tabs`, `StatusIndicator`, `DropdownMenu`, `IconButton`, `EmptyState` (required)

`PageTabs` with one `Tabs.Trigger` per entry of the `tabs` prop, by default Settings, Source, Device Groups, Cache Settings, Functions Instances, Rules Engine. The tab row ends on the version's state `StatusIndicator` (Building and Deploying show its spinner) and an outlined Version actions `IconButton` whose `DropdownMenu` holds Edit version info and the toggle for Version history. Each tab is a child route of the version page (`/applications/<id>/versions/<versionId>` for Settings, `/<versionId>/<tab>` for the others, as `detail/detail-resource` addresses its tabs, so focus stays on the tab list): the open tab's panel goes in the slot named after the tab (`#source`, `#device-groups`, `#cache-settings`, `#functions-instances`, `#rules-engine`), which receives `{ label, readonly }`. Left out, Source, Device Groups, Cache Settings and Functions Instances render the built-in list tabs (see List tabs) fed by the `lists` prop, and any other tab shows an `EmptyState` with an Open link to its own page.

### D. Settings panel — `ScrollArea`, `PageHeader`, `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `Switch`, `StatusIndicator`, `Alert`, `Tooltip`, `Skeleton`, `Tag` (required)

The open tab scrolls in a fading `ScrollArea`. A small `PageHeader` names the tab, then `SettingsGroup`s (General, Modules, Subscription modules) each hold a `Card :padded="false"` with an `Item.List` of `SettingsRow`s: a title, a one-sentence description and its control, an `Input` or a `Switch`. A module that needs a sales contact says Upgrade to Pro beside its title (an `accent` `small` `Tag` in the row's `title` slot) and keeps its `Switch` `readonly` (focusable, so the reason is reachable), explained by a `Tooltip` that opens on hover, focus and long-press. A version that is not editable (anything but a draft or a failed build) is read-only, and its controls are removed, not disabled (a tab of disabled switches reads as broken): a Read-only `Tag` with a lock beside the heading, an info `Alert` with the reason (`readonlyReason`, or a line for its state), the name as text and each switch as a `StatusIndicator` (Active or Inactive, On or Off); no form or fieldset remains. While `creating`, `Skeleton` wires take the sections' place.

### E. Version bar — `Tag`, `SplitButton`, `Button`, `Spinner`, `ConfirmDialog` (required)

A bar pinned to the bottom of the settings pane, aligned with the column above it. It names the state with a `Tag` and one sentence, and its actions come from one state machine, `versionActions(state, options)` in `lib/version-actions.ts` (exported with the `VersionState` type), so the bar never decides an action on its own:

| State       | Editable | Primary                                            | Menu                                 |
| ----------- | -------- | -------------------------------------------------- | ------------------------------------ |
| `draft`     | yes      | Save and build (Build and deploy under `latest`)   | Save, Delete version                 |
| `failed`    | yes      | Save and build (Build and deploy under `latest`)   | Save, Delete version                 |
| `building`  | no       | Cancel build                                       | —                                    |
| `ready`     | no       | Revert to <id> (Deploy when `revertable` is false) | New version, Archive, Delete version |
| `deploying` | no       | —                                                  | —                                    |
| `deployed`  | no       | Redeploy                                           | New version                          |
| `archived`  | no       | New version                                        | Delete version                       |

With a menu, the primary is a medium `SplitButton`; without one, a `Button`. A menu item runs its action at once: it never relabels the primary. The draft's save actions come from the `actions` prop, primary first; left out, they follow `deploys-on-build`: **Save and build**, with Save in the menu (a save never deploys). Only when the deployment policy is `latest` (`deploys-on-build`), where every build deploys, does the primary read **Build and deploy**, and the bar's line says so. The `building` prop turns a draft into `building`: read-only, a `Spinner`, Building <id>… and "The draft is read-only until the build ends.". `failed` keeps the draft editable and says the last build failed. Each action emits exactly one event: Save, Save and build and Build and deploy emit `save`; Cancel build `cancel-build`; New version `add-version`; Redeploy `redeploy`; Revert `revert` after its dialog; Deploy, Archive and Delete version emit `action` with `(event, { action, versionId })`, and the app confirms Delete version itself before it deletes. Deploying a Ready version usually opens `create/create-deploy-drawer`.

### F. Version history — `Timeline`, `IconButton`, `StatusIndicator`, `Tag`, `Link`, `Field`, `Textarea`, `Button`, `Avatar` (optional)

The side pane titled "Version history", closed with an `IconButton`. The history is a `Timeline` with `size="small"` and `time-format="relative"`: each version is a `Timeline.Item` with the version id as its title, the author and the `Timestamp` as its meta, its description, and the author `Avatar` in the `marker` slot. It starts on the current version with its state `StatusIndicator`, a Current version `Tag`, its description and a pencil that edits the description in place through a `Field` with a `Textarea` and Cancel and Save `Button`s. Then the changes entry, empty until something is saved, then the five newest earlier versions and Show older for the rest. Each earlier version's title is an inline `Link` to `<resource.href>/versions/<id>` (the item's `title` slot), with its state `StatusIndicator` and, on the one being viewed, a Viewing `Tag` under the description; never a button; the one being viewed carries `aria-current="page"`. A plain click does not reload the page: the block emits `open-version` with `(event, versionId)`. The app routes there and calls `event.preventDefault()`; left alone, the block keeps the click in place and switches the version through the leave guard and `version-change`. A modified click (new tab) is left to the browser.

### G. Revert — `ConfirmDialog`, `Button`, `Tag` (optional, on an earlier Ready version; `revertable`)

An earlier version opened from Version history keeps the page read-only and says Viewing an earlier version, with the entry in history marked by a Viewing `Tag` and `aria-current="page"`. The version bar's primary action is Revert to <id>, the trigger of a `ConfirmDialog` with `variant="primary"` and `size="medium"`. Its body is the diff against the deployed version: a bordered list of the settings that change, each with its old and new value in words, a line with the rules added and removed, and a description saying that reverting deploys <id> to Production and that the deployed version stays in history. Confirm closes the dialog and emits `revert`. The page then runs the state-async-submit pattern: it sets `reverting` (Revert loads, the bar reads "Reverting to <id>…") and raises one toast id that turns from a loading toast ("Reverting to <id>…", "It keeps running if you leave.") into the outcome, which stays until closed and carries **Edit** and **Redeploy**, never View deployments. On success it passes the version back with `state: 'deployed'`, so its `StatusIndicator` reads Deployed in the breadcrumb, the tab row and the history, and the bar offers Redeploy.

### H. Clock — `ConfigProvider` (required)

A `ConfigProvider` under the page root passes `now` to every relative time on the page (the version bar, the tab bar's Created line and the history), so the server and the browser render the same text.

## List tabs

Source, Device Groups, Cache Settings and Functions Instances are lists inside the version: a small `PageHeader` with an outlined add action, the controls row of `view/view-table` (a `PropertyFilter` with free text and one property per column, Refresh, Download CSV, Columns) and a flush `DataTable` in a `Card`, paginated at 10. A state column (Cache Settings' tiered cache Enabled or Disabled, a Functions Instance Active or Inactive) is a `StatusIndicator`. Its `#empty` slot tells a filter that matches nothing (a `ListState`, No matching, with Clear filters) apart from a list with nothing yet (an `EmptyState` with the add action). The name cell is a button that opens the edit `Drawer`, the same drawer the add action opens, built as in `create/create-drawer`: `SettingsGroup`s of `Field`s (Device Groups, Functions Instances) or of `SettingsRow`s in a `Card` (Cache Settings, reusing the rows of `edit/edit-resource#CacheSettings` plus Adaptive delivery and a Device groups `MultiSelect`). Functions Instances renders the arguments as a `SchemaForm` when the function declares a schema and as a JSON `CodeEditor` when it does not, and its function `Select` ends on Create function. Its Function column resolves the instance's function id through `useReferenceLabels` with the loaded function options: a function that no longer exists reads `Unknown function (ID n)` as a warning `StatusIndicator`, never a link to nothing. Source embeds the file browser: Upload files in the heading, Open in Object Storage in the controls row, the folder path as a `Breadcrumb` and an `EmptyState` with Upload files and Open bucket. Saving a drawer changes the draft only; the version bar still deploys it.

The list tabs are controlled: each reads its records and request state from `lists` (`deviceGroups`, `cacheSettings`, `functionInstances`, each `{ records, loading, saving, error }`, plus `functions` for the instances drawer) and changes nothing itself. A valid drawer submit emits `item-submit` with `(event, { list, record })` (`id` is empty on a new record) and Remove in an edit drawer emits `item-remove`; the page saves, raises its own toast and passes the new records back. Refresh and Columns in a controls row emit `refresh` and `columns` with `(event, list)`. While `saving` is set the drawer buttons load; when it clears with no `error` the drawer closes, and while `error` is set the drawer stays open and shows it in an `Alert` above the fields. `records` left out renders the sample (never while `loading`). On a built or building version the add actions are gone and a row opens its drawer read-only.

## Creating and not found

While New version copies a built version into a new draft (`creating`), the workspace is drawn as `Skeleton` wires in a busy status region named "Creating a new version from <id>." and the version bar shows a `Spinner`, "Creating new version…", the copy line and its action loading. A version link that points nowhere keeps the trail and renders a bordered `EmptyState` with View versions.

While the version loads (`loading`) the resource page wire stands in for the trail and the workspace. A failed request (`error`, a `ResourceErrorInput`) renders in the state-error-page look: 401 or 403 says You don't have access to the version and shows the request ID to quote, 404 says the version can't be found, anything else names the failure with Retry, emitted as `retry`. Loading wins over the error, the error over the content.

## Data

The block takes its versions and settings through props and emits every action; it fetches nothing. `VersionDetailVersion`, `VersionDetailSettings`, `VersionDetailProps` and the other record types are exported from `detail-version.vue`, the list records (`DeviceGroup`, `FunctionInstance`, `FunctionOption`) and `VersionDetailLists` from `detail-version-lists.ts`, `CacheSetting` from `detail-version-cache.ts`, and `sample.ts` holds the sample resource, versions, settings and revert diff the block renders when those props are left out. The viewed version's `state` (`VersionState`: `draft`, `building`, `failed`, `ready`, `deploying`, `deployed`, `archived`, `unknown`) decides the page through the state machine in the Version bar section: `draft` and `failed` are editable, every other state is read-only, and `unknown` (a state the app's mapping does not know) reads Unknown state with no action. Leave `environments` out and the page has no environment pieces; set `revertable` to false and a ready version offers Deploy in place of Revert and its diff dialog.

| Prop / model           | Type                         | What it does                                                                                                                                                                                                           |
| ---------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resource`             | `VersionDetailResource`      | The resource name and link, used in the trail, the Back link and the page links.                                                                                                                                       |
| `versions`             | `VersionDetailVersion[]`     | Every version, newest first; the trail lists them and the history shows the ones older than the current one.                                                                                                           |
| `savedSettings`        | `VersionDetailSettings`      | The settings as last saved: the leave guard's baseline. Left out, a save commits the edited settings as the baseline.                                                                                                  |
| `revertDiff`           | `VersionDetailRevertDiff`    | What the revert dialog lists against the deployed version.                                                                                                                                                             |
| `environments`         | `VersionDetailEnvironment[]` | When set, the trail starts with an environment crumb and each version option says where it is live.                                                                                                                    |
| `revertable`           | `boolean`                    | A ready version offers Revert to <id> and its diff dialog; `false` offers Deploy, emitted as `action`. `true` by default.                                                                                              |
| `creating`             | `boolean`                    | A new version is being copied from the viewed one: wires in the workspace, the version bar busy.                                                                                                                       |
| `reverting`            | `boolean`                    | The revert is running: Revert loads and the bar reads Reverting to the version.                                                                                                                                        |
| `building`             | `boolean`                    | The draft is building: read-only, a `Spinner`, Building <id>… and Cancel build in the bar.                                                                                                                             |
| `deploysOnBuild`       | `boolean`                    | The deployment policy is `latest`: the default primary action reads Build and deploy and the bar says every build deploys. `false` by default.                                                                         |
| `actions`              | `VersionDetailAction[]`      | The split button's actions (`{ value: 'save' \| 'build' \| 'deploy', label }`), primary first; left out, they follow `deploysOnBuild`.                                                                                 |
| `tabs`                 | `VersionDetailTabItem[]`     | The workspace tabs (`{ value, label }`); left out, the six default tabs.                                                                                                                                               |
| `breadcrumbs`          | `VersionDetailCrumb[]`       | The crumbs (`{ label, href? }`) before the version switcher; left out, Resources and the resource.                                                                                                                     |
| `lists`                | `VersionDetailLists`         | Records and `loading`, `saving`, `error` of the built-in list tabs; a list left out renders its sample.                                                                                                                |
| `now`                  | `string \| number \| Date`   | A fixed reference time for the relative times in the history; left out, the real clock reads (the sample brings its own, so the server and the browser render the same text).                                          |
| `loading`              | `boolean`                    | True while the versions load: with no `versions` yet, the resource page wire (`parts/resource-page-skeleton.vue`, the ResourcePage wire of `state/state-page-skeleton`) stands in for the workspace, never the sample. |
| `error`                | `ResourceErrorInput`         | The failed request (`@aziontech/ui/utils/resource-error`). 401 or 403: You don't have access to the version, with the request ID; 404: not found; anything else: the error with Retry.                                 |
| `labels`               | `VersionDetailLabels`        | Copy that replaces the English defaults of `version-copy.ts`, key by key; every part reads it.                                                                                                                         |
| `readonlyReason`       | `string`                     | Why the viewed version cannot change, in the read-only Settings notice; empty uses a line for its state.                                                                                                               |
| `liveUnknownReason`    | `string`                     | Why the page cannot tell which version serves; a built version reads Viewing a built version with the reason and offers Deploy, behind a confirm, in place of Revert.                                                  |
| `v-model:settings`     | `VersionDetailSettings`      | The Settings tab values; the form edits the model and emits `update:settings` on each change. Left out, the sample settings render.                                                                                    |
| `v-model:version-id`   | `string`                     | The viewed version; picking one in the trail emits `version-change`, then updates it unless prevented. Empty shows the first version.                                                                                  |
| `v-model:tab`          | `VersionDetailTab`           | The open tab, `main-settings` by default.                                                                                                                                                                              |
| `v-model:history-open` | `boolean`                    | Whether the Version history pane is open.                                                                                                                                                                              |
| `v-model:environment`  | `string`                     | The environment crumb; picking one moves the version crumb to the version live there.                                                                                                                                  |

| Event              | Payload                          | When                                                                                                      |
| ------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `save`             | `(event, { action, settings })`  | The split button on a draft; `action` is the picked action's `value` (`build`, `save`, or `deploy`).      |
| `cancel-build`     | `(event)`                        | Cancel build in the bar while `building`.                                                                 |
| `item-submit`      | `(event, { list, record })`      | A valid list drawer submit; `list` is the tab (`device-groups`, `cache-settings`, `functions-instances`). |
| `item-remove`      | `(event, { list, record })`      | Remove in a list edit drawer.                                                                             |
| `open-version`     | `(event, versionId)`             | A history link or a version option was picked; cancelable: route and `preventDefault()` to own it.        |
| `action`           | `(event, { action, versionId })` | Deploy (after its confirm on a ready version), Archive or Delete version from the bar.                    |
| `refresh`          | `(event, list)`                  | Refresh in a built-in list tab's controls row.                                                            |
| `columns`          | `(event, list)`                  | Columns in a built-in list tab's controls row.                                                            |
| `version-change`   | `(event, versionId)`             | A version (or an environment serving another version) was picked; route to it.                            |
| `save-description` | `(event, description)`           | Save under the description editor in the history, or `⌘ Enter` in its field.                              |
| `retry`            | `(event)`                        | Retry in the error state.                                                                                 |
| `add-version`      | `(event)`                        | New version in the bar or in the version picker footer.                                                   |
| `add-environment`  | `(event)`                        | Add environment in the environment picker footer.                                                         |
| `redeploy`         | `(event)`                        | Redeploy on a deployed version.                                                                           |
| `revert`           | `(event, version)`               | The revert dialog was confirmed.                                                                          |

To go live, render the block from the version route and pass what the API returns:

```vue
<script setup lang="ts">
  import DetailVersion from './detail-version.vue'
  import type { VersionDetailTab } from './types'

  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  const route = useRoute()
  const router = useRouter()
  const versionPath = computed(
    () => `/applications/${route.params.id}/versions/${route.params.versionId}`
  )
  const tab = computed({
    get: () => (route.meta.tab ?? 'main-settings') as VersionDetailTab,
    set: (next) => router.push(next === 'main-settings' ? versionPath.value : `${versionPath.value}/${next}`)
  })
  const {
    versions,
    settings,
    savedSettings,
    lists,
    saveVersion,
    cancelBuild,
    saveItem,
    removeItem,
    revertTo,
    building,
    reverting,
    deploysOnBuild,
    pending,
    error,
    refresh
  } = useVersion()
</script>

<template>
  <DetailVersion
    v-model:settings="settings"
    v-model:tab="tab"
    :version-id="String(route.params.versionId)"
    :versions="versions"
    :saved-settings="savedSettings"
    :lists="lists"
    :building="building"
    :reverting="reverting"
    :deploys-on-build="deploysOnBuild"
    :loading="pending && !versions"
    :error="error"
    @retry="refresh"
    @version-change="(event, id) => router.push(`/applications/${route.params.id}/versions/${id}`)"
    @save="(event, { action, settings }) => saveVersion(action, settings)"
    @cancel-build="cancelBuild"
    @item-submit="(event, { list, record }) => saveItem(list, record)"
    @item-remove="(event, { list, record }) => removeItem(list, record)"
    @revert="(event, version) => revertTo(version.id)"
  />
</template>
```

`saveVersion` passes the saved settings back through `savedSettings`, which clears the draft's dirty state; until then the leave guard still asks. `saveItem` sets `lists.<list>.saving` while it runs, then the new `records`, or `error` to keep the drawer open with the reason. A build or a revert runs in the run store (`useAsyncRun().startRun({ kind: 'build', label, href }, work)`), so its toast keeps reporting when the user leaves the page; the page sets `building` while the build runs.

## Leaving a dirty draft

The draft's settings register with the app-wide leave guard, against a baseline of `savedSettings` (the last saved values; without it, the settings at load and at each save) (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, installed once with `installLeaveGuard(router)`): leaving by any link, Back or another version asks Keep editing or Discard changes in a `ConfirmDialog`, and a reload asks the browser to confirm. A built version is read-only and never asks.

The list drawers (Device Groups, Cache Settings, Functions Instances) guard their own fields the same way while they are open: `parts/record-drawer.vue` takes the edited fields as `draft`, takes the values it opened with as the baseline, and while they differ, Cancel, the close button, Escape and any route change ask Keep editing or Discard changes first. A successful submit closes it without asking; a read-only drawer never asks.

Then delete `sample.ts` and its import.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review;
a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the
API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

| Prop / event         | API v6 (per the review)                           | Method                                 |
| -------------------- | ------------------------------------------------- | -------------------------------------- |
| `versions`           | the resource's versions list, paged on the server | `GET`, path not pinned yet             |
| `settings`           | the viewed version's settings                     | `GET`, path not pinned yet             |
| `environments`       | the environments the resource deploys to          | `GET`, path not pinned yet             |
| `save`               | the draft version, then its build or deploy       | write methods and paths not pinned yet |
| `save-description`   | the version's description                         | not pinned yet                         |
| `add-version`        | a new version copied from the viewed one          | `POST`, path not pinned yet            |
| `redeploy`, `revert` | a deploy of the version                           | not pinned yet                         |
| `revertDiff`         | No v6 source: v6 has no version diff              | see below                              |

API v6 versions have ten states, none of them named `deployed`, under three lifecycle models.
The block keeps its four states and `azion-version.ts` maps onto them:

| Block state | v6 (per the review)                                                          | What the page shows                               |
| ----------- | ---------------------------------------------------------------------------- | ------------------------------------------------- |
| `draft`     | a state the app lists in `states.editable`                                   | the editable page and the Save split button       |
| `deployed`  | a built state, and the version the open environment serves (`liveVersionId`) | read-only, Redeploy                               |
| `ready`     | a built state the environment does not serve                                 | read-only, Revert                                 |
| `unknown`   | any state the app has not listed                                             | read-only, a neutral Unknown state tag, no action |

The ten state names and which lifecycle model a resource follows are not pinned yet, so the app
passes them (`AzionVersionStates`, one set per lifecycle model). `deployed` is never read from a
state: it comes from the environment that serves the version (`VersionDetailEnvironment.serves`).
When the app cannot tell which version is live, it passes no `liveVersionId` and every built
version reads as `ready`; the page never calls a version deployed on a guess. It also passes `liveUnknownReason`: a built version then offers Deploy, never a Revert against a version it cannot name.

| Block field (`VersionDetailVersion`)     | v6 field                                                       | When v6 has no such field               |
| ---------------------------------------- | -------------------------------------------------------------- | --------------------------------------- |
| `id`                                     | `id`                                                           | always present                          |
| `state`                                  | `state`, through the adapter                                   | `unknown`                               |
| `name`, `comment`, `author`, `createdAt` | not pinned yet; the app maps them in `toVersionDetailVersions` | empty text; the history shows no author |

**No v6 source: version diff.** The revert dialog lists a diff against the deployed version, and
v6 has none. Until it does, pass a `revertDiff` with no settings and no rules and a `rulesNote`
that says the changes cannot be listed; Revert still asks for confirmation.

## Do

- Keep one primary action on the page, in the version bar; the tabs share it.
- Show a read-only version's settings as text and `StatusIndicator`s under one notice that says why, never as disabled controls.
- Let the user switch versions from the breadcrumb without going back to the list; route on `version-change`, so the URL always names the version.
- Set the trail from the page with `ConsoleLayout.Breadcrumb`, and mark the root with `data-layout-fill`.
- Show the state in three places that agree: the breadcrumb option, the tab row status and the version bar.
- Keep the history pane collapsible and resizable so the settings keep their width when it is closed.
- Show what a revert changes before it runs: the settings with old and new values, and the rules added and removed.
- Report a revert like any deploy: on `revert`, one toast that turns into the outcome, with Edit and Redeploy.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't let a built version look editable, and don't show it as disabled controls; draw its values as text and say Read-only once, with the reason.
- Don't size the body with `calc(100dvh - …)`.
- Don't put Save or Deploy in the tab row or the page header.
- Don't name a tab in the breadcrumb.
- Don't list every earlier version at once; show five and Show older.
- Don't save a description edit without Cancel and Save buttons.
- Don't edit a list row in place or on a new page; open the drawer, and let the version bar deploy.
- Don't show the settings form while a new version is still being copied; draw the wires.
- Don't revert without a confirmation, and don't make the diff depend on an arrow glyph or color alone.
- Don't delete or hide the version a revert replaces; it stays in history.
- Don't offer View deployments on the revert toast.

## Copy

- **Translate or reword through `labels`:** every string lives in `version-copy.ts`; pass `labels` with any key (`{ newVersion: 'Nova versão' }`) to replace it.
- **Version states:** short, in a `StatusIndicator`, e.g. "Draft", "Building", "Build failed", "Ready", "Deploying", "Deployed", "Archived". The version bar's tag reads "Editable" or "Read-only".
- **Version bar:** one sentence on what the user can do, e.g. "This version is open for editing. Deploy it when ready." or "Viewing a deployed version".
- **Save actions:** verb first, three words or fewer: "Save and build" and "Save" on a draft, "Build and deploy" only under the `latest` policy. Never "Save and deploy".
- **Built version actions:** "New version", "Redeploy", "Deploy", "Archive", "Delete version"; on an earlier version "Revert to <id>"; with no known live version "Deploy" behind a confirm.
- **Revert:** bar "Viewing an earlier version"; dialog title "Revert to <id>?", description "Reverting deploys <id> to Production in place of <deployed>. <deployed> stays in the version history, so you can redeploy it later."; diff heading "What changes against <deployed>"; toasts "Reverting to <id>…" then "<id> is deployed.", actions "Edit" and "Redeploy".
- **List tabs:** add actions name the object, e.g. "Add device group", "Add cache settings", "Add Functions Instance"; drawer titles "Add …" or "Edit …"; the drawer submit reads Add (Save when editing), so it never repeats the tab's Add trigger, and Remove sits in an edit drawer; the app's success toasts read "Device group \"mobile\" saved." with "The change is part of this draft until you deploy it."
- **Building:** "Building <id>…", "The draft is read-only until the build ends.", "Cancel build".
- **Creating and not found:** "Creating new version…", "Copying <id> into a new draft."; "Version not found" with "View versions".
- **Version picker:** search placeholder "Search versions", no-match line `No versions match "<query>".`, footer "New version".
- **Setting rows:** a noun title and one sentence with a period, e.g. "Active" with "When disabled, the resource stops serving traffic."
- **History:** "Current version", an empty changes line, e.g. "No changes yet. Each change you save shows up here.", description placeholder "What changed in this version?".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The body renders no `main`: the layout's single `main` holds the workspace; the page's only `h1` is the version (`Version <name>`, visually hidden after the trail, which shows it), every tab's small `PageHeader` is an `h2` (`heading-level="2"`), and the history pane is a region labelled by its "Version history" `h2`.
- The resize handle has an `aria-label` and works with arrow keys.
- The version `Select` trigger is named "Switch version"; its search input is named "Search versions".
- Every `Switch` and `Input` in a setting row has an `aria-label` that matches the row title.
- A disabled control with a reason gets a `Tooltip` that the keyboard can reach.
- The revert dialog traps focus, is named by its title and returns focus to Revert on close. Each changed setting carries a visually hidden sentence ("changes from On to Off"); the struck-through values and the arrow are `aria-hidden`. The toasts live in the app's one `Toaster` region (the app mounts it; the page body only calls `toast`), and the bar's status line announces "Reverting to <id>…".
- Icon-only buttons (Version actions, Close version history, Edit version info) have an `aria-label`; decorative icons are `aria-hidden`.
- ⌘ Enter (`Ctrl Enter` off Apple) submits the open record drawer from any field, the same as its submit button; the button carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Draft: the default render, a version with `state: 'draft'` on its Settings tab, with the Editable tag and the Save and build split button in the version bar.
- Deployed: `version-id` on the version with `state: 'deployed'`, the read-only Settings tab and the version bar offering Redeploy with New version in its menu.
- UnknownState: a version whose state the app could not map (`state: 'unknown'`) with a `readonly-reason`: the read-only Settings tab with that reason, a neutral Unknown state StatusIndicator and no action.
- Revert: `version-id` on an earlier version with `state: 'ready'` and `history-open`, read-only, Revert to <id> in the bar and a confirmation with the `revertDiff`; `reverting` shows the run.
- VersionHistory: `history-open` on the draft, the current version, the empty changes entry and the five newest earlier versions.
- EnvironmentCrumb: `environments` set, for a resource that is deployed to several environments. The page's `ConsoleLayout.Breadcrumb` ends on two control crumbs, environment then version, each a small transparent `Select` with a search field (`Switch environment`, `Switch version`). Environments carry their deployment policy as a `Tag` and Add environment in the action row under the list (`actionLabel`); picking an environment moves the version crumb to the version live there, and each version option says where it is live (Live in Production). The environment always comes before the version, because a version is chosen within an environment.
- Building: `building` on the draft: the settings read-only, a `Spinner`, Building ADA8FMMR… and Cancel build in the version bar.
- Loading: `loading`, the resource page wire in one busy status region.
- Error: `error`; 401 or 403 the permission state with the request ID, 404 not found, anything else the error with Retry.
- Creating: `creating` on the deployed AEO25I38, the workspace as `Skeleton` wires and the version bar busy.
- LiveUnknown: `live-unknown-reason` set and no deployed version; Deploy <id> behind a confirmation in place of Revert.
- NotFound: a version that does not exist, a bordered `EmptyState` with View versions.
- Loading: `loading` with no `versions` yet. The trail keeps Resources and the resource, and the resource page wire stands in for the workspace while the announcer reads "Loading version."; the sample never shows.
- Error: `error` set to the failed request. The same trail, then the failure by status: no access for 401 or 403, not found for 404, otherwise the message with Retry, which emits `retry`; the parent sets `loading` and clears `error` while it fetches again.
- Source: `tab="source"` with the built-in panel (or yours in the `#source` slot), the file list of the version bucket with its folder path and Open in Object Storage.
- DeviceGroups: `tab="device-groups"` with the built-in panel (or yours in the `#device-groups` slot), the groups table and the add or edit drawer with the User-Agent expression.
- CacheSettings: `tab="cache-settings"` with the built-in panel (or yours in the `#cache-settings` slot), the cache settings table and the add or edit drawer with Adaptive delivery and Device groups.
- FunctionsInstances: `tab="functions-instances"` with the built-in panel (or yours in the `#functions-instances` slot), the instances table and the add or edit drawer with the function `Select` and its arguments.

## Related

- `detail/detail-resource`: its Versions tab lists the versions that open here.
- `edit/edit-rule-builder`: the content of the Rules Engine tab.
- `view/view-file-browser`: the full storage page the Source tab embeds.
- `edit/edit-resource`: its CacheSettings variant holds the rows the Cache Settings drawer reuses.
- `create/create-drawer`: the add and edit drawers of the list tabs.
- `state/state-page-skeleton`: the skeleton wires Creating draws.
- `create/create-deploy-drawer`: deploying a version outside this page.
- `state/state-async-submit`: how a build or a revert reports through the run store (`@aziontech/ui/use-async-run`).
- `SettingsRow`: the row primitive of every settings section; see `skills/azion-ui-form` and `skills/azion-ui-layout`.

## Variants

- `Draft` — primary (the files below)
- `Deployed` — The deployed version, read-only: the creation date beside the Deployed StatusIndicator, the Settings tab read-only (a Read-only `Tag`, an info `Alert` with the reason, the name as text and each switch as a `StatusIndicator`, no disabled controls), and the version bar reading Viewing a deployed version and Read-only with its description, New version and Redeploy.
- `UnknownState` — A version whose state the app could not map (`state: 'unknown'`), with `readonly-reason`: the read-only Settings tab carries that reason in its notice, the StatusIndicator reads Unknown state, and the version bar offers no action.
- `VersionHistory` — The draft with Version history open beside it: the current version with its description, author and the pencil that edits it in place, the empty changes entry, and the five newest earlier versions with Show older for the rest.
- `Revert` — An earlier Ready version opened from Version history, read-only, the history pane open with the entry marked Viewing. The version bar reads Viewing an earlier version and offers New version and a primary Revert to AK7D0ZX4, which opens a `ConfirmDialog` with the diff against the deployed version: each changed setting from its old value to the new one, the rules added and removed, and that the deployed version stays in history. Confirm emits `revert` with the version; while the parent runs it, `reverting` puts Revert in its loading state and the bar reads Reverting to AK7D0ZX4…, and the parent reports the outcome with one toast that carries Edit and Redeploy.
- `EnvironmentCrumb` — The same version page reached from an environment: the trail reads Resources, the resource, then two `Select` crumbs (the page's `ConsoleLayout.Breadcrumb` from md up, the body's own row below md). The environment crumb searches the environments, tags each with its deployment policy and offers Add environment at its foot; picking one moves the version crumb to the version that environment serves. The version crumb marks each version with the environments it is live in, beside its state `StatusIndicator`.
- `Creating` — A new version being copied from the deployed AEO25I38: the workspace is drawn as `Skeleton` wires (a heading band, then sectioned cards of rows with a trailing switch) inside a polite busy status, and the version bar shows a `Spinner`, reads Creating new version… and Copying AEO25I38 into a new draft., with New version loading and Redeploy disabled.
- `Building` — The draft while its build runs (`building`): the Settings tab read-only with the build notice, and the version bar shows a `Spinner`, reads Building ADA8FMMR… and The draft is read-only until the build ends., with Cancel build in place of the split button, which emits `cancel-build`.
- `NotFound` — A version link that points nowhere: the trail ends on the missing version and the body is a bordered `EmptyState`, Version not found, saying the version may have been deleted, with View versions back to the Versions tab.
- `Loading` — The first paint of a version page (`loading` with no `versions`): the trail keeps Resources and the resource, and the resource page wire (`Skeleton` tabs, a heading and a card of rows) stands in for the workspace while the announcer reads Loading version.; the sample never shows.
- `Error` — A version that failed to load (`error`): the same trail, then the failure by status: You don't have access for 401 or 403, not found for 404, and otherwise the message with its request ID and Retry, which emits `retry`.
- `Source` — The draft on its Source tab: a small Source heading with Upload files, the controls row (a `PropertyFilter` over the folder, Refresh, Download CSV, Columns and Open in Object Storage), a `Breadcrumb` of the folder path from the bucket, and the files table whose folders open in place and whose empty state offers Upload files and Open bucket.
- `DeviceGroups` — The draft on its Device Groups tab: a small heading with Add device group, the controls row and the groups table (name, User-Agent match, last modified). A name opens the edit `Drawer`, the same one Add device group opens, with the Name and the User-Agent regular expression `Textarea`, validated on submit.
- `CacheSettings` — The draft on its Cache Settings tab: the cache settings table (browser cache, edge cache, a tiered cache `Tag`, last modified) and the add or edit `Drawer` that holds the cache-settings rows of `edit/edit-resource`: Browser cache, Edge cache with stale, large file and tiered cache, and a collapsible Advanced cache key that ends on Adaptive delivery and a Device groups `MultiSelect`.
- `FunctionsInstances` — The draft on its Functions Instances tab: the instances table with the runtime glyph and a link to each function, its arguments and status, and the add or edit `Drawer` with the Name, a function `Select` whose footer is Create function, and the arguments as a `SchemaForm` when the function declares a schema or a JSON `CodeEditor` when it does not.
- `LiveUnknown` — The API cannot say which version serves (`liveUnknownReason`, no deployed version): a built version reads Viewing a built version with the reason, and offers Deploy behind a `ConfirmDialog`, never Revert or a Deployed StatusIndicator.

Each variant is the same screen in another state: `get_block("detail/detail-version", { variant })`, or the file under `blocks/detail/detail-version/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add detail/detail-version`.

- `blocks/detail/detail-version/detail-version.vue` (`Draft`)
- `blocks/detail/detail-version/sample.ts`
- `blocks/detail/detail-version/types.ts`
- `blocks/detail/detail-version/lib/version-actions.ts`
- `blocks/detail/detail-version/parts/resource-error-state.vue`
- `blocks/detail/detail-version/parts/resource-page-skeleton.vue`
- `blocks/detail/detail-version/detail-version-cache.ts`
- `blocks/detail/detail-version/detail-version-states.ts`
- `blocks/detail/detail-version/azion-version.ts`
- `blocks/detail/detail-version/parts/creating-wire.vue`
- `blocks/detail/detail-version/parts/environment-switcher.vue`
- `blocks/detail/detail-version/parts/revert-diff.vue`
- `blocks/detail/detail-version/parts/settings-panel.vue`
- `blocks/detail/detail-version/parts/version-bar.vue`
- `blocks/detail/detail-version/parts/version-history.vue`
- `blocks/detail/detail-version/parts/version-leave-dialog.vue`
- `blocks/detail/detail-version/parts/version-switcher.vue`
- `blocks/detail/detail-version/parts/version-tab-bar.vue`
- `blocks/detail/detail-version/version-copy.ts`
- `blocks/detail/detail-version/detail-version-lists.ts`
- `blocks/detail/detail-version/parts/version-trail.vue`
- `blocks/detail/detail-version/parts/version-tab-panel.vue`
- `blocks/detail/detail-version/parts/record-drawer.vue`
- `blocks/detail/detail-version/parts/device-groups-tab.vue`
- `blocks/detail/detail-version/parts/cache-settings-tab.vue`
- `blocks/detail/detail-version/parts/functions-instances-tab.vue`
- `blocks/detail/detail-version/parts/source-files.vue`
- `blocks/detail/detail-version/composables/use-record-list.ts`
- `blocks/detail/detail-version/composables/use-version-settings.ts`
- `blocks/detail/detail-version/parts/version-external-tab.vue`
- `blocks/detail/detail-version/composables/use-version-navigation.ts`
- `blocks/detail/detail-version/composables/use-version-description.ts`
- `blocks/detail/detail-version/composables/use-version-tabs.ts`
- `blocks/detail/detail-version/parts/list-controls.vue`
- `blocks/detail/detail-version/parts/list-tab-header.vue`
- `blocks/detail/detail-version/parts/modified-by.vue`
- `blocks/detail/detail-version/parts/table-empty.vue`
- `blocks/detail/detail-version/parts/cache-browser-group.vue`
- `blocks/detail/detail-version/parts/cache-edge-group.vue`
- `blocks/detail/detail-version/parts/cache-general-group.vue`
- `blocks/detail/detail-version/parts/cache-key-group.vue`
