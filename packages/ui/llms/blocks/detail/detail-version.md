# DetailVersion (`detail/detail-version`)

> One version of a resource, opened from its Versions tab, as a page body for ConsoleLayout: the layout's trail is the `breadcrumbs` prop (Resources and the resource by default) ending on a transparent select that switches between the resource versions (picking one emits the cancelable `open-version`, then `version-change`, so the app routes to the version's URL), each with its state StatusIndicator, or creates a new one (the page sets it with `ConsoleLayout.Breadcrumb`; below md the body's own row carries it with a Back button); the root carries `data-layout-fill`, so the layout's main gives the workspace the height under the header. In the body a horizontal `Resizable` holds the version workspace, a tab bar from the `tabs` prop (Settings, Source, Device Groups, Cache Settings, Functions Instances and Rules Engine by default) carrying the state StatusIndicator and a Version actions menu, the open tab in a fading `ScrollArea`, and the version bar pinned to the bottom that names the state and holds the `SplitButton` of the `actions` prop on a draft (Save and build, or Build and deploy under the latest policy; a `building` draft shows the run and Cancel build) or New version and Redeploy on a built version, and a collapsible Version history pane with the current version, its changes and the earlier built versions. The primary opens on the Settings tab; the Source, Device Groups, Cache Settings and Functions Instances variants open on their tab (a controlled list from the `lists` prop with the controls row and an add or edit `Drawer` that emits `item-submit` and `item-remove` and keeps an `error` inline), Creating draws the workspace as `Skeleton` wires while a new version is copied, NotFound is the `EmptyState` for a version that does not exist, and the Rules Engine tab is the `edit/edit-rule-builder` block. Built from `ConfirmDialog`, `PageHeader`, `PageTabs`, `SettingsGroup`, `SettingsRow`, `Select`, `Resizable`, `Tabs`, `StatusIndicator`, `Tag`, `DropdownMenu`, `ScrollArea`, `Card`, `Item`, `Timeline`, `Link`, `Input`, `Switch`, `SplitButton`, `Button`, `Avatar`, `Field`, `Textarea`, `DataTable`, `PropertyFilter`, `Drawer`, `MultiSelect`, `NumberInput`, `SchemaForm`, `CodeEditor`, `Breadcrumb`, `Alert` and `EmptyState`; the Settings form edits `v-model:settings` and its leave guard's baseline is `savedSettings`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. The version bar's actions come from one state machine, `versionActions(state)` over draft, building, failed, ready, deploying, deployed and archived; a SplitButton menu item runs its action at once, and Deploy, Archive and Delete version emit `action` with `(event, { action, versionId })`. While the version loads (`loading`) the resource page wire stands in for the page; a failed request (`error`) shows You don't have access for 401 or 403, not found for 404, and the failure with Retry otherwise.

- Surface: app
- Source: `blocks/detail/detail-version/detail-version.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-version")`
- Components: [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `ethanBrooksAvatar`, `placeholderAvatar4`, `priyaPatelAvatar`, `samLeeAvatar`, `rileyCarterAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Resizable](../../components/resizable.md), [SchemaForm](../../components/schema-form.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [SplitButton](../../components/split-button.md), [StatusCode](../../components/status-code.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Timeline](../../components/timeline.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-bottom-bar-inset`, `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

version detail; resource version; draft version; version history; version switcher; versioned settings; detalhe da versão; histórico de versões; versão rascunho; revert version; rollback version; reverter versão; revertir versión; environment switcher; environment crumb; switch environment; seletor de ambiente; creating version; version not found; device groups; cache settings list; functions instances; version source files; criando versão; versão não encontrada; grupos de dispositivos; instâncias de função; building version; cancel build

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

`PageTabs` with one `Tabs.Trigger` per entry of the `tabs` prop, by default Settings, Source, Device Groups, Cache Settings, Functions Instances, Rules Engine. The tab row ends on the version's state `StatusIndicator` (Building and Deploying show its spinner) and an outlined Version actions `IconButton` whose `DropdownMenu` holds Edit version info and the toggle for Version history. Each tab is its own route: the open tab's panel goes in the slot named after the tab (`#source`, `#device-groups`, `#cache-settings`, `#functions-instances`, `#rules-engine`), which receives `{ label, readonly }`. Left out, Source, Device Groups, Cache Settings and Functions Instances render the built-in list tabs (see List tabs) fed by the `lists` prop, and any other tab shows an `EmptyState` with an Open link to its own page.

### D. Settings panel — `ScrollArea`, `PageHeader`, `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `Switch`, `Tooltip`, `Skeleton`, `Tag` (required)

The open tab scrolls in a fading `ScrollArea`. A small `PageHeader` names the tab, then `SettingsGroup`s (General, Modules, Subscription modules) each hold a `Card :padded="false"` with an `Item.List` of `SettingsRow`s: a title, a one-sentence description and its control, an `Input` or a `Switch`. A module that needs a sales contact says Upgrade to Pro beside its title (an `accent` `small` `Tag` in the row's `title` slot) and keeps its `Switch` `readonly` (focusable, so the reason is reachable), explained by a `Tooltip` that opens on hover, focus and long-press. On a built version the whole fieldset is disabled. While `creating`, `Skeleton` wires take the sections' place.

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

Source, Device Groups, Cache Settings and Functions Instances are lists inside the version: a small `PageHeader` with an outlined add action, the controls row of `view/view-table` (a `PropertyFilter` with free text and one property per column, Refresh, Download CSV, Columns) and a flush `DataTable` in a `Card`, paginated at 10. A state column (Cache Settings' tiered cache Enabled or Disabled, a Functions Instance Active or Inactive) is a `StatusIndicator`. Its `#empty` slot tells a filter that matches nothing (No matching, with Clear filters) apart from a list with nothing yet (the add action). The name cell is a button that opens the edit `Drawer`, the same drawer the add action opens, built as in `create/create-drawer`: `SettingsGroup`s of `Field`s (Device Groups, Functions Instances) or of `SettingsRow`s in a `Card` (Cache Settings, reusing the rows of `edit/edit-resource#CacheSettings` plus Adaptive delivery and a Device groups `MultiSelect`). Functions Instances renders the arguments as a `SchemaForm` when the function declares a schema and as a JSON `CodeEditor` when it does not, and its function `Select` ends on Create function. Source embeds the file browser: Upload files in the heading, Open in Object Storage in the controls row, the folder path as a `Breadcrumb` and an `EmptyState` with Upload files and Open bucket. Saving a drawer changes the draft only; the version bar still deploys it.

The list tabs are controlled: each reads its records and request state from `lists` (`deviceGroups`, `cacheSettings`, `functionInstances`, each `{ records, loading, saving, error }`, plus `functions` for the instances drawer) and changes nothing itself. A valid drawer submit emits `item-submit` with `(event, { list, record })` (`id` is empty on a new record) and Remove in an edit drawer emits `item-remove`; the page saves and passes the new records back. While `saving` is set the drawer buttons load; when it clears with no `error` the drawer closes, and while `error` is set the drawer stays open and shows it in an `Alert` above the fields. `records` left out renders the sample (never while `loading`). On a built or building version the add actions are gone and a row opens its drawer read-only.

## Creating and not found

While New version copies a built version into a new draft (`creating`), the workspace is drawn as `Skeleton` wires in a busy status region named "Creating a new version from <id>." and the version bar shows a `Spinner`, "Creating new version…", the copy line and its action loading. A version link that points nowhere keeps the trail and renders a bordered `EmptyState` with View versions.

While the version loads (`loading`) the resource page wire stands in for the trail and the workspace. A failed request (`error`, a `ResourceErrorInput`) renders in the state-error-page look: 401 or 403 says You don't have access to the version and shows the request ID to quote, 404 says the version can't be found, anything else names the failure with Retry, emitted as `retry`. Loading wins over the error, the error over the content.

## Data

The block takes its versions and settings through props and emits every action; it fetches nothing. `VersionDetailVersion`, `VersionDetailSettings`, `VersionDetailProps` and the other record types are exported from `detail-version.vue`, the list records (`DeviceGroup`, `FunctionInstance`, `FunctionOption`) and `VersionDetailLists` from `detail-version-lists.ts`, `CacheSetting` from `detail-version-cache.ts`, and `sample.ts` holds the sample resource, versions, settings and revert diff the block renders when those props are left out. The viewed version's `state` (`VersionState`: `draft`, `building`, `failed`, `ready`, `deploying`, `deployed`, `archived`) decides the page through the state machine in the Version bar section: `draft` and `failed` are editable, every other state is read-only. Leave `environments` out and the page has no environment pieces; set `revertable` to false and a ready version offers Deploy in place of Revert and its diff dialog.

| Prop / model           | Type                         | What it does                                                                                                                                                                                   |
| ---------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resource`             | `VersionDetailResource`      | The resource name and link, used in the trail, the Back link and the page links.                                                                                                               |
| `versions`             | `VersionDetailVersion[]`     | Every version, newest first; the trail lists them and the history shows the ones older than the current one.                                                                                   |
| `savedSettings`        | `VersionDetailSettings`      | The settings as last saved: the leave guard's baseline. Left out, a save commits the edited settings as the baseline.                                                                          |
| `revertDiff`           | `VersionDetailRevertDiff`    | What the revert dialog lists against the deployed version.                                                                                                                                     |
| `environments`         | `VersionDetailEnvironment[]` | When set, the trail starts with an environment crumb and each version option says where it is live.                                                                                            |
| `revertable`           | `boolean`                    | A ready version offers Revert to <id> and its diff dialog; `false` offers Deploy, emitted as `action`. `true` by default.                                                                      |
| `creating`             | `boolean`                    | A new version is being copied from the viewed one: wires in the workspace, the version bar busy.                                                                                               |
| `reverting`            | `boolean`                    | The revert is running: Revert loads and the bar reads Reverting to the version.                                                                                                                |
| `building`             | `boolean`                    | The draft is building: read-only, a `Spinner`, Building <id>… and Cancel build in the bar.                                                                                                     |
| `deploysOnBuild`       | `boolean`                    | The deployment policy is `latest`: the default primary action reads Build and deploy and the bar says every build deploys. `false` by default.                                                 |
| `actions`              | `VersionDetailAction[]`      | The split button's actions (`{ value: 'save' \| 'build' \| 'deploy', label }`), primary first; left out, they follow `deploysOnBuild`.                                                         |
| `tabs`                 | `VersionDetailTabItem[]`     | The workspace tabs (`{ value, label }`); left out, the six default tabs.                                                                                                                       |
| `breadcrumbs`          | `VersionDetailCrumb[]`       | The crumbs (`{ label, href? }`) before the version switcher; left out, Resources and the resource.                                                                                             |
| `lists`                | `VersionDetailLists`         | Records and `loading`, `saving`, `error` of the built-in list tabs; a list left out renders its sample.                                                                                        |
| `now`                  | `string \| number \| Date`   | A fixed reference time for the relative times in the history; left out, the real clock reads (the sample brings its own, so the server and the browser render the same text).                  |
| `loading`              | `boolean`                    | True while the version loads: the resource page wire (`parts/resource-page-skeleton.vue`, the ResourcePage wire of `state/state-page-skeleton`) stands in for the workspace, never the sample. |
| `error`                | `ResourceErrorInput`         | The failed request (`@aziontech/ui/utils/resource-error`). 401 or 403: You don't have access to the version, with the request ID; 404: not found; anything else: the error with Retry.         |
| `v-model:settings`     | `VersionDetailSettings`      | The Settings tab values; the form edits the model and emits `update:settings` on each change. Left out, the sample settings render.                                                            |
| `v-model:version-id`   | `string`                     | The viewed version; picking one in the trail emits `version-change`, then updates it unless prevented. Empty shows the first version.                                                          |
| `v-model:tab`          | `VersionDetailTab`           | The open tab, `main-settings` by default.                                                                                                                                                      |
| `v-model:history-open` | `boolean`                    | Whether the Version history pane is open.                                                                                                                                                      |
| `v-model:environment`  | `string`                     | The environment crumb; picking one moves the version crumb to the version live there.                                                                                                          |

| Event              | Payload                          | When                                                                                                      |
| ------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `save`             | `(event, { action, settings })`  | The split button on a draft; `action` is the picked action's `value` (`build`, `save`, or `deploy`).      |
| `cancel-build`     | `(event)`                        | Cancel build in the bar while `building`.                                                                 |
| `item-submit`      | `(event, { list, record })`      | A valid list drawer submit; `list` is the tab (`device-groups`, `cache-settings`, `functions-instances`). |
| `item-remove`      | `(event, { list, record })`      | Remove in a list edit drawer.                                                                             |
| `open-version`     | `(event, versionId)`             | A history link or a version option was picked; cancelable: route and `preventDefault()` to own it.        |
| `action`           | `(event, { action, versionId })` | Deploy, Archive or Delete version from the bar; `action` is `deploy`, `archive` or `delete-version`.      |
| `version-change`   | `(event, versionId)`             | A version (or an environment serving another version) was picked; route to it.                            |
| `save-description` | `(event, description)`           | Save under the description editor in the history.                                                         |
| `retry`            | `(event)`                        | Retry in the error state.                                                                                 |
| `add-version`      | `(event)`                        | New version in the bar or in the version picker footer.                                                   |
| `add-environment`  | `(event)`                        | Add environment in the environment picker footer.                                                         |
| `redeploy`         | `(event)`                        | Redeploy on a deployed version.                                                                           |
| `revert`           | `(event, version)`               | The revert dialog was confirmed.                                                                          |

To go live, render the block from the version route and pass what the API returns:

```vue
<script setup lang="ts">
  import DetailVersion from './detail-version.vue'

  import { useRoute, useRouter } from 'vue-router'

  const route = useRoute()
  const router = useRouter()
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

## Do

- Keep one primary action on the page, in the version bar; the tabs share it.
- Lock the settings fieldset, not each control one by one, when the version is built.
- Let the user switch versions from the breadcrumb without going back to the list; route on `version-change`, so the URL always names the version.
- Set the trail from the page with `ConsoleLayout.Breadcrumb`, and mark the root with `data-layout-fill`.
- Show the state in three places that agree: the breadcrumb option, the tab row status and the version bar.
- Keep the history pane collapsible and resizable so the settings keep their width when it is closed.
- Show what a revert changes before it runs: the settings with old and new values, and the rules added and removed.
- Report a revert like any deploy: on `revert`, one toast that turns into the outcome, with Edit and Redeploy.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't let a built version look editable; disable the fieldset and say Read-only.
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

- **Version states:** short, in a `StatusIndicator`, e.g. "Draft", "Building", "Build failed", "Ready", "Deploying", "Deployed", "Archived". The version bar's tag reads "Editable" or "Read-only".
- **Version bar:** one sentence on what the user can do, e.g. "This version is open for editing. Deploy it when ready." or "Viewing a deployed version".
- **Save actions:** verb first, three words or fewer: "Save and build" and "Save" on a draft, "Build and deploy" only under the `latest` policy. Never "Save and deploy".
- **Built version actions:** "New version", "Redeploy", "Deploy", "Archive", "Delete version"; on an earlier version "Revert to <id>".
- **Revert:** bar "Viewing an earlier version"; dialog title "Revert to <id>?", description "Reverting deploys <id> to Production in place of <deployed>. <deployed> stays in the version history, so you can redeploy it later."; diff heading "What changes against <deployed>"; toasts "Reverting to <id>…" then "<id> is deployed.", actions "Edit" and "Redeploy".
- **List tabs:** add actions name the object, e.g. "Add device group", "Add cache settings", "Add Functions Instance"; drawer titles "Add …" or "Edit …"; the drawer submit reads Add (Save when editing), so it never repeats the tab's Add trigger, and Remove sits in an edit drawer; the app's success toasts read "Device group \"mobile\" saved." with "The change is part of this draft until you deploy it."
- **Building:** "Building <id>…", "The draft is read-only until the build ends.", "Cancel build".
- **Creating and not found:** "Creating new version…", "Copying <id> into a new draft."; "Version not found" with "View versions".
- **Version picker:** search placeholder "Search versions", no-match line `No versions match "<query>".`, footer "New version".
- **Setting rows:** a noun title and one sentence with a period, e.g. "Active" with "When disabled, the resource stops serving traffic."
- **History:** "Current version", an empty changes line, e.g. "No changes yet. Each change you save shows up here.", description placeholder "What changed in this version?".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The body renders no `main`: the layout's single `main` holds the workspace; the Settings `PageHeader` title is its heading, and the history pane is a region labelled by its "Version history" `h2`.
- The resize handle has an `aria-label` and works with arrow keys.
- The version `Select` trigger is named "Switch version"; its search input is named "Search versions".
- Every `Switch` and `Input` in a setting row has an `aria-label` that matches the row title.
- A disabled control with a reason gets a `Tooltip` that the keyboard can reach.
- The revert dialog traps focus, is named by its title and returns focus to Revert on close. Each changed setting carries a visually hidden sentence ("changes from On to Off"); the struck-through values and the arrow are `aria-hidden`. The toasts live in the app's one `Toaster` region (the app mounts it; the page body only calls `toast`), and the bar's status line announces "Reverting to <id>…".
- Icon-only buttons (Version actions, Close version history, Edit version info) have an `aria-label`; decorative icons are `aria-hidden`.
- ⌘ Enter (`Ctrl Enter` off Apple) submits the open record drawer from any field, the same as its submit button; the button carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Draft: the default render, a version with `state: 'draft'` on its Settings tab, with the Editable tag and the Save and build split button in the version bar.
- Deployed: `version-id` on the version with `state: 'deployed'`, read-only, the fieldset disabled and the version bar offering Redeploy with New version in its menu.
- Revert: `version-id` on an earlier version with `state: 'ready'` and `history-open`, read-only, Revert to <id> in the bar and a confirmation with the `revertDiff`; `reverting` shows the run.
- VersionHistory: `history-open` on the draft, the current version, the empty changes entry and the five newest earlier versions.
- EnvironmentCrumb: `environments` set, for a resource that is deployed to several environments. The page's `ConsoleLayout.Breadcrumb` ends on two control crumbs, environment then version, each a small transparent `Select` with a search field (`Switch environment`, `Switch version`). Environments carry their deployment policy as a `Tag` and Add environment in the footer; picking an environment moves the version crumb to the version live there, and each version option says where it is live (Live in Production). The environment always comes before the version, because a version is chosen within an environment.
- Building: `building` on the draft: the settings read-only, a `Spinner`, Building ADA8FMMR… and Cancel build in the version bar.
- Loading: `loading`, the resource page wire in one busy status region.
- Error: `error`; 401 or 403 the permission state with the request ID, 404 not found, anything else the error with Retry.
- Creating: `creating` on the deployed AEO25I38, the workspace as `Skeleton` wires and the version bar busy.
- NotFound: a version that does not exist, a bordered `EmptyState` with View versions.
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

- `Draft` — primary (the code below)
- `Deployed` — The deployed version, read-only: the creation date beside the Deployed StatusIndicator, the settings fieldset disabled, and the version bar reading Viewing a deployed version and Read-only with its description, New version and Redeploy.
- `VersionHistory` — The draft with Version history open beside it: the current version with its description, author and the pencil that edits it in place, the empty changes entry, and the five newest earlier versions with Show older for the rest.
- `Revert` — An earlier Ready version opened from Version history, read-only, the history pane open with the entry marked Viewing. The version bar reads Viewing an earlier version and offers New version and a primary Revert to AK7D0ZX4, which opens a `ConfirmDialog` with the diff against the deployed version: each changed setting from its old value to the new one, the rules added and removed, and that the deployed version stays in history. Confirm emits `revert` with the version; while the parent runs it, `reverting` puts Revert in its loading state and the bar reads Reverting to AK7D0ZX4…, and the parent reports the outcome with one toast that carries Edit and Redeploy.
- `EnvironmentCrumb` — The same version page reached from an environment: the trail reads Resources, the resource, then two `Select` crumbs (the page's `ConsoleLayout.Breadcrumb` from md up, the body's own row below md). The environment crumb searches the environments, tags each with its deployment policy and offers Add environment at its foot; picking one moves the version crumb to the version that environment serves. The version crumb marks each version with the environments it is live in, beside its state `StatusIndicator`.
- `Creating` — A new version being copied from the deployed AEO25I38: the workspace is drawn as `Skeleton` wires (a heading band, then sectioned cards of rows with a trailing switch) inside a polite busy status, and the version bar shows a `Spinner`, reads Creating new version… and Copying AEO25I38 into a new draft., with New version loading and Redeploy disabled.
- `Building` — The draft while its build runs (`building`): the settings fieldset disabled, and the version bar shows a `Spinner`, reads Building ADA8FMMR… and The draft is read-only until the build ends., with Cancel build in place of the split button, which emits `cancel-build`.
- `NotFound` — A version link that points nowhere: the trail ends on the missing version and the body is a bordered `EmptyState`, Version not found, saying the version may have been deleted, with View versions back to the Versions tab.
- `Source` — The draft on its Source tab: a small Source heading with Upload files, the controls row (a `PropertyFilter` over the folder, Refresh, Download CSV, Columns and Open in Object Storage), a `Breadcrumb` of the folder path from the bucket, and the files table whose folders open in place and whose empty state offers Upload files and Open bucket.
- `DeviceGroups` — The draft on its Device Groups tab: a small heading with Add device group, the controls row and the groups table (name, User-Agent match, last modified). A name opens the edit `Drawer`, the same one Add device group opens, with the Name and the User-Agent regular expression `Textarea`, validated on submit; a valid submit emits `item-submit` with `(event, { list, record })`, Remove emits `item-remove`, and a `lists.deviceGroups.error` keeps the drawer open with the reason.
- `CacheSettings` — The draft on its Cache Settings tab: the cache settings table (browser cache, edge cache, a tiered cache `StatusIndicator`, last modified) and the add or edit `Drawer` that holds the cache-settings rows of `edit/edit-resource`: Browser cache, Edge cache with stale, large file and tiered cache, and a collapsible Advanced cache key that ends on Adaptive delivery and a Device groups `MultiSelect`.
- `FunctionsInstances` — The draft on its Functions Instances tab: the instances table with the runtime glyph and a link to each function, its arguments and status, and the add or edit `Drawer` with the Name, a function `Select` whose footer is Create function, and the arguments as a `SchemaForm` when the function declares a schema or a JSON `CodeEditor` when it does not.

Each variant is the same screen in another state: `get_block("detail/detail-version", { variant })`, or the file under `blocks/detail/detail-version/variants/`.

## Code (`Draft`)

```vue
<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Resizable from '@aziontech/ui/resizable'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref } from 'vue'

  import { usePhoneWidth } from './composables/use-phone-width'
  import { useVersionDescription } from './composables/use-version-description'
  import { useVersionNavigation } from './composables/use-version-navigation'
  import { useVersionSettings } from './composables/use-version-settings'
  import { useVersionTabs } from './composables/use-version-tabs'
  import type { VersionDetailItem, VersionDetailLists } from './detail-version-lists'
  import { defaultTrail, hasPanel, saveActions, unknownVersion } from './detail-version-states'
  import {
    isEditableState,
    saveActionOf,
    type VersionActionId,
    versionActions,
    type VersionSaveAction,
    type VersionState
  } from './lib/version-actions'
  import CreatingWire from './parts/creating-wire.vue'
  import ResourceErrorState from './parts/resource-error-state.vue'
  import ResourcePageSkeleton from './parts/resource-page-skeleton.vue'
  import SettingsPanel from './parts/settings-panel.vue'
  import VersionBar from './parts/version-bar.vue'
  import VersionExternalTab from './parts/version-external-tab.vue'
  import VersionHistory from './parts/version-history.vue'
  import VersionLeaveDialog from './parts/version-leave-dialog.vue'
  import VersionTabBar from './parts/version-tab-bar.vue'
  import VersionTabPanel from './parts/version-tab-panel.vue'
  import VersionTrail from './parts/version-trail.vue'
  import {
    sampleNow,
    sampleResource,
    sampleRevertDiff,
    sampleSettings,
    sampleVersions
  } from './sample'

  /** Where a version is in its life: draft and failed are editable; building, ready, deploying, deployed and archived are read-only. */
  export type VersionDetailState = VersionState

  /** A tab of the version workspace. */
  export type VersionDetailTab =
    | 'main-settings'
    | 'source'
    | 'device-groups'
    | 'cache-settings'
    | 'functions-instances'
    | 'rules-engine'

  /** A tab of the version tab bar. */
  export interface VersionDetailTabItem {
    /** The tab, also the name of the slot that holds its panel. */
    value: VersionDetailTab
    /** The tab label. */
    label: string
  }

  /** A crumb of the trail before the version switcher. */
  export interface VersionDetailCrumb {
    /** Crumb label. */
    label: string
    /** Link of the crumb; left out, it is plain text. */
    href?: string
  }

  /** What a save from the version bar asks for. */
  export type VersionDetailSaveAction = VersionSaveAction

  /** An action of the version bar that has no event of its own. */
  export type VersionDetailActionId = Extract<
    VersionActionId,
    'deploy' | 'archive' | 'delete-version'
  >

  /** The payload of the action event. */
  export interface VersionDetailActionRequest {
    /** The action picked. */
    action: VersionDetailActionId
    /** The version it acts on. */
    versionId: string
  }

  /** A save action of the version bar's split button. */
  export interface VersionDetailAction {
    /** The action the save event carries. */
    value: VersionDetailSaveAction
    /** The button or menu label: Save, Save and build, Build and deploy. */
    label: string
  }

  /** The resource the version belongs to. */
  export interface VersionDetailResource {
    /** Resource name, shown in the trail and in the page links. */
    name: string
    /** Link to the resource page. */
    href: string
  }

  /** One version of the resource. */
  export interface VersionDetailVersion {
    /** Version id, used in the route. */
    id: string
    /** Version name shown in the trail and the history. */
    name: string
    /** Lifecycle state; it decides whether the page is editable. */
    state: VersionDetailState
    /** The version description. */
    comment: string
    /** Who created the version. */
    author: string
    /** The author's photo URL; empty shows the initials. */
    authorAvatar?: string
    /** When it was created, as an ISO 8601 string. */
    createdAt: string
    /** Creation date shown in the tab row of a built version. */
    createdOn?: string
  }

  /** The values of the Settings tab. */
  export interface VersionDetailSettings {
    /** Resource name. */
    name: string
    /** Whether the resource serves traffic. */
    active: boolean
    /** Module switches, keyed by module key. */
    modules: Record<string, boolean>
  }

  /** One setting a revert changes. */
  export interface VersionDetailChange {
    /** Setting name. */
    setting: string
    /** Value on the deployed version. */
    from: string
    /** Value after the revert. */
    to: string
  }

  /** What reverting to the viewed version changes against the deployed one. */
  export interface VersionDetailRevertDiff {
    /** The settings that change. */
    settings: VersionDetailChange[]
    /** Rules the revert adds. */
    rulesAdded: number
    /** Rules the revert removes. */
    rulesRemoved: number
    /** One sentence on the rules that change. */
    rulesNote: string
  }

  /** An environment the resource deploys to. */
  export interface VersionDetailEnvironment {
    /** Environment name. */
    name: string
    /** Deployment policy shown as its tag. */
    policy: string
    /** Id of the version live there, or an empty string. */
    serves: string
  }

  /** The payload of a save from the version bar. */
  export interface VersionDetailSave {
    /** The save action picked in the split button. */
    action: VersionDetailSaveAction
    /** The settings as edited. */
    settings: VersionDetailSettings
  }

  export interface VersionDetailProps {
    /** The resource; left out, the sample resource renders. */
    resource?: VersionDetailResource
    /** Every version, newest first; left out, the sample versions render. */
    versions?: VersionDetailVersion[]
    /** The settings as last saved, the baseline of the leave guard; left out, a save commits the edited ones. */
    savedSettings?: VersionDetailSettings
    /** The diff the revert dialog shows; left out, the sample diff renders. */
    revertDiff?: VersionDetailRevertDiff
    /** The environments; when set, the trail starts with an environment crumb and the switcher tags the versions they serve. Left out, the page has no environment pieces. */
    environments?: VersionDetailEnvironment[]
    /** A ready version offers Revert to the deployed one, with its diff dialog; false offers Deploy, emitted as an action. */
    revertable?: boolean
    /** A new version is being copied from the viewed one. */
    creating?: boolean
    /** A revert to the viewed version is running. */
    reverting?: boolean
    /** The draft is building: it is read-only and the bar offers Cancel build. */
    building?: boolean
    /** The deployment policy is latest: every build deploys, so a draft's primary action reads Build and deploy. */
    deploysOnBuild?: boolean
    /** The draft's save actions, primary first; left out, they follow `deploysOnBuild`. */
    actions?: VersionDetailAction[]
    /** The workspace tabs; left out, Settings, Source, Device Groups, Cache Settings, Functions Instances and Rules Engine. */
    tabs?: VersionDetailTabItem[]
    /** The crumbs before the version switcher; left out, Resources and the resource. */
    breadcrumbs?: VersionDetailCrumb[]
    /** The records and request state of the list tabs the page renders when their slot is left out. */
    lists?: VersionDetailLists
    /** A fixed reference time for the relative times; left out, the real clock reads (the sample brings its own). */
    now?: string | number | Date
    /** True while the version loads: the resource page wire stands in for the workspace, never the sample. */
    loading?: boolean
    /** The failed request: 401 or 403 shows the permission state, 404 not found, anything else the error with Retry. */
    error?: ResourceErrorInput
  }

  const props = withDefaults(defineProps<VersionDetailProps>(), {
    resource: undefined,
    versions: undefined,
    savedSettings: undefined,
    revertDiff: undefined,
    environments: undefined,
    revertable: true,
    creating: false,
    reverting: false,
    building: false,
    deploysOnBuild: false,
    actions: undefined,
    tabs: undefined,
    breadcrumbs: undefined,
    lists: () => ({}),
    now: undefined,
    error: null
  })

  const emit = defineEmits<{
    save: [event: MouseEvent, payload: VersionDetailSave]
    'cancel-build': [event: MouseEvent]
    'item-submit': [event: Event, item: VersionDetailItem]
    'item-remove': [event: MouseEvent, item: VersionDetailItem]
    'save-description': [event: MouseEvent, description: string]
    'add-version': [event: MouseEvent | KeyboardEvent]
    'add-environment': [event: MouseEvent | KeyboardEvent]
    redeploy: [event: MouseEvent]
    revert: [event: MouseEvent, version: VersionDetailVersion]
    'version-change': [event: Event, versionId: string]
    'open-version': [event: Event, versionId: string]
    action: [event: MouseEvent | KeyboardEvent, request: VersionDetailActionRequest]
    retry: [event: MouseEvent]
  }>()

  const versionId = defineModel<string>('versionId', { default: '' })
  const activeTab = defineModel<VersionDetailTab>('tab', { default: 'main-settings' })
  const historyExpanded = defineModel<boolean>('historyOpen', { default: false })
  const environment = defineModel<string>('environment', { default: '' })
  const settings = defineModel<VersionDetailSettings>('settings', {
    default: () => ({ ...sampleSettings, modules: { ...sampleSettings.modules } })
  })

  defineSlots<{
    /** The Source tab panel; left out, the built-in file browser renders. */
    source?(props: { label: string; readonly: boolean }): unknown
    /** The Device Groups tab panel. */
    'device-groups'?(props: { label: string; readonly: boolean }): unknown
    /** The Cache Settings tab panel. */
    'cache-settings'?(props: { label: string; readonly: boolean }): unknown
    /** The Functions Instances tab panel. */
    'functions-instances'?(props: { label: string; readonly: boolean }): unknown
    /** The Rules Engine tab panel; left out, an empty state links to its own page. */
    'rules-engine'?(props: { label: string; readonly: boolean }): unknown
  }>()

  const resource = computed(() => props.resource ?? sampleResource)
  const versions = computed(() => props.versions ?? sampleVersions)
  const revertDiff = computed(() => props.revertDiff ?? sampleRevertDiff)
  const environments = computed(() => props.environments ?? [])
  const viewed = computed<VersionDetailVersion>(
    () =>
      versions.value.find((entry) => entry.id === versionId.value) ??
      versions.value[0] ??
      unknownVersion(versionId.value)
  )
  const clock = computed(() => props.now ?? (props.versions === undefined ? sampleNow : undefined))
  const viewedState = computed<VersionState>(() =>
    props.building && isEditableState(viewed.value.state) ? 'building' : viewed.value.state
  )
  const isDraft = computed(() => isEditableState(viewed.value.state))
  const editable = computed(() => isEditableState(viewedState.value) && !props.creating)
  const deployed = computed(() => versions.value.find((entry) => entry.state === 'deployed'))
  const version = computed(() =>
    viewed.value.state === 'ready' ? (deployed.value ?? viewed.value) : viewed.value
  )
  const earlier = computed(() =>
    versions.value.slice(versions.value.findIndex((entry) => entry.id === version.value.id) + 1)
  )
  const { tabs, label: tabLabel, enterFrom } = useVersionTabs(() => props.tabs, activeTab)
  const barActions = computed(() =>
    versionActions(viewedState.value, {
      saveActions: props.actions ?? saveActions(props.deploysOnBuild),
      revertTo: props.revertable && deployed.value ? viewed.value.name : undefined
    })
  )
  const crumbs = computed(() => props.breadcrumbs ?? defaultTrail(resource.value))

  const { form, leaveGuard, snapshot } = useVersionSettings({
    model: settings,
    saved: () => props.savedSettings,
    viewedId: () => viewed.value.id,
    editable: () => isDraft.value
  })
  const historyBasis = ref(348)
  const phone = usePhoneWidth()
  const draftText = ref('')
  const editing = ref(false)
  const { description, openHistory, saveDescription } = useVersionDescription({
    draftText,
    editing,
    comment: () => version.value.comment,
    historyOpen: historyExpanded,
    onSave: (event, text) => emit('save-description', event, text)
  })

  const environmentName = computed(() => environment.value || environments.value[0]?.name || '')

  const { openVersion, pickVersion, pickEnvironment } = useVersionNavigation({
    viewedId: () => viewed.value.id,
    environments: () => environments.value,
    versionId,
    environment,
    confirmLeave: () => leaveGuard.confirmLeave(),
    onOpen: (event, id) => emit('open-version', event, id),
    onChange: (event, id) => emit('version-change', event, id)
  })

  const ACTION_EVENTS: Partial<Record<VersionActionId, (event: MouseEvent) => void>> = {
    'cancel-build': (event) => emit('cancel-build', event),
    'new-version': (event) => emit('add-version', event),
    redeploy: (event) => emit('redeploy', event),
    revert: (event) => emit('revert', event, viewed.value)
  }
  const runAction = (event: MouseEvent | KeyboardEvent, action: VersionActionId) => {
    const saveAction = saveActionOf(action)
    if (saveAction)
      return emit('save', event as MouseEvent, { action: saveAction, settings: snapshot() })
    const dedicated = ACTION_EVENTS[action]
    if (dedicated) return dedicated(event as MouseEvent)
    emit('action', event, { action: action as VersionDetailActionId, versionId: viewed.value.id })
  }

  const TAB_PANEL_CLASS =
    'grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] transition-opacity duration-moderate-01 ' +
    'ease-productive-entrance data-processing:opacity-32 motion-reduce:transition-none'
</script>

<template>
  <div
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <ConfigProvider
      :now="clock"
      class="min-h-0 flex-1"
    >
      <ResourcePageSkeleton
        v-if="loading"
        label="Loading version."
      />
      <ResourceErrorState
        v-else-if="error"
        :error="error"
        :label="versionId ? `version ${versionId}` : 'this version'"
        @retry="(event) => emit('retry', event)"
      />
      <div
        v-else
        class="flex h-full min-h-0 flex-col"
      >
        <VersionTrail
          :items="crumbs"
          :resource="resource"
          :versions="versions"
          :environments="environments"
          :viewed-id="viewed.id"
          :environment-name="environmentName"
          @pick-version="pickVersion"
          @pick-environment="pickEnvironment"
          @add-version="(event) => emit('add-version', event)"
          @add-environment="(event) => emit('add-environment', event)"
        />
        <div class="grid min-h-0 flex-1">
          <Resizable
            :orientation="phone ? 'vertical' : 'horizontal'"
            aria-label="Version workspace"
          >
            <Resizable.Pane aria-label="Version settings">
              <div class="flex min-h-0 min-w-0 flex-1 flex-col">
                <VersionTabBar
                  v-model:tab="activeTab"
                  :tabs="tabs"
                  :viewed="viewed"
                  :history-expanded="historyExpanded"
                  :creating="creating"
                  @select="openHistory"
                />

                <Transition
                  mode="out-in"
                  enter-active-class="
                    data-[enter-from=end]:animate-content-enter-from-end
                    data-[enter-from=start]:animate-content-enter-from-start
                    not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
                  "
                >
                  <SettingsPanel
                    v-if="activeTab === 'main-settings' && !creating"
                    :data-enter-from="enterFrom ?? undefined"
                    :form="form"
                    :resource-name="resource.name"
                    :version-name="viewed.name"
                    :is-draft="editable"
                  />
                  <CreatingWire
                    v-else-if="activeTab === 'main-settings'"
                    :data-enter-from="enterFrom ?? undefined"
                    :version-name="viewed.name"
                  />
                  <section
                    v-else-if="hasPanel(activeTab, !!$slots[activeTab])"
                    :data-enter-from="enterFrom ?? undefined"
                    :key="activeTab"
                    :class="TAB_PANEL_CLASS"
                  >
                    <slot
                      :name="activeTab"
                      :label="tabLabel"
                      :readonly="!editable"
                    >
                      <VersionTabPanel
                        :tab="activeTab"
                        :lists="lists"
                        :readonly="!editable"
                        @item-submit="(event, item) => emit('item-submit', event, item)"
                        @item-remove="(event, item) => emit('item-remove', event, item)"
                      />
                    </slot>
                  </section>
                  <section
                    v-else
                    :data-enter-from="enterFrom ?? undefined"
                    :key="`external-${activeTab}`"
                    :class="TAB_PANEL_CLASS"
                  >
                    <VersionExternalTab
                      :label="tabLabel"
                      :href="`${resource.href}/${activeTab}`"
                    />
                  </section>
                </Transition>

                <VersionBar
                  :viewed="viewed"
                  :version="version"
                  :revert-diff="revertDiff"
                  :creating="creating"
                  :reverting="reverting"
                  :building="viewedState === 'building'"
                  :actions="barActions"
                  @action="runAction"
                />
              </div>
            </Resizable.Pane>
            <Resizable.Handle
              v-if="historyExpanded"
              aria-label="Resize the version history"
            />
            <Resizable.Pane
              v-model:basis="historyBasis"
              v-model:open="historyExpanded"
              collapsible
              :min="280"
              :max="560"
              aria-label="Version history"
              @keydown.esc="historyExpanded = false"
            >
              <VersionHistory
                v-model:open="historyExpanded"
                v-model:editing="editing"
                v-model:draft-text="draftText"
                :resource-name="resource.name"
                :resource-href="resource.href"
                :viewed-id="viewed.id"
                :version="version"
                :earlier="earlier"
                :description="description"
                @save="saveDescription"
                @open="openVersion"
              />
            </Resizable.Pane>
          </Resizable>
        </div>
      </div>
    </ConfigProvider>
    <VersionLeaveDialog :guard="leaveGuard" />
  </div>
</template>
```

## `sample.ts`

```ts
import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
import johnSmithAvatar from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
import ethanBrooksAvatar from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
import placeholderAvatar4 from '@aziontech/ui/assets/placeholder-avatar-4.jpg'
import priyaPatelAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
import samLeeAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
import rileyCarterAvatar from '@aziontech/ui/assets/placeholder-avatar-7.jpg'
import chrisTaylorAvatar from '@aziontech/ui/assets/placeholder-avatar-8.jpg'

import type {
  VersionDetailEnvironment,
  VersionDetailResource,
  VersionDetailRevertDiff,
  VersionDetailSettings,
  VersionDetailVersion
} from './detail-version.vue'
import { blankSetting, type CacheSetting } from './detail-version-cache'
import type { DeviceGroup, FunctionInstance, FunctionOption } from './detail-version-lists'

export const sampleNow = new Date(Date.UTC(2026, 10, 12, 16)).toISOString()

export const sampleResource: VersionDetailResource = {
  name: 'web-app',
  href: '/resources/1784552864'
}

export const sampleVersions: VersionDetailVersion[] = [
  {
    id: 'ADA8FMMR',
    name: 'ADA8FMMR',
    state: 'draft',
    comment: 'Cache static assets for 30 days',
    author: 'John Smith',
    authorAvatar: johnSmithAvatar,
    createdAt: '2026-11-09T22:00:00Z',
    createdOn: 'Nov 11, 2026'
  },
  {
    id: 'AEO25I38',
    name: 'AEO25I38',
    state: 'deployed',
    comment: 'Remove rule "Legacy load balancer"',
    author: 'Sam Lee',
    authorAvatar: samLeeAvatar,
    createdAt: '2026-11-09T12:00:00Z',
    createdOn: 'Nov 5, 2026'
  },
  {
    id: 'AG1VVDJP',
    name: 'AG1VVDJP',
    state: 'ready',
    comment: 'Enable image optimization',
    author: 'Priya Patel',
    authorAvatar: priyaPatelAvatar,
    createdAt: '2026-11-07T12:00:00Z',
    createdOn: 'Nov 5, 2026'
  },
  {
    id: 'AHFPL906',
    name: 'AHFPL906',
    state: 'ready',
    comment: 'Update function "ab-test" arguments',
    author: 'Chris Taylor',
    authorAvatar: chrisTaylorAvatar,
    createdAt: '2026-11-07T12:00:00Z',
    createdOn: 'Nov 5, 2026'
  },
  {
    id: 'AITJB4GN',
    name: 'AITJB4GN',
    state: 'ready',
    comment: 'Add variable "API_URL"',
    author: 'Riley Carter',
    authorAvatar: rileyCarterAvatar,
    createdAt: '2026-11-06T12:00:00Z',
    createdOn: 'Nov 5, 2026'
  },
  {
    id: 'AK7D0ZX4',
    name: 'AK7D0ZX4',
    state: 'ready',
    comment: 'Cache static assets for 30 days',
    author: 'Ethan Brooks',
    authorAvatar: ethanBrooksAvatar,
    createdAt: '2026-11-04T12:00:00Z',
    createdOn: 'Nov 5, 2026'
  },
  {
    id: 'ALL6QVDL',
    name: 'ALL6QVDL',
    state: 'ready',
    comment: 'Remove rule "Legacy load balancer"',
    author: 'Jordan Kim',
    authorAvatar: placeholderAvatar4,
    createdAt: '2026-11-03T12:00:00Z',
    createdOn: 'Nov 5, 2026'
  }
]

export const sampleSettings: VersionDetailSettings = {
  name: 'web-app',
  active: true,
  modules: {
    protocol_optimization: true,
    cache: true,
    device_detection: false,
    custom_code: true,
    image_optimization: false,
    load_balancing: false,
    web_socket_proxy: false
  }
}

export const sampleEarlierSettings: VersionDetailSettings = {
  ...sampleSettings,
  modules: { ...sampleSettings.modules, device_detection: true, load_balancing: true }
}

export const sampleRevertDiff: VersionDetailRevertDiff = {
  settings: [
    { setting: 'Device Detection', from: 'Off', to: 'On' },
    { setting: 'Load Balancing', from: 'Off', to: 'On' },
    { setting: 'Image Optimization', from: 'On', to: 'Off' }
  ],
  rulesAdded: 1,
  rulesRemoved: 0,
  rulesNote: 'The rule "Legacy load balancer" comes back.'
}

export const sampleEnvironments: VersionDetailEnvironment[] = [
  { name: 'Production', policy: 'Single', serves: 'AEO25I38' },
  { name: 'Preview', policy: 'Versioned', serves: 'AG1VVDJP' },
  { name: 'Staging', policy: 'Versioned', serves: '' }
]

export const sampleDeviceGroups: DeviceGroup[] = [
  {
    id: '3101',
    name: 'mobile',
    userAgent: '(Mobile|iP(hone|od)|Android|IEMobile)',
    author: 'Jane Doe',
    authorAvatar: janeDoeAvatar,
    modifiedAt: '2026-11-08T12:00:00Z'
  },
  {
    id: '3102',
    name: 'tablet',
    userAgent: '(iPad|Tablet|Kindle|Silk)',
    author: 'Alex Morgan',
    authorAvatar: placeholderAvatar4,
    modifiedAt: '2026-11-03T12:00:00Z'
  },
  {
    id: '3103',
    name: 'crawlers',
    userAgent: '(Googlebot|Bingbot|DuckDuckBot)',
    author: 'Sam Lee',
    authorAvatar: samLeeAvatar,
    modifiedAt: '2026-10-20T12:00:00Z'
  }
]

export const sampleFunctionOptions: FunctionOption[] = [
  {
    value: 'image-resizer',
    label: 'image-resizer',
    schema: {
      type: 'object',
      required: ['width'],
      properties: {
        width: {
          type: 'integer',
          title: 'Width',
          description: 'The width in pixels images are resized to.',
          minimum: 16,
          maximum: 4096
        },
        quality: {
          type: 'integer',
          title: 'Quality',
          description: 'JPEG and WebP quality, from 1 to 100.',
          minimum: 1,
          maximum: 100
        },
        format: {
          type: 'string',
          title: 'Format',
          description: 'The format served to browsers that accept it.',
          enum: ['webp', 'avif', 'jpeg']
        }
      }
    }
  },
  {
    value: 'maintenance-page',
    label: 'maintenance-page',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          title: 'Message',
          description: 'The text visitors read while the site is down.',
          maxLength: 120
        },
        retryAfter: {
          type: 'integer',
          title: 'Retry after in seconds',
          description: 'Sent in the Retry-After header.',
          minimum: 0
        }
      }
    }
  },
  { value: 'header-rewrite', label: 'header-rewrite', schema: null }
]

export const sampleFunctionInstances: FunctionInstance[] = [
  {
    id: '5201',
    name: 'product-images',
    functionId: 'image-resizer',
    args: { width: 640, quality: 80, format: 'webp' },
    active: true,
    author: 'Priya Patel',
    authorAvatar: priyaPatelAvatar,
    modifiedAt: '2026-11-10T07:00:00Z'
  },
  {
    id: '5202',
    name: 'security-headers',
    functionId: 'header-rewrite',
    args: { set: { 'strict-transport-security': 'max-age=31536000' } },
    active: true,
    author: 'John Smith',
    authorAvatar: johnSmithAvatar,
    modifiedAt: '2026-11-07T12:00:00Z'
  },
  {
    id: '5203',
    name: 'planned-maintenance',
    functionId: 'maintenance-page',
    args: { message: 'We are upgrading the store. Back soon.', retryAfter: 1800 },
    active: false,
    author: 'Alex Morgan',
    authorAvatar: placeholderAvatar4,
    modifiedAt: '2026-10-27T12:00:00Z'
  }
]

type SourceFile = { size: string; ext: string; modifiedAt: string; author: string }
type SourceFolder = { children: SourceTree }
export type SourceTreeEntry = SourceFile | SourceFolder
export interface SourceTree {
  [name: string]: SourceTreeEntry
}

export const isSourceFolder = (entry: SourceTreeEntry | undefined): entry is SourceFolder =>
  Boolean(entry && 'children' in entry)

export const sampleBucket = 'web-app-assets'
const file = (size: string, ext: string, author: string): SourceFile => ({
  size,
  ext,
  modifiedAt: '2026-11-12T14:02:38Z',
  author
})
export const sampleSourceTree: SourceTree = {
  'assets/': {
    children: {
      'index-4f2a91.js': file('182.4 KB', 'js', 'Jane Doe'),
      'index-8c03de.css': file('24.1 KB', 'css', 'Jane Doe'),
      'logo.svg': file('3.2 KB', 'svg', 'Sam Lee')
    }
  },
  'images/': {
    children: {
      'hero.webp': file('412.7 KB', 'webp', 'Sam Lee'),
      'og-card.png': file('96.3 KB', 'png', 'Sam Lee')
    }
  },
  '404.html': file('4.8 KB', 'html', 'Jane Doe'),
  'favicon.svg': file('1.2 KB', 'svg', 'Jane Doe'),
  'index.html': file('6.0 KB', 'html', 'Jane Doe'),
  'robots.txt': file('64 B', 'txt', 'Alex Morgan')
}

export const sampleCacheSettings: CacheSetting[] = [
  {
    ...blankSetting(),
    id: '7101',
    name: 'static-assets',
    browserBehavior: 'override',
    browserMaxAge: 604800,
    edgeMaxAge: 2592000,
    staleCache: true,
    tieredCache: true,
    queryStringBehavior: 'allowlist',
    queryStringFields: 'v, lang',
    author: 'Jane Doe',
    authorAvatar: janeDoeAvatar,
    modifiedAt: '2026-11-09T22:00:00Z'
  },
  {
    ...blankSetting(),
    id: '7102',
    name: 'product-pages',
    edgeMaxAge: 3600,
    deviceBehavior: 'allowlist',
    deviceGroups: ['mobile', 'tablet'],
    author: 'Priya Patel',
    authorAvatar: priyaPatelAvatar,
    modifiedAt: '2026-11-08T12:00:00Z'
  },
  {
    ...blankSetting(),
    id: '7103',
    name: 'api-bypass',
    browserBehavior: 'no-cache',
    edgeBehavior: 'honor',
    author: 'Sam Lee',
    authorAvatar: samLeeAvatar,
    modifiedAt: '2026-11-03T12:00:00Z'
  }
]
```

## `lib/version-actions.ts`

```ts
/** Where a version is in its life. */
export type VersionState =
  'draft' | 'building' | 'failed' | 'ready' | 'deploying' | 'deployed' | 'archived'

/** What a save from the version bar asks for. */
export type VersionSaveAction = 'save' | 'build' | 'deploy'

/** An action of the version bar. */
export type VersionActionId =
  | 'save'
  | 'save-and-build'
  | 'build-and-deploy'
  | 'cancel-build'
  | 'new-version'
  | 'deploy'
  | 'redeploy'
  | 'revert'
  | 'archive'
  | 'delete-version'

/** A save action of a draft, as the `actions` prop gives it. */
export interface VersionSaveOption {
  /** The action the save event carries. */
  value: VersionSaveAction
  /** The button or menu label. */
  label: string
}

/** One action the version bar offers. */
export interface VersionActionItem {
  /** The action. */
  value: VersionActionId
  /** The button or menu label. */
  label: string
  /** Glyph of the button or menu row, or an empty string. */
  icon: string
}

/** What decides the actions besides the state. */
export interface VersionActionOptions {
  /** The draft's save actions, primary first. */
  saveActions: VersionSaveOption[]
  /** Name of the ready version a revert puts back in place of the deployed one; left out, a ready version offers Deploy. */
  revertTo?: string
}

/** The actions of one state: the primary button and the menu beside it. */
export interface VersionActions {
  /** The primary action, or undefined when the state offers none. */
  primary?: VersionActionItem
  /** The other actions, in menu order. */
  menu: VersionActionItem[]
}

const SAVE_IDS: Record<VersionSaveAction, VersionActionId> = {
  save: 'save',
  build: 'save-and-build',
  deploy: 'build-and-deploy'
}

const SAVE_ICONS: Record<VersionSaveAction, string> = {
  save: '',
  build: '',
  deploy: 'az az-cloud-upload'
}

const item = (value: VersionActionId, label: string, icon = ''): VersionActionItem => ({
  value,
  label,
  icon
})

const NEW_VERSION = item('new-version', 'New version', 'az az-plus')
const ARCHIVE = item('archive', 'Archive', 'az az-archive')
const DELETE_VERSION = item('delete-version', 'Delete version', 'az az-trash')

export const saveActionOf = (id: VersionActionId): VersionSaveAction | undefined =>
  (Object.keys(SAVE_IDS) as VersionSaveAction[]).find((key) => SAVE_IDS[key] === id)

const draftActions = (options: VersionActionOptions): VersionActions => {
  const [first, ...rest] = options.saveActions.map((option) =>
    item(SAVE_IDS[option.value], option.label, SAVE_ICONS[option.value])
  )
  return { primary: first, menu: [...rest, DELETE_VERSION] }
}

const readyActions = (options: VersionActionOptions): VersionActions => ({
  primary: options.revertTo
    ? item('revert', `Revert to ${options.revertTo}`, 'az az-undo')
    : item('deploy', 'Deploy', 'az az-cloud-upload'),
  menu: [NEW_VERSION, ARCHIVE, DELETE_VERSION]
})

const FIXED: Partial<Record<VersionState, VersionActions>> = {
  building: { primary: item('cancel-build', 'Cancel build'), menu: [] },
  deploying: { menu: [] },
  deployed: { primary: item('redeploy', 'Redeploy', 'az az-refresh'), menu: [NEW_VERSION] },
  archived: { primary: NEW_VERSION, menu: [DELETE_VERSION] }
}

export function versionActions(state: VersionState, options: VersionActionOptions): VersionActions {
  if (state === 'draft' || state === 'failed') return draftActions(options)
  if (state === 'ready') return readyActions(options)
  return FIXED[state] ?? { menu: [] }
}

export const isEditableState = (state: VersionState) => state === 'draft' || state === 'failed'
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

## `detail-version-cache.ts`

```ts
/** One cache setting of the version. */
export type CacheSetting = {
  id: string
  name: string
  browserBehavior: string
  browserMaxAge: number
  edgeBehavior: string
  edgeMaxAge: number
  staleCache: boolean
  largeFileCache: boolean
  largeFileOffset: number
  tieredCache: boolean
  tieredTopology: string
  varyByMethod: string[]
  queryStringBehavior: string
  queryStringFields: string
  cookieBehavior: string
  cookieNames: string
  deviceBehavior: string
  deviceGroups: string[]
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  modifiedAt: string
}

/** The fields the drawer edits. */
export type CacheSettingForm = Omit<CacheSetting, 'id' | 'author' | 'authorAvatar' | 'modifiedAt'>

export const browserBehaviors = [
  { value: 'honor', label: 'Honor origin cache headers' },
  { value: 'override', label: 'Override cache settings' },
  { value: 'no-cache', label: 'No cache' }
]
export const edgeBehaviors = [
  { value: 'honor', label: 'Honor origin cache headers' },
  { value: 'override', label: 'Override cache settings' }
]
export const topologies = [
  { value: 'nearest-region', label: 'Nearest region' },
  { value: 'north-america', label: 'North America' },
  { value: 'europe', label: 'Europe' }
]
export const varyBehaviors = [
  { value: 'ignore', label: 'Ignore all, best cache rate' },
  { value: 'all', label: 'Vary by all' },
  { value: 'allowlist', label: 'Vary by some (allowlist)' },
  { value: 'denylist', label: 'Vary by all except some (denylist)' }
]
export const deviceBehaviors = [
  { value: 'ignore', label: 'Ignore all, best cache rate' },
  { value: 'allowlist', label: 'Vary by some device groups (allowlist)' }
]
export const methods = [
  { value: 'POST', label: 'POST' },
  { value: 'OPTIONS', label: 'OPTIONS' }
]
export const deviceGroupOptions = [
  { value: 'mobile', label: 'mobile' },
  { value: 'tablet', label: 'tablet' },
  { value: 'crawlers', label: 'crawlers' }
]

export const labelOf = (options: { value: string; label: string }[]) => (value: unknown) =>
  options.find((option) => option.value === value)?.label ?? String(value ?? '')
export const methodsLabel = (values: unknown[] | undefined) =>
  values?.length ? values.join(', ') : ''
export const deviceGroupsLabel = (values: unknown[] | undefined) =>
  values?.length ? values.join(', ') : ''

export const cacheSummary = (behavior: string, maxAge: number) => {
  if (behavior === 'honor') return 'Origin headers'
  if (behavior === 'no-cache') return 'No cache'
  if (maxAge % 86400 === 0) return `${maxAge / 86400} ${maxAge === 86400 ? 'day' : 'days'}`
  if (maxAge % 3600 === 0) return `${maxAge / 3600} ${maxAge === 3600 ? 'hour' : 'hours'}`
  return `${maxAge} seconds`
}

export const blankSetting = (): CacheSettingForm => ({
  name: '',
  browserBehavior: 'honor',
  browserMaxAge: 0,
  edgeBehavior: 'override',
  edgeMaxAge: 60,
  staleCache: false,
  largeFileCache: false,
  largeFileOffset: 1024,
  tieredCache: false,
  tieredTopology: 'nearest-region',
  varyByMethod: [],
  queryStringBehavior: 'ignore',
  queryStringFields: '',
  cookieBehavior: 'ignore',
  cookieNames: '',
  deviceBehavior: 'ignore',
  deviceGroups: []
})
```

## `detail-version-states.ts`

```ts
import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type {
  VersionDetailAction,
  VersionDetailState,
  VersionDetailTab,
  VersionDetailTabItem,
  VersionDetailVersion
} from './detail-version.vue'

/** How a version state reads as a tag. */
export interface VersionDetailStateTag {
  /** Tag label. */
  label: string
  /** Tag severity. */
  severity?: TagSeverity
  /** Tag variant. */
  variant?: TagVariant
  /** Tag glyph, or an empty string. */
  icon: string
  /** The state is still in progress. */
  loading?: boolean
}

const STATE_TAGS: Record<VersionDetailState, VersionDetailStateTag> = {
  draft: { label: 'Draft', severity: 'warning', icon: 'az az-file-pen' },
  building: { label: 'Building', severity: 'info', icon: '', loading: true },
  failed: { label: 'Build failed', severity: 'danger', icon: '' },
  ready: { label: 'Ready', severity: 'success', icon: '' },
  deploying: { label: 'Deploying', severity: 'info', icon: '', loading: true },
  deployed: { label: 'Deployed', variant: 'primary', icon: '' },
  archived: { label: 'Archived', severity: 'neutral', icon: 'az az-archive' }
}

export const CREATING_TAG: VersionDetailStateTag = {
  label: 'Creating',
  severity: 'neutral',
  icon: ''
}

export const tagFor = (entry: VersionDetailVersion): VersionDetailStateTag =>
  STATE_TAGS[entry.state]

export const VERSION_TABS: VersionDetailTabItem[] = [
  { value: 'main-settings', label: 'Settings' },
  { value: 'source', label: 'Source' },
  { value: 'device-groups', label: 'Device Groups' },
  { value: 'cache-settings', label: 'Cache Settings' },
  { value: 'functions-instances', label: 'Functions Instances' },
  { value: 'rules-engine', label: 'Rules Engine' }
]

const BUILT_IN_TABS: VersionDetailTab[] = [
  'source',
  'device-groups',
  'cache-settings',
  'functions-instances'
]

export const saveActions = (deploysOnBuild: boolean): VersionDetailAction[] => [
  deploysOnBuild
    ? { label: 'Build and deploy', value: 'deploy' }
    : { label: 'Save and build', value: 'build' },
  { label: 'Save', value: 'save' }
]

export const unknownVersion = (id: string): VersionDetailVersion => ({
  name: id,
  id,
  state: 'ready',
  comment: '',
  author: '',
  createdAt: ''
})

export const ADD_VERSION = '__create-version__'
export const ADD_ENVIRONMENT = '__create-environment__'

export const hasPanel = (tab: VersionDetailTab, slotted: boolean) =>
  slotted || BUILT_IN_TABS.includes(tab)

export const defaultTrail = (resource: { name: string; href: string }) => [
  { label: 'Resources', href: '/resources' },
  { label: resource.name, href: resource.href }
]
```

## `parts/creating-wire.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Skeleton from '@aziontech/ui/skeleton'

  export interface CreatingWireProps {
    /** Name of the version being copied. */
    versionName: string
  }

  defineProps<CreatingWireProps>()

  const wireSections = [
    { id: 'general', rows: ['62%', '48%'] },
    { id: 'modules', rows: ['54%', '66%', '44%'] }
  ]
</script>

<template>
  <section
    class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] transition-opacity duration-moderate-01 ease-productive-entrance data-processing:opacity-32 motion-reduce:transition-none"
  >
    <ScrollArea
      aria-label="Version settings"
      fade
    >
      <div
        role="status"
        aria-busy="true"
        class="layout-column-form layout-boundary flex min-w-0 flex-col"
        data-testid="version-detail-wire"
      >
        <span class="sr-only">Creating a new version from {{ versionName }}.</span>
        <div
          class="flex flex-col gap-(--spacing-xs)"
          aria-hidden="true"
        >
          <Skeleton
            width="8rem"
            height="1.25rem"
          />
          <Skeleton
            width="18rem"
            height="0.875rem"
          />
        </div>
        <div
          class="mt-(--layout-section-gap) flex flex-col gap-(--layout-section-gap)"
          aria-hidden="true"
        >
          <div
            v-for="section in wireSections"
            :key="section.id"
            class="flex flex-col gap-(--layout-group-gap)"
          >
            <Skeleton
              width="6rem"
              height="1rem"
            />
            <Card :padded="false">
              <template #default>
                <div class="flex flex-col divide-y divide-(--border-default)">
                  <div
                    v-for="(width, index) in section.rows"
                    :key="index"
                    class="flex items-center gap-(--spacing-md) p-(--spacing-md)"
                  >
                    <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
                      <Skeleton
                        width="7rem"
                        height="0.875rem"
                      />
                      <Skeleton
                        :width="width"
                        height="0.75rem"
                      />
                    </div>
                    <span class="flex shrink-0">
                      <Skeleton
                        width="2.25rem"
                        height="1.25rem"
                      />
                    </span>
                  </div>
                </div>
              </template>
            </Card>
          </div>
        </div>
      </div>
    </ScrollArea>
  </section>
</template>
```

## `parts/environment-switcher.vue`

```ts
<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { VersionDetailEnvironment } from '../detail-version.vue'
  import { ADD_ENVIRONMENT } from '../detail-version-states'

  export interface EnvironmentSwitcherProps {
    /** Every environment of the resource. */
    environments: VersionDetailEnvironment[]
    /** The environment the page is on. */
    environmentName: string
  }

  const props = defineProps<EnvironmentSwitcherProps>()

  const emit = defineEmits<{
    pick: [value: unknown]
    add: [event: MouseEvent | KeyboardEvent]
  }>()

  const environmentQuery = defineModel<string>('query', { required: true })

  const environmentMatches = computed(() => {
    const needle = environmentQuery.value.trim().toLowerCase()
    if (!needle) return props.environments
    return props.environments.filter((entry) => entry.name.toLowerCase().includes(needle))
  })
</script>

<template>
  <Select
    :model-value="environmentName"
    :display-value="(value) => String(value ?? '')"
    @update:model-value="(value) => emit('pick', value)"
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
          v-for="entry in environmentMatches"
          :key="entry.name"
          :value="entry.name"
        >
          {{ entry.name }}
          <template #tag>
            <Tag
              :label="entry.policy"
              severity="neutral"
              size="small"
            />
          </template>
        </Select.Item>
      </Select.Group>
      <template #footer>
        <Select.Item
          :value="ADD_ENVIRONMENT"
          class="w-full"
          @click="(event: MouseEvent) => emit('add', event)"
          @keydown.enter="(event: KeyboardEvent) => emit('add', event)"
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
</template>
```

## `parts/revert-diff.vue`

```ts
<script setup lang="ts">
  import type { VersionDetailRevertDiff } from '../detail-version.vue'

  export interface RevertDiffProps {
    /** What the revert changes. */
    revertDiff: VersionDetailRevertDiff
    /** Name of the deployed version the diff is against. */
    deployedName: string
  }

  defineProps<RevertDiffProps>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-md) pt-(--spacing-md)">
    <section
      aria-labelledby="revert-settings-title"
      class="flex min-w-0 flex-col gap-(--spacing-xs)"
    >
      <h3
        id="revert-settings-title"
        class="text-label-md text-(--text-default)"
      >
        What changes against {{ deployedName }}
      </h3>
      <ul
        class="flex min-w-0 flex-col divide-y divide-(--border-muted) rounded-(--shape-control) border border-(--border-default)"
      >
        <li
          v-for="change in revertDiff.settings"
          :key="change.setting"
          class="flex min-w-0 items-center justify-between gap-(--spacing-sm) px-(--spacing-sm) py-(--spacing-xs)"
        >
          <span class="truncate text-body-sm text-(--text-default)">{{ change.setting }}</span>
          <span class="sr-only">{{ `changes from ${change.from} to ${change.to}` }}</span>
          <span
            class="flex shrink-0 items-center gap-(--spacing-xs) text-body-sm"
            aria-hidden="true"
          >
            <span class="text-(--text-muted) line-through">{{ change.from }}</span>
            <i class="az az-arrow-right text-body-xs text-(--text-muted) rtl:-scale-x-100" />
            <span class="text-(--text-default)">{{ change.to }}</span>
          </span>
        </li>
      </ul>
    </section>
    <p class="text-body-sm text-(--text-default)">
      Rules: {{ revertDiff.rulesAdded }} added, {{ revertDiff.rulesRemoved }} removed.
      {{ revertDiff.rulesNote }}
    </p>
  </div>
</template>
```

## `parts/settings-panel.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'

  import type { VersionDetailSettings } from '../detail-version.vue'

  export interface SettingsPanelProps {
    /** Resource name, read in the fieldset legend. */
    resourceName: string
    /** Version name, read in the fieldset legend. */
    versionName: string
    /** Whether the version is an editable draft. */
    isDraft: boolean
  }

  defineProps<SettingsPanelProps>()

  const form = defineModel<VersionDetailSettings>('form', { required: true })

  const defaultModules = [
    {
      key: 'protocol_optimization',
      title: 'Protocol Optimization',
      description: 'Optimize protocols and manage dynamic content delivery.'
    },
    { key: 'cache', title: 'Cache', description: 'Customize advanced cache settings.' },
    {
      key: 'device_detection',
      title: 'Device Detection',
      description: 'Detect device types to configure responsive rules.'
    },
    {
      key: 'custom_code',
      title: 'Custom Code',
      description: 'Run your own code on every request.'
    },
    {
      key: 'image_optimization',
      title: 'Image Optimization',
      description: 'Enable dynamic image editing options.'
    },
    {
      key: 'load_balancing',
      title: 'Load Balancing',
      description:
        'Balance traffic to your origins ensuring reliability and network congestion control.'
    }
  ]
</script>

<template>
  <section
    class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] transition-opacity duration-moderate-01 ease-productive-entrance data-processing:opacity-32 motion-reduce:transition-none"
  >
    <ScrollArea
      aria-label="Version settings"
      fade
    >
      <div class="flex min-h-full flex-col">
        <fieldset
          :disabled="!isDraft"
          class="contents"
        >
          <legend class="sr-only">
            {{ resourceName }} {{ versionName }}{{ isDraft ? '' : ', read-only' }}
          </legend>
          <form
            class="flex min-h-full flex-col"
            aria-label="Main settings"
            novalidate
            @submit.prevent
          >
            <div
              class="layout-column-form layout-boundary flex min-w-0 flex-col"
            >
              <PageHeader
                title="Settings"
                description="Core configuration for this resource."
                size="small"
              />

              <fieldset class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0">
                <legend class="sr-only">Main settings</legend>

                <SettingsGroup
                  label="General"
                  hint="How this resource is identified across the console, and whether it is serving traffic."
                  anchor="general"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          title="Name"
                          required
                          description="A unique and descriptive name to identify the resource."
                        >
                          <Input
                            v-model="form.name"
                            required
                            size="large"
                            class="w-full"
                            aria-label="Name"
                          />
                        </SettingsRow>
                        <SettingsRow
                          title="Active"
                          description="When disabled, the resource stops serving traffic."
                          variant="compact"
                        >
                          <Switch
                            v-model="form.active"
                            aria-label="Active"
                          />
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>

                <SettingsGroup
                  label="Modules"
                  hint="The capabilities this resource runs with, each of which can be toggled here."
                  anchor="modules"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          v-for="mod in defaultModules"
                          :key="mod.key"
                          :title="mod.title"
                          :description="mod.description"
                          variant="compact"
                        >
                          <Switch
                            v-model="form.modules[mod.key]"
                            :aria-label="mod.title"
                          />
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>

                <SettingsGroup
                  label="Subscription modules"
                  hint="Paid add-ons that come with the Pro plan, not from this page."
                  anchor="subscription-modules"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          title="WebSocket Proxy"
                          description="Enhance real-time data exchange between your resource and backend services using the WebSocket protocol."
                          variant="compact"
                        >
                          <template #title>
                            WebSocket Proxy
                            <Tag
                              label="Upgrade to Pro"
                              variant="accent"
                              size="small"
                            />
                          </template>
                          <Tooltip content="Upgrade to Pro to activate this module.">
                            <Switch
                              v-model="form.modules.web_socket_proxy"
                              readonly
                              aria-label="WebSocket Proxy"
                            />
                          </Tooltip>
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>
              </fieldset>
            </div>
          </form>
        </fieldset>
      </div>
    </ScrollArea>
  </section>
</template>
```

## `parts/version-bar.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Spinner from '@aziontech/ui/spinner'
  import SplitButton from '@aziontech/ui/split-button'
  import Tag from '@aziontech/ui/tag'
  import { useBottomBarInset } from '@aziontech/ui/use-bottom-bar-inset'
  import { computed, ref } from 'vue'

  import type { VersionDetailRevertDiff, VersionDetailVersion } from '../detail-version.vue'
  import {
    isEditableState,
    type VersionActionId,
    type VersionActionItem,
    type VersionActions
  } from '../lib/version-actions'
  import RevertDiff from './revert-diff.vue'

  export interface VersionBarProps {
    /** The version the page is on. */
    viewed: VersionDetailVersion
    /** The version a revert replaces: the deployed one. */
    version: VersionDetailVersion
    /** What the revert changes. */
    revertDiff: VersionDetailRevertDiff
    /** A new version is being copied from the viewed one. */
    creating: boolean
    /** A revert to the viewed version is running. */
    reverting: boolean
    /** The actions of the viewed version's state. */
    actions: VersionActions
    /** The draft is building: the bar shows the run and Cancel build. */
    building: boolean
  }

  const props = defineProps<VersionBarProps>()

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, action: VersionActionId]
  }>()

  const confirmOpen = ref(false)
  const barEl = ref<HTMLElement | null>(null)
  useBottomBarInset(barEl)
  const busy = computed(
    () => props.creating || props.building || props.viewed.state === 'deploying'
  )
  const editable = computed(() => isEditableState(props.viewed.state))
  const primary = computed(() => props.actions.primary)
  const menu = computed(() =>
    props.actions.menu.map((entry) => ({
      label: entry.label,
      value: entry.value,
      icon: entry.icon
    }))
  )

  const BUSY_LABELS: Partial<Record<VersionDetailVersion['state'], string>> = {
    deploying: 'Deploying',
    deployed: 'Viewing a deployed version',
    ready: 'Viewing an earlier version',
    archived: 'Viewing an archived version',
    failed: 'Build failed'
  }

  const statusLabel = computed(() => {
    if (props.creating) return 'Creating new version…'
    if (props.building) return `Building ${props.viewed.name}…`
    if (props.reverting) return `Reverting to ${props.viewed.name}…`
    if (props.viewed.state === 'deploying') return `Deploying ${props.viewed.name}…`
    return BUSY_LABELS[props.viewed.state] ?? 'Draft'
  })
  const statusLine = computed(() => {
    if (props.creating) return `Copying ${props.viewed.name} into a new draft.`
    if (props.building) return 'The draft is read-only until the build ends.'
    if (props.viewed.state === 'failed')
      return 'The last build failed. Fix the draft, then build it again.'
    if (editable.value && primary.value?.value === 'build-and-deploy')
      return 'This version is open for editing. Every build deploys to the environments that use it.'
    if (editable.value)
      return 'This version is open for editing. Save and build makes it ready to deploy.'
    return props.viewed.comment
  })

  const run = (event: MouseEvent | KeyboardEvent, entry: VersionActionItem | undefined) => {
    if (!entry) return
    if (entry.value === 'revert') {
      confirmOpen.value = true
      return
    }
    emit('action', event, entry.value)
  }
  const runMenu = (event: MouseEvent | KeyboardEvent, value: string | undefined) =>
    run(
      event,
      props.actions.menu.find((entry) => entry.value === value)
    )
  const confirmRevert = (event: MouseEvent) => {
    confirmOpen.value = false
    emit('action', event, 'revert')
  }
