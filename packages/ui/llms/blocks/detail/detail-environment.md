# DetailEnvironment (`detail/detail-environment`)

> The page of one environment of a service, such as production or staging: a visually hidden page heading with its name over sticky `PageTabs` (Overview, Settings; Settings carries the unsaved-changes dot while the form holds edits, and the edits survive switching tabs). Overview opens on a summary `Card`: the name, its description and a `StatusIndicator` (Serving the current version, or No deployment, with a second Deploying indicator and a spinner while a run builds), then a three-column `KeyValueList` with the service as a link, the deployment policy and the robots policy each with its one-line meaning, Access (Public, or the IP allowlist with its entries), Branch tracking, the Deployment Setting as a link, the ID with copy and Created. Under it, Deployments (a `Subheader` with View all over a `DataTable` of the latest runs: version with a Current `Tag`, status with the duration, author and time) and Domains (a `Subheader` with Add domain over a `DataTable`: domain link, certificate, `TableCellStatus`), each with its own empty card and action. Settings edits the same fields in `SettingsGroup` bands of `SettingsRow`s: Name and Description; deployment policy and robots policy `Select`s with a warning `Alert` when the policy changes; an IP allowlist `Switch` that reveals a monospace `Textarea` checked for IPv4 addresses and CIDR ranges; a Branch tracking `Switch` that reveals the branch match and its pattern. A floating `SaveBar` with Discard and Save (⌘ S) appears while the form is dirty, a failed save keeps the edits with a danger Alert, and leaving with edits asks first through the exposed `confirmLeave()`. The Danger zone deletes the environment behind a `ConfirmDialog` with its name as the typed phrase and the domains that stop resolving, or explains with `disabledReason` why it cannot. Loading shows skeletons under the tabs, a failed load a danger Alert with Retry, and an unknown ID an Environment not found page. A page body for the default slot of ConsoleLayout.

