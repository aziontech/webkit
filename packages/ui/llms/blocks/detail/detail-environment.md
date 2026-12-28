# DetailEnvironment (`detail/detail-environment`)

> One environment of a service, such as production or staging: what serves there now, who can reach it, how it gets new versions and which domains point at it, with a Settings tab to change or delete it. For the service with all its environments use `detail/detail-resource`.

- Surface: app
- Source: `blocks/detail/detail-environment/detail-environment.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-environment")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), `DataTableSkeleton`, [EmptyState](../../components/empty-state.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [PageTabs](../../components/page-tabs.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), `use-announcer`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-navigation`, `azion-ui-form`, `azion-ui-states`, `azion-ui-tables`

## Asked as

environment page; environment overview; environment settings; environment detail; one environment; staging environment; production environment; deployment environment; edit environment; delete environment; ip allowlist; branch tracking; robots policy; página do ambiente; visão geral do ambiente; configurações do ambiente; excluir ambiente; página del entorno; resumen del entorno; configuración del entorno; eliminar entorno

The page of one environment of a service (staging, production, a preview). The person lands here from the service's environment switch or a deployment to answer three questions: what is serving here now, who can reach it and how it gets new versions, and which addresses point at it. Overview answers them on one screen; Settings changes them; the Danger zone removes the environment. It is the page the create-drawer's Create environment leads to once the environment exists.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The service page (`detail/detail-resource`) links each environment here at `/services/:service/environments/:id`.

## When to use

- The page of one environment, opened from a service, a deployment or a domain.
- Changing an environment's deployment policy, robots policy, IP allowlist or branch tracking after it was created.
- Deleting an environment, with the domains that stop resolving named first.

## When not to use

- Creating an environment: use the `CreateEnvironment` state of `create/create-drawer`.
- The service with all its environments, versions and topology: use `detail/detail-resource`.
- The full deployment history with filters: use the `Deployments` state of `view/view-table`.
- The build and deploy settings shared by environments: use `account/account-deployment-settings`.

## Building blocks

- A. Page heading and tabs — `PageTabs`, `Tabs` (required)
- B. Failed load — `Alert` (required)
- C. Summary card — `Card`, `KeyValueList`, `StatusIndicator`, `TableCellLink`, `CopyText`, `Skeleton` (required)
- D. Deployments — `Subheader`, `DataTable`, `TableCellLink`, `Tag`, `TableCellTime`, `EmptyState`, `Button` (required)
- E. Domains — `TableCellStatus` (required)
- F. Settings form — `SettingsGroup`, `SettingsRow`, `Item`, `Input`, `Textarea`, `Select`, `Switch`, `FieldError` (required)
- G. Save bar — `SaveBar`, `Kbd`, `ConfirmDialog` (required)
- H. Danger zone — `ConfirmDialog` (required)
- I. Not found — `EmptyState` (required)