</script>

<template>
  <footer
    ref="barEl"
    class="flex min-h-14 shrink-0 flex-col border-t border-(--border-default) bg-(--bg-surface)"
    data-testid="version-detail-bar"
  >
    <div
      class="layout-boundary-inline flex min-w-0 flex-1 flex-wrap items-center gap-(--spacing-sm) py-(--spacing-xs) sm:flex-nowrap"
    >
      <span
        v-if="busy || editable"
        class="hidden size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) md:flex"
        aria-hidden="true"
      >
        <span
          v-if="busy"
          class="flex size-4"
        >
          <Spinner class="w-full" />
        </span>
        <i
          v-else
          class="az az-file-pen text-body-sm text-(--text-default)"
        />
      </span>
      <div
        class="flex min-w-0 flex-[1_1_100%] flex-col sm:flex-1"
        role="status"
      >
        <div class="flex min-w-0 items-center gap-(--spacing-xs)">
          <span class="truncate text-body-sm text-(--text-default)">{{ statusLabel }}</span>
          <span
            v-if="!busy"
            class="hidden shrink-0 sm:inline-flex"
          >
            <Tag
              :label="editable ? 'Editable' : 'Read-only'"
              :severity="editable ? 'info' : 'neutral'"
              :icon="editable ? '' : 'az az-lock'"
              size="small"
            />
          </span>
        </div>
        <p
          class="hidden truncate text-body-xs text-(--text-muted) md:block"
          :title="statusLine"
        >
          {{ statusLine }}
        </p>
      </div>

      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <SplitButton
          v-if="primary && menu.length"
          :label="primary.label"
          :icon="primary.icon"
          :variant="editable || primary.value === 'revert' ? 'primary' : 'outline'"
          size="medium"
          :items="menu"
          :loading="creating || reverting"
          data-testid="version-detail-bar__actions"
          @click="(event: MouseEvent) => run(event, primary)"
          @item-click="(event, entry) => runMenu(event, entry.value)"
        />
        <Button
          v-else-if="primary"
          :label="primary.label"
          :icon="primary.icon"
          :variant="building ? 'outline' : 'primary'"
          size="medium"
          :loading="creating || reverting"
          data-testid="version-detail-bar__actions"
          @click="(event: MouseEvent) => run(event, primary)"
        />
        <ConfirmDialog
          v-model:open="confirmOpen"
          :title="`Revert to ${viewed.name}?`"
          :description="`Reverting deploys ${viewed.name} to Production in place of ${version.name}. ${version.name} stays in the version history, so you can redeploy it later.`"
          :confirm-label="`Revert to ${viewed.name}`"
          variant="primary"
          size="medium"
          @confirm="confirmRevert"
        >
          <RevertDiff
            :revert-diff="revertDiff"
            :deployed-name="version.name"
          />
        </ConfirmDialog>
      </div>
    </div>
  </footer>
