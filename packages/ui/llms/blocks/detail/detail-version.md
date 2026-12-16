# DetailVersion (`detail/detail-version`)

> One version of a resource, opened from its Versions tab, as a page body for ConsoleLayout: the layout's last crumb is a transparent select that switches between the resource versions, each with its state Tag, or creates a new one (the page sets it with `ConsoleLayout.Breadcrumb`; below md the body's own row carries it with a Back button); the root carries `data-layout-fill`, so the layout's main gives the workspace the height under the header. In the body a horizontal `Resizable` holds the version workspace, a tab bar with Settings, Source, Device Groups, Cache Settings, Functions Instances and Rules Engine carrying the state Tag and a Version actions menu, the open tab in a fading `ScrollArea`, and the version bar pinned to the bottom that names the state and holds the Save and deploy `SplitButton` on a draft or Add version and Redeploy on a built version, and a collapsible Version history pane with the current version, its changes and the earlier built versions. The primary opens on the Settings tab; the Source, Device Groups, Cache Settings and Functions Instances variants open on their tab (a list with the controls row and an add or edit `Drawer`), Creating draws the workspace as `Skeleton` wires while a new version is copied, NotFound is the `EmptyState` for a version that does not exist, and the Rules Engine tab is the `edit/edit-rule-builder` block. Built from `ConfirmDialog`, `PageHeader`, `PageTabs`, `SettingsGroup`, `SettingsRow`, `Select`, `Resizable`, `Tabs`, `Tag`, `DropdownMenu`, `ScrollArea`, `Card`, `Item`, `Input`, `Switch`, `SplitButton`, `Button`, `Avatar`, `Field`, `Textarea`, `DataTable`, `Drawer`, `MultiSelect`, `NumberInput`, `SchemaForm`, `CodeEditor`, `Breadcrumb`, `EmptyState` and `ListState`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body.