- Surface: app
- Source: `blocks/detail/detail-environment/detail-environment.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-environment")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), [EmptyState](../../components/empty-state.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [PageTabs](../../components/page-tabs.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), `use-locale`, `use-shortcuts`, `use-unsaved-changes`, `utils/focus-invalid`
- Skills: `azion-ui-navigation`, `azion-ui-form`, `azion-ui-states`, `azion-ui-tables`

## Asked as

environment page; environment overview; environment settings; environment detail; one environment; staging environment; production environment; deployment environment; edit environment; delete environment; ip allowlist; branch tracking; robots policy; página do ambiente; visão geral do ambiente; configurações do ambiente; excluir ambiente; página del entorno; resumen del entorno; configuración del entorno; eliminar entorno

The page of one environment of a service (staging, production, a preview). The person lands here from the service's environment switch or a deployment to answer three questions: what is serving here now, who can reach it and how it gets new versions, and which addresses point at it. Overview answers them on one screen; Settings changes them; the Danger zone removes the environment. It is the page the create-drawer's Create environment leads to once the environment exists.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The service page (`detail/detail-resource`) links each environment here at `/workloads/:service/environments/:id`.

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

### A. Page heading and tabs — `PageTabs`, `Tabs` (required)

A visually hidden `h1` with the environment name, then `parts/environment-tab-bar.vue`: sticky `PageTabs` with Overview and Settings, bound to the `tab` model so the app can keep it in the URL. The Settings trigger is `dirty` while the form holds edits, which survive switching tabs.

### B. Failed load — `Alert` (required)

When `error` is set, a danger `Alert` with the message and Retry takes the body under the tabs.

### C. Summary card — `Card`, `KeyValueList`, `StatusIndicator`, `Link`, `CopyText`, `Skeleton` (required)

`parts/environment-summary-card.vue`, a flush `Card`. Its top band holds the name, the description and the status: a `StatusIndicator` with Serving and the current version (success), or No deployment (neutral), and beside it a second one, Deploying and the version with a spinner (info), while a run builds; what serves never hides behind the run. Under it a three-column `KeyValueList`: Service as a `Link` to the service, Deployment policy and Robots policy, each with its meaning in muted text; Access (Public, or "IP allowlist, 2 entries" with the entries in monospace); Branch tracking ("Branch is develop", or Off); Deployment Setting as a link, or None; ID in a `CopyText`; Created with the relative time and the author. While loading, the name is a `Skeleton` and the list shows its skeleton values.

### D. Deployments — `Subheader`, `DataTable`, `TableCellLink`, `Tag`, `TableCellTime`, `EmptyState`, `Button` (required)

`parts/environment-deployments.vue`: a `Subheader` "Deployments" with an outlined View all that opens the deployments list filtered by this environment's ID, over a flush card holding a `DataTable` of the latest runs: Version as a `TableCellLink` with a Current `Tag` on the run that serves, Status as a `StatusIndicator` (a spinner while Building) with the duration, and Deployed as `TableCellTime` with the author. Clicking a row, or Enter on it, emits `deployment-click`. With no run, the card holds a medium `EmptyState`, "Nothing deployed to staging yet", with the primary Deploy.

### E. Domains — `TableCellStatus` (required)

`parts/environment-domains.vue`: a `Subheader` "Domains" with an outlined Add domain (the `add-domain` event; the app opens the create-drawer's Add domain), over a `DataTable`: Domain as an external `TableCellLink` with copy, Certificate, and Status as `TableCellStatus` (Active, Pending validation, Failed). With none, an `EmptyState` with the primary Add domain.

### F. Settings form — `SettingsGroup`, `SettingsRow`, `Item`, `Input`, `Textarea`, `Select`, `Switch`, `FieldError` (required)

`parts/environment-settings.vue`, one `form` of `SettingsGroup` bands, each a flush `Card` with an `Item.List` of `SettingsRow`s, run by `composables/use-environment-draft.ts`:

- **General:** Name (required, unique among the service's environments) and Description.
- **Settings:** Deployment policy and Robots policy as `Select`s whose row description is the chosen option's meaning, in the words of the create drawer's Create environment. Changing the policy shows a warning `Alert`: the next deployment uses a Deployment Setting set to the new policy, the current Setting no longer serves it, and the current version keeps serving until then.
- **Protection:** an IP allowlist `Switch`; on, a nested row with a monospace `Textarea`, one IPv4 address or CIDR range per line.
- **Branch tracking:** a Branch tracking `Switch`; on, a nested Branch match row with the mode `Select` (Branch is, starts with, ends with) and the pattern `Input`, which starts at `main`.

Errors show after the first Save, under their field with `FieldError` tied by `aria-describedby`, and focus moves to the first one. The form locks (`readonly`) while `saving`; a failed save keeps the edits and shows `saveError` in a danger `Alert` at the top.

### G. Save bar — `SaveBar`, `Kbd`, `ConfirmDialog` (required)

`parts/environment-save-bar.vue`: a floating `SaveBar` with "You have unsaved changes.", Discard and Save with ⌘ S as a `Kbd`, up while the form is dirty or saving. Reloading or closing the tab with edits gets the browser's prompt; leaving by route asks with the unsaved-changes `ConfirmDialog` once the app calls the page's exposed `confirmLeave()` from its leave guard (see Data). A save that ends with no `saveError` makes the edits the new baseline and the bar leaves; a refetched `environment` moves the baseline and keeps the edits in progress. ⌘ S from the Overview tab opens Settings before it checks the form. Save does nothing while the form holds no edits.

### H. Danger zone — `ConfirmDialog` (required)

`parts/environment-danger-zone.vue`: a "Danger zone" band whose row has the danger Delete environment. When the app passes `deleteDisabledReason` (the service's only environment, or the one production serves from), the button stays focusable and says why. Delete opens a medium `ConfirmDialog`: a warning `Alert`, the consequence naming the domains that stop resolving, and the environment's name as the typed phrase. It spins while `deleting`, closes when it ends with no `deleteError`, and shows a refusal in a danger `Alert`.

### I. Not found — `EmptyState` (required)

`parts/environment-not-found.vue`, rendered when `notFound` is set: a centred `EmptyState` whose title is the page's `h1`, "Environment not found", the ID it looked for, and Back to workloads.

## Data

The block takes its records through props and emits every action; it calls no API. Every type is exported from `detail-environment.vue`; `sample.ts` holds the sample environment (staging of acme-store), its runs, its domains and the service's environment names. A left-out `environment` renders the sample; a given `environment` with no `deployments` or `domains` shows their empty cards.

| Prop                      | Type                           | What it does                                                                   |
| ------------------------- | ------------------------------ | ------------------------------------------------------------------------------ |
| `environment`             | `DetailEnvironmentRecord`      | The environment and its settings.                                              |
| `deployments`             | `EnvironmentDeployment[]`      | The latest runs to it, newest first; five is plenty, View all opens the rest.  |
| `domains`                 | `EnvironmentDomain[]`          | The domains that route to it.                                                  |
| `environmentNames`        | `string[]`                     | Every environment name of the service, so a rename stays unique.               |
| `loading`                 | `boolean`                      | The environment is loading.                                                    |
| `error`                   | `string`                       | Why the load failed.                                                           |
| `notFound`                | `boolean`                      | No environment has the ID; `environmentId` names it.                           |
| `draft`                   | `Partial<EnvironmentSettings>` | Edits the form opens with, such as a draft kept across a reload; applied once. |
| `saving`, `saveError`     | `boolean`, `string`            | The save in flight and why it failed.                                          |
| `deleteDisabledReason`    | `string`                       | Why the environment cannot be deleted; empty when it can.                      |
| `deleting`, `deleteError` | `boolean`, `string`            | The delete in flight and why it was refused.                                   |

| Model                | Type                       | What it holds                    |
| -------------------- | -------------------------- | -------------------------------- |
| `v-model:tab`        | `'overview' \| 'settings'` | The open tab.                    |
| `v-model:deleteOpen` | `boolean`                  | The delete confirmation is open. |

| Event              | Payload                | When                                                              |
| ------------------ | ---------------------- | ----------------------------------------------------------------- |
| `save`             | `(event, values)`      | Save or ⌘ S with a valid form; `values` is `EnvironmentSettings`. |
| `delete`           | `(event, environment)` | The delete confirmation was confirmed.                            |
| `retry`            | `(event)`              | Retry in the error alert.                                         |
| `deploy`           | `(event)`              | Deploy in the empty Deployments card.                             |
| `add-domain`       | `(event)`              | Add domain, in the band or its empty card.                        |
| `deployment-click` | `(event, deployment)`  | A deployment row was clicked or opened with Enter.                |

The page exposes `confirmLeave()`, which asks with the unsaved-changes dialog while the settings hold edits and resolves `true` when the page may be left. Call it from the router: `onBeforeRouteLeave(() => pageEl.value?.confirmLeave())`.

## Live on API v6

Not pinned yet: the console review names no environment path in the v6 contract, so no request here is tied to an endpoint. When one is pinned, map it like this and keep the page as it is:

| Block                                                               | API v6         | When the API has no such field                                                                                                                                     |
| ------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `environment`                                                       | not pinned yet | Required; render `notFound` on a 404.                                                                                                                              |
| `deploymentPolicy`, `robotsPolicy`, `ipAllowlist`, `branchTracking` | not pinned yet | Use the create-drawer's values (`single_version`, `versioned_urls`; `preserve_origin`, `index`, `noindex`; `branch_is`, `branch_starts_with`, `branch_ends_with`). |
| `deploymentSetting`                                                 | not pinned yet | Pass `null` and the summary says None.                                                                                                                             |
| `deployments`                                                       | not pinned yet | Query the deployments list filtered by environment; the block takes the result as is.                                                                              |
| `domains`                                                           | not pinned yet | Query the domains filtered by environment, or by the workload's routes to it.                                                                                      |
| `save`, `delete`                                                    | not pinned yet | Send `values` as one update; send the delete by ID.                                                                                                                |

The gaps (no environment path, no environment filter on deployments and domains) are recorded as decision F12-BC-3 in `contributing/docs/DECISIONS.md`; the page keeps every band because of them.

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
- **Not found:** "Environment not found", "No environment has the ID 4417299. It may have been deleted, or it belongs to another account."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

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
- Loading: skeletons under the tabs.
- Error: a danger `Alert` with Retry under the tabs.
- NotFound: the Environment not found page.
- Delete: the delete confirmation open from the Danger zone.

## Related

- `create/create-drawer` — Create environment and Add domain, opened from this page.
- `detail/detail-resource` — the service the environment belongs to.
- `view/view-table` — its Deployments state is where View all leads.
- `account/account-deployment-settings` — the Deployment Settings an environment builds with.
- `edit/edit-delete-dialog` — the confirmation behind Delete.

## Variants

- `Default` — primary (the code below)
- `Settings` — The Settings tab: General, Settings, Protection and Branch tracking bands, then the Danger zone; editing a field raises the SaveBar and puts the dot on the tab.
- `SaveError` — A save that failed: the edits (a new policy, with its warning, and a new allowlist range) stay, the SaveBar stays up and a danger Alert says why at the top of the form.
- `NoDeployments` — A new environment: No deployment in the summary, Public access, branch tracking Off, and the Deployments and Domains cards each hold an empty state with Deploy and Add domain.
- `Loading` — The tab bar stays; the summary list, the deployments and the domains show skeletons.
- `Error` — The environment could not load: a danger Alert with Retry under the tab bar.
- `NotFound` — No environment has the ID: an Environment not found page with the ID and Back to workloads.
- `Delete` — The delete confirmation open from the Danger zone, naming the domains that stop resolving and asking for the environment's name.

Each variant is the same screen in another state: `get_block("detail/detail-environment", { variant })`, or the file under `blocks/detail/detail-environment/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import { computed, ref, watch } from 'vue'

  import EnvironmentDangerZone from './parts/environment-danger-zone.vue'
  import EnvironmentDeployments from './parts/environment-deployments.vue'
  import EnvironmentDomains from './parts/environment-domains.vue'
  import EnvironmentNotFound from './parts/environment-not-found.vue'
  import EnvironmentSettingsForm from './parts/environment-settings.vue'
  import EnvironmentSummaryCard from './parts/environment-summary-card.vue'
  import EnvironmentTabBar from './parts/environment-tab-bar.vue'
  import {
    sampleDeployments,
    sampleDomains,
    sampleEnvironment,
    sampleEnvironmentNames
  } from './sample'

  /** How a new deployment reaches the environment: Single replaces, Versioned keeps each version at its own URL. */
  export type EnvironmentDeploymentPolicy = 'single_version' | 'versioned_urls'
  /** What crawlers get for robots.txt. */
  export type EnvironmentRobotsPolicy = 'preserve_origin' | 'index' | 'noindex'
  /** How a pushed branch name is matched. */
  export type EnvironmentBranchMode = 'branch_is' | 'branch_starts_with' | 'branch_ends_with'
  /** Where a deployment run stands. */
  export type EnvironmentDeploymentStatus = 'Ready' | 'Building' | 'Queued' | 'Failed' | 'Canceled'
  /** Whether a domain answers yet. */
  export type EnvironmentDomainStatus = 'Active' | 'Pending validation' | 'Failed'
  /** The tabs of the page. */
  export type DetailEnvironmentTab = 'overview' | 'settings'

  /** A branch rule that deploys on push. */
  export interface EnvironmentBranchTracking {
    /** How the branch name is matched. */
    mode: EnvironmentBranchMode
    /** The branch name or its part. */
    branch: string
  }

  /** What the Settings tab edits and the save sends. */
  export interface EnvironmentSettings {
    /** The environment name, unique in its service. */
    name: string
    /** What the environment is for; empty when not given. */
    description: string
    /** How a new deployment reaches it. */
    deploymentPolicy: EnvironmentDeploymentPolicy
    /** What crawlers get for robots.txt. */
    robotsPolicy: EnvironmentRobotsPolicy
    /** IPv4 addresses and CIDR ranges allowed in; empty for public access. */
    ipAllowlist: string[]
    /** The branch rule that deploys on push; null when off. */
    branchTracking: EnvironmentBranchTracking | null
  }

  /** A record the page links to by ID. */
  export interface EnvironmentReference {
    /** Its ID, used in the link. */
    id: string
    /** Its name. */
    name: string
  }

  /** One environment of a service. */
  export interface DetailEnvironmentRecord extends EnvironmentSettings {
    /** The environment ID. */
    id: string
    /** The service (workload) it belongs to. */
    service: EnvironmentReference
    /** The Deployment Setting that builds it; null when none is bound. */
    deploymentSetting: EnvironmentReference | null
    /** When it was created. */
    createdAt: Date
    /** Who created it. */
    createdBy: string
  }

  /** One deployment run to the environment. */
  export interface EnvironmentDeployment {
    /** The run ID. */
    id: string
    /** The version it deployed. */
    version: string
    /** Where it stands. */
    status: EnvironmentDeploymentStatus
    /** It serves the environment now. */
    current: boolean
    /** How long it took; empty while running. */
    duration: string
    /** Who started it. */
    author: string
    /** When it started. */
    deployedAt: Date
  }

  /** One domain that routes to the environment. */
  export interface EnvironmentDomain {
    /** The domain ID. */
    id: string
    /** The host name. */
    name: string
    /** The certificate it serves. */
    certificate: string
    /** Whether it answers yet. */
    status: EnvironmentDomainStatus
  }

  export interface DetailEnvironmentProps {
    /** The environment. Left out, the sample renders. */
    environment?: DetailEnvironmentRecord
    /** The latest runs to it, newest first. */
    deployments?: EnvironmentDeployment[]
    /** The domains that route to it. */
    domains?: EnvironmentDomain[]
    /** Names of every environment of the service, to keep a rename unique. */
    environmentNames?: string[]
    /** The environment is loading: the tab bar stays and the body shows skeletons. */
    loading?: boolean
    /** Why it could not load; a danger alert with Retry takes the body. */
    error?: string
    /** No environment has this ID: the page says so with a way back. */
    notFound?: boolean
    /** The ID the address asked for, named on the not-found page. */
    environmentId?: string
    /** Unsaved edits the Settings form opens with. */
    draft?: Partial<EnvironmentSettings>
    /** The save is in flight. */
    saving?: boolean
    /** Why the save failed; the edits stay. */
    saveError?: string
    /** Why the environment cannot be deleted, such as the service's only environment; empty when it can. */
    deleteDisabledReason?: string
    /** The delete request is in flight. */
    deleting?: boolean
    /** Why the delete was refused. */
    deleteError?: string
  }

  const props = withDefaults(defineProps<DetailEnvironmentProps>(), {
    environment: undefined,
    deployments: undefined,
    domains: undefined,
    environmentNames: undefined,
    loading: false,
    error: '',
    notFound: false,
    environmentId: '',
    draft: undefined,
    saving: false,
    saveError: '',
    deleteDisabledReason: '',
    deleting: false,
    deleteError: ''
  })

  const emit = defineEmits<{
    save: [event: Event, values: EnvironmentSettings]
    delete: [event: Event, environment: DetailEnvironmentRecord]
    retry: [event: MouseEvent]
    deploy: [event: MouseEvent]
    'add-domain': [event: MouseEvent]
    'deployment-click': [event: MouseEvent | KeyboardEvent, deployment: EnvironmentDeployment]
  }>()

  const tab = defineModel<DetailEnvironmentTab>('tab', { default: 'overview' })
  const deleteOpen = defineModel<boolean>('deleteOpen', { default: false })

  const blank = computed(() => props.loading || Boolean(props.error))
  const record = computed(() => props.environment ?? (blank.value ? null : sampleEnvironment))
  const deployments = computed(
    () => props.deployments ?? (blank.value || props.environment ? [] : sampleDeployments)
  )
  const domains = computed(
    () => props.domains ?? (blank.value || props.environment ? [] : sampleDomains)
  )
  const takenNames = computed(
    () => props.environmentNames ?? (props.environment ? [] : sampleEnvironmentNames)
  )

  const servingVersion = computed(() => deployments.value.find((run) => run.current)?.version ?? '')
  const deployingVersion = computed(
    () => deployments.value.find((run) => run.status === 'Building')?.version ?? ''
  )

  const settingsEl = ref<{ confirmLeave: () => Promise<boolean> } | null>(null)
  defineExpose({
    /** Asks before leaving with unsaved settings; resolves true when the page may be left. */
    confirmLeave: () => settingsEl.value?.confirmLeave() ?? Promise.resolve(true)
  })

  const dirty = ref(false)
  watch(
    () => props.deleting,
    (now, before) => {
      if (before && !now && !props.deleteError) deleteOpen.value = false
    }
  )

  const confirmDelete = (event: Event) => {
    if (record.value && !props.deleting) emit('delete', event, record.value)
  }
