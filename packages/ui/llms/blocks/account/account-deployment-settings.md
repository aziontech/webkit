# AccountDeploymentSettings (`account/account-deployment-settings`)

> The account's Build and deployment settings. A `PageHeader` with Documentation and the primary Create deployment setting, a closable info `Alert` that explains what a Deployment Setting is, then three `SettingsGroup`s. New service defaults: a flush `Card` of `SettingsRow`s in an `Item.List` with a binding policy `Select`, a deployment policy `Select` and an Apply to existing `Switch`, saved through a `SaveBar` that appears only with unsaved changes (Discard, Save). All services: a collapsible `Accordion` whose trigger counts the services and tags how many share a setting; inside, a search `Input` (a `ListState` with Clear search when nothing matches) and, ten services per page with `Pagination`, one row per environment with environment and policy `Tag`s, a `Select` that rebinds it to a matching Deployment Setting (inactive ones disabled), and Linked automatically and Shared `Tag`s; a rebind ends in a toast that warns when the setting now reaches several services. Deployment Settings: the view-table `CollectionControls` row (its filter, Refresh, Download CSV and the preferences) over a `DataTable` on one `useCollection` (Name with a System `Tag` for Default, Services with a Shared `Tag` and the service names on a `Tooltip`, Type hidden by default, Binding policy, Deployment policy, `TableCellStatus`, `TableCellTime` for Last modified, `TableCellActions` with Edit, Clone and Delete behind a `ConfirmDialog`). Create and Edit open a large `Drawer` form (Name, Description, Active `Switch`, binding and deployment policy `RadioGroup`s). Loading draws `Skeleton`s; a failed load (`loadError`) draws a danger `Alert` with Retry; no services draws a `ListState` no-data state. Create, edit, clone and delete only emit: the app changes `settings`, and the toast waits for the app (`pending`, then `actionError` with Retry, or success). Its toasts go through `toast` into the app's one toast region. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-deployment-settings/account-deployment-settings.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-deployment-settings")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [Field](../../components/field.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [Pagination](../../components/pagination.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [Table](../../components/table.md), `TableCellActions`, `TableCellCategory`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `use-shortcuts`
- Skills: `azion-ui-form`, `azion-ui-tables`, `azion-ui-lists`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

build and deployment; deployment settings; deployment defaults; binding policy; deployment policy; environment bindings; rebind environment; shared deployment setting; build e deploy; configurações de deploy; padrões de deploy; política de deploy; vincular ambiente

How every deploy in the account routes. A Deployment Setting holds a binding policy (whether a version locks the resource IDs it shipped with) and a deployment policy (one live version, or a URL per version); every environment of every service publishes with exactly one, linked automatically to a setting that matches its own deployment policy. On this page an admin sets the defaults the next service starts with, sees which environment publishes with which setting, points two environments at the same setting so one deploy reaches both, and manages the settings themselves. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Account-wide defaults for how new resources deploy, saved together.
- An overview of which environment uses which shared configuration, with a way to rebind each one in place.
- Managing a list of reusable deployment or routing configurations.

## When not to use

- The deployment settings of one service: use `edit/edit-resource#DeployableSettings`.
- Only the create form: use `create/create-drawer#DeploymentSettings`.
- Running a deploy: use `create/create-deploy-drawer`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Build and deployment` and one sentence that says every environment is linked automatically. Actions: Documentation and the primary `Create deployment setting` at `size="medium"`, which opens the drawer (G).

### B. What a Deployment Setting is — `Alert` (required)

A small info `Alert`, closable, that says what a setting holds (a binding policy, a deployment policy and rollout defaults) and that only a setting with an environment's own deployment policy can be chosen. The page description already says the automatic link and what sharing a setting does; the alert never repeats it. It closes for the session. It sits in the page's parent section, one section gap (`--layout-section-gap`) above the first `SettingsGroup`, never flush against its heading.

### C. New service defaults — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Select`, `Switch`, `SaveBar` (required)