</template>
```

## `parts/version-history.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import Textarea from '@aziontech/ui/textarea'
  import Timeline from '@aziontech/ui/timeline'
  import { ref } from 'vue'

  import type { VersionDetailVersion } from '../detail-version.vue'
  import { tagFor } from '../detail-version-states'
  import { isEditableState } from '../lib/version-actions'

  export interface VersionHistoryProps {
    /** Resource name. */
    resourceName: string
    /** Link of the resource page; a version link is its `/versions/<id>`. */
    resourceHref: string
    /** Id of the version the page is on. */
    viewedId: string
    /** The current version the history starts on. */
    version: VersionDetailVersion
    /** The built versions older than the current one, newest first. */
    earlier: VersionDetailVersion[]
    /** The current version description. */
    description: string
  }

  defineProps<VersionHistoryProps>()

  const emit = defineEmits<{
    save: [event: MouseEvent]
    open: [event: MouseEvent, versionId: string]
  }>()

  const historyExpanded = defineModel<boolean>('open', { required: true })
  const editing = defineModel<boolean>('editing', { required: true })
  const draftText = defineModel<string>('draftText', { required: true })

  const shown = ref(5)
</script>

<template>
  <aside
    :inert="!historyExpanded"
    aria-labelledby="version-history-title"
    class="flex min-h-0 min-w-0 flex-1 flex-col bg-(--bg-surface)"
    data-testid="version-detail-history"
  >
    <header
      class="flex min-h-14 shrink-0 items-center justify-between gap-(--spacing-xs) border-b border-(--border-default) py-(--spacing-xs) ps-(--spacing-lg) pe-(--spacing-sm)"
    >
      <h2
        id="version-history-title"
        class="truncate text-label-lg text-(--text-default)"
      >
        Version history
      </h2>
      <IconButton
        icon="az az-x"
        variant="ghost"
        size="small"
        aria-label="Close version history"
        @click="historyExpanded = false"
      />
    </header>
    <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-(--spacing-lg)">
      <Timeline
        size="small"
        time-format="relative"
        aria-label="Versions"
      >
        <Timeline.Item
          :title="version.name"
          :actor="version.author"
          :time="version.createdAt"
          :description="editing ? '' : description || 'No description'"
        >
          <template #marker>
            <Avatar
              :src="version.authorAvatar"
              :alt="version.author"
              :label="version.author"
              size="small"
            />
          </template>
          <div class="flex flex-col gap-(--spacing-sm) pt-(--spacing-2xs)">
            <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <StatusIndicator
                :label="tagFor(version).label"
                :severity="tagFor(version).severity"
                :loading="tagFor(version).loading"
              />
              <Tag
                label="Current version"
                severity="neutral"
                size="small"
              />
              <span
                v-if="isEditableState(version.state) && !editing"
                class="ms-auto shrink-0"
              >
                <IconButton
                  icon="az az-pencil"
                  variant="ghost"
                  size="small"
                  aria-label="Edit version info"
                  @click="
                    () => {
                      draftText = description
                      editing = true
                    }
                  "
                />
              </span>
            </div>
            <div
              v-if="isEditableState(version.state) && editing"
              class="flex flex-col gap-(--spacing-sm)"
            >
              <Field>
                <Field.Label>Description</Field.Label>
                <Textarea
                  v-model="draftText"
                  placeholder="What changed in this version?"
                />
                <Field.Description
                  >Shows in the version list and on the deployment.</Field.Description
                >
              </Field>
              <div class="flex justify-end gap-(--spacing-xs)">
                <Button
                  label="Cancel"
                  variant="outline"
                  size="small"
                  @click="editing = false"
                />
                <Button
                  label="Save"
                  variant="primary"
                  size="small"
                  @click="(event: MouseEvent) => emit('save', event)"
                />
              </div>
            </div>
          </div>
        </Timeline.Item>

        <Timeline.Item
          v-if="isEditableState(version.state)"
          title="No changes yet"
          description="Each change you save shows up here."
        />

        <Timeline.Item
          v-for="entry in earlier.slice(0, shown)"
          :key="entry.id"
          :title="entry.name"
          :actor="entry.author"
          :time="entry.createdAt"
          :description="entry.comment"
        >
          <template #marker>
            <Avatar
              :src="entry.authorAvatar"
              :alt="entry.author"
              :label="entry.author"
              size="small"
            />
          </template>
          <template #title>
            <Link
              :href="`${resourceHref}/versions/${entry.id}`"
              :label="entry.name"
              :aria-current="entry.id === viewedId ? 'page' : undefined"
              inline
              @click="(event: MouseEvent) => emit('open', event, entry.id)"
            />
          </template>
          <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs) pt-(--spacing-2xs)">
            <StatusIndicator
              :label="tagFor(entry).label"
              :severity="tagFor(entry).severity"
              :loading="tagFor(entry).loading"
            />
            <Tag
              v-if="entry.id === viewedId"
              label="Viewing"
              severity="info"
              size="small"
            />
          </div>
        </Timeline.Item>
      </Timeline>

      <div
        v-if="earlier.length > shown"
        class="pt-(--spacing-sm)"
      >
        <Button
          label="Show older"
          variant="ghost"
          size="small"
          @click="shown += 5"
        />
      </div>
    </div>
  </aside>
