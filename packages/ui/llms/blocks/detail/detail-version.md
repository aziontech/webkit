# DetailVersion (`detail/detail-version`)

> One version of a resource, opened from its Versions tab: a draft to edit, build and deploy, or a built version to read, redeploy or revert to. Settings and lists sit in tabs, the state and its action stay at the bottom, and the history opens beside them. For the resource overview use `detail/detail-resource`.

- Surface: app
- Source: `blocks/detail/detail-version/detail-version.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-version")`
- Components: [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `ethanBrooksAvatar`, `placeholderAvatar4`, `priyaPatelAvatar`, `samLeeAvatar`, `rileyCarterAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [FileSize](../../components/file-size.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Resizable](../../components/resizable.md), [SchemaForm](../../components/schema-form.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [SplitButton](../../components/split-button.md), [StatusCode](../../components/status-code.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Timeline](../../components/timeline.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-bottom-bar-inset`, `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-media-query`, `use-reference-labels`, `use-shortcuts`, `utils/focus-invalid`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

On this page: [Asked as](#asked-as) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Building blocks](#building-blocks) · [List tabs](#list-tabs) · [Creating and not found](#creating-and-not-found) · [Data](#data) · [Leaving a dirty draft](#leaving-a-dirty-draft) · [Version states](#version-states) · [Do](#do) · [Don't](#dont) · [Copy](#copy) · [Accessibility](#accessibility) · [States](#states) · [Related](#related) · [Variants](#variants) · [Files](#files)

## Asked as

41 request phrases: [detail-version/api.md](detail-version/api.md#asked-as).

One version of a resource, opened from its Versions tab, to change a draft and ship it, or to read a built version and redeploy it or branch a new version from it. The breadcrumb names the version and switches to another, the settings sit in tabs, the state and the save or deploy action are pinned to the bottom, and the version history opens beside the work. It is a page body for `ConsoleLayout`, rendered in the layout's default slot; the layout owns the rail, the header with the breadcrumb, the ⌘K palette and the `main`. The workspace pins its own bars, so its root carries `data-layout-fill`: the layout's `main` stops scrolling, the root fills it (`h-dvh` only sizes a standalone preview) and its panes scroll.

## When to use

- A resource whose configuration is versioned: drafts are edited, built and deployed, and built versions are read-only.
- The user opens a row of the Versions tab of `detail/detail-resource`, or creates a new version.
- Several settings areas (Settings, Source, Device Groups, Cache Settings, Functions Instances, Rules Engine) share one save and deploy action.

## When not to use

- The overview of the resource itself, its domains and deployments: use `detail/detail-resource`.
- An unversioned resource whose settings save in place: use `edit/edit-resource` or `settings/settings-form`.
- The Rules Engine tab content: use `edit/edit-rule-builder`.
- Deploying from a list without opening a version: use `create/create-deploy-drawer`.

## Building blocks

- A. Version switcher — `ConsoleLayout`, `Select`, `Input`, `StatusIndicator`, `Tag`, `IconButton`, `Tooltip` (required)
- B. Workspace — `Resizable` (required)
- C. Version tab bar — `PageTabs`, `Tabs`, `StatusIndicator`, `DropdownMenu`, `IconButton`, `EmptyState` (required)
- D. Settings panel — `ScrollArea`, `PageHeader`, `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `Switch`, `StatusIndicator`, `Alert`, `Tooltip`, `Skeleton`, `Tag` (required)
- E. Version bar — `Tag`, `SplitButton`, `Button`, `Spinner`, `ConfirmDialog` (required)
- F. Version history — `Timeline`, `IconButton`, `StatusIndicator`, `Tag`, `Link`, `Field`, `Textarea`, `Button`, `Avatar` (optional)
- G. Revert — `ConfirmDialog`, `Button`, `Tag` (optional, on an earlier Ready version; `revertable`)
- H. Clock — `ConfigProvider` (required)

What each part takes: [detail-version/api.md](detail-version/api.md#building-blocks).

## List tabs

Source, Device Groups, Cache Settings and Functions Instances are lists inside the version: a small `PageHeader` with an outlined add action, the controls row of `view/view-table` (a `PropertyFilter` with free text and one property per column, Refresh, Download CSV, Columns) and a flush `DataTable` in a `Card`, paginated at 10. A state column (tiered cache Enabled or Disabled, an instance Active or Inactive) is a `StatusIndicator`. The `#empty` slot tells a filter that matches nothing (a `ListState`, No matching, with Clear filters) from an empty list (an `EmptyState` with the add action).

- The name cell is a button opening the edit `Drawer` (the add action's drawer), built as in `create/create-drawer`: `SettingsGroup`s of `Field`s (Device Groups, Functions Instances) or of `SettingsRow`s in a `Card` (Cache Settings: the rows of `edit/edit-resource#CacheSettings` plus Adaptive delivery and a Device groups `MultiSelect` with the names of the version's own `lists.deviceGroups`).
- Functions Instances draws the arguments as a `SchemaForm` when the function has a schema, else a JSON `CodeEditor`; its function `Select` ends on Create function. The Function column resolves the id through `useReferenceLabels` with the loaded function options; a deleted function reads `Unknown function (ID n)` as a warning `StatusIndicator`, never a link to nothing.
- Source embeds the file browser: Upload files in the heading, Open in Object Storage in the controls row, the folder path as a `Breadcrumb` and an `EmptyState` with Upload files and Open bucket. Upload files emits `upload` and raises a note; call `event.preventDefault()` to open your own upload instead. On a read-only version Upload files is gone.
- Controlled: each tab reads `lists` (`source` as `{ bucket, files }`; `deviceGroups`, `cacheSettings` and `functionInstances`, each `{ records, loading, saving, error }`, plus `functions` for the instances drawer) and changes nothing. A submit with an invalid field emits nothing and moves focus to the first one. A valid submit emits `item-submit` with `(event, { list, record })` (`id` empty when new), Remove in an edit drawer `item-remove`, Refresh and Columns `refresh` and `columns` with `(event, list)`; the page saves, raises its toast and passes the records back.
- While `saving` the drawer buttons load; when it clears with no `error` the drawer closes; while `error` is set it stays open with the error in an `Alert` above the fields. `records` left out or empty shows the tab's empty state.
- Saving a drawer changes the draft only; the version bar deploys it. On a built or building version the add actions are gone and a row opens its drawer read-only.

## Creating and not found

While New version copies a built version into a new draft (`creating`), the workspace is drawn as `Skeleton` wires in a busy status region named "Creating a new version from <id>." and the version bar shows a `Spinner`, "Creating new version…", the copy line and its action loading. A version link that points nowhere keeps the trail and renders a bordered `EmptyState` with View versions.

A failed request (`error`, a `ResourceErrorInput`) renders in the state-error-page look. Loading wins over the error, the error over the content.

## Data

The block takes its versions and settings through props and emits every action; it fetches nothing. `VersionDetailVersion`, `VersionDetailSettings`, `VersionDetailProps` and the other record types are exported from `detail-version.vue`, the list records (`DeviceGroup`, `FunctionInstance`, `FunctionOption`) and `VersionDetailLists` from `detail-version-lists.ts`, `CacheSetting` from `detail-version-cache.ts`, and `sample.ts` holds the sample resource, versions, settings, lists and revert diff the variants pass (`sampleVersionPage`); neither the page nor its parts read it. With no `versions` and no `loading` or `error`, the page says Version not found. The viewed version's `state` (`VersionState`: `draft`, `building`, `failed`, `ready`, `deploying`, `deployed`, `archived`, `unknown`) decides the page through the state machine in the Version bar section: `draft` and `failed` are editable, every other state is read-only, and `unknown` (a state the app's mapping does not know) reads Unknown state with no action. Leave `environments` out and the page has no environment pieces; set `revertable` to false and a ready version offers Deploy in place of Revert and its diff dialog.

Prop / model: `resource`, `versions`, `savedSettings`, `revertDiff`, `environments`, `revertable`, `creating`, `reverting`, `building`, `deploysOnBuild`, `actions`, `tabs`, `breadcrumbs`, `lists`, `now`, `loading`, `error`, `labels`, `readonlyReason`, `liveUnknownReason`, `v-model:settings`, `v-model:version-id`, `v-model:tab`, `v-model:history-open`, `v-model:environment`.

Event: `save`, `cancel-build`, `item-submit`, `item-remove`, `open-version`, `action`, `refresh`, `columns`, `version-change`, `save-description`, `upload`, `retry`, `add-version`, `add-environment`, `redeploy`, `revert`.

Slot: `source`, `device-groups`, `cache-settings`, `functions-instances`, `rules-engine`.

`saveVersion` passes the saved settings back through `savedSettings`, which clears the draft's dirty state; until then the leave guard still asks. `saveItem` sets `lists.<list>.saving` while it runs, then the new `records`, or `error` to keep the drawer open with the reason. A build or a revert runs in the run store (`useAsyncRun().startRun({ kind: 'build', label, href }, work)`), so its toast keeps reporting when the user leaves the page; the page sets `building` while the build runs.

Then delete `sample.ts` and `variants/`.

Every prop, event and type, with the go-live code: [detail-version/api.md](detail-version/api.md#data).

## Leaving a dirty draft

The draft's settings register with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, installed once with `installLeaveGuard(router)`) against `savedSettings` (the last saved values; without it, the settings at load and at each save): leaving by any link, Back or another version asks Keep editing or Discard changes in a `ConfirmDialog`, and a reload asks the browser to confirm. A built version never asks.

The open list drawers guard their fields the same way: `parts/record-drawer.vue` takes the edited fields as `draft` and the values it opened with as the baseline; while they differ, Cancel, the close button, Escape and any route change ask Keep editing or Discard changes. A successful submit closes it without asking; a read-only drawer never asks.

## Version states

`azion-version.ts` maps the states of an Azion version onto the block's four. The app passes the state names it knows (`AzionVersionStates`, one set per lifecycle):

| Block state | When | What the page shows |
| --- | --- | --- |
| `draft` | a state the app lists in `states.editable` | the editable page and the Save split button |
| `deployed` | a built state, and the version the open environment serves (`liveVersionId`) | read-only, Redeploy |
| `ready` | a built state the environment does not serve | read-only, Revert |
| `unknown` | any state the app has not listed | read-only, a neutral Unknown state tag, no action |

`deployed` is never read from a state name: it comes from the environment that serves the version (`VersionDetailEnvironment.serves`). When the app cannot tell which version is live, it passes no `liveVersionId` and every built version reads as `ready`; the page never calls a version deployed on a guess. It also passes `liveUnknownReason`: a built version then offers Deploy, never a Revert against a version it cannot name.

An empty `name`, `comment`, `author` or `createdAt` renders empty text, and the history shows no author. When the app cannot list the changes of a revert, pass a `revertDiff` with no settings and no rules and a `rulesNote` that says so; Revert still asks for confirmation.

## Do

- Keep one primary action, in the version bar, shared by every tab; never Save or Deploy in the tab row or the page header.
- Show a read-only version's settings as text and `StatusIndicator`s under one Read-only notice that says why, never as disabled controls.
- Switch versions from the breadcrumb, not the list; route on `version-change`, so the URL always names the version.
- Set the trail from the page with `ConsoleLayout.Breadcrumb`.
- Show the state in three places that agree: the breadcrumb option, the tab row and the version bar.
- Keep the history pane collapsible and resizable, so the settings keep their width when it is closed.
- Show what a revert changes before it runs: settings with old and new values, rules added and removed.
- Report a revert like a deploy: on `revert`, one toast that turns into the outcome, with Edit and Redeploy.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), never this page body.

## Don't

- Don't let a built version look editable.
- Don't size the body with `calc(100dvh - …)`.
- Don't name a tab in the trail.
- Don't list every earlier version; show five and Show older.
- Don't save a description edit without Cancel and Save.
- Don't edit a list row in place or on a new page; open the drawer.
- Don't show the settings form while a new version is copied; draw the wires.
- Don't revert without a confirmation, or make the diff depend on an arrow glyph or color alone.
- Don't delete or hide the version a revert replaces; it stays in history.
- Don't offer View deployments on the revert toast.

## Copy

In full on the API page: [detail-version/api.md](detail-version/api.md#copy).

## Accessibility

- No `main` in the body: the layout's one `main` holds it. The only `h1` is `Version <name>`, visually hidden after the trail that shows it; each tab's small `PageHeader` is an `h2` (`heading-level="2"`); the history pane is a region labelled by its "Version history" `h2`.
- The resize handle has an `aria-label` and moves with arrow keys.
- The version `Select` trigger is named "Switch version", its search input "Search versions".
- Each `Switch` and `Input` in a setting row has an `aria-label` matching the row title.
- A disabled control with a reason gets a keyboard-reachable `Tooltip`.
- The revert dialog traps focus, is named by its title and returns focus to Revert. Each changed setting has a visually hidden sentence ("changes from On to Off"); the struck-through values and the arrow are `aria-hidden`. The bar's status line announces "Reverting to <id>…".
- Icon-only buttons (Version actions, Close version history, Edit version info) have an `aria-label`; decorative icons `aria-hidden`.
- ⌘ Enter (`Ctrl Enter` off Apple) submits the open record drawer from any field, like its submit button, which carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Draft: the default, `state: 'draft'` on the Settings tab, the Editable tag and the Save and build split button in the bar.
- Deployed: `version-id` on a `state: 'deployed'` version, the Settings tab read-only, the bar offering Redeploy with New version in its menu. It also shows the environment crumb:
  - Environment crumb: `environments` set, for a resource deployed to several environments. The `ConsoleLayout.Breadcrumb` ends on two crumbs, environment always before version (a version is chosen within an environment), each a small ghost `Select` with a search field (`Switch environment`, `Switch version`). Environments carry their deployment policy as a `Tag`, with Add environment in the action row under the list (`actionLabel`); picking one moves the version crumb to the version live there, and each version option says where it is live (Live in Production).
- UnknownState: an unmapped `state: 'unknown'` with a `readonly-reason`: read-only Settings with that reason, a neutral Unknown state StatusIndicator, no action.
- Revert: with the Version history open, `version-id` on an earlier `state: 'ready'` version and `history-open`: read-only, Revert to <id> in the bar, a confirmation with the `revertDiff`; `reverting` shows the run.
- Version history on a draft: `history-open`: the current version, the empty changes entry and the five newest earlier versions.
- Building: `building` on the draft: settings read-only, a `Spinner`, Building ADA8FMMR… and Cancel build in the bar.
- Creating: `creating` on the deployed AEO25I38: `Skeleton` wires, the bar busy.
- LiveUnknown: `live-unknown-reason` and no deployed version: Deploy <id> behind a confirmation in place of Revert.
- NotFound: a missing version (`parts/version-not-found.vue`, or no `versions` with no `loading` or `error`), a bordered `EmptyState` with View versions.
- Loading: `loading` with no `versions` yet: the trail keeps Resources and the resource, the resource page wire fills the workspace in one busy status region, the announcer reads "Loading version.".
- Error: `error`, same trail: You don't have access to the version with the request ID to quote (401, 403), the version can't be found (404), else the message with Try again (emits `retry`); the parent sets `loading` and clears `error` while it refetches.
- List tabs, the built-in panel or yours in the slot of the same name (`#source`, `#device-groups`, `#cache-settings`, `#functions-instances`):
  - Source: `tab="source"`, the version bucket's files with the folder path and Open in Object Storage.
  - Device Groups: `tab="device-groups"`, the table and the add or edit drawer with the User-Agent expression.
  - CacheSettings: `tab="cache-settings"`, the table and the drawer with Adaptive delivery and Device groups.
  - Functions Instances: `tab="functions-instances"`, the table and the drawer with the function `Select` and its arguments.

## Related

- `detail/detail-resource`: its Versions tab lists the versions opened here.
- `edit/edit-rule-builder`: the content of the Rules Engine tab.
- `view/view-file-browser`: the full storage page the Source tab embeds.
- `edit/edit-resource`: the CacheSettings rows the Cache Settings drawer reuses.
- `create/create-drawer`: the add and edit drawers of the list tabs.
- `state/state-page-skeleton`: the skeleton wires Creating draws.
- `create/create-deploy-drawer`: deploying a version outside this page.
- `state/state-async-submit`: how a build or revert reports through the run store (`@aziontech/ui/use-async-run`).
- `SettingsRow`: the row primitive of every settings section; see `skills/azion-ui-form` and `skills/azion-ui-layout`.

## Variants

`Draft` (primary) · `Deployed` · `UnknownState` · `Revert` · `Creating` · `Building` · `NotFound` · `Loading` · `Error` · `CacheSettings` · `LiveUnknown`. What each one shows: [detail-version/api.md](detail-version/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add detail/detail-version`, or read every file on [detail-version/code.md](detail-version/code.md).
