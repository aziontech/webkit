# AccountDeploymentSettings (`account/account-deployment-settings`)

> The account's Build and deployment settings. A `PageHeader` with Documentation and the primary Create deployment setting, a closable info `Alert` that explains what a Deployment Setting is, then `Tabs` with three tabs: Deployment Settings (first), Services and Service defaults, whose trigger is marked dirty while the defaults have unsaved changes; `v-model:tab` picks the open one. Service defaults: a flush `Card` of `SettingsRow`s in an `Item.List` with a binding policy `Select`, a deployment policy `Select` (Single, Versioned or Always latest, which deploys every build and serves one environment) and an Apply to existing `Switch`, saved through a `SaveBar` that appears only with unsaved changes (Discard, Save). Services: a `PropertyFilter` over Service, Deployment Setting and Environment, as on the lists, beside the service count and a warning `Tag` with how many share a setting (a `ListState` no-match state with Clear filters when nothing matches) and, in a flush `Card`, ten services per page with `Pagination`, one row per environment with environment and policy `Tag`s, a `Select` that rebinds it to a matching Deployment Setting (inactive ones disabled), and Linked automatically and Shared `Tag`s; a rebind ends in a toast that warns when the setting now reaches several services. Deployment Settings: the view-table `CollectionControls` row (its filter, Refresh, Download CSV and the preferences) over a `DataTable` on one `useCollection` (Name with a System `Tag` for Default, Services with a Shared `Tag` and the service names on a `Tooltip`, Type hidden by default, Binding policy, Deployment policy, `TableCellStatus`, `TableCellTime` for Last modified, `TableCellActions` with Edit, Clone and Delete behind a `ConfirmDialog`). Create and Edit open a large `Drawer` form (Name, Description, Active `Switch`, binding and deployment policy `RadioGroup`s). Loading draws `Skeleton`s; the first load of the services and no services draw one `ListState`; a 403 shows the permission state and a 404 not found. With your data, create, edit, clone and delete emit and their toasts wait for the app's `pending` and `actionError`; with the sample they apply at once. Its toasts go through `toast` into the app's one toast region. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-deployment-settings/account-deployment-settings.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-deployment-settings")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [Pagination](../../components/pagination.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [Table](../../components/table.md), `TableCellActions`, `TableCellCategory`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-form`, `azion-ui-tables`, `azion-ui-lists`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

build and deployment; deployment settings; deployment defaults; binding policy; deployment policy; environment bindings; rebind environment; shared deployment setting; build e deploy; configurações de deploy; padrões de deploy; política de deploy; vincular ambiente

How every deploy in the account routes. A Deployment Setting holds a binding policy (whether a version locks the resource IDs it shipped with) and a deployment policy (one live version, a URL per version, or Always latest: every build of a resource it uses is deployed automatically, with no manual deploy or rollback and one environment only); every environment of every service publishes with exactly one, linked automatically to a setting that matches its own deployment policy. The page is split into three tabs: Deployment Settings, where an admin manages the settings themselves; Services, where they see which environment publishes with which setting and point two environments at the same setting so one deploy reaches both; and Service defaults, the defaults the next service starts with. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Account-wide defaults for how new resources deploy, saved together.
- An overview of which environment uses which shared configuration, with a way to rebind each one in place.
- Managing a list of reusable deployment or routing configurations.

## When not to use

- The deployment settings of one service: use `edit/edit-resource#DeployableSettings`.
- Only the create form: use `create/create-drawer#DeploymentSettings`.
- Running a deploy: use `create/create-deploy-drawer`.

## Building blocks

- A. Page heading — `PageHeader`, `Button` (required)
- B. What a Deployment Setting is — `Alert` (required)
- C. Tabs — `Tabs` (required)
- D. Service defaults tab — `Card`, `Item`, `SettingsRow`, `Select`, `Switch`, `SaveBar` (required)
- E. Services tab — `PropertyFilter`, `Tag`, `Select`, `Pagination`, `TableCellLink`, `Card` (required)
- F. Deployment Settings controls — `CollectionControls` (required)
- G. Deployment Settings table — `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `Card`, `Tag`, `DropdownMenu`, `ConfirmDialog`, `ListState`, `useCollection` (required)
- H. Create and edit drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Textarea`, `RadioGroup` (required)
- I. Loading and no services — `Skeleton` (conditional)
- Outcomes — through `toast`
- J. Shortcut keycap — `Kbd` (optional)

