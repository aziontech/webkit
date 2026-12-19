# DetailVersion (`detail/detail-version`)

> One version of a resource, opened from its Versions tab, as a page body for ConsoleLayout: the layout's trail is the `breadcrumbs` prop (Resources and the resource by default) ending on a transparent select that switches between the resource versions (picking one emits the cancelable `open-version`, then `version-change`, so the app routes to the version's URL), each with its state StatusIndicator, or creates a new one (the page sets it with `ConsoleLayout.Breadcrumb`; below md the body's own row carries it with a Back button); the root carries `data-layout-fill`, so the layout's main gives the workspace the height under the header. In the body a horizontal `Resizable` holds the version workspace, a tab bar from the `tabs` prop (Settings, Source, Device Groups, Cache Settings, Functions Instances and Rules Engine by default) carrying the state StatusIndicator and a Version actions menu, the open tab in a fading `ScrollArea`, and the version bar pinned to the bottom that names the state and holds the `SplitButton` of the `actions` prop on a draft (Save and build, or Build and deploy under the latest policy; a `building` draft shows the run and Cancel build) or New version and Redeploy on a built version, and a collapsible Version history pane with the current version, its changes and the earlier built versions. The primary opens on the Settings tab; the Source, Device Groups, Cache Settings and Functions Instances variants open on their tab (a controlled list from the `lists` prop with the controls row and an add or edit `Drawer` that emits `item-submit` and `item-remove` and keeps an `error` inline), Creating draws the workspace as `Skeleton` wires while a new version is copied, NotFound is the `EmptyState` for a version that does not exist, and the Rules Engine tab is the `edit/edit-rule-builder` block. Built from `ConfirmDialog`, `PageHeader`, `PageTabs`, `SettingsGroup`, `SettingsRow`, `Select`, `Resizable`, `Tabs`, `StatusIndicator`, `Tag`, `DropdownMenu`, `ScrollArea`, `Card`, `Item`, `Timeline`, `Link`, `Input`, `Switch`, `SplitButton`, `Button`, `Avatar`, `Field`, `Textarea`, `DataTable`, `PropertyFilter`, `Drawer`, `MultiSelect`, `NumberInput`, `SchemaForm`, `CodeEditor`, `Breadcrumb`, `Alert`, `EmptyState` and `ListState`; the Settings form edits `v-model:settings` and its leave guard's baseline is `savedSettings`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. The version bar's actions come from one state machine, `versionActions(state)` over draft, building, failed, ready, deploying, deployed, archived and unknown (an unmapped state: read-only, no action); a SplitButton menu item runs its action at once, and Deploy, Archive and Delete version emit `action` with `(event, { action, versionId })`. While the version loads (`loading`) the resource page wire stands in for the page; a failed request (`error`) shows You don't have access for 401 or 403, not found for 404, and the failure with Retry otherwise. Every string comes from `version-copy.ts`; `labels` replaces it key by key, `readonlyReason` sets the read-only notice, and `liveUnknownReason` says why the page cannot tell which version serves, so a built version offers Deploy, behind a confirm, in place of Revert. The list tabs also emit `refresh` and `columns` with the list.

- Surface: app
- Source: `blocks/detail/detail-version/detail-version.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-version")`
- Components: [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `ethanBrooksAvatar`, `placeholderAvatar4`, `priyaPatelAvatar`, `samLeeAvatar`, `rileyCarterAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [FileSize](../../components/file-size.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Resizable](../../components/resizable.md), [SchemaForm](../../components/schema-form.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [SplitButton](../../components/split-button.md), [StatusCode](../../components/status-code.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Timeline](../../components/timeline.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-bottom-bar-inset`, `use-collection`, `use-enter-from`, `use-leave-guard`, `use-locale`, `use-media-query`, `use-reference-labels`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

41 request phrases: [detail-version/api.md](detail-version/api.md#asked-as).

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

Source, Device Groups, Cache Settings and Functions Instances are lists inside the version: a small `PageHeader` with an outlined add action, the controls row of `view/view-table` (a `PropertyFilter` with free text and one property per column, Refresh, Download CSV, Columns) and a flush `DataTable` in a `Card`, paginated at 10. A state column (Cache Settings' tiered cache Enabled or Disabled, a Functions Instance Active or Inactive) is a `StatusIndicator`. Its `#empty` slot tells a filter that matches nothing (a `ListState`, No matching, with Clear filters) apart from a list with nothing yet (an `EmptyState` with the add action). The name cell is a button that opens the edit `Drawer`, the same drawer the add action opens, built as in `create/create-drawer`: `SettingsGroup`s of `Field`s (Device Groups, Functions Instances) or of `SettingsRow`s in a `Card` (Cache Settings, reusing the rows of `edit/edit-resource#CacheSettings` plus Adaptive delivery and a Device groups `MultiSelect`). Functions Instances renders the arguments as a `SchemaForm` when the function declares a schema and as a JSON `CodeEditor` when it does not, and its function `Select` ends on Create function. Its Function column resolves the instance's function id through `useReferenceLabels` with the loaded function options: a function that no longer exists reads `Unknown function (ID n)` as a warning `StatusIndicator`, never a link to nothing. Source embeds the file browser: Upload files in the heading, Open in Object Storage in the controls row, the folder path as a `Breadcrumb` and an `EmptyState` with Upload files and Open bucket. Saving a drawer changes the draft only; the version bar still deploys it.

The list tabs are controlled: each reads its records and request state from `lists` (`deviceGroups`, `cacheSettings`, `functionInstances`, each `{ records, loading, saving, error }`, plus `functions` for the instances drawer) and changes nothing itself. A valid drawer submit emits `item-submit` with `(event, { list, record })` (`id` is empty on a new record) and Remove in an edit drawer emits `item-remove`; the page saves, raises its own toast and passes the new records back. Refresh and Columns in a controls row emit `refresh` and `columns` with `(event, list)`. While `saving` is set the drawer buttons load; when it clears with no `error` the drawer closes, and while `error` is set the drawer stays open and shows it in an `Alert` above the fields. `records` left out renders the sample (never while `loading`). On a built or building version the add actions are gone and a row opens its drawer read-only.

## Creating and not found

While New version copies a built version into a new draft (`creating`), the workspace is drawn as `Skeleton` wires in a busy status region named "Creating a new version from <id>." and the version bar shows a `Spinner`, "Creating new version…", the copy line and its action loading. A version link that points nowhere keeps the trail and renders a bordered `EmptyState` with View versions.

While the version loads (`loading`) the resource page wire stands in for the trail and the workspace. A failed request (`error`, a `ResourceErrorInput`) renders in the state-error-page look: 401 or 403 says You don't have access to the version and shows the request ID to quote, 404 says the version can't be found, anything else names the failure with Retry, emitted as `retry`. Loading wins over the error, the error over the content.

## Data

In full on the API page: [detail-version/api.md](detail-version/api.md#data).

## Leaving a dirty draft

The draft's settings register with the app-wide leave guard, against a baseline of `savedSettings` (the last saved values; without it, the settings at load and at each save) (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, installed once with `installLeaveGuard(router)`): leaving by any link, Back or another version asks Keep editing or Discard changes in a `ConfirmDialog`, and a reload asks the browser to confirm. A built version is read-only and never asks.

The list drawers (Device Groups, Cache Settings, Functions Instances) guard their own fields the same way while they are open: `parts/record-drawer.vue` takes the edited fields as `draft`, takes the values it opened with as the baseline, and while they differ, Cancel, the close button, Escape and any route change ask Keep editing or Discard changes first. A successful submit closes it without asking; a read-only drawer never asks.

Then delete `sample.ts` and its import.

## Live on API v6

In full on the API page: [detail-version/api.md](detail-version/api.md#live-on-api-v6).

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

In full on the API page: [detail-version/api.md](detail-version/api.md#copy).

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

In full on the API page: [detail-version/api.md](detail-version/api.md#states).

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

`Draft` (primary) · `Deployed` · `UnknownState` · `VersionHistory` · `Revert` · `EnvironmentCrumb` · `Creating` · `Building` · `NotFound` · `Loading` · `Error` · `Source` · `DeviceGroups` · `CacheSettings` · `FunctionsInstances` · `LiveUnknown`. What each one shows: [detail-version/api.md](detail-version/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add detail/detail-version`, or read every file on [detail-version/code.md](detail-version/code.md).