- Surface: app
- Source: `blocks/detail/detail-version/detail-version.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-version")`
- Components: [Alert](../../components/alert.md), [Avatar](../../components/avatar.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [FileSize](../../components/file-size.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Resizable](../../components/resizable.md), [SchemaForm](../../components/schema-form.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [SplitButton](../../components/split-button.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `use-media-query`, `use-reference-labels`, `use-shortcuts`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

version detail; resource version; draft version; version history; version switcher; versioned settings; detalhe da versão; histórico de versões; versão rascunho; revert version; rollback version; reverter versão; revertir versión; environment switcher; environment crumb; switch environment; seletor de ambiente; creating version; version not found; device groups; cache settings list; functions instances; version source files; criando versão; versão não encontrada; grupos de dispositivos; instâncias de função; version loading; version load error; carregando versão; erro ao carregar versão; read-only version; read-only settings; versão somente leitura; live version unknown; which version is deployed; no deployed version; versão em produção desconhecida; versión desplegada desconocida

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

### A. Version switcher — `ConsoleLayout`, `Select`, `Input`, `Tag`, `IconButton`, `Tooltip` (required)

The page sets the trail with `ConsoleLayout.Breadcrumb`: `items` are the module and the resource, and the slot holds the version, a `Select` with `variant="ghost"`, `size="small"` and `aria-label="Switch version"`, no `w-full`. The version is part of the route, so picking one navigates. Its content has a small search `Input`, a Versions group where each option carries its state `Tag` (Draft, Deployed, Ready), a no-match line, and a footer option that creates a new version. The version is never a page title.

The layout hides its breadcrumbs while compact, so the body opens on a row (`md:hidden`, its own `nav` named Breadcrumb) that carries a Back `IconButton` to the resource's Versions tab and the same `Select` crumbs, full width: the version, and in EnvironmentCrumb the environment before it. A phone keeps every switch the desktop breadcrumb offers.

### B. Workspace — `Resizable` (required)

A horizontal `Resizable` named "Version workspace": the version settings pane, a handle named "Resize the version history", and the collapsible Version history pane. History is closed by default.

### C. Version tab bar — `PageTabs`, `Tabs`, `Tag`, `DropdownMenu`, `IconButton`, `EmptyState` (required)

`PageTabs` with one `Tabs.Trigger` per area: Settings, Source, Device Groups, Cache Settings, Functions Instances, Rules Engine. The tab row ends on the version's state `Tag` and an outlined Version actions `IconButton` whose `DropdownMenu` holds Edit version info and the toggle for Version history. Each tab is a view of the version page, addressed by `?tab=`: the open tab's panel goes in the slot named after the tab (`#source`, `#device-groups`, `#cache-settings`, `#functions-instances`, `#rules-engine`), and a tab with no slot shows an `EmptyState` with an Open link to its `?tab=` address.

### D. Settings panel — `ScrollArea`, `PageHeader`, `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `Switch`, `StatusIndicator`, `Alert`, `Tooltip`, `Skeleton`, `Link` (required)

The open tab scrolls in a fading `ScrollArea`. A small `PageHeader` names the tab, then `SettingsGroup`s (General, Modules, Subscription modules) each hold a `Card :padded="false"` with an `Item.List` of `SettingsRow`s: a title, a one-sentence description and its control, an `Input` or a `Switch`. A module that needs a sales contact keeps its `Switch` `readonly` (focusable, so the reason is reachable), explained by a `Tooltip` that opens on hover, focus and long-press. A version that is not a draft is read-only, and its controls are removed, not disabled (a tab of disabled switches reads as broken): a Read-only `Tag` with a lock beside the heading, an info `Alert` with the reason (`readonlyReason`, or a line for its state), the name as text and each switch as a `StatusIndicator` (Active or Inactive, On or Off); no form or fieldset remains. While `creating`, `Skeleton` wires take the sections' place.

### E. Version bar — `Tag`, `SplitButton`, `Button`, `Spinner` (required)

A bar pinned to the bottom of the settings pane, aligned with the column above it. It names the state with a `Tag` and one sentence. On a draft it holds a primary medium `SplitButton` that saves and deploys, with Save and build and Save in its menu. On a built version it reads Viewing a deployed version with a Read-only tag and offers Add version and Redeploy.

### F. Version history — `IconButton`, `Tag`, `Field`, `Textarea`, `Button`, `Avatar` (optional)

The side pane titled "Version history", closed with an `IconButton`. It starts on the current version with its `Tag`, its description, its author `Avatar` and a pencil that edits the description in place through a `Field` with a `Textarea` and Cancel and Save `Button`s. Then the changes entry, empty until something is saved, then the five newest earlier versions and Show older for the rest. Each earlier version is a link to that version's page, never a button; the one being viewed carries `aria-current="page"`.

### G. Revert — `ConfirmDialog`, `Button`, `Tag` (optional, on an earlier Ready version)

An earlier version opened from Version history keeps the page read-only and says Viewing an earlier version, with the entry in history marked by a Viewing `Tag` and `aria-current="page"`. The version bar's primary action is Revert to <id>, the trigger of a `ConfirmDialog` with `variant="primary"` and `size="medium"`. Its body is the diff against the deployed version: a bordered list of the settings that change, each with its old and new value in words, a line with the rules added and removed, and a description saying that reverting deploys <id> to Production and that the deployed version stays in history. Confirm closes the dialog and emits `revert`. The page then runs the state-async-submit pattern: it sets `reverting` (Revert loads, the bar reads "Reverting to <id>…") and raises one toast id that turns from a loading toast ("Reverting to <id>…", "It keeps running if you leave.") into the outcome, which stays until closed and carries **Edit** and **Redeploy**, never View deployments. On success it passes the version back with `state: 'deployed'`, so its `Tag` reads Deployed in the breadcrumb, the tab row and the history, and the bar offers Redeploy.

### H. Clock — `ConfigProvider` (required)

A `ConfigProvider` under the page root passes `now` to every relative time on the page (the version bar, the tab bar's Created line and the history), so the server and the browser render the same text.

## List tabs

Source, Device Groups, Cache Settings and Functions Instances are lists inside the version: a small `PageHeader` with an outlined add action, the controls row of `view/view-table` (search, Refresh, Download CSV, Columns) and a flush `DataTable` in a `Card`, paginated at 10. Its `#empty` slot tells a search that matches nothing (a `ListState`, No matching, with Clear search) apart from a list with nothing yet (an `EmptyState` with the add action). The name cell is a button that opens the edit `Drawer`, the same drawer the add action opens, built as in `create/create-drawer`: `SettingsGroup`s of `Field`s (Device Groups, Functions Instances) or of `SettingsRow`s in a `Card` (Cache Settings, reusing the rows of `edit/edit-resource#CacheSettings` plus Adaptive delivery and a Device groups `MultiSelect`). Functions Instances renders the arguments as a `SchemaForm` when the function declares a schema and as a JSON `CodeEditor` when it does not, and its function `Select` ends on Create function. Its Function column resolves the instance's function id through `useReferenceLabels` with the loaded function options: a function that no longer exists reads `Unknown function (ID n)` as a warning `StatusIndicator`, never a link to nothing. Source embeds the file browser: Upload files in the heading, Open in Object Storage in the controls row, the folder path as a `Breadcrumb` and an `EmptyState` with Upload files and Open bucket. Saving a drawer changes the draft only; the version bar still deploys it.

## Creating and not found

While Add version copies a built version into a new draft (`creating`), the workspace is drawn as `Skeleton` wires in a busy status region named "Creating a new version from <id>." and the version bar shows a `Spinner`, "Creating new version…", the copy line, Add version loading and Redeploy disabled. A version link that points nowhere keeps the trail and renders a bordered `EmptyState` with View versions.

## Data

The block takes its versions and settings through props and emits every action; it fetches nothing. `VersionDetailVersion`, `VersionDetailSettings`, `VersionDetailProps` and the other record types are exported from `detail-version.vue`, and `sample.ts` holds the sample resource, versions, settings and revert diff the block renders when those props are left out. The viewed version's `state` decides the page: `draft` is editable, `deployed` is read-only with Redeploy, `ready` is an earlier version with Revert (Deploy when none is known to serve), and `unknown` (a state the app's mapping does not know) is read-only with a neutral tag and no action.

| Prop / model           | Type                         | What it does                                                                                                                                                                  |
| ---------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resource`             | `VersionDetailResource`      | The resource name and link, used in the trail, the Back link and the page links.                                                                                              |
| `versions`             | `VersionDetailVersion[]`     | Every version, newest first; the trail lists them and the history shows the ones older than the current one.                                                                  |
| `settings`             | `VersionDetailSettings`      | The Settings tab values of the viewed version; the form keeps a local draft of them.                                                                                          |
| `revertDiff`           | `VersionDetailRevertDiff`    | What the revert dialog lists against the deployed version.                                                                                                                    |
| `environments`         | `VersionDetailEnvironment[]` | When set, the trail starts with an environment crumb and each version option says where it is live.                                                                           |
| `creating`             | `boolean`                    | A new version is being copied from the viewed one: wires in the workspace, the version bar busy.                                                                              |
| `reverting`            | `boolean`                    | The revert is running: Revert loads and the bar reads Reverting to the version.                                                                                               |
| `now`                  | `string \| number \| Date`   | A fixed reference time for the relative times in the history; left out, the real clock reads (the sample brings its own, so the server and the browser render the same text). |
| `loading`              | `boolean`                    | The versions are loading: with no `versions`, the trail stays and the page draws the Creating skeleton with its own label.                                                    |
| `error`                | `string`                     | Why the version failed to load: a danger `Alert` with Retry under the trail.                                                                                                  |
| `liveUnknownReason`    | `string`                     | Why the page cannot tell which version serves; a built version offers Deploy in place of Revert.                                                                              |
| `v-model:version-id`   | `string`                     | The viewed version; picking one in the trail updates it. Empty shows the first version.                                                                                       |
| `v-model:tab`          | `VersionDetailTab`           | The open tab, `main-settings` by default.                                                                                                                                     |
| `v-model:history-open` | `boolean`                    | Whether the Version history pane is open.                                                                                                                                     |
| `v-model:environment`  | `string`                     | The environment crumb; picking one moves the version crumb to the version live there.                                                                                         |

| Event              | Payload                         | When                                                                         |
| ------------------ | ------------------------------- | ---------------------------------------------------------------------------- |
| `save`             | `(event, { action, settings })` | The Save split button on a draft; `action` is `deploy`, `build` or `save`.   |
| `save-description` | `(event, description)`          | Save under the description editor in the history, or `⌘ Enter` in its field. |
| `add-version`      | `(event)`                       | Add version in the bar or the version picker footer.                         |
| `add-environment`  | `(event)`                       | Add environment in the environment picker footer.                            |
| `redeploy`         | `(event)`                       | Redeploy, or the confirmed Deploy of LiveUnknown.                            |
| `revert`           | `(event, version)`              | The revert dialog was confirmed.                                             |
| `retry`            | `(event)`                       | Retry in the load error `Alert`.                                             |

To go live, render the block from the version route and pass what the API returns:

```vue
<script setup lang="ts">
  import DetailVersion from './detail-version.vue'

  const { versionId, versions, settings, saveVersion, revertTo, reverting } = useVersion()
</script>

<template>
  <DetailVersion
    v-model:version-id="versionId"
    :versions="versions"
    :settings="settings"
    :reverting="reverting"
    @save="(event, { action, settings }) => saveVersion(action, settings)"
    @revert="(event, version) => revertTo(version.id)"
  />
</template>
```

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
- Lock the settings fieldset, not each control one by one, when the version is built.
- Let the user switch versions from the breadcrumb without going back to the list.
- Set the trail from the page with `ConsoleLayout.Breadcrumb`, and mark the root with `data-layout-fill`.
- Show the state in three places that agree: the breadcrumb option, the tab row tag and the version bar.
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

- **Translate or reword through `labels`:** every string lives in `version-copy.ts`; pass `labels` with any key (`{ addVersion: 'Adicionar versão' }`) to replace it.
- **Version state tags:** one word, e.g. "Draft", "Deployed", "Ready", "Editable", "Read-only".
- **Version bar:** one sentence on what the user can do, e.g. "This version is open for editing. Deploy it when ready." or "Viewing a deployed version".
- **Save actions:** verb first, three words or fewer, e.g. "Save and deploy", "Save and build", "Save".
- **Built version actions:** "Add version", "Redeploy"; on an earlier version "Revert to <id>"; with no known live version "Deploy <id>"
- **Revert:** bar "Viewing an earlier version"; dialog title "Revert to <id>?", description "Reverting deploys <id> to Production in place of <deployed>. <deployed> stays in the version history, so you can redeploy it later."; diff heading "What changes against <deployed>"; toasts "Reverting to <id>…" then "<id> is deployed.", actions "Edit" and "Redeploy".
- **List tabs:** add actions name the object, e.g. "Add device group", "Add cache settings", "Add function instance"; drawer titles "Add …" or "Edit …"; success toasts "Device group \"mobile\" saved." with "The change is part of this draft until you deploy it."
- **Creating and not found:** "Creating new version…", "Copying <id> into a new draft."; "Version not found" with "View versions".
- **Version picker:** search placeholder "Search versions", no-match line `No versions match "<query>".`, footer "Add version".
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

- Draft: the default render, a version with `state: 'draft'` on its Settings tab, with the Editable tag and the Save and deploy split button in the version bar.
- Deployed: `version-id` on the version with `state: 'deployed'`, the read-only Settings tab and the version bar offering Add version and Redeploy.
- UnknownState: a version whose state the app could not map (`state: 'unknown'`) with a `readonly-reason`: the read-only Settings tab with that reason, a neutral Unknown state tag and no deploy action.
- Revert: `version-id` on an earlier version with `state: 'ready'` and `history-open`, read-only, Revert to <id> in the bar and a confirmation with the `revertDiff`; `reverting` shows the run.
- VersionHistory: `history-open` on the draft, the current version, the empty changes entry and the five newest earlier versions.
- EnvironmentCrumb: `environments` set, for a resource that is deployed to several environments. The page's `ConsoleLayout.Breadcrumb` ends on two control crumbs, environment then version, each a small transparent `Select` with a search field (`Switch environment`, `Switch version`). Environments carry their deployment policy as a `Tag` and Add environment in the footer; picking an environment moves the version crumb to the version live there, and each version option says where it is live (Live in Production). The environment always comes before the version, because a version is chosen within an environment.
- Creating: `creating` on the deployed AEO25I38, the workspace as `Skeleton` wires and the version bar busy.
- LiveUnknown: `live-unknown-reason` set and no deployed version; Deploy <id> behind a confirmation in place of Revert.
- NotFound: a version that does not exist, a bordered `EmptyState` with View versions.
- Loading: `loading` with no `versions` yet. The trail keeps Resources, the resource (when `resource` is set) and the version id, and the workspace is drawn as the Creating `Skeleton` wires in a busy status region named "Loading the version."; the sample never shows.
- Error: `error` set to the message. The same trail, then a danger `Alert` with the message and Retry, which emits `retry`; the parent sets `loading` and clears `error` while it fetches again.
- Source: `tab="source"` with its panel in the `#source` slot, the file list of the version bucket with its folder path and Open in Object Storage.
- DeviceGroups: `tab="device-groups"` with its panel in the `#device-groups` slot, the groups table and the add or edit drawer with the User-Agent expression.
- CacheSettings: `tab="cache-settings"` with its panel in the `#cache-settings` slot, the cache settings table and the add or edit drawer with Adaptive delivery and Device groups.
- FunctionsInstances: `tab="functions-instances"` with its panel in the `#functions-instances` slot, the instances table and the add or edit drawer with the function `Select` and its arguments.

## Related

- `detail/detail-resource` — its Versions tab lists the versions that open here.
- `edit/edit-rule-builder` — the content of the Rules Engine tab.
- `view/view-file-browser` — the full storage page the Source tab embeds.
- `edit/edit-resource` — its CacheSettings variant holds the rows the Cache Settings drawer reuses.
- `create/create-drawer` — the add and edit drawers of the list tabs.
- `state/state-page-skeleton` — the skeleton wires Creating draws.
- `create/create-deploy-drawer` — deploying a version outside this page.
- `state/state-async-submit` — how the version bar locks while Save and deploy runs.
- `SettingsRow` — the row primitive of every settings section; see `skills/azion-ui-form` and `skills/azion-ui-layout`.

## Variants

- `Draft` — primary (the files below)
- `Deployed` — The deployed version, read-only: the creation date beside the Deployed Tag, the Settings tab read-only (a Read-only `Tag`, an info `Alert` with the reason, the name as text and each switch as a `StatusIndicator`, no disabled controls), and the version bar reading Viewing a deployed version and Read-only with its description, Add version and Redeploy.
- `UnknownState` — A version whose state the app could not map (`state: 'unknown'`), with `readonly-reason`: the read-only Settings tab carries that reason in its notice, the tag reads Unknown state, and the version bar offers no deploy action.
- `VersionHistory` — The draft with Version history open beside it: the current version with its description, author and the pencil that edits it in place, the empty changes entry, and the five newest earlier versions with Show older for the rest.
- `Revert` — An earlier Ready version opened from Version history, read-only, the history pane open with the entry marked Viewing. The version bar reads Viewing an earlier version and offers Add version and a primary Revert to AK7D0ZX4, which opens a `ConfirmDialog` with the diff against the deployed version: each changed setting from its old value to the new one, the rules added and removed, and that the deployed version stays in history. Confirm emits `revert` with the version; while the parent runs it, `reverting` puts Revert in its loading state and the bar reads Reverting to AK7D0ZX4…, and the parent reports the outcome with one toast that carries Edit and Redeploy.
- `EnvironmentCrumb` — The same version page reached from an environment: the trail reads Resources, the resource, then two `Select` crumbs (the page's `ConsoleLayout.Breadcrumb` from md up, the body's own row below md). The environment crumb searches the environments, tags each with its deployment policy and offers Add environment at its foot; picking one moves the version crumb to the version that environment serves. The version crumb marks each version with the environments it is live in, beside its state `Tag`.
- `Creating` — A new version being copied from the deployed AEO25I38: the workspace is drawn as `Skeleton` wires (a heading band, then sectioned cards of rows with a trailing switch) inside a polite busy status, and the version bar shows a `Spinner`, reads Creating new version… and Copying AEO25I38 into a new draft., with Add version loading and Redeploy disabled.
- `NotFound` — A version link that points nowhere: the trail ends on the missing version and the body is a bordered `EmptyState`, Version not found, saying the version may have been deleted, with View versions back to the Versions tab.
- `Loading` — The first paint of a version page (`loading` with no `versions`): the trail keeps the resource and the version id, and the workspace is drawn as the `Skeleton` wires of Creating inside a busy status region; the sample never shows.
- `Error` — A version that failed to load (`error`): the same trail, then a danger `Alert` with the message and Retry, which emits `retry`.
- `Source` — The draft on its Source tab: a small Source heading with Upload files, the controls row (search in folder, Refresh, Download CSV, Columns and Open in Object Storage), a `Breadcrumb` of the folder path from the bucket, and the files table whose folders open in place and whose empty state offers Upload files and Open bucket.
- `DeviceGroups` — The draft on its Device Groups tab: a small heading with Add device group, the controls row and the groups table (name, User-Agent match, last modified). A name opens the edit `Drawer`, the same one Add device group opens, with the Name and the User-Agent regular expression `Textarea`, validated on submit.
- `CacheSettings` — The draft on its Cache Settings tab: the cache settings table (browser cache, edge cache, a tiered cache `Tag`, last modified) and the add or edit `Drawer` that holds the cache-settings rows of `edit/edit-resource`: Browser cache, Edge cache with stale, large file and tiered cache, and a collapsible Advanced cache key that ends on Adaptive delivery and a Device groups `MultiSelect`.
- `FunctionsInstances` — The draft on its Functions Instances tab: the instances table with the runtime glyph and a link to each function, its arguments and status, and the add or edit `Drawer` with the Name, a function `Select` whose footer is Create function, and the arguments as a `SchemaForm` when the function declares a schema or a JSON `CodeEditor` when it does not.
- `LiveUnknown` — The API cannot say which version serves (`liveUnknownReason`, no deployed version): a built version reads Viewing a built version with the reason, and offers Deploy behind a ConfirmDialog, never Revert or a Deployed tag.

Each variant is the same screen in another state: `get_block("detail/detail-version", { variant })`, or the file under `blocks/detail/detail-version/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add detail/detail-version`.

- `blocks/detail/detail-version/detail-version.vue` (`Draft`)
- `blocks/detail/detail-version/sample.ts`
- `blocks/detail/detail-version/detail-version-cache.ts`
- `blocks/detail/detail-version/detail-version-states.ts`
- `blocks/detail/detail-version/azion-version.ts`
- `blocks/detail/detail-version/parts/creating-wire.vue`
- `blocks/detail/detail-version/parts/environment-switcher.vue`
- `blocks/detail/detail-version/parts/external-tab.vue`
- `blocks/detail/detail-version/parts/revert-diff.vue`
- `blocks/detail/detail-version/parts/settings-panel.vue`
- `blocks/detail/detail-version/parts/version-load-state.vue`
- `blocks/detail/detail-version/parts/version-phone-nav.vue`
- `blocks/detail/detail-version/parts/version-bar.vue`
- `blocks/detail/detail-version/parts/version-history.vue`
- `blocks/detail/detail-version/parts/version-switcher.vue`
- `blocks/detail/detail-version/parts/version-tab-bar.vue`
- `blocks/detail/detail-version/version-copy.ts`