What each part takes: [account-deployment-settings/api.md](account-deployment-settings/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it fetches nothing. `DeploymentSettingsProps`, `DeploymentSettingsSetting`, `DeploymentSettingsService` and the other types are exported from `account-deployment-settings.vue`, and `sample.ts` holds the sample settings, services and defaults the block renders when those props are left out (and never while `loading` is set).

Prop: `settings`, `services`, `defaults`, `defaultDraft`, `currentUser`, `loading`, `saving`, `error`, `loadError`, `pending`, `actionError`, `labels`.

Event: `save`, `discard`, `refresh`, `bind`, `create`, `update`, `clone`, `delete`, `retry`.

Every prop, event and type, with the go-live code: [account-deployment-settings/api.md](account-deployment-settings/api.md#data).

## Do

- Guard unsaved entries: while the create and edit drawer is open and differs from how it opened, it registers with `useLeaveGuard` from `@aziontech/ui/use-leave-guard`, so Cancel, Escape, the overlay and a route change ask before discarding (the unsaved-changes `ConfirmDialog`, as `edit/edit-rule-builder` does). A submit that the page answers by closing the drawer never asks.
- Offer only settings whose deployment policy fits the environment's (Versioned with Versioned; Single with Single or Always latest), and an Always latest setting only while no other environment uses it.
- Say when a setting is shared, in the table and on every environment row, and warn when a rebind makes a deploy reach more services.
- Keep the defaults behind one SaveBar, and say that Default is never changed when Apply to existing is on.
- Say how many services fall back to Default before a setting is deleted.

## Don't

- Don't offer Edit, Clone or Delete on Default; every environment falls back to it.
- Don't apply the defaults to existing settings without the explicit switch.
- Don't let the deployment policy change on an existing setting; the environments bound to it depend on it.

## Copy

- **Translate or reword through `labels`:** every string lives in `deployment-settings-copy.ts`; pass `labels` with any key (`{ title: 'Build e implantação' }`) to replace it.
- **Title:** `Build and deployment`. **Action:** `Create deployment setting`; the drawer titles `Create deployment setting` and `Edit deployment setting`, the submits `Create deployment setting` and `Save changes`. The label does not change on the way in.
- **No match:** `No matching services`, `No service matches these filters.`, `Clear filters`.
- **Tabs:** `Deployment Settings`, `Services`, `Service defaults`.
- **Policies:** `Strict`, `Flexible`; `Single`, `Versioned`, `Always latest`.
- **Tags:** `System`, `Shared`, `Linked Automatically`, `Shared by 2 Services`, `1 on a Shared Setting`.
- **Toasts:** `Deployment defaults saved.`, `checkout-api in Production now publishes with storefront-production.`, `preview-versioned created.`, `legacy-rollout deleted.`
- **Errors:** `This field is required.`, `A Deployment Setting with this name already exists.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The three tabs follow the APG tabs pattern (arrow keys move between them); the Service defaults tab announces `Unsaved changes` while the defaults differ from the saved ones.
- Every environment `Select` is named `Deployment Setting for <service> <environment>`; the default `Select`s and the Switch take their row's title as their name.
- The services search is named, and a search with no match is announced as a status.
- The filter is named Filter deployment settings; Refresh and Download CSV are icon buttons with an accessible name and a tooltip; the row menu is named `Actions for <setting>`.
- The Services cell is focusable so its tooltip with the service names is reachable by keyboard.
- The SaveBar motion has a `motion-reduce` fallback.
- `⌘ S` (`Ctrl S` off Apple) saves the deployment defaults while the `SaveBar` shows unsaved changes, the same as Save, and stops the browser's own save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Deployment Setting drawer from any field, the same as Create deployment setting or Save changes; that button carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the `settings`, `services` and `defaults` props (the sample when left out): four services and five settings (Default, one shared by two services, one versioned, one dedicated, one inactive) with defaults, rebinding, the property filter, Refresh, Download CSV, preferences, create, edit, clone and delete wired.
- UnsavedChanges: opens on Service defaults (`tab`) with the binding policy changed (`defaultDraft`); the tab's unsaved dot and the SaveBar with Discard and Save.
- Empty: no service yet (`services` is `[]` and `settings` holds only Default); the Services tab shows the `ListState` empty state and the table holds only Default.
- Loading: the first load (`loading` with no `settings`); Skeletons and the table's loading rows.
- Error: the page data failed to load (`loadError`); a danger `Alert` with the reason and Try again replaces the tabs, and a 403 or 404 shows its own `EmptyState`.

## Related

- `create/create-drawer#DeploymentSettings`: the create form this page opens.
- `edit/edit-resource#DeployableSettings`: the deployment settings of one service.
- `view/view-table`: the list pattern of the Deployment Settings table.
- `edit/edit-resource#UnsavedChanges`: the SaveBar pattern of the defaults.

## Variants

- `Default` — primary (the files below)
- `UnsavedChanges` — Opens on Service defaults with the binding policy changed from Strict to Flexible: the tab shows its unsaved dot and the SaveBar says You have unsaved changes. with Discard and Save; Save confirms with a toast and Discard puts the saved value back.
- `Empty` — An account with no service yet: the Services tab shows its `ListState` empty state and the Deployment Settings table holds only Default.
- `Loading` — The first load: Skeletons in place of the default Selects and the services, and the table's loading rows.
- `Error` — The page data did not load (`loadError`): a danger `Alert`, The deployment settings didn't load., with the reason and Try again (`retry`) replaces the tabs; a 403 shows the permission state and a 404 not found instead. No sample shows.

Each variant is the same screen in another state: `get_block("account/account-deployment-settings", { variant })`, or the file under `blocks/account/account-deployment-settings/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-deployment-settings`, or read every file on [account-deployment-settings/code.md](account-deployment-settings/code.md).

- `blocks/account/account-deployment-settings/account-deployment-settings.vue` (`Default`)
- `blocks/account/account-deployment-settings/sample.ts`
- `blocks/account/account-deployment-settings/deployment-policies.ts`
- `blocks/account/account-deployment-settings/use-setting-actions.ts`
- `blocks/account/account-deployment-settings/deployment-settings-copy.ts`
- `blocks/account/account-deployment-settings/parts/deployment-defaults-group.vue`
- `blocks/account/account-deployment-settings/parts/deployment-notices.vue`
- `blocks/account/account-deployment-settings/parts/deployment-save-bar.vue`
- `blocks/account/account-deployment-settings/parts/deployment-services-group.vue`
- `blocks/account/account-deployment-settings/parts/deployment-setting-drawer.vue`
- `blocks/account/account-deployment-settings/parts/deployment-settings-table.vue`
