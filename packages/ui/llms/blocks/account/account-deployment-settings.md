# AccountDeploymentSettings (`account/account-deployment-settings`)

> How every deploy in the account routes, on three tabs: the Deployment Settings, the environments of each service with the setting they publish with, and the defaults of the next service. Use it for account-wide deployment policies; for the settings of one service use `edit/edit-resource#DeployableSettings`.

- Surface: app
- Source: `blocks/account/account-deployment-settings/account-deployment-settings.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-deployment-settings")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [Pagination](../../components/pagination.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [RadioGroup](../../components/radio-group.md), [ResourceActions](../../components/resource-actions.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [Table](../../components/table.md), `TableCellCategory`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-form`, `azion-ui-tables`, `azion-ui-lists`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

build and deployment; deployment settings; deployment defaults; binding policy; deployment policy; environment bindings; rebind environment; shared deployment setting; build e deploy; configurações de deploy; padrões de deploy; política de deploy; vincular ambiente; build deployment settings; deploy configuration; workload deployment defaults; build settings; create deployment settings; deployment settings drawer; configurações de build; implantação; criar configuração de deploy

How every deploy in the account routes. A Deployment Setting holds a binding policy (whether a version locks the resource IDs it shipped with) and a deployment policy (one live version, a URL per version, or Always latest: every build of a resource it uses is deployed automatically, with no manual deploy or rollback and one environment only); every environment of every service publishes with exactly one, linked automatically to a setting that matches its own deployment policy. The page is split into three tabs: Deployment Settings, where an admin manages the settings themselves; Services, where they see which environment publishes with which setting and point two environments at the same setting so one deploy reaches both; and Service defaults, the defaults the next service starts with. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Account-wide defaults for how new resources deploy, saved together.
- An overview of which environment uses which shared configuration, with a way to rebind each one in place.
- Managing a list of reusable deployment or routing configurations.

## When not to use

- The deployment settings of one service: use `edit/edit-resource#DeployableSettings`.
- Running a deploy: use `create/create-deploy-drawer`.

## Building blocks