</template>
```

## `parts/version-leave-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'

  export interface VersionLeaveDialogProps {
    /** The leave guard of the draft's settings. */
    guard: Pick<
      UseUnsavedChangesReturn<unknown>,
      'dialogProps' | 'labels' | 'savable' | 'keepEditing' | 'discardAndLeave' | 'saveAndLeave'
    >
  }

  defineProps<VersionLeaveDialogProps>()
</script>

<template>
  <ConfirmDialog
    v-bind="guard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        :disabled="guard.dialogProps.value.loading"
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="outline"
        size="medium"
        :disabled="guard.dialogProps.value.loading"
        @click="guard.discardAndLeave"
      />
      <Button
        v-if="guard.savable.value"
        :label="guard.labels.value.save"
        variant="primary"
        size="medium"
        :loading="guard.dialogProps.value.loading"
        @click="guard.saveAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
```

## `parts/version-switcher.vue`

```ts
<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import type { VersionDetailEnvironment, VersionDetailVersion } from '../detail-version.vue'
  import { ADD_VERSION, tagFor } from '../detail-version-states'

  export interface VersionSwitcherProps {
    /** Every version, newest first. */
    versions: VersionDetailVersion[]
    /** The environments; each version names the ones it is live in. */
    environments: VersionDetailEnvironment[]
    /** Id of the version the page is on. */
    viewedId: string
  }

  const props = defineProps<VersionSwitcherProps>()

  const emit = defineEmits<{
    pick: [value: unknown]
    add: [event: MouseEvent | KeyboardEvent]
  }>()

  const query = defineModel<string>('query', { required: true })

  const matches = computed(() =>
    props.versions.filter((entry) =>
      entry.name.toLowerCase().includes(query.value.trim().toLowerCase())
    )
  )
  const servedIn = (id: string) =>
    props.environments.filter((entry) => entry.serves === id).map((entry) => entry.name)