A `SettingsGroup` with an anchor around a flush `Card` and an `Item.List` of `SettingsRow`s: Binding policy and Deployment policy as large `Select`s whose value reads the policy label, then `Apply to existing Deployment Settings` as a compact `Switch`. Changing any of them raises a `SaveBar` (entering and leaving with a short translate and fade, none under reduced motion) that says `You have unsaved changes.` with Discard and Save. With Apply on, the SaveBar names the rewrite instead (`Saving moves 3 settings to the Strict binding policy.`) and Save (or `⌘ S`) first opens a `ConfirmDialog` that lists the settings it changes; only its Save emits `save`. Save emits `save` with the values and spins while `saving` is set; when the save ends without `error` the values are kept, Apply turns off again and a toast says what changed: with Apply on, how many settings now use the binding policy (Default is never changed).

### D. All services — `Accordion`, `Input`, `ListState`, `Tag`, `Select`, `Pagination`, `TableCellLink` (required)

A `SettingsGroup` around a flush `Card` with one collapsible `Accordion` item, closed at first, its trigger a level 3 heading: `All services`, the count and a warning `Tag` with how many services use a shared setting. Inside: a search `Input` over service and setting names (`v-bind="filterProps"` from a `useCollection` over the services), then a list named Services, ten services per page with a `Pagination` under it when more match, so an account with hundreds of services never mounts hundreds of `Select`s, with one entry per service (its name is a `TableCellLink` to the service, with the tooltip `Open <name> in Services`) and one row per environment: the environment and its deployment policy as small `Tag`s, a `Select` named `Deployment Setting for <service> <environment>` that offers only the settings with the same deployment policy (inactive ones disabled), `Linked automatically` while the link was never changed, and `Shared · N services` when the setting reaches more than one. A rebind applies at once and toasts; when the new setting is shared, the toast is a warning that says how many services a deploy now reaches. A search with no match shows a medium `ListState` no-match state (`No matching services`) with Clear search, announced through the page announcer.

### E. Deployment Settings controls — `CollectionControls` (required)