- A. Page heading — `PageHeader`, `Button` (required)
- B. What a Deployment Setting is — `Alert` (required)
- C. Tabs — `Tabs` (required)
- D. Service defaults tab — `Card`, `Item`, `SettingsRow`, `Select`, `Switch`, `SaveBar` (required)
- E. Services tab — `PropertyFilter`, `Tag`, `Select`, `Pagination`, `TableCellLink`, `Card` (required)
- F. Deployment Settings controls — `CollectionControls` (required)
- G. Deployment Settings table — `DataTable`, `ResourceActions`, `TableCellStatus`, `TableCellTime`, `Card`, `Tag`, `ConfirmDialog`, `ListState`, `useCollection` (required)
- H. Create and edit drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Textarea`, `RadioGroup` (required)
- I. Loading and no services — `Skeleton` (conditional)
- Outcomes — through `toast`
- J. Shortcut keycap — `Kbd` (optional)

What each part takes: [account-deployment-settings/api.md](account-deployment-settings/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it fetches nothing. `DeploymentSettingsProps`, `DeploymentSettingsSetting`, `DeploymentSettingsService` and the other types are exported from `account-deployment-settings.vue`, and `sample.ts` holds the settings, services and defaults the preview passes. The page never imports it: with no `settings` and no `services`, each tab shows its empty state. `sample-requests.ts` answers the events in the preview the way your app does.

| Prop | Type | What it does |
| --- | --- | --- |
| `settings` | `DeploymentSettingsSetting[]` | Every Deployment Setting; the one with `system: true` is Default. Creates, edits, clones and deletes come back through this prop. Left out, the table shows its empty state. |
| `services` | `DeploymentSettingsService[]` | Every service with its environments and the setting each publishes with. Rebinds show at once. Left out, the Services tab shows its empty state. |
| `defaults` | `DeploymentSettingsDefaults` | The saved new service defaults; Discard returns to them. Left out, they are Strict and Single. |
| `defaultDraft` | `Partial<DeploymentSettingsDefaultsValues>` | Unsaved edits the defaults open with, so the SaveBar shows at once. |
| `currentUser` | `string` | Who a change is stamped with in Last modified. |
| `loading` | `boolean` | The page data is loading. With no settings it is the first load (Skeletons, table loading rows); with settings Refresh spins. |
| `saving` | `boolean` | The defaults save is in flight: Save spins and Discard locks. When it turns off without `error`, the defaults are kept and toasted. |
| `error` | `string` | Why the defaults save failed, shown in a danger toast with Try again; the edits are kept. |
| `loadError` | `ResourceErrorInput` | Why the page data could not load: a danger `Alert` with Try again (emits `retry`) replaces the tabs. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `pending` | `boolean` | The app is carrying out the last create, edit or clone; when it turns off the page toasts the result. |
| `actionError` | `string` | Why that action failed: a danger toast with Try again, which emits the same action again. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog, which stays open for another try. |
| `labels` | `DeploymentSettingsLabels` | Copy that replaces the English defaults, key by key (`deployment-settings-copy.ts`). |
| `serviceHref` | `(service: DeploymentSettingsService) => string` | The address of a service's page; without it the service name is plain text. |
| `v-model:tab` | `DeploymentSettingsTab` | The open tab, `settings` by default. |

| Event | Payload | When |
| --- | --- | --- |
| `save` | `(event, values)` | Save in the SaveBar; `values` are the defaults and `applyToExisting`. |
| `discard` | `(event)` | Discard in the SaveBar; the defaults are already back to the saved ones. |
| `refresh` | `(event)` | Refresh in the table controls. |
| `bind` | `({ serviceId, environment, settingId })` | An environment was pointed at another setting; the list already shows it. |
| `create` | `(event, setting)` | The drawer created a setting; `id` is empty and it shows once the app adds it. |
| `update` | `(event, setting)` | The drawer saved an edited setting; it shows once the app passes it back. |
| `clone` | `(event, { source, copy })` | Clone in the row menu; `copy.id` is empty and it shows once the app adds it. |
| `delete` | `(event, setting)` | The delete dialog was confirmed; the row goes once the app removes it, and the app points its environments at Default. |
| `retry` | `(event)` | Try again in the load error `Alert`. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { useDeploymentSettings, useSaveDeploymentDefaults } from '@/api'
  import AccountDeploymentSettings from './account-deployment-settings.vue'

  const { data, pending, refresh } = useDeploymentSettings()
  const { run: saveDefaults, pending: saving, error } = useSaveDeploymentDefaults()
  const saveError = "The request didn't reach the server. Your changes are kept."
</script>

<template>
  <AccountDeploymentSettings
    :settings="data?.settings ?? []"
    :services="data?.services ?? []"
    :defaults="data?.defaults"
    :loading="pending"
    :saving="saving"
    :error="error ? saveError : ''"
    @refresh="refresh"
    @save="(_event, values) => saveDefaults(values)"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither. Pass `:load-error` and `@retry` from the load, and persist `bind`, `create`, `update` and `clone` the same way, with `pending` and `actionError` from those requests, and `delete` with `deleting` and `deleteError` from its own.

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
- **Tags:** `System`, `Shared`, `Linked automatically`, `Shared by 2 Services`, `1 on a Shared Setting`.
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

- Default: the `settings`, `services` and `defaults` props: four services and five settings (Default, one shared by two services, one versioned, one dedicated, one inactive) with defaults, rebinding, the property filter, Refresh, Download CSV, preferences, create, edit, clone and delete wired.
- UnsavedChanges: opens on Service defaults (`tab`) with the binding policy changed (`defaultDraft`); the tab's unsaved dot and the SaveBar with Discard and Save.
- Empty: no service yet (`services` is `[]` and `settings` holds only Default); the Services tab shows the `ListState` empty state and the table holds only Default.
- Loading: the first load (`loading` with no `settings`); Skeletons and the table's loading rows.
- Error: the page data failed to load (`loadError`); a danger `Alert` with the reason and Try again replaces the tabs, and a 403 or 404 shows its own `EmptyState`.

## Related

- `create/create-drawer`: the drawer for other items that live inside a resource.
- `edit/edit-resource#DeployableSettings`: the deployment settings of one service.
- `view/view-table`: the list pattern of the Deployment Settings table.
- `edit/edit-resource#UnsavedChanges`: the SaveBar pattern of the defaults.

## Variants

- `Default` — primary (the files below)
- `UnsavedChanges` — Use while the defaults differ from the saved ones: Service defaults shows its unsaved dot and a SaveBar with Discard and Save.
- `Empty` — Use for an account with no service yet: the Services tab shows its empty state and the table holds only Default.
- `Loading` — Use on the first load: Skeletons in place of the default Selects and the services, and loading rows in the table.
- `Error` — Use when the page data did not load: a danger alert with the reason and Try again replaces the tabs; a 403 or a 404 shows its own state instead.

Each variant is the same screen in another state: `get_block("account/account-deployment-settings", { variant })`, or the file under `blocks/account/account-deployment-settings/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-deployment-settings`, or read every file on [account-deployment-settings/code.md](account-deployment-settings/code.md).

- `blocks/account/account-deployment-settings/account-deployment-settings.vue` (`Default`)
- `blocks/account/account-deployment-settings/sample.ts`
- `blocks/account/account-deployment-settings/sample-requests.ts`
- `blocks/account/account-deployment-settings/deployment-policies.ts`
- `blocks/account/account-deployment-settings/use-setting-actions.ts`
- `blocks/account/account-deployment-settings/deployment-settings-copy.ts`
- `blocks/account/account-deployment-settings/parts/deployment-defaults-group.vue`
- `blocks/account/account-deployment-settings/parts/deployment-notices.vue`
- `blocks/account/account-deployment-settings/parts/deployment-save-bar.vue`
- `blocks/account/account-deployment-settings/parts/deployment-services-group.vue`
- `blocks/account/account-deployment-settings/parts/deployment-setting-drawer.vue`
- `blocks/account/account-deployment-settings/parts/deployment-settings-table.vue`