</script>

<template>
  <Select
    :model-value="viewedId"
    @update:model-value="(value) => emit('pick', value)"
    :display-value="(id) => versions.find((entry) => entry.id === id)?.name ?? String(id ?? '')"
    @update:open="
      (open) => {
        if (!open) query = ''
      }
    "
  >
    <Select.Trigger aria-label="Switch version" />
    <Select.Content :no-match="`No versions match “${query}”.`">
      <template #search>
        <Input
          v-model="query"
          size="small"
          placeholder="Search versions"
          aria-label="Search versions"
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
        v-if="matches.length"
        label="Versions"
      >
        <Select.Item
          v-for="entry in matches"
          :key="entry.id"
          :value="entry.id"
        >
          {{ entry.name }}
          <span
            v-if="servedIn(entry.id).length"
            class="text-body-xs text-(--text-muted)"
            >Live in {{ servedIn(entry.id).join(', ') }}</span
          >
          <template #tag>
            <StatusIndicator
              :label="tagFor(entry).label"
              :severity="tagFor(entry).severity"
              :loading="tagFor(entry).loading"
            />
          </template>
        </Select.Item>
      </Select.Group>
      <template #footer>
        <Select.Item
          :value="ADD_VERSION"
          class="w-full"
          @click="(event: MouseEvent) => emit('add', event)"
          @keydown.enter="(event: KeyboardEvent) => emit('add', event)"
        >
          <span class="flex items-center gap-(--spacing-xs)">
            <i
              class="az az-circle-plus"
              aria-hidden="true"
            />
            New version
          </span>
        </Select.Item>
      </template>
    </Select.Content>
  </Select>
</template>
```

## `parts/version-tab-bar.vue`

```ts
<script setup lang="ts">
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PageTabs from '@aziontech/ui/page-tabs'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tabs from '@aziontech/ui/tabs'
  import { computed } from 'vue'

  import type {
    VersionDetailTab,
    VersionDetailTabItem,
    VersionDetailVersion
  } from '../detail-version.vue'
  import { CREATING_TAG, tagFor } from '../detail-version-states'
  import { isEditableState } from '../lib/version-actions'

  export interface VersionTabBarProps {
    /** The tabs, in order. */
    tabs: VersionDetailTabItem[]
    /** The version the page is on. */
    viewed: VersionDetailVersion
    /** Whether Version history is open. */
    historyExpanded: boolean
    /** A new version is being copied from the viewed one. */
    creating?: boolean
  }

  const props = withDefaults(defineProps<VersionTabBarProps>(), { creating: false })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const activeTab = defineModel<VersionDetailTab>('tab', { required: true })

  const isDraft = computed(() => isEditableState(props.viewed.state))
  const tag = computed(() => (props.creating ? CREATING_TAG : tagFor(props.viewed)))
</script>

<template>
  <PageTabs v-model="activeTab">
    <Tabs.Trigger
      v-for="tab in tabs"
      :key="tab.value"
      :value="tab.value"
      :label="tab.label"
    />
    <template #actions>
      <span
        v-if="!isDraft && !creating && viewed.createdOn"
        class="hidden text-body-sm text-(--text-muted) md:inline"
      >
        Created {{ viewed.createdOn }}
      </span>
      <StatusIndicator
        :label="tag.label"
        :severity="tag.severity"
        :loading="tag.loading"
      />
      <DropdownMenu
        side="bottom"
        align="end"
        @select="(event, value) => emit('select', event, value)"
      >
        <DropdownMenu.Trigger>
          <IconButton
            icon="az az-ellipsis"
            variant="outline"
            size="small"
            aria-label="Version actions"
          />
        </DropdownMenu.Trigger>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            v-if="isDraft"
            value="edit"
            label="Edit version info"
          >
            <template #leading>
              <i
                class="az az-pencil"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            value="history"
            :label="historyExpanded ? 'Hide version history' : 'Show version history'"
          >
            <template #leading>
              <i
                class="az az-history"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu>
    </template>
  </PageTabs>
</template>
```

## `composables/use-phone-width.ts`

```ts
import { onMounted, onScopeDispose, readonly, type Ref, ref } from 'vue'

export function usePhoneWidth(): Readonly<Ref<boolean>> {
  const phone = ref(false)
  let media: MediaQueryList | null = null
  const onChange = () => {
    phone.value = Boolean(media?.matches)
  }
  onMounted(() => {
    media = globalThis.matchMedia?.('(max-width: 767px)') ?? null
    onChange()
    media?.addEventListener('change', onChange)
  })
  onScopeDispose(() => media?.removeEventListener('change', onChange))
  return readonly(phone)
}
```

## `detail-version-lists.ts`

```ts
import type { SchemaFormSchema } from '@aziontech/ui/schema-form'
import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'

import type { CacheSetting } from './detail-version-cache'

/** One device group of the version. */
export interface DeviceGroup {
  /** Record id; empty on a group the drawer adds. */
  id: string
  /** Group name, lowercase letters, numbers and hyphens. */
  name: string
  /** Regular expression matched against the User-Agent. */
  userAgent: string
  /** Who changed it last. */
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  /** When it changed last, as an ISO 8601 string. */
  modifiedAt: string
}

/** A function the instances drawer can pick. */
export interface FunctionOption {
  /** Function id. */
  value: string
  /** Function name. */
  label: string
  /** The JSON schema of its arguments, or null to edit them as JSON. */
  schema: SchemaFormSchema | null
}

/** One functions instance of the version. */
export interface FunctionInstance {
  /** Record id; empty on an instance the drawer adds. */
  id: string
  /** Instance name the rules refer to. */
  name: string
  /** Id of the function it runs. */
  functionId: string
  /** The arguments the function reads as event.args. */
  args: Record<string, unknown>
  /** Whether the instance runs. */
  active: boolean
  /** Who changed it last. */
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  /** When it changed last, as an ISO 8601 string. */
  modifiedAt: string
}

/** The data and request state of one list tab. */
export interface VersionDetailListState<T> {
  /** The records; left out, the sample records render (never while loading). */
  records?: T[]
  /** The records are loading: the table draws skeleton rows. */
  loading?: boolean
  /** A submit or remove is running: the drawer buttons load. */
  saving?: boolean
  /** Why the last submit or remove failed; the drawer stays open and shows it. */
  error?: string
}

/** The list tabs the page renders when their slot is left out. */
export interface VersionDetailLists {
  /** The Device Groups tab. */
  deviceGroups?: VersionDetailListState<DeviceGroup>
  /** The Cache Settings tab. */
  cacheSettings?: VersionDetailListState<CacheSetting>
  /** The Functions Instances tab, with the functions its drawer picks from. */
  functionInstances?: VersionDetailListState<FunctionInstance> & { functions?: FunctionOption[] }
}

/** The payload of `item-submit` and `item-remove`. */
export type VersionDetailItem =
  | { list: 'device-groups'; record: DeviceGroup }
  | { list: 'cache-settings'; record: CacheSetting }
  | { list: 'functions-instances'; record: FunctionInstance }

/** The props every list tab takes. */
export interface RecordListProps<T> extends VersionDetailListState<T> {
  /** The version is not an editable draft: no add action and a read-only drawer. */
  readonly?: boolean
}

export function filterProperties(
  columns: { accessorKey?: string; header?: unknown }[],
  rows: Record<string, unknown>[]
): FilteringProperty[] {
  return columns.flatMap((column) => {
    const key = column.accessorKey
    if (!key || typeof column.header !== 'string') return []
    if (key === 'modifiedAt') return [{ key, label: column.header, type: 'date' as const }]
    const raw = rows.map((row) => row[key]).filter((value) => value !== undefined)
    if (raw.some((value) => typeof value === 'boolean')) return []
    const values = [...new Set(raw.map(String))].filter(Boolean)
    const options =
      values.length > 1 && values.length <= 8
        ? values.sort((a, b) => a.localeCompare(b)).map((value) => ({ value }))
        : undefined
    return [{ key, label: column.header, ...(options ? { options } : {}) }]
  })
}

export function isFiltered(query: PropertyFilterQuery): boolean {
  return (
    query.tokens.length > 0 || (query.groups ?? []).some((group) => group.tokens.length > 0)
  )
}