The view-table controls row (`view/view-table`): one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over name, reach (Shared, Dedicated, Unused), binding policy and status, then Refresh, Download CSV (every match through the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters.

### F. Deployment Settings table — `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `Card`, `Tag`, `DropdownMenu`, `ConfirmDialog`, `ListState`, `useCollection` (required)

`DataTable` with `v-bind="tableProps"` in a flush `Card`, newest change first. Name, with a `System` `Tag` on Default; Services, the count with a `Shared` `Tag` when more than one service uses it and the service names on a `Tooltip`; Type (System or Custom as a `TableCellCategory`, hidden by default); Binding policy; Deployment policy; Status as `TableCellStatus`; Last modified as `TableCellTime` with the author. `TableCellActions` named after the setting, absent on Default: Edit, Clone (a copy named `<name>-copy` with no environment), then Delete in its own group, which asks in a `ConfirmDialog` that says how many services fall back to Default. A `ListState` (`size="medium"`), `No matching Deployment Settings` with Clear filters, sits in the table's `#empty` slot.

### G. Create and edit drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Textarea`, `RadioGroup` (required)

This page owns the Deployment Setting form, in a large right `Drawer` (`create/create-drawer#DeploymentSettings` should match it field for field): General (Name, required and unique; Description; Active `Switch`) and Routing and policy (binding policy and deployment policy as `RadioGroup`s with a description each, starting from the saved defaults). Edit opens the same form filled, titled `Edit deployment setting`, with the deployment policy locked because it cannot change after creation. Cancel and the primary `Create deployment setting` or `Save changes`, which applies the setting to the table at once, closes the drawer and emits `create` or `update`. A missing or taken name shows on the field after submit and focus moves to it.

### H. Loading and no services — `Skeleton` (conditional)

On the first load (`loading` with no `settings`), `Skeleton`s take the place of the two default `Select`s and of the services card, and the table shows its loading rows. An account with no service shows a `ListState` no-data state in All services that says each new environment is linked automatically.

### Outcomes — through `toast`

Saving defaults, rebinding, creating, editing, cloning and deleting end in a toast; a rebind onto a shared setting is a warning. Create, edit, clone and delete only emit: the app persists the change, passes the new `settings` back and sets `pending` while it works; when `pending` turns off the page toasts the success, or, with `actionError`, a danger toast with the reason and Retry that sends the same action again. A created or cloned setting is emitted with an empty `id`; the app assigns it. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

### I. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes its records through props and emits every action; it fetches nothing. `DeploymentSettingsProps`, `DeploymentSettingsSetting`, `DeploymentSettingsService` and the other types are exported from `account-deployment-settings.vue`, and `sample.ts` holds the sample settings, services and defaults the block renders when those props are left out (and never while `loading` is set).

| Prop           | Type                                        | What it does                                                                                                                                             |
| -------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `settings`     | `DeploymentSettingsSetting[]`               | Every Deployment Setting; the one with `system: true` is Default. Rebinds apply locally; creates, edits, clones and deletes come back through this prop. |
| `services`     | `DeploymentSettingsService[]`               | Every service with its environments and the setting each publishes with. Pass `[]` for an account with none.                                             |
| `defaults`     | `DeploymentSettingsDefaults`                | The saved new service defaults; Discard returns to them.                                                                                                 |
| `defaultDraft` | `Partial<DeploymentSettingsDefaultsValues>` | Unsaved edits the defaults open with, so the SaveBar shows at once.                                                                                      |
| `currentUser`  | `string`                                    | Who local edits are stamped with in Last modified.                                                                                                       |
| `loading`      | `boolean`                                   | The page data is loading. With no settings it is the first load (Skeletons, table loading rows); with settings Refresh spins.                            |
| `loadError`    | `string`                                    | Why the page data failed to load: a danger `Alert` with the reason and Retry replaces the groups, and no sample shows.                                   |
| `saving`       | `boolean`                                   | The defaults save is in flight: Save spins and Discard locks. When it turns off without `error`, the defaults are kept and toasted.                      |
| `error`        | `string`                                    | Why the defaults save failed, shown in a danger toast with Retry; the edits are kept.                                                                    |
| `pending`      | `boolean`                                   | The app is carrying out the last create, edit, clone or delete; when it turns off the page toasts the result.                                            |
| `actionError`  | `string`                                    | Why that action failed: a danger toast with Retry, which emits the same action again.                                                                    |

| Event     | Payload                                   | When                                                                                          |
| --------- | ----------------------------------------- | --------------------------------------------------------------------------------------------- |
| `save`    | `(event, values)`                         | Save in the SaveBar; `values` are the defaults and `applyToExisting`.                         |
| `discard` | `(event)`                                 | Discard in the SaveBar; the defaults are already back to the saved ones.                      |
| `refresh` | `(event)`                                 | Refresh in the table controls.                                                                |
| `retry`   | `(event)`                                 | Retry in the load-error alert.                                                                |
| `bind`    | `({ serviceId, environment, settingId })` | An environment was pointed at another setting; the list already shows it.                     |
| `create`  | `(event, setting)`                        | The drawer submitted a new setting (`id` empty); it shows once the app adds it to `settings`. |
| `update`  | `(event, setting)`                        | The drawer submitted an edited setting; it shows once the app passes it back.                 |
| `clone`   | `(event, { source, copy })`               | Clone in the row menu (`copy.id` empty); it shows once the app adds it.                       |
| `delete`  | `(event, setting)`                        | The delete dialog was confirmed; the row goes once the app removes it from `settings`.        |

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

## Do

- Offer only settings whose deployment policy matches the environment's; an environment cannot publish with any other.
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
- **No match:** `No matching services`, `No service or setting matches “…”.`, `Clear search`.
- **Sections:** `New service defaults`, `All services`, `Deployment Settings`.
- **Policies:** `Strict`, `Flexible`; `Single`, `Versioned`.
- **Tags:** `System`, `Shared`, `Linked automatically`, `Shared · 2 services`, `1 on a shared setting`.
- **Toasts:** `Deployment defaults saved.`, `checkout-api · Production now publishes with storefront-production.`, `preview-versioned created.`, `legacy-rollout deleted.`
- **Errors:** `This field is required.`, `A Deployment Setting with this name already exists.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- Each section title is an h2 with an anchor; the services accordion trigger is an h3 under it.
- Every environment `Select` is named `Deployment Setting for <service> <environment>`; the default `Select`s and the Switch take their row's title as their name.
- The services search is named, and a search with no match is announced as a status.
- The filter is named Filter deployment settings; Refresh and Download CSV are icon buttons with an accessible name and a tooltip; the row menu is named `Actions for <setting>`.
- The Services cell is focusable so its tooltip with the service names is reachable by keyboard.
- The SaveBar motion has a `motion-reduce` fallback.
- `⌘ S` (`Ctrl S` off Apple) saves the deployment defaults while the `SaveBar` shows unsaved changes, the same as Save, and stops the browser's own save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Deployment Setting drawer from any field, the same as Create deployment setting or Save changes; that button carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the `settings`, `services` and `defaults` props (the sample when left out): four services and five settings (Default, one shared by two services, one versioned, one dedicated, one inactive) with defaults, rebinding, the property filter, Refresh, Download CSV, preferences, create, edit, clone and delete wired.
- UnsavedChanges: the binding policy default changed (`defaultDraft`); the SaveBar with Discard and Save.
- Empty: no service yet (`services` is `[]` and `settings` holds only Default); All services shows a `ListState` no-data state and the table holds only Default.
- Loading: the first load (`loading` with no `settings`); Skeletons and the table's loading rows.
- Error: the page data failed to load (`loadError`); a danger `Alert` with the reason and Retry replaces the groups.

## Related

- `create/create-drawer#DeploymentSettings` — the create form this page opens.
- `edit/edit-resource#DeployableSettings` — the deployment settings of one service.
- `view/view-table` — the list pattern of the Deployment Settings table.
- `edit/edit-resource#UnsavedChanges` — the SaveBar pattern of the defaults.

## Variants

- `Default` — primary (the files below)
- `UnsavedChanges` — The binding policy default changed from Strict to Flexible: the SaveBar says You have unsaved changes. with Discard and Save; Save confirms with a toast and Discard puts the saved value back.
- `Empty` — An account with no service yet: All services shows a `ListState` no-data state and the Deployment Settings table holds only Default.
- `Loading` — The first load: Skeletons in place of the default Selects and the services, and the table's loading rows.
- `Error` — The page data failed to load (`loadError`): a danger `Alert`, The deployment settings couldn't be loaded., with the reason and Retry (`retry`) takes the place of the three groups; no sample shows.

Each variant is the same screen in another state: `get_block("account/account-deployment-settings", { variant })`, or the file under `blocks/account/account-deployment-settings/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-deployment-settings`.

- `blocks/account/account-deployment-settings/account-deployment-settings.vue` (`Default`)
- `blocks/account/account-deployment-settings/sample.ts`
- `blocks/account/account-deployment-settings/deployment-policies.ts`
- `blocks/account/account-deployment-settings/use-setting-actions.ts`
- `blocks/account/account-deployment-settings/deployment-settings-copy.ts`
- `blocks/account/account-deployment-settings/parts/deployment-defaults-group.vue`
- `blocks/account/account-deployment-settings/parts/deployment-save-bar.vue`
- `blocks/account/account-deployment-settings/parts/deployment-services-group.vue`
- `blocks/account/account-deployment-settings/parts/deployment-setting-drawer.vue`
- `blocks/account/account-deployment-settings/parts/deployment-settings-table.vue`
