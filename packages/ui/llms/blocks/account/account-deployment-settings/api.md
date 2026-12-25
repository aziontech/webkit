# AccountDeploymentSettings API (`account/account-deployment-settings`)

> The sections of [AccountDeploymentSettings](../account-deployment-settings.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Build and deployment` and one sentence that says every environment is linked automatically. Actions: Documentation and the primary `Create deployment setting` at `size="medium"`, which opens the drawer (H).

### B. What a Deployment Setting is — `Alert` (required)

A small info `Alert`, closable, that says what a setting holds (a binding policy, a deployment policy and rollout defaults) and which settings an environment can choose: a Versioned environment a Versioned setting, a Single one a Single or an Always latest setting. The page description already says the automatic link and what sharing a setting does; the alert never repeats it. It closes for the session. It sits in the page's parent section, one section gap (`--layout-section-gap`) above the tabs, never flush against them.

### C. Tabs — `Tabs` (required)

`Tabs` under the alert with three triggers, in this order: `Deployment Settings` (open first: it holds the page's primary action), `Services` and `Service defaults`. `v-model:tab` (`'settings' | 'services' | 'defaults'`) picks the open tab, so a link or a variant can open one. The Service defaults trigger is marked `dirty` while the defaults have unsaved changes, so the `SaveBar` is never orphaned from the fields it saves. Each tab is one job; the tab label is its heading, so the panels carry no `SettingsGroup` heading of their own. A panel unmounts when it closes, so its filter and page reset; the defaults draft, the rebinds and the table rows live on the page and survive a switch.

### D. Service defaults tab — `Card`, `Item`, `SettingsRow`, `Select`, `Switch`, `SaveBar` (required)

A flush `Card` and an `Item.List` of `SettingsRow`s: Binding policy and Deployment policy as large `Select`s whose value reads the policy label, then `Apply to existing Deployment Settings` as a compact `Switch`. Changing any of them raises a floating `SaveBar` pinned to the bottom of the screen: the page fills the height of the layout, so on a short tab the bar sits under empty space, never over the last row (entering and leaving with a short translate and fade, none under reduced motion) that says `You have unsaved changes.` with Discard and Save. With Apply on, the SaveBar names the rewrite instead (`Saving moves 3 settings to the Strict binding policy.`) and Save (or `⌘ S`) first opens a `ConfirmDialog` that lists the settings it changes; only its Save emits `save`. Save emits `save` with the values and spins while `saving` is set; when the save ends without `error` the values are kept, Apply turns off again and a toast says what changed: with Apply on, how many settings now use the binding policy (Default is never changed).

### E. Services tab — `PropertyFilter`, `Tag`, `Select`, `Pagination`, `TableCellLink`, `Card` (required)

A header row with a `PropertyFilter` named Filter services, the same filter as every list, with the properties Service, Deployment Setting and Environment and free text over service and setting names (`v-bind="propertyFilterProps"` from a `useCollection` over the services), beside the service count and a warning `Tag` with how many services use a shared setting; under it, in a flush `Card`, a list named Services, ten services per page with a `Pagination` under it when more match, so an account with hundreds of services never mounts hundreds of `Select`s, with one entry per service (its name is a `TableCellLink` to the service, with the tooltip `Open <name> in Services`) and one row per environment: the environment and its deployment policy as small `Tag`s, a `Select` named `Deployment Setting for <service> <environment>` that offers only the settings with the same deployment policy (inactive ones disabled), `Linked automatically` while the link was never changed, and `Shared by N services` when the setting reaches more than one. A rebind applies at once and toasts; when the new setting is shared, the toast is a warning that says how many services a deploy now reaches. A filter with no match shows the no-match state of a medium `ListState` (`No matching services`) with a secondary Clear filters, which announces the result count.

### F. Deployment Settings controls — `CollectionControls` (required)

The view-table controls row (`view/view-table`): one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over name, reach (Shared, Dedicated, Unused), binding policy and status, then Refresh, Download CSV (every match through the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters.

### G. Deployment Settings table — `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `Card`, `Tag`, `DropdownMenu`, `ConfirmDialog`, `ListState`, `useCollection` (required)

`DataTable` with `v-bind="tableProps"` in a flush `Card`, newest change first. Name, with a `System` `Tag` on Default; Services, the count with a `Shared` `Tag` when more than one service uses it and the service names on a `Tooltip`; Type (System or Custom as a `TableCellCategory`, hidden by default); Binding policy; Deployment policy; Status as `TableCellStatus`; Last modified as `TableCellTime` with the author. `TableCellActions` named after the setting, absent on Default: Edit, Clone (a copy named `<name>-copy` with no environment), then Delete in its own group, which asks in a `ConfirmDialog` that says how many services fall back to Default. A `ListState` (`size="medium"`), `No matching Deployment Settings` with Clear filters, sits in the table's `#empty` slot.

### H. Create and edit drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Textarea`, `RadioGroup` (required)

This page owns the Deployment Setting form, in a large right `Drawer` (`create/create-drawer#DeploymentSettings` should match it field for field): General (Name, required and unique; Description; Active `Switch`) and Routing and policy (binding policy and deployment policy as `RadioGroup`s with a description each, starting from the saved defaults). Edit opens the same form filled, titled `Edit deployment setting`, with the deployment policy locked because it cannot change after creation. Cancel and the primary `Create deployment setting` or `Save changes`, which applies the setting to the table at once, closes the drawer and emits `create` or `update`. A missing or taken name shows on the field after submit and focus moves to it.

### I. Loading and no services — `Skeleton` (conditional)

On the first load (`loading` with no `settings`), `Skeleton`s take the place of the two default `Select`s and the services card holds one `ListState` whose loading slot draws them, and the table shows its loading rows. An account with no service shows the empty state of that `ListState` (`az-server`) in the Services tab that says each new environment is linked automatically.

### Outcomes — through `toast`

Saving defaults ends in a toast once `saving` turns off without `error`. With the sample, rebinding, creating, editing, cloning and deleting apply at once and toast (a rebind onto a shared setting is a warning). With your `settings`, a rebind only emits and the page toasts once its request resolves; create, edit, clone and delete emit and wait: the app persists the change, passes the new `settings` back and sets `pending` while it works; when `pending` turns off the page toasts the success, or, with `actionError`, a danger toast with the reason and Try again that sends the same action again. A created or cloned setting is emitted with an empty `id`; the app assigns it. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

### J. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes its records through props and emits every action; it fetches nothing. `DeploymentSettingsProps`, `DeploymentSettingsSetting`, `DeploymentSettingsService` and the other types are exported from `account-deployment-settings.vue`, and `sample.ts` holds the sample settings, services and defaults the block renders when those props are left out (and never while `loading` is set).

| Prop | Type | What it does |
| --- | --- | --- |
| `settings` | `DeploymentSettingsSetting[]` | Every Deployment Setting; the one with `system: true` is Default. With the sample, rebinds, creates, edits, clones and deletes apply locally; with yours, rebinds apply locally and the rest come back through this prop. |
| `services` | `DeploymentSettingsService[]` | Every service with its environments and the setting each publishes with. Pass `[]` for an account with none. |
| `defaults` | `DeploymentSettingsDefaults` | The saved new service defaults; Discard returns to them. |
| `defaultDraft` | `Partial<DeploymentSettingsDefaultsValues>` | Unsaved edits the defaults open with, so the SaveBar shows at once. |
| `currentUser` | `string` | Who local edits are stamped with in Last modified. |
| `loading` | `boolean` | The page data is loading. With no settings it is the first load (Skeletons, table loading rows); with settings Refresh spins. |
| `saving` | `boolean` | The defaults save is in flight: Save spins and Discard locks. When it turns off without `error`, the defaults are kept and toasted. |
| `error` | `string` | Why the defaults save failed, shown in a danger toast with Try again; the edits are kept. |
| `loadError` | `ResourceErrorInput` | Why the page data could not load: a danger `Alert` with Try again (emits `retry`) replaces the tabs. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `pending` | `boolean` | The app is carrying out the last create, edit, clone or delete; when it turns off the page toasts the result. |
| `actionError` | `string` | Why that action failed: a danger toast with Try again, which emits the same action again. |
| `labels` | `DeploymentSettingsLabels` | Copy that replaces the English defaults, key by key (`deployment-settings-copy.ts`). |

| Event | Payload | When |
| --- | --- | --- |
| `save` | `(event, values)` | Save in the SaveBar; `values` are the defaults and `applyToExisting`. |
| `discard` | `(event)` | Discard in the SaveBar; the defaults are already back to the saved ones. |
| `refresh` | `(event)` | Refresh in the table controls. |
| `bind` | `({ serviceId, environment, settingId })` | An environment was pointed at another setting; the list already shows it. |
| `create` | `(event, setting)` | The drawer created a setting; with your data `id` is empty and it shows once the app adds it. |
| `update` | `(event, setting)` | The drawer saved an edited setting; with your data it shows once the app passes it back. |
| `clone` | `(event, { source, copy })` | Clone in the row menu; with your data `copy.id` is empty and it shows once the app adds it. |
| `delete` | `(event, setting)` | The delete dialog was confirmed; with the sample the row goes and its environments fall back to Default, with yours once the app removes it. |
| `retry` | `(event)` | Try again in the load error `Alert`. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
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
    @save="(event, values) => saveDefaults(values)"
  />
</template>
```

Then delete `sample.ts` and its import, pass `:load-error` and `@retry` from the load, and persist `bind`, `create`, `update`, `clone` and `delete` the same way, with `pending` and `actionError` from those requests.