export const emptyFilter = (): PropertyFilterQuery => ({ tokens: [], operation: 'and' })
```

## `parts/version-trail.vue`

```ts
<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { ref } from 'vue'

  import type {
    VersionDetailCrumb,
    VersionDetailEnvironment,
    VersionDetailResource,
    VersionDetailVersion
  } from '../detail-version.vue'
  import EnvironmentSwitcher from './environment-switcher.vue'
  import VersionSwitcher from './version-switcher.vue'

  export interface VersionTrailProps {
    /** The crumbs before the switchers. */
    items: VersionDetailCrumb[]
    /** The resource, for the phone Back link to its Versions tab. */
    resource: VersionDetailResource
    /** Every version the version crumb lists. */
    versions: VersionDetailVersion[]
    /** The environments; when set, an environment crumb comes before the version. */
    environments: VersionDetailEnvironment[]
    /** Id of the viewed version. */
    viewedId: string
    /** Name of the picked environment. */
    environmentName: string
  }

  defineProps<VersionTrailProps>()

  const emit = defineEmits<{
    'pick-version': [value: unknown]
    'pick-environment': [value: unknown]
    'add-version': [event: MouseEvent | KeyboardEvent]
    'add-environment': [event: MouseEvent | KeyboardEvent]
  }>()

  const query = ref('')
  const environmentQuery = ref('')
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="items">
    <EnvironmentSwitcher
      v-if="environments.length"
      v-model:query="environmentQuery"
      variant="ghost"
      size="small"
      :environments="environments"
      :environment-name="environmentName"
      @pick="(value) => emit('pick-environment', value)"
      @add="(event) => emit('add-environment', event)"
    />
    <VersionSwitcher
      v-model:query="query"
      variant="ghost"
      size="small"
      :versions="versions"
      :environments="environments"
      :viewed-id="viewedId"
      @pick="(value) => emit('pick-version', value)"
      @add="(event) => emit('add-version', event)"
    />
  </ConsoleLayout.Breadcrumb>
  <nav
    aria-label="Breadcrumb"
    class="flex min-w-0 items-center gap-(--spacing-xs) border-b border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-xs) md:hidden"
  >
    <Tooltip :content="`Back to ${resource.name} versions`">
      <IconButton
        icon="az az-arrow-left"
        variant="ghost"
        size="medium"
        :href="`${resource.href}?tab=versions`"
        :aria-label="`Back to ${resource.name} versions`"
      />
    </Tooltip>
    <div
      v-if="environments.length"
      class="min-w-0 flex-1"
    >
      <EnvironmentSwitcher
        v-model:query="environmentQuery"
        class="w-full"
        :environments="environments"
        :environment-name="environmentName"
        @pick="(value) => emit('pick-environment', value)"
        @add="(event) => emit('add-environment', event)"
      />
    </div>
    <div class="min-w-0 flex-1">
      <VersionSwitcher
        v-model:query="query"
        class="w-full"
        :versions="versions"
        :environments="environments"
        :viewed-id="viewedId"
        @pick="(value) => emit('pick-version', value)"
        @add="(event) => emit('add-version', event)"
      />
    </div>
  </nav>
</template>
```

## `parts/version-tab-panel.vue`

```ts
<script setup lang="ts">
  import type { VersionDetailTab } from '../detail-version.vue'
  import type { VersionDetailItem, VersionDetailLists } from '../detail-version-lists'
  import CacheSettingsTab from './cache-settings-tab.vue'
  import DeviceGroupsTab from './device-groups-tab.vue'
  import FunctionsInstancesTab from './functions-instances-tab.vue'
  import SourceFiles from './source-files.vue'

  export interface VersionTabPanelProps {
    /** The open tab. */
    tab: VersionDetailTab
    /** The data and request state of each list tab. */
    lists: VersionDetailLists
    /** The version is not an editable draft, or it is building. */
    readonly: boolean
  }

  defineProps<VersionTabPanelProps>()

  const emit = defineEmits<{
    'item-submit': [event: Event, item: VersionDetailItem]
    'item-remove': [event: MouseEvent, item: VersionDetailItem]
  }>()
</script>

<template>
  <SourceFiles v-if="tab === 'source'" />
  <DeviceGroupsTab
    v-else-if="tab === 'device-groups'"
    v-bind="lists.deviceGroups"
    :readonly="readonly"
    @submit="(event, record) => emit('item-submit', event, { list: 'device-groups', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'device-groups', record })"
  />
  <CacheSettingsTab
    v-else-if="tab === 'cache-settings'"
    v-bind="lists.cacheSettings"
    :readonly="readonly"
    @submit="(event, record) => emit('item-submit', event, { list: 'cache-settings', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'cache-settings', record })"
  />
  <FunctionsInstancesTab
    v-else-if="tab === 'functions-instances'"
    v-bind="lists.functionInstances"
    :readonly="readonly"
    @submit="(event, record) => emit('item-submit', event, { list: 'functions-instances', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'functions-instances', record })"
  />
</template>
```

## `parts/record-drawer.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { ref, watch } from 'vue'

  import VersionLeaveDialog from './version-leave-dialog.vue'

  export interface RecordDrawerProps {
    /** The drawer title, Add or Edit and the record kind. */
    title: string
    /** One sentence under the title. */
    description: string
    /** The label of the submit button. */
    submitLabel: string
    /** The label of the remove button; empty hides it. */
    removeLabel?: string
    /** Why the last submit or remove failed, shown above the fields. */
    error?: string
    /** A submit or remove is running. */
    saving?: boolean
    /** The record is only read: the fields are disabled and there is no submit. */
    readonly?: boolean
    /** The fields as edited; while the drawer is open and they differ from how it opened, closing it or leaving the page asks first. */
    draft?: unknown
  }

  const props = withDefaults(defineProps<RecordDrawerProps>(), {
    removeLabel: '',
    error: '',
    saving: false,
    readonly: false,
    draft: undefined
  })

  const emit = defineEmits<{
    submit: [event: Event]
    remove: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The settings groups of the record. */
    default(): unknown
  }>()

  const drawerOpen = defineModel<boolean>('open', { required: true })

  const leaveGuard = useLeaveGuard(() => props.draft, {
    enabled: () => drawerOpen.value && !props.readonly && !props.saving
  })

  watch(
    drawerOpen,
    (isOpen) => {
      if (isOpen) leaveGuard.commit()
    },
    { immediate: true }
  )

  const requestOpen = async (next: boolean) => {
    if (next) drawerOpen.value = true
    else if (await leaveGuard.confirmLeave()) drawerOpen.value = false
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: () => props.submitLabel,
    group: 'Drawer',
    element: formEl,
    when: () => drawerOpen.value && !props.readonly,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="drawerOpen"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="(event: Event) => !readonly && !saving && emit('submit', event)"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <DrawerDescription>
              {{ description }}
            </DrawerDescription>
          </div>
        </PanelHeader>
        <PanelBody>
          <Alert
            v-if="error"
            class="mb-(--layout-group-gap)"
            severity="danger"
            size="small"
            :label="error"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="readonly"
          >
            <legend class="sr-only">{{ title }}</legend>
            <slot />
          </fieldset>
        </PanelBody>
        <PanelFooter>
          <div class="flex w-full justify-end gap-(--spacing-xs)">
            <Button
              v-if="removeLabel && !readonly"
              key="remove"
              type="button"
              class="me-auto"
              :label="removeLabel"
              variant="danger"
              size="medium"
              :disabled="saving"
              @click="(event: MouseEvent) => emit('remove', event)"
            />
            <Button
              type="button"
              :label="readonly ? 'Close' : 'Cancel'"
              variant="outline"
              size="medium"
              @click="requestOpen(false)"
            />
            <Button
              v-if="!readonly"
              key="submit"
              type="submit"
              variant="primary"
              size="medium"
              :loading="saving"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ submitLabel }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <VersionLeaveDialog :guard="leaveGuard" />
</template>
```

## `parts/device-groups-tab.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Textarea from '@aziontech/ui/textarea'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import { useRecordList } from '../composables/use-record-list'
  import {
    type DeviceGroup,
    emptyFilter,
    filterProperties,
    isFiltered,
    type RecordListProps
  } from '../detail-version-lists'
  import { sampleDeviceGroups } from '../sample'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  const props = withDefaults(defineProps<RecordListProps<DeviceGroup>>(), {
    records: undefined,
    loading: false,
    saving: false,
    error: '',
    readonly: false
  })

  const emit = defineEmits<{
    submit: [event: Event, record: DeviceGroup]
    remove: [event: MouseEvent, record: DeviceGroup]
  }>()

  const groupColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false, sortable: true },
    { accessorKey: 'userAgent', header: 'User-Agent match', grow: 2 },
    { accessorKey: 'modifiedAt', header: 'Last modified', minWidth: 160 }
  ]
  const {
    records: groups,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent
  } = useRecordList(props, () => sampleDeviceGroups)

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const form = reactive({ name: '', userAgent: '' })
  const errors = reactive({ name: '', userAgent: '' })
  const drawerTitle = computed(() => {
    if (!editingId.value) return 'Add device group'
    return props.readonly ? 'Device group' : 'Edit device group'
  })

  const openGroup = (group?: DeviceGroup) => {
    form.name = group?.name ?? ''
    form.userAgent = group?.userAgent ?? ''
    errors.name = ''
    errors.userAgent = ''
    openRecord(group)
  }

  watch(
    () => form.name,
    () => (errors.name = '')
  )
  watch(
    () => form.userAgent,
    () => (errors.userAgent = '')
  )

  const validate = () => {
    const name = form.name.trim()
    if (!name) errors.name = 'Enter a name for the device group.'
    else if (!/^[a-z0-9-]+$/.test(name))
      errors.name = 'Use lowercase letters, numbers and hyphens only.'
    errors.userAgent = form.userAgent.trim() ? '' : 'Enter a regular expression.'
    return !errors.name && !errors.userAgent
  }

  const submit = (event: Event) => {
    if (!validate()) return
    emit('submit', event, {
      id: editingId.value,
      author: editing.value?.author ?? '',
      authorAvatar: editing.value?.authorAvatar ?? '',
      modifiedAt: editing.value?.modifiedAt ?? '',
      name: form.name.trim(),
      userAgent: form.userAgent.trim()
    })
    void sent()
  }
  const remove = (event: MouseEvent) => {
    if (!editing.value) return
    emit('remove', event, editing.value)
    void sent()
  }
  const properties = computed(() =>
    filterProperties(groupColumns, groups.value as unknown as Record<string, unknown>[])
  )
  const filtered = computed(() => isFiltered(query.value))
  const matchingGroups = computed(() =>
    groups.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        groupColumns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingGroups.value.length === 0)
</script>

<template>
  <ScrollArea
    aria-label="Version settings"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary flex min-w-0 flex-1 flex-col"
      >
        <ListTabHeader
          title="Device Groups"
          description="Group requests by their User-Agent, then vary cache and rules by group."
          :action-label="readonly ? '' : 'Add device group'"
          action-icon="az az-plus"
          @action="openGroup()"
        />

        <section
          :data-empty="empty || undefined"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
        >
          <ListControls
            v-model:query="query"
            filter-label="Filter device groups"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-device-groups.csv"
          />
          <Card
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingGroups"
                :columns="groupColumns"
                row-key="id"
                sortable
                :bordered="false"
                :loading="loading"
                aria-label="Device groups"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    clickable
                    @click="openGroup(row)"
                  />
                </template>
                <template #cell-userAgent="{ value }">
                  <span class="truncate text-label-code-sm text-(--text-muted)">{{ value }}</span>
                </template>
                <template #cell-modifiedAt="{ row }">
                  <ModifiedBy
                    :author="row.author"
                    :author-avatar="row.authorAvatar"
                    :modified-at="row.modifiedAt"
                  />
                </template>
                <template #empty>
                  <TableEmpty
                    :filtered="filtered"
                    no-match="No matching device groups"
                    empty-title="No device groups yet"
                    icon="az az-mobile"
                    :empty-action-label="readonly ? '' : 'Add device group'"
                    @clear="query = emptyFilter()"
                    @add="openGroup()"
                  />
                </template>
                <template #pagination>
                  <DataTablePagination :page-size="10" />
                </template>
              </DataTable>
            </template>
          </Card>
        </section>
      </div>

      <RecordDrawer
        v-model:open="drawerOpen"
        :draft="form"
        :title="drawerTitle"
        description="Requests whose User-Agent matches the expression belong to the group."
        :submit-label="editingId ? 'Save' : 'Add'"
        :remove-label="editingId ? 'Remove' : ''"
        :error="error"
        :saving="saving"
        :readonly="readonly"
        @submit="submit"
        @remove="remove"
      >
        <SettingsGroup
          label="General"
          hint="Names the group in the rules that reference it, so renaming it means revisiting those rules."
        >
          <Field :invalid="!!errors.name">
            <Field.Label>Name</Field.Label>
            <Input
              v-model="form.name"
              size="large"
              class="w-full"
              placeholder="mobile"
              autocomplete="off"
              monospace
              :spellcheck="false"
            />
            <Field.Description>Lowercase letters, numbers and hyphens.</Field.Description>
            <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          </Field>
        </SettingsGroup>
        <SettingsGroup
          label="Match to User-Agent"
          hint="Every request whose User-Agent header matches this expression belongs to the group."
        >
          <Field :invalid="!!errors.userAgent">
            <Field.Label>Regular expression</Field.Label>
            <Textarea
              v-model="form.userAgent"
              class="w-full"
              placeholder="(Mobile|iP(hone|od)|Android)"
              monospace
              :spellcheck="false"
            />
            <Field.Description>
              Matched against the full header value, so anchor the pattern when you need one.
            </Field.Description>
            <Field.Error v-if="errors.userAgent">{{ errors.userAgent }}</Field.Error>
          </Field>
        </SettingsGroup>
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
```

## `parts/cache-settings-tab.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import { useRecordList } from '../composables/use-record-list'
  import { blankSetting, type CacheSetting, cacheSummary } from '../detail-version-cache'
  import {
    emptyFilter,
    filterProperties,
    isFiltered,
    type RecordListProps
  } from '../detail-version-lists'
  import { sampleCacheSettings } from '../sample'
  import CacheBrowserGroup from './cache-browser-group.vue'
  import CacheEdgeGroup from './cache-edge-group.vue'
  import CacheGeneralGroup from './cache-general-group.vue'
  import CacheKeyGroup from './cache-key-group.vue'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  const props = withDefaults(defineProps<RecordListProps<CacheSetting>>(), {
    records: undefined,
    loading: false,
    saving: false,
    error: '',
    readonly: false
  })

  const emit = defineEmits<{
    submit: [event: Event, record: CacheSetting]
    remove: [event: MouseEvent, record: CacheSetting]
  }>()

  const cacheColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false, sortable: true },
    { accessorKey: 'browserCache', header: 'Browser cache', minWidth: 140 },
    { accessorKey: 'edgeCache', header: 'Edge cache', minWidth: 140 },
    { accessorKey: 'tieredCache', header: 'Tiered cache', minWidth: 120 },
    { accessorKey: 'modifiedAt', header: 'Last modified', minWidth: 160 }
  ]
  const {
    records: cacheSettings,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent
  } = useRecordList(props, () => sampleCacheSettings)
  const rows = computed(() =>
    cacheSettings.value.map((setting) => ({
      ...setting,
      browserCache: cacheSummary(setting.browserBehavior, setting.browserMaxAge),
      edgeCache: cacheSummary(setting.edgeBehavior, setting.edgeMaxAge)
    }))
  )

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const form = reactive(blankSetting())
  const errors = reactive({ name: '' })
  const drawerTitle = computed(() => {
    if (!editingId.value) return 'Add cache settings'
    return props.readonly ? 'Cache settings' : 'Edit cache settings'
  })

  const openSetting = (setting?: CacheSetting) => {
    const source = cacheSettings.value.find((entry) => entry.id === setting?.id) ?? blankSetting()
    Object.assign(form, blankSetting(), {
      ...source,
      varyByMethod: [...source.varyByMethod],
      deviceGroups: [...source.deviceGroups]
    })
    errors.name = ''
    openRecord(setting)
  }

  watch(
    () => form.name,
    () => (errors.name = '')
  )

  const submit = (event: Event) => {
    errors.name = form.name.trim() ? '' : 'Enter a name for this cache setting.'
    if (errors.name) return
    emit('submit', event, {
      ...form,
      varyByMethod: [...form.varyByMethod],
      deviceGroups: [...form.deviceGroups],
      id: editingId.value,
      author: editing.value?.author ?? '',
      authorAvatar: editing.value?.authorAvatar ?? '',
      modifiedAt: editing.value?.modifiedAt ?? '',
      name: form.name.trim()
    })
    void sent()
  }
  const remove = (event: MouseEvent) => {
    if (!editing.value) return
    emit('remove', event, editing.value)
    void sent()
  }
  const properties = computed(() =>
    filterProperties(cacheColumns, rows.value as unknown as Record<string, unknown>[])
  )
  const filtered = computed(() => isFiltered(query.value))
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        cacheColumns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingRows.value.length === 0)
</script>