What each part takes: [detail-environment/api.md](detail-environment/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it calls no API. Every type is exported from `detail-environment.vue`; `sample.ts` holds the environment `variants/preview.vue` passes (staging of acme-store), its runs, its domains and the service's environment names; the block never reads it. A left-out `environment`, with no `loading` and no `error`, shows the not-found page; a given `environment` with no `deployments` or `domains` shows their empty cards.

| Prop | Type | What it does |
| --- | --- | --- |
| `environment` | `DetailEnvironmentRecord` | The environment and its settings; left out, the not-found page. |
| `deployments` | `EnvironmentDeployment[]` | The latest runs to it, newest first; five is plenty, View all opens the rest. |
| `domains` | `EnvironmentDomain[]` | The domains that route to it. |
| `environmentNames` | `string[]` | Every environment name of the service, so a rename stays unique. |
| `loading` | `boolean` | The environment is loading. |
| `error` | `string` | Why the load failed. |
| `notFound` | `boolean` | No environment has the ID; `environmentId` names it. |
| `draft` | `Partial<EnvironmentSettings>` | Edits the form opens with, such as a draft kept across a reload; applied once. |
| `saving`, `saveError` | `boolean`, `string` | The save in flight and why it failed. |
| `deleteDisabledReason` | `string` | Why the environment cannot be deleted; empty when it can. |
| `deleting`, `deleteError` | `boolean`, `string` | The delete in flight and why it was refused. |
| `notify` | `boolean` | Raises the deleted toast when the delete lands (default `true`). |
| `environmentId` | `string` | The ID the address asked for, named on the not-found page. |
| `labels` | `DetailEnvironmentLabels` | Copy that replaces the English defaults, key by key. |

| Model | Type | What it holds |
| --- | --- | --- |
| `v-model:tab` | `'overview' \| 'settings'` | The open tab. |
| `v-model:deleteOpen` | `boolean` | The delete confirmation is open. |

| Event | Payload | When |
| --- | --- | --- |
| `save` | `(event, values)` | Save or ⌘ S with a valid form; `values` is `EnvironmentSettings`. |
| `delete` | `(event, environment)` | The delete confirmation was confirmed. |
| `retry` | `(event)` | Try again in the error alert. |
| `deploy` | `(event)` | Deploy in the empty Deployments card. |
| `add-domain` | `(event)` | Add domain, in the band or its empty card. |
| `deployment-click` | `(event, deployment)` | A deployment row was clicked or opened with Enter. |

To go live, render the block from a route that owns the requests:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { useDeleteEnvironment, useEnvironment, useSaveEnvironment } from '@/api'
  import DetailEnvironment, { type EnvironmentSettings } from './detail-environment.vue'

  const route = useRoute()
  const router = useRouter()
  const environmentId = String(route.params.environmentId)
  const { data, pending, error, notFound, refresh } = useEnvironment(environmentId)
  const { save, saving, saveError } = useSaveEnvironment(environmentId)
  const { remove, deleting, deleteError } = useDeleteEnvironment(environmentId)
  const tab = ref<'overview' | 'settings'>('overview')
  const deleteOpen = ref(false)

  const onSave = async (_event: Event, values: EnvironmentSettings) => {
    await save(values)
    if (!saveError.value) await refresh()
  }
  const onDelete = async () => {
    await remove()
    if (!deleteError.value) await router.replace('/environments')
  }
</script>

<template>
  <DetailEnvironment
    v-model:tab="tab"
    v-model:delete-open="deleteOpen"
    :environment-id="environmentId"
    :environment="data?.environment"
    :deployments="data?.deployments"
    :domains="data?.domains"
    :environment-names="data?.environmentNames"
    :loading="pending"
    :error="error?.message ?? ''"
    :not-found="notFound"
    :saving="saving"
    :save-error="saveError?.message ?? ''"
    :deleting="deleting"
    :delete-error="deleteError?.message ?? ''"
    @save="onSave"
    @delete="onDelete"
    @retry="refresh"
    @deploy="router.push('/deploy')"
    @add-domain="router.push('/domains/create')"
    @deployment-click="(_event, deployment) => router.push(`/deployments/${deployment.id}`)"
  />
</template>
```

Then delete `sample.ts` and `variants/`; nothing else imports the sample.

The settings draft registers with the shared leave guard: install it once with `installLeaveGuard(router)` and every route change asks while the settings hold edits. The page also exposes `confirmLeave()`, which asks with the same dialog and resolves `true` when the page may be left, for an app that runs its own guard: `onBeforeRouteLeave(() => pageEl.value?.confirmLeave())`.

### When a value is missing

| Block field | What to pass | What the page shows |
| --- | --- | --- |
| `environment` | nothing, or set `notFound` | the Not found state |
| `deploymentSetting` | `null` | the summary says None |
| `deployments`, `domains` | only the rows of this environment | the rows as they are: the block filters nothing |

`deploymentPolicy`, `robotsPolicy` and `branchTracking` take the values of the create drawer: `single_version`, `versioned_urls`; `preserve_origin`, `index`, `noindex`; `branch_is`, `branch_starts_with`, `branch_ends_with`. `save` carries every value of the form, so send them as one update.

## Do

- Show what serves now in the first band, with its version, before any setting.
- Say what each policy means where it is chosen and where it is shown.
- Keep the edits when the person switches tabs, and mark the Settings tab while they are unsaved.
- Check the allowlist on save and name the first wrong entry.
- Name the domains that stop resolving before a delete, and explain with `disabledReason` why one is not possible.

## Don't

- Don't open a drawer for these settings; the environment has its own Settings tab.
- Don't save on change or without the SaveBar; the person decides when the policy changes.
- Don't hide Deployments or Domains when the API needs another call for them; fetch them and pass them.
- Don't disable Delete without a reason, and don't delete without the typed name.
- Don't put the environment name in a visible `h1` above the tabs; the summary card names it.

## Copy

- **Tabs:** "Overview", "Settings".
- **Status:** "Serving AZ4K2MNB", "Deploying AZ4K9QPL", "No deployment".
- **Bands:** "Deployments" ("The latest runs to staging."), "Domains" ("The addresses that route to staging."), "General", "Settings", "Protection", "Branch tracking", "Danger zone".
- **Empty:** "Nothing deployed to staging yet"; "No domains route to staging".
- **Errors:** "Enter a name for the environment.", "The service already has an environment named production.", "192.0.2.300 is not an IPv4 address or CIDR range, such as 203.0.113.0/24.", "Enter the branch to track, such as main."
- **Delete:** "Delete environment" on the button, the dialog title and its confirm; the toast "staging deleted."
- **Not found:** "Environment not found", "No environment has the ID 4417299. It may have been deleted, or it belongs to another account."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.
- **Translate or reword through `labels`:** every string lives in `lib/environment-copy.ts`; pass `labels` with any key (`{ tabOverview: 'Summary' }`) to replace it.

## Accessibility

- The layout owns `main`; the hidden `h1` names the environment, and the not-found title is the `h1` there.
- The tabs are `PageTabs`: arrow keys move between them, and the dirty dot has a text equivalent.
- Every control in a `SettingsRow` takes the row title as its `aria-label` (the Branch match row names its pattern field "Branch match pattern"); Name is `required` on the control; errors are tied with `aria-describedby` and focus moves to the first one on Save.
- ⌘ S saves only while keyboard shortcuts are on; the Save button carries `aria-keyshortcuts` then.
- The delete dialog traps focus, is named by its title and labels its input by the prompt; a disabled Delete stays focusable and reads its reason.
- Statuses are words, never colour alone.

## States

- Default: the Overview of staging: Serving the current version with Deploying beside it for the run that builds, the allowlist, branch tracking, the deployments and the domains.
- Settings: the Settings tab with every band and the Danger zone.
- SaveError: the Settings tab with unsaved edits, the policy warning, the SaveBar up and the save error at the top.
- NoDeployments: a new environment with public access, no branch tracking and both empty cards.
- Loading: skeletons under the tabs; opened on Settings, its bands hold skeleton rows (`parts/environment-settings-skeleton.vue`) until the environment arrives.
- Error: a danger `Alert` with Try again under the tabs.
- NotFound: the Environment not found page.
- Delete: the delete confirmation open from the Danger zone.

## Related

- `create/create-drawer`: Create environment and Add domain, opened from this page.
- `detail/detail-resource`: the service the environment belongs to.
- `view/view-table`: its Deployments state is where View all leads.
- `account/account-deployment-settings`: the Deployment Settings an environment builds with.
- `edit/edit-delete-dialog`: the confirmation behind Delete.

## Variants

- `Default` — primary (the files below)
- `Settings` — Use to open the page on its settings: pass `settings` as the tab. Editing a field raises the save bar.
- `SaveError` — Use when a save failed: pass the message in `saveError`. The edits stay, with the save bar up.
- `NoDeployments` — Use for a new environment: pass no deployments and no domains, and each card offers its first action.
- `Loading` — Use while the environment loads: pass `loading`. The tabs stay over skeletons.
- `Error` — Use when the environment could not load: pass the message in `error`, and answer `retry`.
- `NotFound` — Use when no environment has the ID: pass `notFound` with the ID, and the page offers the way back.
- `Delete` — Use to open the delete confirmation: it names the domains that stop resolving and asks for the name.

Each variant is the same screen in another state: `get_block("detail/detail-environment", { variant })`, or the file under `blocks/detail/detail-environment/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add detail/detail-environment`, or read every file on [detail-environment/code.md](detail-environment/code.md).

- `blocks/detail/detail-environment/detail-environment.vue` (`Default`)
- `blocks/detail/detail-environment/composables/use-environment-draft.ts`
- `blocks/detail/detail-environment/lib/environment-copy.ts`
- `blocks/detail/detail-environment/lib/environment-vocabulary.ts`
- `blocks/detail/detail-environment/parts/environment-danger-zone.vue`
- `blocks/detail/detail-environment/parts/environment-deployments.vue`
- `blocks/detail/detail-environment/parts/environment-domains.vue`
- `blocks/detail/detail-environment/parts/environment-not-found.vue`
- `blocks/detail/detail-environment/parts/environment-save-bar.vue`
- `blocks/detail/detail-environment/parts/environment-settings-skeleton.vue`
- `blocks/detail/detail-environment/parts/environment-settings.vue`
- `blocks/detail/detail-environment/parts/environment-summary-card.vue`
- `blocks/detail/detail-environment/parts/environment-tab-bar.vue`
- `blocks/detail/detail-environment/sample.ts`