</script>

<template>
  <div
    data-block="detail/detail-environment"
    class="flex min-h-0 flex-1 flex-col"
  >
    <EnvironmentNotFound
      v-if="notFound"
      :environment-id="environmentId"
    />
    <template v-else>
      <h1 class="sr-only">{{ record?.name ?? 'Environment' }}</h1>
      <EnvironmentTabBar
        v-model="tab"
        :dirty="dirty"
      />
      <div class="layout-column layout-boundary flex min-w-0 flex-col">
        <section
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
        >
          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            action-label="Retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <template v-else>
            <div
              v-show="tab === 'overview'"
              class="flex min-w-0 flex-col gap-(--layout-section-gap)"
            >
              <EnvironmentSummaryCard
                :environment="record"
                :serving-version="servingVersion"
                :deploying-version="deployingVersion"
              />
              <EnvironmentDeployments
                :deployments="deployments"
                :environment-name="record?.name ?? 'this environment'"
                :environment-id="record?.id ?? ''"
                :loading="loading"
                @deploy="(event) => emit('deploy', event)"
                @row-click="(event, run) => emit('deployment-click', event, run)"
              />
              <EnvironmentDomains
                :domains="domains"
                :environment-name="record?.name ?? 'this environment'"
                :loading="loading"
                @add-domain="(event) => emit('add-domain', event)"
              />
            </div>
            <EnvironmentSettingsForm
              v-if="record"
              v-show="tab === 'settings'"
              ref="settingsEl"
              v-model:dirty="dirty"
              :settings="record"
              :deployment-setting-name="record.deploymentSetting?.name ?? ''"
              :draft="draft"
              :taken-names="takenNames"
              :saving="saving"
              :save-error="saveError"
              @save="(event, values) => emit('save', event, values)"
              @reveal="tab = 'settings'"
            >
              <EnvironmentDangerZone
                v-model:open="deleteOpen"
                :name="record.name"
                :domain-names="domains.map((domain) => domain.name)"
                :disabled-reason="deleteDisabledReason"
                :deleting="deleting"
                :error="deleteError"
                @confirm="confirmDelete"
              />
            </EnvironmentSettingsForm>
          </template>
        </section>
      </div>
    </template>
  </div>