<template>
  <ScrollArea
    aria-label="Version settings"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary flex min-w-0 flex-1 flex-col"
      >
        <ListTabHeader
          title="Cache Settings"
          description="How responses are cached at the edge and in browsers. A rule picks one with the Set cache policy behavior."
          :action-label="readonly ? '' : 'Add cache settings'"
          action-icon="az az-plus"
          @action="openSetting()"
        />

        <section
          :data-empty="empty || undefined"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
        >
          <ListControls
            v-model:query="query"
            filter-label="Filter cache settings"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-cache-settings.csv"
          />
          <Card
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingRows"
                :columns="cacheColumns"
                row-key="id"
                sortable
                :bordered="false"
                :loading="loading"
                aria-label="Cache settings"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    clickable
                    @click="openSetting(row)"
                  />
                </template>
                <template #cell-tieredCache="{ value }">
                  <StatusIndicator
                    :label="value ? 'Enabled' : 'Disabled'"
                    :severity="value ? 'success' : 'neutral'"
                  />
                </template>
                <template #cell-modifiedAt="{ row }">
                  <ModifiedBy
                    :author="row.author"
                    :author-avatar="row.authorAvatar"
                    :modified-at="row.modifiedAt"
                  />
                </template>
                <template #empty>
                  <TableEmpty
                    :filtered="filtered"
                    no-match="No matching cache settings"
                    empty-title="No cache settings yet"
                    icon="az az-database"
                    :empty-action-label="readonly ? '' : 'Add cache settings'"
                    @clear="query = emptyFilter()"
                    @add="openSetting()"
                  />
                </template>
                <template #pagination>
                  <DataTablePagination :page-size="10" />
                </template>
              </DataTable>
            </template>
          </Card>
        </section>
      </div>

      <RecordDrawer
        v-model:open="drawerOpen"
        :draft="form"
        :title="drawerTitle"
        description="How long browsers and the edge keep a response, and what makes two requests two cached objects."
        :submit-label="editingId ? 'Save' : 'Add'"
        :remove-label="editingId ? 'Remove' : ''"
        :error="error"
        :saving="saving"
        :readonly="readonly"
        @submit="submit"
        @remove="remove"
      >
        <CacheGeneralGroup
          :form="form"
          :name-error="errors.name"
        />
        <CacheBrowserGroup :form="form" />
        <CacheEdgeGroup :form="form" />
        <CacheKeyGroup :form="form" />
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
```

## `parts/functions-instances-tab.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CodeEditor from '@aziontech/ui/code-editor'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import SchemaForm from '@aziontech/ui/schema-form'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import { useRecordList } from '../composables/use-record-list'
  import {
    emptyFilter,
    filterProperties,
    type FunctionInstance,
    type FunctionOption,
    isFiltered,
    type RecordListProps
  } from '../detail-version-lists'
  import { sampleFunctionInstances, sampleFunctionOptions } from '../sample'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  export interface FunctionsInstancesTabProps extends RecordListProps<FunctionInstance> {
    /** The functions the drawer picks from; left out, the sample functions render. */
    functions?: FunctionOption[]
  }

  const props = withDefaults(defineProps<FunctionsInstancesTabProps>(), {
    records: undefined,
    functions: undefined,
    loading: false,
    saving: false,
    error: '',
    readonly: false
  })

  const emit = defineEmits<{
    submit: [event: Event, record: FunctionInstance]
    remove: [event: MouseEvent, record: FunctionInstance]
  }>()

  const CREATE_FUNCTION = '__create-function__'
  const functionOptions = computed(() => props.functions ?? sampleFunctionOptions)
  const functionLabel = (value: unknown) =>
    functionOptions.value.find((option) => option.value === value)?.label ?? ''

  const instanceColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false, sortable: true },
    { accessorKey: 'functionId', header: 'Function', minWidth: 160 },
    { accessorKey: 'args', header: 'Arguments', grow: 2 },
    { accessorKey: 'active', header: 'Status', minWidth: 104 },
    { accessorKey: 'modifiedAt', header: 'Last modified', minWidth: 160 }
  ]
  const {
    records: instances,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent
  } = useRecordList(props, () => sampleFunctionInstances)

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const functionSelectOpen = ref(false)
  const form = reactive({
    name: '',
    functionId: '',
    args: {} as Record<string, unknown>,
    argsJson: '{}'
  })
  const errors = reactive({ name: '', functionId: '', args: '' })
  const drawerTitle = computed(() => {
    if (!editingId.value) return 'Add function instance'
    return props.readonly ? 'Function instance' : 'Edit function instance'
  })
  const selectedSchema = computed(
    () => functionOptions.value.find((option) => option.value === form.functionId)?.schema ?? null
  )

  const openInstance = (instance?: FunctionInstance) => {
    form.name = instance?.name ?? ''
    form.functionId = instance?.functionId ?? ''
    form.args = { ...(instance?.args ?? {}) }
    form.argsJson = JSON.stringify(instance?.args ?? {}, null, 2)
    Object.assign(errors, { name: '', functionId: '', args: '' })
    openRecord(instance)
  }

  const onFunction = (value: string) => {
    if (value === CREATE_FUNCTION) {
      functionSelectOpen.value = false
      toast.info('Create function', {
        description: 'The function editor opens, then brings you back here with it selected.'
      })
      return
    }
    form.functionId = value
    form.args = {}
    form.argsJson = '{}'
    errors.functionId = ''
  }

  watch(
    () => form.name,
    () => (errors.name = '')
  )
  watch(
    () => form.argsJson,
    () => (errors.args = '')
  )

  const parsedArgs = () => {
    if (selectedSchema.value) return form.args
    try {
      return JSON.parse(form.argsJson || '{}') as Record<string, unknown>
    } catch {
      return null
    }
  }

  const validate = () => {
    errors.name = form.name.trim() ? '' : 'Enter a name for the instance.'
    errors.functionId = form.functionId ? '' : 'Select a function.'
    errors.args = parsedArgs() ? '' : 'Write the arguments as a JSON object.'
    return !errors.name && !errors.functionId && !errors.args
  }

  const submit = (event: Event) => {
    if (!validate()) return
    emit('submit', event, {
      id: editingId.value,
      active: editing.value?.active ?? true,
      author: editing.value?.author ?? '',
      authorAvatar: editing.value?.authorAvatar ?? '',
      modifiedAt: editing.value?.modifiedAt ?? '',
      name: form.name.trim(),
      functionId: form.functionId,
      args: parsedArgs() ?? {}
    })
    void sent()
  }
  const remove = (event: MouseEvent) => {
    if (!editing.value) return
    emit('remove', event, editing.value)
    void sent()
  }
  const properties = computed(() =>
    filterProperties(instanceColumns, instances.value as unknown as Record<string, unknown>[])
  )
  const filtered = computed(() => isFiltered(query.value))
  const matchingInstances = computed(() =>
    instances.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        instanceColumns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingInstances.value.length === 0)
</script>

<template>
  <ScrollArea
    aria-label="Version settings"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary flex min-w-0 flex-1 flex-col"
      >
        <ListTabHeader
          title="Functions Instances"
          description="Functions instantiated on this resource with their own arguments. A rule runs an instance."
          :action-label="readonly ? '' : 'Add function instance'"
          action-icon="az az-plus"
          @action="openInstance()"
        />

        <section
          :data-empty="empty || undefined"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
        >
          <ListControls
            v-model:query="query"
            filter-label="Filter functions instances"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-functions-instances.csv"
          />
          <Card
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingInstances"
                :columns="instanceColumns"
                row-key="id"
                sortable
                :bordered="false"
                :loading="loading"
                aria-label="Functions instances"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    clickable
                    @click="openInstance(row)"
                  />
                </template>
                <template #cell-functionId="{ value }">
                  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                    <Tooltip content="JavaScript">
                      <i
                        class="az-color az-javascript shrink-0 text-body-lg"
                        role="img"
                        aria-label="JavaScript"
                      />
                    </Tooltip>
                    <TableCellLink
                      :label="value"
                      :href="`/functions/${value}`"
                    />
                  </div>
                </template>
                <template #cell-args="{ value }">
                  <span class="truncate text-label-code-sm text-(--text-muted)">{{
                    JSON.stringify(value)
                  }}</span>
                </template>
                <template #cell-active="{ value }">
                  <StatusIndicator
                    :label="value ? 'Active' : 'Inactive'"
                    :severity="value ? 'success' : 'neutral'"
                  />
                </template>
                <template #cell-modifiedAt="{ row }">
                  <ModifiedBy
                    :author="row.author"
                    :author-avatar="row.authorAvatar"
                    :modified-at="row.modifiedAt"
                  />
                </template>
                <template #empty>
                  <TableEmpty
                    :filtered="filtered"
                    no-match="No matching functions instances"
                    empty-title="No functions instances yet"
                    icon="az az-functions"
                    :empty-action-label="readonly ? '' : 'Add function instance'"
                    @clear="query = emptyFilter()"
                    @add="openInstance()"
                  />
                </template>
                <template #pagination>
                  <DataTablePagination :page-size="10" />
                </template>
              </DataTable>
            </template>
          </Card>
        </section>
      </div>

      <RecordDrawer
        v-model:open="drawerOpen"
        :draft="form"
        :title="drawerTitle"
        description="Pick a function and the arguments it runs with on this resource."
        :submit-label="editingId ? 'Save' : 'Add'"
        :remove-label="editingId ? 'Remove' : ''"
        :error="error"
        :saving="saving"
        :readonly="readonly"
        @submit="submit"
        @remove="remove"
      >
        <SettingsGroup
          label="General"
          hint="A function can run more than once with different arguments; the name tells the instances apart in the rules."
        >
          <Field :invalid="!!errors.name">
            <Field.Label>Name</Field.Label>
            <Input
              v-model="form.name"
              size="large"
              class="w-full"
              placeholder="product-images"
              autocomplete="off"
            />
            <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          </Field>
        </SettingsGroup>
        <SettingsGroup
          label="Function"
          hint="Select an existing function and set the arguments it runs with."
        >
          <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
            <Field :invalid="!!errors.functionId">
              <Field.Label>Function</Field.Label>
              <Select
                v-model:open="functionSelectOpen"
                :model-value="form.functionId"
                size="large"
                class="w-full"
                placeholder="Select a function"
                :invalid="!!errors.functionId"
                :display-value="functionLabel"
                @update:model-value="onFunction"
              >
                <Select.Trigger />
                <Select.Content>
                  <Select.Item
                    v-for="option in functionOptions"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </Select.Item>
                  <template #footer>
                    <Select.Item
                      :value="CREATE_FUNCTION"
                      class="w-full"
                    >
                      <span class="flex items-center gap-(--spacing-xs)">
                        <i
                          class="az az-circle-plus"
                          aria-hidden="true"
                        />
                        Create function
                      </span>
                    </Select.Item>
                  </template>
                </Select.Content>
              </Select>
              <Field.Description>
                Only functions written for this resource are listed.
              </Field.Description>
              <Field.Error v-if="errors.functionId">{{ errors.functionId }}</Field.Error>
            </Field>

            <SchemaForm
              v-if="selectedSchema"
              v-model="form.args"
              :schema="selectedSchema"
            />
            <Field
              v-else-if="form.functionId"
              :invalid="!!errors.args"
            >
              <Field.Label>Arguments</Field.Label>
              <CodeEditor
                v-model="form.argsJson"
                language="json"
                path="function-instance.args.json"
                height="12rem"
                :invalid="!!errors.args"
                aria-label="Arguments"
              />
              <Field.Description>
                A JSON object, read in the function as event.args.
              </Field.Description>
              <Field.Error v-if="errors.args">{{ errors.args }}</Field.Error>
            </Field>
          </div>
        </SettingsGroup>
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
```

## `parts/source-files.vue`

```ts
<script setup lang="ts">
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { toast } from '@aziontech/ui/toast'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { emptyFilter, filterProperties, isFiltered } from '../detail-version-lists'
  import {
    isSourceFolder as isFolder,
    sampleBucket as bucket,
    sampleSourceTree as tree,
    type SourceTree
  } from '../sample'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'

  type FileRow = {
    id: string
    name: string
    kind: 'folder' | 'file' | 'parent'
    icon: string
    size: string
    modifiedAt: string
    author: string
  }

  const GLYPHS: Record<string, string> = {
    js: 'az az-code',
    css: 'az az-palette',
    html: 'az az-code',
    svg: 'az az-image',
    webp: 'az az-image',
    png: 'az az-image',
    txt: 'az az-file'
  }

  const fileColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false, grow: 3 },
    { accessorKey: 'size', header: 'Size', minWidth: 80 },
    { accessorKey: 'modifiedAt', header: 'Last modified', minWidth: 160 }
  ]

  const folderPath = ref<string[]>([])
  const currentFolder = computed<SourceTree>(() => {
    let node: SourceTree = tree
    for (const segment of folderPath.value) {
      const next = node[segment]
      if (!isFolder(next)) return {}
      node = next.children
    }
    return node
  })
  const rows = computed<FileRow[]>(() => {
    const entries = Object.entries(currentFolder.value).sort(([a], [b]) => a.localeCompare(b))
    const folders = entries
      .filter(([, entry]) => isFolder(entry))
      .map(([name]): FileRow => ({
        id: name,
        name,
        kind: 'folder',
        icon: 'az az-folder',
        size: '-',
        modifiedAt: '',
        author: ''
      }))
    const files = entries.flatMap(([name, entry]): FileRow[] =>
      isFolder(entry)
        ? []
        : [
            {
              id: name,
              name,
              kind: 'file',
              icon: GLYPHS[entry.ext] ?? 'az az-file',
              size: entry.size,
              modifiedAt: entry.modifiedAt,
              author: entry.author
            }
          ]
    )
    const parent: FileRow[] = folderPath.value.length
      ? [
          {
            id: '..',
            name: '..',
            kind: 'parent',
            icon: 'az az-folder-open',
            size: '-',
            modifiedAt: '',
            author: ''
          }
        ]
      : []
    return [...parent, ...folders, ...files]
  })
  const openRow = (row: FileRow) => {
    if (row.kind === 'parent') folderPath.value = folderPath.value.slice(0, -1)
    if (row.kind === 'folder') folderPath.value = [...folderPath.value, row.name]
  }
  const pathCrumbs = computed(() => [
    { label: bucket, href: '0' },
    ...folderPath.value.map((segment, index) => ({ label: segment, href: String(index + 1) }))
  ])
  const onCrumb = (event: MouseEvent, href: string) => {
    event.preventDefault()
    folderPath.value = folderPath.value.slice(0, Number(href))
  }

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const upload = () =>
    toast.info('Upload files', {
      description: `Files you upload land in ${bucket} and ship with the next build of this version.`
    })
  const properties = computed(() =>
    filterProperties(fileColumns, rows.value as unknown as Record<string, unknown>[])
  )
  const filtered = computed(() => isFiltered(query.value))
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        fileColumns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <ScrollArea
    aria-label="Version settings"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary flex min-w-0 flex-col"
      >
        <ListTabHeader
          title="Source"
          :description="`Files this version serves, stored in the ${bucket} bucket.`"
          action-label="Upload files"
          action-icon="az az-upload"
          @action="upload"
        />

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <ListControls
            v-model:query="query"
            filter-label="Filter in folder"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-source.csv"
            :storage-href="`/object-storage/${bucket}`"
          />
          <Breadcrumb
            :items="pathCrumbs"
            class="w-full"
            @navigate="onCrumb"
          />
          <Card :padded="false">
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingRows"
                :columns="fileColumns"
                row-key="id"
                :bordered="false"
                aria-label="Source files"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    :icon="row.icon"
                    :description="row.kind === 'parent' ? 'Parent folder' : ''"
                    :clickable="row.kind !== 'file'"
                    @click="openRow(row)"
                  />
                </template>
                <template #cell-size="{ value }">
                  <span class="text-body-sm text-(--text-muted)">{{ value }}</span>
                </template>
                <template #cell-modifiedAt="{ row }">
                  <TableCellTime
                    v-if="row.modifiedAt"
                    :value="row.modifiedAt"
                    :author="row.author"
                  />
                </template>
                <template #empty>
                  <EmptyState
                    key="empty-state-1"
                    v-if="filtered"
                    size="medium"
                    icon="az az-filter-off"
                    title="No matching source files"
                    description="Nothing matches these filters."
                  >
                    <template #actions>
                      <Button
                        label="Clear filters"
                        variant="outline"
                        size="small"
                        @click="query = emptyFilter()"
                      />
                    </template>
                  </EmptyState>
                  <EmptyState
                    key="empty-state-2"
                    v-else
                    size="medium"
                    icon="az az-object-storage"
                    title="No source files yet"
                    :description="`${bucket} is empty. Build this version to publish its files here, or upload them directly.`"
                  >
                    <template #actions>
                      <Button
                        label="Upload files"
                        variant="outline"
                        size="medium"
                        icon="az az-upload"
                        @click="upload"
                      />
                      <Button
                        label="Open bucket"
                        variant="ghost"
                        size="medium"
                        :href="`/object-storage/${bucket}`"
                      />
                    </template>
                  </EmptyState>
                </template>
                <template #pagination>
                  <DataTablePagination :page-size="10" />
                </template>
              </DataTable>
            </template>
          </Card>
        </section>
      </div>
    </div>
  </ScrollArea>
</template>
```

## `composables/use-record-list.ts`

```ts
import {
  computed,
  type ComputedRef,
  nextTick,
  readonly,
  type Ref,
  ref,
  watch,
  type WritableComputedRef
} from 'vue'

import type { RecordListProps } from '../detail-version-lists'

export interface UseRecordListReturn<T> {
  /** The records the table shows: the prop, or the sample when it is left out. */
  records: ComputedRef<T[]>
  /** Whether the record drawer is open. */
  drawerOpen: WritableComputedRef<boolean>
  /** Id of the record in the drawer; empty while adding. */
  editingId: Readonly<Ref<string>>
  /** The record in the drawer, if it is not a new one. */
  editing: ComputedRef<T | undefined>
  /** Opens the drawer on a record, or on a new one. */
  openRecord: (record?: T) => void
  /** Call after a submit or remove: closes the drawer once the request ends without an error. */
  sent: () => Promise<void>
}

export function useRecordList<T extends { id: string }>(
  props: RecordListProps<T>,
  sample: () => T[]
): UseRecordListReturn<T> {
  const records = computed(() => props.records ?? (props.loading ? [] : sample()))
  const open = ref(false)
  const editingId = ref('')
  const pending = ref(false)

  const drawerOpen = computed({
    get: () => open.value,
    set: (next: boolean) => {
      open.value = next
      if (!next) pending.value = false
    }
  })
  const settle = () => {
    pending.value = false
    if (!props.error) open.value = false
  }
  watch(
    () => props.saving,
    (saving, was) => {
      if (was && !saving && pending.value) settle()
    }
  )

  const openRecord = (record?: T) => {
    editingId.value = record?.id ?? ''
    open.value = true
  }
  const sent = async () => {
    pending.value = true
    await nextTick()
    if (!props.saving) settle()
  }
  const editing = computed(() => records.value.find((record) => record.id === editingId.value))

  return { records, drawerOpen, editingId: readonly(editingId), editing, openRecord, sent }
}
```

## `composables/use-version-settings.ts`

```ts
import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
import { reactive, type Ref, watch } from 'vue'

import type { VersionDetailSettings } from '../detail-version.vue'

const copy = (settings: VersionDetailSettings): VersionDetailSettings => ({
  ...settings,
  modules: { ...settings.modules }
})
const same = (a: VersionDetailSettings, b: VersionDetailSettings) =>
  JSON.stringify(a) === JSON.stringify(b)

export interface UseVersionSettingsOptions {
  /** The `settings` model the form edits. */
  model: Ref<VersionDetailSettings>
  /** The last saved settings, the leave guard's baseline; undefined commits on save. */
  saved: () => VersionDetailSettings | undefined
  /** Id of the viewed version; a switch takes a new baseline. */
  viewedId: () => string
  /** Whether the settings can be edited, so leaving asks first. */
  editable: () => boolean
}

export interface UseVersionSettingsReturn {
  /** The form the Settings tab edits; every edit updates the model. */
  form: VersionDetailSettings
  /** The leave guard over the form, its baseline the last saved settings. */
  leaveGuard: UseLeaveGuardReturn<VersionDetailSettings>
  /** A copy of the form for the save event; without saved settings it also commits them. */
  snapshot: () => VersionDetailSettings
}

