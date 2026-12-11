# Version detail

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
