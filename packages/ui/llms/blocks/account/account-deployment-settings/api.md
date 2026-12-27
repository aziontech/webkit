# AccountDeploymentSettings API (`account/account-deployment-settings`)

> The sections of [AccountDeploymentSettings](../account-deployment-settings.md) this page holds in full: Data.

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
| `pending` | `boolean` | The app is carrying out the last create, edit, clone or delete; when it turns off the page toasts the result. |
| `actionError` | `string` | Why that action failed: a danger toast with Try again, which emits the same action again. |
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

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither. Pass `:load-error` and `@retry` from the load, and persist `bind`, `create`, `update`, `clone` and `delete` the same way, with `pending` and `actionError` from those requests.