export function useVersionSettings(options: UseVersionSettingsOptions): UseVersionSettingsReturn {
  const form = reactive<VersionDetailSettings>(copy(options.model.value))
  const leaveGuard = useLeaveGuard(() => copy(form), {
    enabled: options.editable,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  watch(
    options.model,
    (next) => {
      if (!same(next, form)) Object.assign(form, copy(next))
    },
    { deep: true }
  )
  watch(
    form,
    () => {
      if (!same(form, options.model.value)) options.model.value = copy(form)
    },
    { deep: true }
  )
  watch(
    [options.saved, options.viewedId],
    ([saved]) => leaveGuard.commit(copy(saved ?? options.model.value)),
    { immediate: true, deep: true }
  )

  const snapshot = () => {
    if (!options.saved()) leaveGuard.commit(copy(form))
    return copy(form)
  }

  return { form, leaveGuard, snapshot }
}
```

## `parts/version-external-tab.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  export interface VersionExternalTabProps {
    /** The tab label. */
    label: string
    /** Link of the tab's own page. */
    href: string
  }

  defineProps<VersionExternalTabProps>()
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

## `composables/use-version-navigation.ts`

```ts
import type { Ref } from 'vue'

import type { VersionDetailEnvironment } from '../detail-version.vue'
import { ADD_ENVIRONMENT, ADD_VERSION } from '../detail-version-states'

export interface UseVersionNavigationOptions {
  /** Id of the viewed version. */
  viewedId: () => string
  /** The environments of the trail. */
  environments: () => VersionDetailEnvironment[]
  /** The `version-id` model. */
  versionId: Ref<string>
  /** The `environment` model. */
  environment: Ref<string>
  /** Asks before a dirty draft is left; resolves true to go on. */
  confirmLeave: () => Promise<boolean>
  /** Emits `open-version`. */
  onOpen: (event: Event, versionId: string) => void
  /** Emits `version-change`. */
  onChange: (event: Event, versionId: string) => void
}

export interface UseVersionNavigationReturn {
  /** Opens a version from a history link or an option; the app owns it once it prevents the event. */
  openVersion: (event: Event, next: string) => Promise<void>
  /** Opens the version picked in the switcher. */
  pickVersion: (value: unknown) => void
  /** Moves to the environment picked and to the version live there. */
  pickEnvironment: (value: unknown) => void
}

const newTab = (event: Event) =>
  event instanceof MouseEvent && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)

export function useVersionNavigation(
  options: UseVersionNavigationOptions
): UseVersionNavigationReturn {
  const changeVersion = async (next: string) => {
    if (next === options.viewedId() || !(await options.confirmLeave())) return
    const event = new CustomEvent('version-change', { cancelable: true, detail: next })
    options.onChange(event, next)
    if (!event.defaultPrevented) options.versionId.value = next
  }

  const openVersion = async (event: Event, next: string) => {
    if (newTab(event)) return
    if (next === options.viewedId()) return event.preventDefault()
    options.onOpen(event, next)
    if (event.defaultPrevented) return
    event.preventDefault()
    await changeVersion(next)
  }

  const pickVersion = (value: unknown) => {
    if (value === ADD_VERSION || value === undefined || value === null) return
    void openVersion(new CustomEvent('open-version', { cancelable: true }), String(value))
  }

  const pickEnvironment = (value: unknown) => {
    if (value === ADD_ENVIRONMENT || value === undefined || value === null) return
    options.environment.value = String(value)
    const served = options.environments().find((entry) => entry.name === value)?.serves
    if (served) void changeVersion(served)
  }

  return { openVersion, pickVersion, pickEnvironment }
}
```

## `composables/use-version-description.ts`

```ts
import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
import { readonly, type Ref, ref, watch } from 'vue'

export interface UseVersionDescriptionOptions {
  /** The comment of the version the history opens on. */
  comment: () => string
  /** The `history-open` model. */
  historyOpen: Ref<boolean>
  /** The text in the description editor, owned by the page for its `v-model`. */
  draftText: Ref<string>
  /** Whether the description editor is open, owned by the page for its `v-model`. */
  editing: Ref<boolean>
  /** Emits `save-description`. */
  onSave: (event: MouseEvent, description: string) => void
}

export interface UseVersionDescriptionReturn {
  /** The description as last saved. */
  description: Readonly<Ref<string>>
  /** Opens the history from the tab bar menu, on the editor when `value` is `edit`. */
  openHistory: (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => void
  /** Saves the edited description and closes the editor. */
  saveDescription: (event: MouseEvent) => void
}

export function useVersionDescription(
  options: UseVersionDescriptionOptions
): UseVersionDescriptionReturn {
  const description = ref('')
  const { draftText, editing } = options

  watch(
    options.comment,
    (next) => {
      description.value = next
    },
    { immediate: true }
  )

  const openHistory = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'history' && options.historyOpen.value) {
      options.historyOpen.value = false
      return
    }
    editing.value = value === 'edit'
    if (editing.value) draftText.value = description.value
    options.historyOpen.value = true
  }
  const saveDescription = (event: MouseEvent) => {
    description.value = draftText.value.trim()
    editing.value = false
    options.onSave(event, description.value)
  }

  return {
    description: readonly(description),
    openHistory,
    saveDescription
  }
}
```

## `composables/use-version-tabs.ts`

```ts
import { type EnterFrom, useEnterFrom } from '@aziontech/ui/use-enter-from'
import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import type { VersionDetailTab, VersionDetailTabItem } from '../detail-version.vue'
import { VERSION_TABS } from '../detail-version-states'

export interface UseVersionTabsReturn {
  /** The workspace tabs: the page's own, or the default set. */
  tabs: ComputedRef<VersionDetailTabItem[]>
  /** The label of the active tab. */
  label: ComputedRef<string>
  /** The edge the content of the active tab enters from. */
  enterFrom: Readonly<Ref<EnterFrom | null>>
}

export function useVersionTabs(
  custom: MaybeRefOrGetter<VersionDetailTabItem[] | undefined>,
  active: MaybeRefOrGetter<VersionDetailTab>
): UseVersionTabsReturn {
  const tabs = computed(() => toValue(custom) ?? VERSION_TABS)
  const label = computed(() => tabs.value.find((tab) => tab.value === toValue(active))?.label ?? '')
  const { enterFrom } = useEnterFrom(() => tabs.value.map((tab) => tab.value), active)
  return { tabs, label, enterFrom }
}
```

## `parts/list-controls.vue`

```ts
<script setup lang="ts">
  import type { TableExposed } from '@aziontech/ui/data-table'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'

  export interface ListControlsProps {
    /** The placeholder and accessible name of the filter. */
    filterLabel: string
    /** The properties the filter offers. */
    properties: FilteringProperty[]
    /** The table the Download CSV button exports; null until it mounts. */
    table: TableExposed | null
    /** The file name of the CSV export. */
    csvFilename: string
    /** When set, the row ends on an Open in Object Storage link to this address. */
    storageHref?: string
  }

  withDefaults(defineProps<ListControlsProps>(), { storageHref: '' })

  const query = defineModel<PropertyFilterQuery>('query', { required: true })
</script>

<template>
  <header class="flex items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow">
      <PropertyFilter
        v-model:query="query"
        :properties="properties"
        :show-clear="false"
        :placeholder="filterLabel"
        :aria-label="filterLabel"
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
          aria-label="Refresh"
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
          :disabled="!table"
          aria-label="Download CSV"
          @click="table?.exportCsv({ filename: csvFilename })"
        />
      </Tooltip>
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
      <Tooltip
        v-if="storageHref"
        content="Open in Object Storage"
        class="shrink-0"
      >
        <IconButton
          icon="az az-external-link"
          variant="outline"
          size="medium"
          :href="storageHref"
          aria-label="Open in Object Storage"
        />
      </Tooltip>
    </div>
  </header>
</template>
```

## `parts/list-tab-header.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'

  export interface ListTabHeaderProps {
    /** The tab title. */
    title: string
    /** One sentence on what the list holds. */
    description: string
    /** The label of the heading action; empty hides it. */
    actionLabel: string
    /** The glyph of the heading action. */
    actionIcon: string
  }

  defineProps<ListTabHeaderProps>()

  const emit = defineEmits<{
    action: [event: MouseEvent]
  }>()
</script>

<template>
  <PageHeader
    :title="title"
    :description="description"
    size="small"
  >
    <template #actions>
      <Button
        v-if="actionLabel"
        :label="actionLabel"
        variant="outline"
        size="medium"
        :icon="actionIcon"
        @click="(event: MouseEvent) => emit('action', event)"
      />
    </template>
  </PageHeader>
</template>
```

## `parts/modified-by.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  export interface ModifiedByProps {
    /** Who made the last change; the avatar names them in a tooltip. */
    author: string
    /** Their photo URL; empty shows the initials. */
    authorAvatar?: string
    /** When the last change was made, as an ISO 8601 string; shown as a relative time. */
    modifiedAt: string
  }

  const props = withDefaults(defineProps<ModifiedByProps>(), { authorAvatar: '' })

  const { formatRelativeTime } = useLocale()
  const modifiedAgo = computed(() =>
    props.modifiedAt ? formatRelativeTime(new Date(props.modifiedAt)) : ''
  )
</script>

<template>
  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
    <Tooltip :content="author">
      <Avatar
        :src="authorAvatar"
        :alt="author"
        :label="author"
        size="small"
        variant="square"
      />
    </Tooltip>
    <span class="truncate text-body-sm text-(--text-muted)">{{ modifiedAgo }}</span>
  </div>
</template>
```

## `parts/table-empty.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  export interface TableEmptyProps {
    /** A filter is on; the state then says nothing matches it and offers to clear it. */
    filtered: boolean
    /** The title when the filter matches nothing. */
    noMatch: string
    /** The title when the version holds no record yet. */
    emptyTitle: string
    /** The glyph of the no-record state. */
    icon: string
    /** The label of the button that adds the first record; empty hides it. */
    emptyActionLabel: string
  }

  defineProps<TableEmptyProps>()

  const emit = defineEmits<{
    clear: [event: MouseEvent]
    add: [event: MouseEvent]
  }>()
</script>

<template>
  <EmptyState
    v-if="filtered"
    key="no-match"
    size="medium"
    icon="az az-filter-off"
    :title="noMatch"
    description="Nothing matches these filters."
  >
    <template #actions>
      <Button
        label="Clear filters"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('clear', event)"
      />
    </template>
  </EmptyState>
  <EmptyState
    v-else
    key="empty"
    size="medium"
    :icon="icon"
    :title="emptyTitle"
    :description="
      emptyActionLabel ? 'Add the first one to this version.' : 'This version holds none.'
    "
  >
    <template #actions>
      <Button
        v-if="emptyActionLabel"
        :label="emptyActionLabel"
        icon="az az-plus"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('add', event)"
      />
    </template>
  </EmptyState>
</template>
```

## `parts/cache-browser-group.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'

  import { browserBehaviors, type CacheSettingForm, labelOf } from '../detail-version-cache'

  const form = defineModel<CacheSettingForm>('form', { required: true })
</script>

<template>
  <SettingsGroup
    label="Browser cache"
    hint="How long the visitor's browser may reuse a response before asking again."
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            key="browserBehavior"
            title="Behavior"
            description="Honoring the origin passes its Cache-Control through. Overriding replaces it with the time set here."
          >
            <Select
              :options="browserBehaviors"
              v-model="form.browserBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(browserBehaviors)"
            >
              <Select.Trigger aria-label="Browser cache behavior" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="form.browserBehavior === 'override'"
            key="browserMaxAge"
            title="Maximum TTL in seconds"
            description="Up to 31536000 seconds, one year."
            :depth="1"
          >
            <NumberInput
              v-model="form.browserMaxAge"
              size="large"
              class="w-full"
              :min="0"
              :max="31536000"
              aria-label="Browser maximum TTL in seconds"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/cache-edge-group.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  import {
    type CacheSettingForm,
    edgeBehaviors,
    labelOf,
    topologies
  } from '../detail-version-cache'

  const form = defineModel<CacheSettingForm>('form', { required: true })
</script>

<template>
  <SettingsGroup
    label="Edge cache"
    hint="How long the edge may serve a stored response before it asks the origin again."
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            key="edgeBehavior"
            title="Behavior"
            description="Overriding sets the time the edge keeps each object, from 60 seconds up."
          >
            <Select
              :options="edgeBehaviors"
              v-model="form.edgeBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(edgeBehaviors)"
            >
              <Select.Trigger aria-label="Edge cache behavior" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="form.edgeBehavior === 'override'"
            key="edgeMaxAge"
            title="Maximum TTL in seconds"
            description="From 60 to 31536000 seconds."
            :depth="1"
          >
            <NumberInput
              v-model="form.edgeMaxAge"
              size="large"
              class="w-full"
              :min="60"
              :max="31536000"
              aria-label="Edge maximum TTL in seconds"
            />
          </SettingsRow>
          <SettingsRow
            key="staleCache"
            title="Stale cache"
            description="Keep serving the expired object while the origin is unreachable, instead of answering with an error."
            variant="compact"
          >
            <Switch
              v-model="form.staleCache"
              aria-label="Stale cache"
            />
          </SettingsRow>
          <SettingsRow
            key="largeFileCache"
            title="Large file optimization"
            description="Fetch and cache large objects in fragments, so a partial request does not wait for the whole file."
            variant="compact"
          >
            <Switch
              v-model="form.largeFileCache"
              aria-label="Large file optimization"
            />
          </SettingsRow>
          <SettingsRow
            v-if="form.largeFileCache"
            key="largeFileOffset"
            title="Fragment size in kB"
            description="Each fragment requested from the origin. 1024 kB is the default."
            :depth="1"
          >
            <NumberInput
              v-model="form.largeFileOffset"
              size="large"
              class="w-full"
              :min="1"
              aria-label="Fragment size in kilobytes"
            />
          </SettingsRow>
          <SettingsRow
            key="tieredCache"
            title="Tiered cache"
            description="Add a second cache layer between the edge and your origin, so an edge miss can still be answered without reaching it."
            variant="compact"
          >
            <Switch
              v-model="form.tieredCache"
              aria-label="Tiered cache"
            />
          </SettingsRow>
          <SettingsRow
            v-if="form.tieredCache"
            key="tieredTopology"
            title="Topology"
            description="Where the second layer sits. Pin a region only when the origin is fixed to one."
            :depth="1"
          >
            <Select
              :options="topologies"
              v-model="form.tieredTopology"
              size="large"
              class="w-full"
              :display-value="labelOf(topologies)"
            >
              <Select.Trigger aria-label="Tiered cache topology" />
              <Select.Content />
            </Select>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/cache-general-group.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'

  import type { CacheSettingForm } from '../detail-version-cache'

  export interface CacheGeneralGroupProps {
    /** The name error, or an empty string. */
    nameError: string
  }

  defineProps<CacheGeneralGroupProps>()

  const form = defineModel<CacheSettingForm>('form', { required: true })
</script>

<template>
  <SettingsGroup
    label="General"
    hint="Names the cache setting in the rules that reference it."
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Name"
            required
            description="What the Set cache policy behavior of a rule picks from its list."
          >
            <Input
              v-model="form.name"
              size="large"
              class="w-full"
              aria-label="Name"
              placeholder="static-assets"
              autocomplete="off"
              required
              :invalid="!!nameError"
              :aria-describedby="nameError ? 'cache-setting-name-message' : undefined"
            />
            <FieldError
              v-if="nameError"
              id="cache-setting-name-message"
              >{{ nameError }}</FieldError
            >
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/cache-key-group.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'

  import {
    type CacheSettingForm,
    deviceBehaviors,
    deviceGroupOptions,
    deviceGroupsLabel,
    labelOf,
    methods,
    methodsLabel,
    varyBehaviors
  } from '../detail-version-cache'

  const form = defineModel<CacheSettingForm>('form', { required: true })
</script>

<template>
  <SettingsGroup
    label="Advanced cache key"
    hint="Which parts of a request make two requests two different cached objects."
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            key="varyByMethod"
            title="Cache by HTTP method"
            description="GET and HEAD are always cached. Adding POST or OPTIONS puts the request body in the cache key."
          >
            <MultiSelect
              :options="methods"
              v-model="form.varyByMethod"
              size="large"
              class="w-full"
              placeholder="GET and HEAD only"
              :display-value="methodsLabel"
            >
              <MultiSelect.Trigger aria-label="Cache by HTTP method" />
              <MultiSelect.Content />
            </MultiSelect>
          </SettingsRow>
          <SettingsRow
            key="queryStringBehavior"
            title="Cache by query string"
          >
            <Select
              :options="varyBehaviors"
              v-model="form.queryStringBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(varyBehaviors)"
            >
              <Select.Trigger aria-label="Cache by query string" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="['allowlist', 'denylist'].includes(form.queryStringBehavior)"
            key="queryStringFields"
            title="Query string fields"
            description="Comma separated and case sensitive: utm_source and UTM_SOURCE are two fields."
            :depth="1"
          >
            <Input
              v-model="form.queryStringFields"
              size="large"
              class="w-full"
              aria-label="Query string fields"
              placeholder="page, sort, lang"
              autocomplete="off"
            />
          </SettingsRow>
          <SettingsRow
            key="cookieBehavior"
            title="Cache by cookies"
          >
            <Select
              :options="varyBehaviors"
              v-model="form.cookieBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(varyBehaviors)"
            >
              <Select.Trigger aria-label="Cache by cookies" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="['allowlist', 'denylist'].includes(form.cookieBehavior)"
            key="cookieNames"
            title="Cookie names"
            description="Comma separated. A name ending in * matches every cookie that starts with it."
            :depth="1"
          >
            <Input
              v-model="form.cookieNames"
              size="large"
              class="w-full"
              aria-label="Cookie names"
              placeholder="session_id, ab_*"
              autocomplete="off"
            />
          </SettingsRow>
          <SettingsRow
            key="deviceBehavior"
            title="Adaptive delivery"
            description="Vary the cached object by the device group a request belongs to, so a phone and a desktop get different content from the same URL."
          >
            <Select
              :options="deviceBehaviors"
              v-model="form.deviceBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(deviceBehaviors)"
            >
              <Select.Trigger aria-label="Adaptive delivery" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="form.deviceBehavior === 'allowlist'"
            key="deviceGroups"
            title="Device groups"
            description="Groups defined on this version's Device Groups tab."
            :depth="1"
          >
            <MultiSelect
              :options="deviceGroupOptions"
              v-model="form.deviceGroups"
              size="large"
              class="w-full"
              placeholder="Select device groups"
              :display-value="deviceGroupsLabel"
            >
              <MultiSelect.Trigger aria-label="Device groups" />
              <MultiSelect.Content />
            </MultiSelect>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```