</template>
```

## `composables/use-environment-draft.ts`

```ts
import { useUnsavedChanges, type UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'
import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  reactive,
  readonly,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import type {
  EnvironmentBranchMode,
  EnvironmentDeploymentPolicy,
  EnvironmentRobotsPolicy,
  EnvironmentSettings
} from '../detail-environment.vue'
import {
  allowlistEntries,
  type EnvironmentSettingsErrors,
  environmentSettingsErrors
} from '../lib/environment-vocabulary'

export interface EnvironmentForm {
  /** The Name field. */
  name: string
  /** The Description field. */
  description: string
  /** The Deployment policy picked. */
  deploymentPolicy: EnvironmentDeploymentPolicy
  /** The Search engines choice. */
  robotsPolicy: EnvironmentRobotsPolicy
  /** The IP allowlist switch. */
  allowlistOn: boolean
  /** The allowlist as typed, one entry per line. */
  allowlist: string
  /** The branch tracking switch. */
  trackingOn: boolean
  /** How the branch name is matched. */
  trackingMode: EnvironmentBranchMode
  /** The branch name or pattern. */
  trackingBranch: string
}

export interface UseEnvironmentDraftOptions {
  record: MaybeRefOrGetter<EnvironmentSettings>
  draft: MaybeRefOrGetter<Partial<EnvironmentSettings> | undefined>
  saving: MaybeRefOrGetter<boolean>
  saveError: MaybeRefOrGetter<string>
  takenNames: MaybeRefOrGetter<string[]>
  formEl: Ref<HTMLElement | null>
  onSave: (values: EnvironmentSettings) => void
}

export interface UseEnvironmentDraftReturn {
  form: EnvironmentForm
  errors: ComputedRef<EnvironmentSettingsErrors>
  dirty: ComputedRef<boolean>
  policyChanged: ComputedRef<boolean>
  submitted: Readonly<Ref<boolean>>
  save: () => Promise<void>
  discard: () => void
  guard: UseUnsavedChangesReturn<EnvironmentForm>
}

const toForm = (settings: EnvironmentSettings): EnvironmentForm => ({
  name: settings.name,
  description: settings.description,
  deploymentPolicy: settings.deploymentPolicy,
  robotsPolicy: settings.robotsPolicy,
  allowlistOn: settings.ipAllowlist.length > 0,
  allowlist: settings.ipAllowlist.join('\n'),
  trackingOn: settings.branchTracking !== null,
  trackingMode: settings.branchTracking?.mode ?? 'branch_is',
  trackingBranch: settings.branchTracking?.branch ?? ''
})

const toSettings = (form: EnvironmentForm): EnvironmentSettings => ({
  name: form.name.trim(),
  description: form.description.trim(),
  deploymentPolicy: form.deploymentPolicy,
  robotsPolicy: form.robotsPolicy,
  ipAllowlist: form.allowlistOn ? allowlistEntries(form.allowlist) : [],
  branchTracking: form.trackingOn
    ? { mode: form.trackingMode, branch: form.trackingBranch.trim() }
    : null
})

const followRecord = (
  form: EnvironmentForm,
  guard: UseUnsavedChangesReturn<EnvironmentForm>,
  options: UseEnvironmentDraftOptions
) => {
  const applyDraft = () => {
    const draft = toValue(options.draft)
    if (draft) Object.assign(form, toForm({ ...toSettings(form), ...draft }))
  }
  guard.commit(structuredClone({ ...form }))
  applyDraft()
  watch(() => toValue(options.draft), applyDraft)
  watch(
    () => toValue(options.record),
    (record) => {
      const saved = toForm(record)
      if (!guard.isDirty.value) Object.assign(form, saved)
      guard.commit(structuredClone(saved))
    }
  )
}

export function useEnvironmentDraft(
  options: UseEnvironmentDraftOptions
): UseEnvironmentDraftReturn {
  const form = reactive(toForm(toValue(options.record)))
  const submitted = ref(false)
  const guard = useUnsavedChanges(() => form as EnvironmentForm, {
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  followRecord(form, guard, options)

  const errors = computed(() =>
    submitted.value
      ? environmentSettingsErrors(toSettings(form), form.allowlistOn, toValue(options.takenNames))
      : {}
  )
  const policyChanged = computed(
    () => form.deploymentPolicy !== guard.baseline.value.deploymentPolicy
  )

  watch(
    () => toValue(options.saving),
    (now, before) => {
      if (before && !now && !toValue(options.saveError)) {
        guard.commit()
        submitted.value = false
      }
    }
  )

  const save = async () => {
    if (toValue(options.saving) || !guard.isDirty.value) return
    submitted.value = true
    if (Object.keys(errors.value).length) {
      await nextTick()
      focusFirstInvalid(options.formEl.value)
      return
    }
    options.onSave(toSettings(form))
  }

  const discard = () => {
    guard.discard()
    submitted.value = false
  }

  return {
    form,
    errors,
    dirty: guard.isDirty,
    policyChanged,
    submitted: readonly(submitted),
    save,
    discard,
    guard
  }
}
```

## `lib/environment-vocabulary.ts`

```ts
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import type {
  EnvironmentBranchMode,
  EnvironmentDeploymentPolicy,
  EnvironmentDeploymentStatus,
  EnvironmentDomainStatus,
  EnvironmentRobotsPolicy,
  EnvironmentSettings
} from '../detail-environment.vue'

interface Term {
  label: string
  meaning: string
}

export const POLICY: Record<EnvironmentDeploymentPolicy, Term> = {
  single_version: {
    label: 'Single',
    meaning: 'One version serves the environment. Deploying replaces what is live.'
  },
  versioned_urls: {
    label: 'Versioned',
    meaning: 'Each version keeps its own URL, so several are reachable at once.'
  }
}

export const ROBOTS: Record<EnvironmentRobotsPolicy, Term> = {
  preserve_origin: {
    label: 'Preserve origin',
    meaning: 'Serves the robots.txt the resource returns.'
  },
  index: {
    label: 'Index',
    meaning: 'The edge answers with a robots.txt that allows indexing. The origin is not reached.'
  },
  noindex: {
    label: 'No index',
    meaning: 'The edge answers with a robots.txt that blocks indexing. The origin is not reached.'
  }
}

export const BRANCH_MODE: Record<EnvironmentBranchMode, string> = {
  branch_is: 'Branch is',
  branch_starts_with: 'Branch starts with',
  branch_ends_with: 'Branch ends with'
}

export const DEPLOYMENT_STATUS: Record<
  EnvironmentDeploymentStatus,
  { severity: StatusIndicatorSeverity; loading: boolean }
> = {
  Ready: { severity: 'success', loading: false },
  Building: { severity: 'info', loading: true },
  Queued: { severity: 'neutral', loading: false },
  Failed: { severity: 'danger', loading: false },
  Canceled: { severity: 'neutral', loading: false }
}

export const DOMAIN_STATUS: Record<EnvironmentDomainStatus, StatusIndicatorSeverity> = {
  Active: 'success',
  'Pending validation': 'warning',
  Failed: 'danger'
}

export const termOptions = <K extends string>(terms: Record<K, Term>) =>
  (Object.keys(terms) as K[]).map((value) => ({
    value,
    label: terms[value].label,
    description: terms[value].meaning
  }))

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/

export function isAllowlistEntry(entry: string): boolean {
  const match = /^([^/]+)(?:\/(\d{1,2}))?$/.exec(entry)
  if (!match || !IPV4.test(match[1]!)) return false
  return match[2] === undefined || Number(match[2]) <= 32
}

export const allowlistEntries = (text: string) =>
  text
    .split(/[\s,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)

export const branchSummary = (tracking: EnvironmentSettings['branchTracking']) =>
  tracking ? `${BRANCH_MODE[tracking.mode]} ${tracking.branch}` : 'Off'

export interface EnvironmentSettingsErrors {
  name?: string
  ipAllowlist?: string
  branch?: string
}

export function environmentSettingsErrors(
  values: EnvironmentSettings,
  allowlistOn: boolean,
  takenNames: string[]
): EnvironmentSettingsErrors {
  const errors: EnvironmentSettingsErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Enter a name for the environment.'
  else if (takenNames.some((taken) => taken.toLowerCase() === name.toLowerCase()))
    errors.name = `The service already has an environment named ${name}.`
  const invalid = values.ipAllowlist.filter((entry) => !isAllowlistEntry(entry))
  if (allowlistOn && !values.ipAllowlist.length)
    errors.ipAllowlist = 'Add at least one address, or turn the allowlist off.'
  else if (invalid.length)
    errors.ipAllowlist = `${invalid[0]} is not an IPv4 address or CIDR range, such as 203.0.113.0/24.`
  if (values.branchTracking && !values.branchTracking.branch.trim())
    errors.branch = 'Enter the branch to track, such as main.'
  return errors
}
```

## `parts/environment-danger-zone.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  export interface EnvironmentDangerZoneProps {
    /** The environment name, the typed confirmation phrase. */
    name: string
    /** The domains that stop resolving when it goes. */
    domainNames?: string[]
    /** Why the environment cannot be deleted; empty when it can. */
    disabledReason?: string
    /** The delete request is in flight. */
    deleting?: boolean
    /** Why the delete was refused. */
    error?: string
  }

  const props = withDefaults(defineProps<EnvironmentDangerZoneProps>(), {
    domainNames: () => [],
    disabledReason: '',
    deleting: false,
    error: ''
  })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatList } = useLocale()
  const consequence = computed(() =>
    props.domainNames.length
      ? `Deployments to ${props.name} stop, and ${formatList(props.domainNames)} stop resolving.`
      : `Deployments to ${props.name} stop, and its version history goes with it.`
  )
</script>

<template>
  <SettingsGroup label="Danger zone">
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Delete environment"
            :description="`Removes ${name} from its service. Domains that route to it stop resolving.`"
            variant="compact"
          >
            <Button
              label="Delete environment"
              variant="danger"
              size="medium"
              :disabled="Boolean(disabledReason)"
              :disabled-reason="disabledReason"
              @click="open = true"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
  <ConfirmDialog
    v-model:open="open"
    data-block="detail/detail-environment"
    size="medium"
    title="Delete environment"
    confirm-label="Delete environment"
    :loading="deleting"
    :confirmation-phrase="name"
    @confirm="(event: Event) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="error"
        key="delete-error"
        severity="danger"
        :label="error"
      />
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">{{ consequence }}</p>
    </div>
  </ConfirmDialog>
</template>
```

## `parts/environment-deployments.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'

  import type {
    EnvironmentDeployment,
    EnvironmentDeploymentStatus
  } from '../detail-environment.vue'
  import { DEPLOYMENT_STATUS } from '../lib/environment-vocabulary'

  export interface EnvironmentDeploymentsProps {
    /** The latest runs to this environment, newest first. */
    deployments: EnvironmentDeployment[]
    /** The environment name, in the copy. */
    environmentName: string
    /** The environment ID, which the View all link filters by. */
    environmentId?: string
    /** The runs are loading. */
    loading?: boolean
  }

  withDefaults(defineProps<EnvironmentDeploymentsProps>(), { environmentId: '', loading: false })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
    'row-click': [event: MouseEvent | KeyboardEvent, deployment: EnvironmentDeployment]
  }>()

  const columns: TableColumn[] = [
    { accessorKey: 'version', header: 'Version', principal: true },
    { accessorKey: 'status', header: 'Status', minWidth: 128 },
    { accessorKey: 'deployedAt', header: 'Deployed', minWidth: 160, narrow: false }
  ]
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      title="Deployments"
      :description="`The latest runs to ${environmentName}.`"
    >
      <template #actions>
        <Button
          label="View all"
          variant="outline"
          size="medium"
          :href="`/deployments?environment=${encodeURIComponent(environmentId)}`"
        />
      </template>
    </Subheader>
    <Card
      v-if="!loading && !deployments.length"
      key="deployments-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          size="medium"
          icon="az az-git-branch"
          :heading-level="3"
          :title="`Nothing deployed to ${environmentName} yet`"
          description="Deploy a version, or push to the tracked branch, and it serves here."
        >
          <template #actions>
            <Button
              label="Deploy"
              variant="primary"
              size="medium"
              @click="(event: MouseEvent) => emit('deploy', event)"
            />
          </template>
        </EmptyState>
      </template>
    </Card>
    <Card
      v-else
      key="deployments-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          :data="deployments"
          :columns="columns"
          row-key="id"
          :loading="loading"
          :bordered="false"
          aria-label="Deployments"
          @row-click="(event, row) => emit('row-click', event, row)"
        >
          <template #cell-version="{ row }">
            <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <TableCellLink
                :label="row.version"
                :to="`/deployments/${row.id}`"
                destination="Deployments"
              />
              <Tag
                v-if="row.current"
                label="Current"
                severity="info"
                size="small"
              />
            </span>
          </template>
          <template #cell-status="{ row }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <StatusIndicator
                :severity="DEPLOYMENT_STATUS[row.status as EnvironmentDeploymentStatus].severity"
                :loading="DEPLOYMENT_STATUS[row.status as EnvironmentDeploymentStatus].loading"
                :label="row.status"
              />
              <span
                v-if="row.duration"
                class="text-body-sm text-(--text-muted) tabular-nums"
                >{{ row.duration }}</span
              >
            </span>
          </template>
          <template #cell-deployedAt="{ row }">
            <TableCellTime
              :value="row.deployedAt"
              :author="row.author"
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
```

## `parts/environment-domains.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'

  import type { EnvironmentDomain, EnvironmentDomainStatus } from '../detail-environment.vue'
  import { DOMAIN_STATUS } from '../lib/environment-vocabulary'

  export interface EnvironmentDomainsProps {
    /** The domains that route to this environment. */
    domains: EnvironmentDomain[]
    /** The environment name, in the copy. */
    environmentName: string
    /** The domains are loading. */
    loading?: boolean
  }

  withDefaults(defineProps<EnvironmentDomainsProps>(), { loading: false })

  const emit = defineEmits<{
    'add-domain': [event: MouseEvent]
  }>()

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Domain', principal: true, grow: 2 },
    { accessorKey: 'certificate', header: 'Certificate', grow: 2, narrow: false },
    { accessorKey: 'status', header: 'Status', minWidth: 160 }
  ]
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      title="Domains"
      :description="`The addresses that route to ${environmentName}.`"
    >
      <template #actions>
        <Button
          label="Add domain"
          icon="az az-plus"
          variant="outline"
          size="medium"
          :disabled="loading"
          disabled-reason="The environment is still loading."
          @click="(event: MouseEvent) => emit('add-domain', event)"
        />
      </template>
    </Subheader>
    <Card
      v-if="!loading && !domains.length"
      key="domains-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          size="medium"
          icon="az az-globe"
          :heading-level="3"
          :title="`No domains route to ${environmentName}`"
          description="Add a domain so people reach this environment at your own address."
        >
          <template #actions>
            <Button
              label="Add domain"
              icon="az az-plus"
              variant="primary"
              size="medium"
              @click="(event: MouseEvent) => emit('add-domain', event)"
            />
          </template>
        </EmptyState>
      </template>
    </Card>
    <Card
      v-else
      key="domains-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          :data="domains"
          :columns="columns"
          row-key="id"
          :loading="loading"
          :bordered="false"
          aria-label="Domains"
        >
          <template #cell-name="{ value }">
            <TableCellLink
              :label="value"
              :href="`https://${value}`"
              copyable
            />
          </template>
          <template #cell-status="{ value }">
            <TableCellStatus
              :label="value"
              :severity="DOMAIN_STATUS[value as EnvironmentDomainStatus]"
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
```

## `parts/environment-not-found.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  export interface EnvironmentNotFoundProps {
    /** The ID the address asked for. */
    environmentId?: string
  }

  withDefaults(defineProps<EnvironmentNotFoundProps>(), { environmentId: '' })
</script>

<template>
  <div
    data-block="detail/detail-environment"
    class="layout-boundary layout-column flex min-h-full flex-1 flex-col items-center justify-center py-(--layout-section-gap)"
  >
    <EmptyState
      size="medium"
      icon="az az-server"
      :heading-level="1"
      title="Environment not found"
      :description="
        environmentId
          ? `No environment has the ID ${environmentId}. It may have been deleted, or it belongs to another account.`
          : 'This environment may have been deleted, or it belongs to another account.'
      "
    >
      <template #actions>
        <Button
          label="Back to workloads"
          icon="az az-arrow-left"
          variant="outline"
          size="medium"
          href="/workloads"
        />
      </template>
    </EmptyState>
  </div>
</template>
```

## `parts/environment-save-bar.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'

  export interface EnvironmentSaveBarProps {
    /** The form holds edits, or a save is in flight. */
    visible?: boolean
    /** The save is in flight: Discard locks and Save spins. */
    saving?: boolean
    /** The leave guard of the form, which drives the unsaved-changes dialog. */
    guard: Pick<
      UseUnsavedChangesReturn<unknown>,
      'dialogProps' | 'labels' | 'keepEditing' | 'discardAndLeave'
    >
  }

  const props = withDefaults(defineProps<EnvironmentSaveBarProps>(), {
    visible: false,
    saving: false
  })

  const emit = defineEmits<{
    save: [event: Event]
    discard: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const onShortcut = (event: KeyboardEvent) => {
    if (!props.saving) emit('save', event)
  }
</script>

<template>
  <ConfirmDialog
    v-bind="guard.dialogProps.value"
    data-block="detail/detail-environment"
  >
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="guard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
  <Transition
    enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="translate-y-2 opacity-0"
    leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
    leave-to-class="translate-y-2 opacity-0"
  >
    <SaveBar
      v-if="visible"
      shortcut="meta+s"
      @save="onShortcut"
    >
      <span v-if="saving">Saving changes…</span>
      <span v-else>You have unsaved changes.</span>
      <template #actions>
        <Button
          type="button"
          label="Discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="(event: MouseEvent) => emit('discard', event)"
        />
        <Button
          type="button"
          variant="primary"
          size="medium"
          :loading="saving"
          @click="(event: MouseEvent) => emit('save', event)"
          :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
        >
          Save
          <Kbd
            meta
            size="small"
            aria-hidden="true"
            >S</Kbd
          >
        </Button>
      </template>
    </SaveBar>
  </Transition>
</template>
```

## `parts/environment-settings.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import { computed, nextTick, ref, watch } from 'vue'

  import { useEnvironmentDraft } from '../composables/use-environment-draft'
  import type { EnvironmentSettings } from '../detail-environment.vue'
  import { BRANCH_MODE, POLICY, ROBOTS, termOptions } from '../lib/environment-vocabulary'
  import EnvironmentSaveBar from './environment-save-bar.vue'

  export interface EnvironmentSettingsProps {
    /** The saved settings the form starts from. */
    settings: EnvironmentSettings
    /** The current Deployment Setting, named in the policy warning; empty when none. */
    deploymentSettingName?: string
    /** Unsaved edits the form opens with, so it starts dirty. */
    draft?: Partial<EnvironmentSettings>
    /** Names of the service's other environments; a new name must differ. */
    takenNames?: string[]
    /** The save request is in flight: the form locks and Save spins. */
    saving?: boolean
    /** Why the save failed; the edits stay. */
    saveError?: string
  }

  const props = withDefaults(defineProps<EnvironmentSettingsProps>(), {
    deploymentSettingName: '',
    draft: undefined,
    takenNames: () => [],
    saving: false,
    saveError: ''
  })

  const emit = defineEmits<{
    save: [event: Event, values: EnvironmentSettings]
    reveal: []
  }>()

  const dirty = defineModel<boolean>('dirty', { default: false })

  defineSlots<{ default?(): unknown }>()

  const formEl = ref<HTMLFormElement | null>(null)
  let trigger: Event = new Event('submit')
  const draft = useEnvironmentDraft({
    record: () => props.settings,
    draft: () => props.draft,
    saving: () => props.saving,
    saveError: () => props.saveError,
    takenNames: () => props.takenNames.filter((name) => name !== props.settings.name),
    formEl,
    onSave: (values) => emit('save', trigger, values)
  })
  const { form, errors, policyChanged, guard } = draft
  watch(draft.dirty, (next) => (dirty.value = next), { immediate: true })

  const onSave = async (event: Event) => {
    trigger = event
    if (formEl.value && !formEl.value.checkVisibility()) {
      emit('reveal')
      await nextTick()
    }
    await draft.save()
  }

  const policyNotice = computed(() => {
    const next = `The next deployment uses a Deployment Setting set to ${POLICY[form.deploymentPolicy].label}`
    const current = props.deploymentSettingName
      ? `; ${props.deploymentSettingName} no longer serves it`
      : ''
    return `${next}${current}. The current version keeps serving until then.`
  })
  watch(
    () => form.trackingOn,
    (on) => {
      if (on && !form.trackingBranch.trim()) form.trackingBranch = 'main'
    }
  )

  const policyOptions = termOptions(POLICY)
  const robotsOptions = termOptions(ROBOTS)
  const modeOptions = (Object.keys(BRANCH_MODE) as (keyof typeof BRANCH_MODE)[]).map((value) => ({
    value,
    label: BRANCH_MODE[value]
  }))
  defineExpose({
    /** Asks before leaving with unsaved edits; resolves true when the page may be left. */
    confirmLeave: guard.confirmLeave
  })
</script>

<template>
  <form
    ref="formEl"
    data-block="detail/detail-environment"
    class="flex min-w-0 flex-col gap-(--layout-section-gap)"
    novalidate
    @submit.prevent="onSave"
  >
    <Alert
      v-if="saveError"
      severity="danger"
      :label="saveError"
    />
    <SettingsGroup label="General">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              title="Name"
              description="How the environment reads in lists, URLs and the CLI."
              required
            >
              <Input
                v-model="form.name"
                aria-label="Name"
                required
                class="w-full"
                :readonly="saving"
                :invalid="Boolean(errors.name)"
                :aria-describedby="errors.name ? 'environment-name-error' : undefined"
              />
              <FieldError
                v-if="errors.name"
                id="environment-name-error"
                >{{ errors.name }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              title="Description"
              description="What the environment is for, shown on its Overview."
              variant="stacked"
            >
              <Textarea
                v-model="form.description"
                aria-label="Description"
                :min-rows="2"
                :readonly="saving"
              />
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup label="Settings">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              title="Deployment policy"
              :description="POLICY[form.deploymentPolicy].meaning"
            >
              <Select
                v-model="form.deploymentPolicy"
                :options="policyOptions"
                class="w-full"
                :readonly="saving"
              >
                <Select.Trigger
                  class="w-full"
                  aria-label="Deployment policy"
                />
                <Select.Content />
              </Select>
            </SettingsRow>
            <div
              v-if="policyChanged"
              class="px-(--spacing-md) pb-(--spacing-md)"
            >
              <Alert
                severity="warning"
                :label="policyNotice"
              />
            </div>
            <SettingsRow
              title="Robots policy"
              :description="ROBOTS[form.robotsPolicy].meaning"
            >
              <Select
                v-model="form.robotsPolicy"
                :options="robotsOptions"
                class="w-full"
                :readonly="saving"
              >
                <Select.Trigger
                  class="w-full"
                  aria-label="Robots policy"
                />
                <Select.Content />
              </Select>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup label="Protection">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              title="IP allowlist"
              description="Only these addresses reach the environment; everyone else gets 403 Forbidden."
              variant="compact"
            >
              <Switch
                v-model="form.allowlistOn"
                aria-label="IP allowlist"
                :readonly="saving"
              />
            </SettingsRow>
            <SettingsRow
              v-if="form.allowlistOn"
              key="allowlist"
              title="Allowed addresses"
              description="One IPv4 address or CIDR range per line, such as 203.0.113.0/24."
              variant="stacked"
              :depth="1"
            >
              <Textarea
                v-model="form.allowlist"
                aria-label="Allowed addresses"
                monospace
                :min-rows="4"
                :readonly="saving"
                :invalid="Boolean(errors.ipAllowlist)"
                :aria-describedby="errors.ipAllowlist ? 'environment-allowlist-error' : undefined"
              />
              <FieldError
                v-if="errors.ipAllowlist"
                id="environment-allowlist-error"
                >{{ errors.ipAllowlist }}</FieldError
              >
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup label="Branch tracking">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              title="Branch tracking"
              description="Track a Git branch pattern to trigger builds."
              variant="compact"
            >
              <Switch
                v-model="form.trackingOn"
                aria-label="Branch tracking"
                :readonly="saving"
              />
            </SettingsRow>
            <SettingsRow
              v-if="form.trackingOn"
              key="tracking"
              title="Branch match"
              description="Which branch names deploy here."
              :depth="1"
            >
              <div class="flex w-full flex-wrap gap-(--spacing-sm)">
                <Select
                  v-model="form.trackingMode"
                  :options="modeOptions"
                  class="min-w-40 flex-1"
                  :readonly="saving"
                >
                  <Select.Trigger
                    class="w-full"
                    aria-label="Branch match"
                  />
                  <Select.Content />
                </Select>
                <Input
                  v-model="form.trackingBranch"
                  aria-label="Branch match pattern"
                  placeholder="main"
                  class="min-w-40 flex-1"
                  :readonly="saving"
                  :invalid="Boolean(errors.branch)"
                  :aria-describedby="errors.branch ? 'environment-branch-error' : undefined"
                />
              </div>
              <FieldError
                v-if="errors.branch"
                id="environment-branch-error"
                >{{ errors.branch }}</FieldError
              >
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <slot />

    <EnvironmentSaveBar
      :visible="draft.dirty.value || saving"
      :saving="saving"
      :guard="guard"
      @save="onSave"
      @discard="draft.discard"
    />
  </form>
</template>
```

## `parts/environment-summary-card.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import type { DetailEnvironmentRecord } from '../detail-environment.vue'
  import { BRANCH_MODE, POLICY, ROBOTS } from '../lib/environment-vocabulary'

  export interface EnvironmentSummaryCardProps {
    /** The environment; null while it loads. */
    environment: DetailEnvironmentRecord | null
    /** The version the environment serves now; empty when nothing serves it. */
    servingVersion?: string
    /** The version a running deployment builds; empty when none runs. */
    deployingVersion?: string
  }

  const props = withDefaults(defineProps<EnvironmentSummaryCardProps>(), {
    servingVersion: '',
    deployingVersion: ''
  })

  const { formatRelativeTime, formatList, formatNumber } = useLocale()
  const created = computed(() =>
    props.environment
      ? `${formatRelativeTime(props.environment.createdAt)} by ${props.environment.createdBy}`
      : ''
  )
  const ranges = computed(() => props.environment?.ipAllowlist ?? [])
  const rangeCount = computed(() => {
    const count = ranges.value.length
    return `IP allowlist, ${formatNumber(count)} ${count === 1 ? 'entry' : 'entries'}`
  })
</script>

<template>
  <Card
    data-block="detail/detail-environment"
    :padded="false"
  >
    <template #default>
      <div
        class="flex flex-wrap items-start gap-x-(--spacing-md) gap-y-(--spacing-xs) border-b border-(--border-default) p-(--spacing-md)"
      >
        <div class="flex min-w-0 flex-1 basis-(--container-2xs) flex-col gap-(--spacing-2xs)">
          <Skeleton
            v-if="!environment"
            width="10rem"
            height="1.25rem"
          />
          <template v-else>
            <p class="truncate text-label-lg text-(--text-default)">{{ environment.name }}</p>
            <p
              v-if="environment.description"
              class="text-body-sm text-(--text-muted)"
            >
              {{ environment.description }}
            </p>
          </template>
        </div>
        <div
          v-if="environment"
          class="flex flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs)"
        >
          <StatusIndicator
            :severity="servingVersion ? 'success' : 'neutral'"
            :label="servingVersion ? `Serving ${servingVersion}` : 'No deployment'"
          />
          <StatusIndicator
            v-if="deployingVersion"
            severity="info"
            loading
            :label="`Deploying ${deployingVersion}`"
          />
        </div>
      </div>
      <div class="p-(--spacing-md)">
        <KeyValueList
          :columns="3"
          :loading="!environment"
          aria-label="Environment details"
        >
          <KeyValueList.Item label="Service">
            <Link
              :label="environment?.service.name ?? ''"
              :href="`/workloads/${environment?.service.id ?? ''}`"
              size="small"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Deployment policy">
            <span class="flex flex-col">
              <span>{{ environment ? POLICY[environment.deploymentPolicy].label : '' }}</span>
              <span class="text-body-sm text-(--text-muted)">{{
                environment ? POLICY[environment.deploymentPolicy].meaning : ''
              }}</span>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Robots policy">
            <span class="flex flex-col">
              <span>{{ environment ? ROBOTS[environment.robotsPolicy].label : '' }}</span>
              <span class="text-body-sm text-(--text-muted)">{{
                environment ? ROBOTS[environment.robotsPolicy].meaning : ''
              }}</span>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Access">
            <span
              v-if="!ranges.length"
              key="public"
              >Public</span
            >
            <span
              v-else
              key="allowlist"
              class="flex flex-col gap-(--spacing-2xs)"
            >
              <span>{{ rangeCount }}</span>
              <span
                class="text-body-code-sm text-(--text-muted)"
                :title="formatList(ranges)"
                >{{ formatList(ranges) }}</span
              >
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Branch tracking">
            <span
              v-if="environment?.branchTracking"
              key="tracking"
            >
              {{ BRANCH_MODE[environment.branchTracking.mode] }}
              <code class="text-body-code-sm">{{ environment.branchTracking.branch }}</code>
            </span>
            <span
              v-else
              key="off"
              class="text-(--text-muted)"
              >Off</span
            >
          </KeyValueList.Item>
          <KeyValueList.Item label="Deployment Setting">
            <Link
              v-if="environment?.deploymentSetting"
              key="setting"
              :label="environment.deploymentSetting.name"
              :href="`/deployment-settings/${environment.deploymentSetting.id}`"
              size="small"
            />
            <span
              v-else
              key="none"
              class="text-(--text-muted)"
              >None</span
            >
          </KeyValueList.Item>
          <KeyValueList.Item label="ID">
            <CopyText
              :value="environment?.id ?? ''"
              aria-label="Copy environment ID"
              size="small"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Created">{{ created }}</KeyValueList.Item>
        </KeyValueList>
      </div>
    </template>
  </Card>
</template>
```

## `parts/environment-tab-bar.vue`

```ts
<script setup lang="ts">
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'

  import type { DetailEnvironmentTab } from '../detail-environment.vue'

  export interface EnvironmentTabBarProps {
    /** The Settings tab holds unsaved edits. */
    dirty?: boolean
  }

  withDefaults(defineProps<EnvironmentTabBarProps>(), { dirty: false })

  const tab = defineModel<DetailEnvironmentTab>({ required: true })

  const tabs: { value: DetailEnvironmentTab; label: string }[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'settings', label: 'Settings' }
  ]
</script>

<template>
  <div class="sticky top-0 z-1 bg-(--bg-canvas)">
    <PageTabs v-model="tab">
      <Tabs.Trigger
        v-for="item in tabs"
        :key="item.value"
        :value="item.value"
        :label="item.label"
        :dirty="dirty && item.value === 'settings'"
      />
    </PageTabs>
  </div>
</template>
```

## `sample.ts`

```ts
import type {
  DetailEnvironmentRecord,
  EnvironmentDeployment,
  EnvironmentDomain
} from './detail-environment.vue'

const at = (month: number, day: number, hour: number, minute = 0) =>
  new Date(Date.UTC(2026, month, day, hour, minute))

export const sampleEnvironment: DetailEnvironmentRecord = {
  id: '4417203',
  name: 'staging',
  description: 'Pre-release builds for the store, reviewed by the QA team before Production.',
  service: { id: '1020655', name: 'acme-store' },
  deploymentSetting: { id: '88120', name: 'acme-store-build' },
  deploymentPolicy: 'versioned_urls',
  robotsPolicy: 'noindex',
  ipAllowlist: ['203.0.113.0/24', '198.51.100.24'],
  branchTracking: { mode: 'branch_is', branch: 'develop' },
  createdAt: at(8, 14, 10, 20),
  createdBy: 'Jane Doe'
}

export const sampleEnvironmentNames = ['production', 'staging', 'preview']

export const sampleDeployments: EnvironmentDeployment[] = [
  {
    id: 'dpl-7731',
    version: 'AZ4K9QPL',
    status: 'Building',
    current: false,
    duration: '',
    author: 'Sam Lee',
    deployedAt: at(10, 9, 15, 42)
  },
  {
    id: 'dpl-7724',
    version: 'AZ4K2MNB',
    status: 'Ready',
    current: true,
    duration: '1m 48s',
    author: 'Priya Patel',
    deployedAt: at(10, 9, 11, 5)
  },
  {
    id: 'dpl-7719',
    version: 'AZ4JX7RC',
    status: 'Failed',
    current: false,
    duration: '42s',
    author: 'Priya Patel',
    deployedAt: at(10, 8, 17, 30)
  },
  {
    id: 'dpl-7702',
    version: 'AZ4JQ3TD',
    status: 'Ready',
    current: false,
    duration: '1m 55s',
    author: 'Alex Morgan',
    deployedAt: at(10, 6, 9, 12)
  }
]

export const sampleDomains: EnvironmentDomain[] = [
  {
    id: 'dom-501',
    name: 'staging.example.com',
    certificate: 'Azion managed (Let’s Encrypt)',
    status: 'Active'
  },
  {
    id: 'dom-502',
    name: 'qa.example.com',
    certificate: 'acme-wildcard-2026',
    status: 'Pending validation'
  }
]
```
