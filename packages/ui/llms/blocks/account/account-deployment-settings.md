# AccountDeploymentSettings (`account/account-deployment-settings`)

> The account's Build and deployment settings. A `PageHeader` with Documentation and the primary Create deployment setting, a closable info `Alert` that explains what a Deployment Setting is, then three `SettingsGroup`s. New service defaults: a flush `Card` of `SettingsRow`s in an `Item.List` with a binding policy `Select`, a deployment policy `Select` and an Apply to existing `Switch`, saved through a `SaveBar` that appears only with unsaved changes (Discard, Save). All services: a collapsible `Accordion` whose trigger counts the services and tags how many share a setting; inside, a search `Input` (a small `EmptyState` with Clear search when nothing matches) and, ten services per page with `Pagination`, one row per environment with environment and policy `Tag`s, a `Select` that rebinds it to a matching Deployment Setting (inactive ones disabled), and Linked automatically and Shared `Tag`s; a rebind ends in a toast that warns when the setting now reaches several services. Deployment Settings: the view-table controls row (`PropertyFilter`, Refresh and Download CSV as `IconButton`s with a `Tooltip`, `CollectionPreferences`) over a `DataTable` on one `useCollection` (Name with a System `Tag` for Default, Services with a Shared `Tag` and the service names on a `Tooltip`, Type hidden by default, Binding policy, Deployment policy, `TableCellStatus`, `TableCellTime` for Last modified, `TableCellActions` with Edit, Clone and Delete behind a `ConfirmDialog`). Create and Edit open a large `Drawer` form (Name, Description, Active `Switch`, binding and deployment policy `RadioGroup`s). Loading draws `Skeleton`s; no services draws an `EmptyState`. Its toasts go through `toast` into the app's one toast region. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-deployment-settings/account-deployment-settings.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-deployment-settings")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [PageHeader](../../components/page-header.md), [Pagination](../../components/pagination.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [Table](../../components/table.md), `TableCellActions`, `TableCellCategory`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-shortcuts`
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

### D. All services — `Accordion`, `Input`, `Tag`, `Select`, `Pagination`, `TableCellLink` (required)

A `SettingsGroup` around a flush `Card` with one collapsible `Accordion` item, closed at first, its trigger a level 3 heading: `All services`, the count and a warning `Tag` with how many services use a shared setting. Inside: a search `Input` over service and setting names (`v-bind="filterProps"` from a `useCollection` over the services), then a list named Services, ten services per page with a `Pagination` under it when more match, so an account with hundreds of services never mounts hundreds of `Select`s, with one entry per service (its name is a `TableCellLink` to the service, with the tooltip `Open <name> in Services`) and one row per environment: the environment and its deployment policy as small `Tag`s, a `Select` named `Deployment Setting for <service> <environment>` that offers only the settings with the same deployment policy (inactive ones disabled), `Linked automatically` while the link was never changed, and `Shared · N services` when the setting reaches more than one. A rebind applies at once and toasts; when the new setting is shared, the toast is a warning that says how many services a deploy now reaches. A search with no match shows a small `EmptyState` (`No matching services`) with Clear search, inside a polite status region.

### E. Deployment Settings controls — `PropertyFilter`, `Tooltip`, `IconButton`, `CollectionPreferences` (required)

The view-table controls row (`view/view-table`): a `PropertyFilter` over name, reach (Shared, Dedicated, Unused), binding policy and status, Refresh and Download CSV as outlined `IconButton`s with a `Tooltip` each (Download CSV writes every match through the table's `exportCsv`, disabled with no match), and `CollectionPreferences` for page size and visible columns.

### F. Deployment Settings table — `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `Card`, `Tag`, `DropdownMenu`, `ConfirmDialog`, `EmptyState`, `useCollection` (required)

`DataTable` with `v-bind="tableProps"` in a flush `Card`, newest change first. Name, with a `System` `Tag` on Default; Services, the count with a `Shared` `Tag` when more than one service uses it and the service names on a `Tooltip`; Type (System or Custom as a `TableCellCategory`, hidden by default); Binding policy; Deployment policy; Status as `TableCellStatus`; Last modified as `TableCellTime` with the author. `TableCellActions` named after the setting, absent on Default: Edit, Clone (a copy named `<name>-copy` with no environment), then Delete in its own group, which asks in a `ConfirmDialog` that says how many services fall back to Default. `No matching Deployment Settings` with Clear filters sits in the table's `#empty` slot.

### G. Create and edit drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Textarea`, `RadioGroup` (required)

This page owns the Deployment Setting form, in a large right `Drawer` (`create/create-drawer#DeploymentSettings` should match it field for field): General (Name, required and unique; Description; Active `Switch`) and Routing and policy (binding policy and deployment policy as `RadioGroup`s with a description each, starting from the saved defaults). Edit opens the same form filled, titled `Edit deployment setting`, with the deployment policy locked because it cannot change after creation. Cancel and the primary `Create deployment setting` or `Save changes`, which applies the setting to the table at once, closes the drawer and emits `create` or `update`. A missing or taken name shows on the field after submit and focus moves to it.

### H. Loading and no services — `Skeleton` (conditional)

On the first load (`loading` with no `settings`), `Skeleton`s take the place of the two default `Select`s and of the services card, and the table shows its loading rows. An account with no service shows a small `EmptyState` in All services that says each new environment is linked automatically.

### Outcomes — through `toast`

Saving defaults, rebinding, creating, editing, cloning and deleting end in a toast; a rebind onto a shared setting is a warning. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

### I. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes its records through props and emits every action; it fetches nothing. `DeploymentSettingsProps`, `DeploymentSettingsSetting`, `DeploymentSettingsService` and the other types are exported from `account-deployment-settings.vue`, and `sample.ts` holds the sample settings, services and defaults the block renders when those props are left out (and never while `loading` is set).

| Prop           | Type                                        | What it does                                                                                                                        |
| -------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `settings`     | `DeploymentSettingsSetting[]`               | Every Deployment Setting; the one with `system: true` is Default. Rebinds, creates, edits, clones and deletes apply to it locally.  |
| `services`     | `DeploymentSettingsService[]`               | Every service with its environments and the setting each publishes with. Pass `[]` for an account with none.                        |
| `defaults`     | `DeploymentSettingsDefaults`                | The saved new service defaults; Discard returns to them.                                                                            |
| `defaultDraft` | `Partial<DeploymentSettingsDefaultsValues>` | Unsaved edits the defaults open with, so the SaveBar shows at once.                                                                 |
| `currentUser`  | `string`                                    | Who local edits are stamped with in Last modified.                                                                                  |
| `loading`      | `boolean`                                   | The page data is loading. With no settings it is the first load (Skeletons, table loading rows); with settings Refresh spins.       |
| `saving`       | `boolean`                                   | The defaults save is in flight: Save spins and Discard locks. When it turns off without `error`, the defaults are kept and toasted. |
| `error`        | `string`                                    | Why the defaults save failed, shown in a danger toast with Retry; the edits are kept.                                               |

| Event     | Payload                                   | When                                                                                        |
| --------- | ----------------------------------------- | ------------------------------------------------------------------------------------------- |
| `save`    | `(event, values)`                         | Save in the SaveBar; `values` are the defaults and `applyToExisting`.                       |
| `discard` | `(event)`                                 | Discard in the SaveBar; the defaults are already back to the saved ones.                    |
| `refresh` | `(event)`                                 | Refresh in the table controls.                                                              |
| `bind`    | `({ serviceId, environment, settingId })` | An environment was pointed at another setting; the list already shows it.                   |
| `create`  | `(event, setting)`                        | The drawer created a setting; it is already in the table.                                   |
| `update`  | `(event, setting)`                        | The drawer saved an edited setting; the table already shows the change.                     |
| `clone`   | `(event, { source, copy })`               | Clone in the row menu; the copy is already in the table.                                    |
| `delete`  | `(event, setting)`                        | The delete dialog was confirmed; the row is gone and its environments fell back to Default. |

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

Then delete `sample.ts` and its import, and persist `bind`, `create`, `update`, `clone` and `delete` the same way.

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
- Empty: no service yet (`services` is `[]` and `settings` holds only Default); All services shows an EmptyState and the table holds only Default.
- Loading: the first load (`loading` with no `settings`); Skeletons and the table's loading rows.

## Related

- `create/create-drawer#DeploymentSettings` — the create form this page opens.
- `edit/edit-resource#DeployableSettings` — the deployment settings of one service.
- `view/view-table` — the list pattern of the Deployment Settings table.
- `edit/edit-resource#UnsavedChanges` — the SaveBar pattern of the defaults.

## Variants

- `Default` — primary (the code below)
- `UnsavedChanges` — The binding policy default changed from Strict to Flexible: the SaveBar says You have unsaved changes. with Discard and Save; Save confirms with a toast and Discard puts the saved value back.
- `Empty` — An account with no service yet: All services shows a small EmptyState and the Deployment Settings table holds only Default.
- `Loading` — The first load: Skeletons in place of the default Selects and the services, and the table's loading rows.

Each variant is the same screen in another state: `get_block("account/account-deployment-settings", { variant })`, or the file under `blocks/account/account-deployment-settings/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed, onMounted, reactive, ref, watch } from 'vue'

  import {
    bindingLabel,
    rewrittenNames,
    savedDefaultsDescription,
    servicesBoundTo,
    settingNameIn,
    type SettingsRowData,
    withBindingPolicy,
    withEnvironmentBound,
    withSettingUnbound
  } from './deployment-policies'
  import { DEPLOYMENT_SETTINGS_COPY, type DeploymentSettingsCopy } from './deployment-settings-copy'
  import DeploymentDefaultsGroup from './parts/deployment-defaults-group.vue'
  import DeploymentSaveBar from './parts/deployment-save-bar.vue'
  import DeploymentServicesGroup from './parts/deployment-services-group.vue'
  import DeploymentSettingDrawer, {
    type DeploymentSettingDraftValues
  } from './parts/deployment-setting-drawer.vue'
  import DeploymentSettingsTable from './parts/deployment-settings-table.vue'
  import { sampleCurrentUser, sampleDefaults, sampleServices, sampleSettings } from './sample'

  /** Whether a version locks the resource IDs it shipped with. */
  export type DeploymentSettingsBindingPolicy = 'STRICT' | 'FLEXIBLE'
  /** One live version, or a URL per version. */
  export type DeploymentSettingsDeploymentPolicy = 'single_version' | 'versioned_urls'
  /** Whether environments can choose the setting. */
  export type DeploymentSettingsStatus = 'Active' | 'Inactive'

  /** One Deployment Setting, a row of the table. */
  export interface DeploymentSettingsSetting {
    /** Stable key; environments point at it. */
    id: string
    /** Display name, unique in the account. */
    name: string
    /** Optional internal note. */
    description: string
    /** The account's Default setting: no row actions, every environment falls back to it. */
    system: boolean
    /** How versions bind to their resources. */
    bindingPolicy: DeploymentSettingsBindingPolicy
    /** How traffic reaches the versions. */
    deploymentPolicy: DeploymentSettingsDeploymentPolicy
    /** Inactive settings stay listed but cannot be chosen. */
    status: DeploymentSettingsStatus
    /** When it changed last. */
    updatedAt: Date
    /** Who changed it last. */
    updatedBy: string
  }

  /** One environment of a service and the setting it publishes with. */
  export interface DeploymentSettingsEnvironment {
    /** Environment name, unique in its service. */
    name: string
    /** The environment's own policy; only matching settings can be chosen. */
    deploymentPolicy: DeploymentSettingsDeploymentPolicy
    /** The id of the setting it publishes with. */
    settingId: string
    /** The link was made automatically and never changed. */
    auto: boolean
  }

  /** One service and its environments. */
  export interface DeploymentSettingsService {
    /** Stable key, used in the service link. */
    id: string
    /** Display name. */
    name: string
    /** Its environments. */
    environments: DeploymentSettingsEnvironment[]
  }

  /** The defaults the next service starts with. */
  export interface DeploymentSettingsDefaults {
    /** Binding policy of the next setting. */
    bindingPolicy: DeploymentSettingsBindingPolicy
    /** Deployment policy of the next setting. */
    deploymentPolicy: DeploymentSettingsDeploymentPolicy
  }

  /** What Save sends: the defaults and whether to apply the binding policy to existing settings. */
  export interface DeploymentSettingsDefaultsValues extends DeploymentSettingsDefaults {
    /** Give every custom setting the binding policy above. */
    applyToExisting: boolean
  }

  /** The new binding of one environment. */
  export interface DeploymentSettingsBinding {
    /** The service id. */
    serviceId: string
    /** The environment name. */
    environment: string
    /** The id of the setting it now publishes with. */
    settingId: string
  }

  /** The page's own copy; any key replaces the English default. */
  export type DeploymentSettingsLabels = Partial<DeploymentSettingsCopy>

  export interface DeploymentSettingsProps {
    /** Every Deployment Setting of the account. Left out, the sample renders. */
    settings?: DeploymentSettingsSetting[]
    /** Every service and its environments. Left out, the sample renders. */
    services?: DeploymentSettingsService[]
    /** The saved new service defaults; Discard returns to them. Left out, the sample renders. */
    defaults?: DeploymentSettingsDefaults
    /** Unsaved edits the defaults open with, so the SaveBar shows at once. */
    defaultDraft?: Partial<DeploymentSettingsDefaultsValues>
    /** Who local edits are stamped with in Last modified. Left out, the sample renders. */
    currentUser?: string
    /** The page data is loading: with no settings it is the first load, with settings a refresh. */
    loading?: boolean
    /** The defaults save is in flight: Save spins and Discard locks. */
    saving?: boolean
    /** Why the defaults save failed, shown in a danger toast; the edits are kept. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeploymentSettingsLabels
  }

  const props = withDefaults(defineProps<DeploymentSettingsProps>(), {
    settings: undefined,
    services: undefined,
    defaults: undefined,
    defaultDraft: () => ({}),
    currentUser: undefined,
    loading: false,
    saving: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: MouseEvent | KeyboardEvent, values: DeploymentSettingsDefaultsValues]
    discard: [event: MouseEvent]
    refresh: [event: MouseEvent]
    bind: [binding: DeploymentSettingsBinding]
    create: [event: Event, setting: DeploymentSettingsSetting]
    update: [event: Event, setting: DeploymentSettingsSetting]
    clone: [
      event: Event,
      payload: { source: DeploymentSettingsSetting; copy: DeploymentSettingsSetting }
    ]
    delete: [event: Event, setting: DeploymentSettingsSetting]
  }>()

  const SAVE_TOAST = 'deployment-defaults-save'

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const settingsSource = computed<DeploymentSettingsSetting[]>(
    () => props.settings ?? (props.loading ? [] : sampleSettings)
  )
  const servicesSource = computed<DeploymentSettingsService[]>(
    () => props.services ?? (props.loading ? [] : sampleServices)
  )
  const settingList = ref<DeploymentSettingsSetting[]>([])
  const serviceList = ref<DeploymentSettingsService[]>([])
  watch(
    settingsSource,
    (next) => {
      settingList.value = [...next]
    },
    { immediate: true }
  )
  watch(
    servicesSource,
    (next) => {
      serviceList.value = [...next]
    },
    { immediate: true }
  )
  const author = computed(() => props.currentUser ?? sampleCurrentUser)
  const firstLoad = computed(() => props.loading && settingList.value.length === 0)
  const infoOpen = ref(true)

  const savedSource = computed<DeploymentSettingsDefaults>(() => props.defaults ?? sampleDefaults)
  const saved = reactive<DeploymentSettingsDefaultsValues>({
    ...savedSource.value,
    applyToExisting: false
  })
  const form = reactive<DeploymentSettingsDefaultsValues>({ ...saved, ...props.defaultDraft })
  watch(
    () => JSON.stringify(savedSource.value),
    () => {
      Object.assign(saved, savedSource.value, { applyToExisting: false })
      Object.assign(form, saved)
    }
  )
  const dirty = computed(
    () =>
      form.bindingPolicy !== saved.bindingPolicy ||
      form.deploymentPolicy !== saved.deploymentPolicy ||
      form.applyToExisting !== saved.applyToExisting
  )
  const discard = (event: MouseEvent) => {
    Object.assign(form, saved)
    emit('discard', event)
  }
  const save = (event: MouseEvent | KeyboardEvent) => {
    if (props.saving) return
    toast.dismiss(SAVE_TOAST)
    emit('save', event, { ...form })
  }
  const onSaveShortcut = (event: KeyboardEvent) => {
    if (!dirty.value || props.saving) return
    save(event)
  }
  const showFailure = () => {
    toast.error(copy.value.saveFailed, {
      description: props.error,
      action: { label: copy.value.retry, onClick: (event: MouseEvent) => save(event) },
      id: SAVE_TOAST
    })
  }
  onMounted(() => {
    if (props.error) showFailure()
  })
  watch(
    () => props.error,
    (next) => {
      if (next && !props.saving) showFailure()
    }
  )
  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now) return
      if (props.error) {
        showFailure()
        return
      }
      const apply = form.applyToExisting
      if (apply)
        settingList.value = withBindingPolicy(settingList.value, form.bindingPolicy, author.value)
      Object.assign(saved, { ...form, applyToExisting: false })
      form.applyToExisting = false
      toast.success(copy.value.defaultsSaved, {
        description: savedDefaultsDescription(
          copy.value,
          settingList.value,
          form.bindingPolicy,
          apply
        ),
        id: SAVE_TOAST
      })
    }
  )

  const systemId = computed(() => settingList.value.find((setting) => setting.system)?.id ?? '')
  const settingById = (id: string) => settingList.value.find((setting) => setting.id === id)
  const settingName = (id: unknown): string => settingNameIn(settingList.value, id)
  const boundTo = (id: string) => servicesBoundTo(serviceList.value, id)

  const rebind = (
    service: DeploymentSettingsService,
    environment: DeploymentSettingsEnvironment,
    value: unknown
  ) => {
    const id = String(value)
    if (!id || id === environment.settingId) return
    serviceList.value = withEnvironmentBound(serviceList.value, service.id, environment.name, id)
    emit('bind', { serviceId: service.id, environment: environment.name, settingId: id })
    const reach = boundTo(id).length
    const title = copy.value.rebound(service.name, environment.name, settingName(id))
    if (reach > 1) {
      toast.warning(title, {
        description: copy.value.reboundSharedDescription(settingName(id), reach)
      })
      return
    }
    toast.success(title, { description: copy.value.reboundDescription })
  }

  const drawerEl = ref<InstanceType<typeof DeploymentSettingDrawer> | null>(null)
  const openCreate = () => drawerEl.value?.openCreate()

  const commitDraft = (event: Event, editingId: string, draft: DeploymentSettingDraftValues) => {
    const values = { ...draft, updatedAt: new Date(), updatedBy: author.value }
    const name = draft.name
    const current = settingById(editingId)
    if (current) {
      const next = { ...current, ...values }
      settingList.value = settingList.value.map((setting) =>
        setting.id === current.id ? next : setting
      )
      emit('update', event, next)
      toast.success(copy.value.settingSaved(name), {
        description: copy.value.settingSavedDescription
      })
    } else {
      const created: DeploymentSettingsSetting = {
        ...values,
        id: `ds-${settingList.value.length + 1}-${name}`,
        system: false
      }
      settingList.value = [...settingList.value, created]
      emit('create', event, created)
      toast.success(copy.value.settingCreated(name), {
        description: copy.value.settingCreatedDescription
      })
    }
  }

  const pending = ref<SettingsRowData | null>(null)
  const deleteOpen = ref(false)
  const deleteDescription = computed(() => {
    const count = pending.value?.services.length ?? 0
    const name = pending.value?.name ?? ''
    return count === 0
      ? copy.value.deleteUnusedDescription(name)
      : copy.value.deleteBoundDescription(name, count)
  })
  const remove = (event: Event) => {
    const row = pending.value
    if (!row) return
    serviceList.value = withSettingUnbound(serviceList.value, row.id, systemId.value)
    const setting = settingById(row.id)
    settingList.value = settingList.value.filter((item) => item.id !== row.id)
    deleteOpen.value = false
    if (setting) emit('delete', event, setting)
    toast.success(copy.value.settingDeleted(row.name))
  }

  const onAction = (event: Event, value: DropdownMenuItemValue, row: SettingsRowData) => {
    const source = settingById(row.id)
    if (!source) return
    if (value === 'edit') {
      drawerEl.value?.openEdit(source)
      return
    }
    if (value === 'clone') {
      const cloned: DeploymentSettingsSetting = {
        ...source,
        id: `ds-${settingList.value.length + 1}-${row.id}-copy`,
        name: `${row.name}-copy`,
        system: false,
        updatedAt: new Date(),
        updatedBy: author.value
      }
      settingList.value = [...settingList.value, cloned]
      emit('clone', event, { source, copy: cloned })
      toast.success(copy.value.settingCloned(cloned.name, row.name), {
        description: copy.value.settingClonedDescription
      })
      return
    }
    if (value === 'delete') {
      pending.value = row
      deleteOpen.value = true
    }
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/deployment-settings"
            target="_blank"
          />
          <Button
            :label="copy.createSetting"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="openCreate"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <Alert
          v-if="infoOpen"
          severity="info"
          size="small"
          closable
          :label="copy.infoAlert"
          @close="infoOpen = false"
        />

        <div class="flex min-w-0 flex-col">
          <DeploymentDefaultsGroup
            :form="form"
            :first-load="firstLoad"
            :saving="saving"
            :labels="labels"
          />

          <DeploymentServicesGroup
            :service-list="serviceList"
            :setting-list="settingList"
            :first-load="firstLoad"
            :labels="labels"
            @rebind="rebind"
          />

          <DeploymentSettingsTable
            :setting-list="settingList"
            :service-list="serviceList"
            :loading="loading"
            :first-load="firstLoad"
            :labels="labels"
            @refresh="(event) => emit('refresh', event)"
            @action="onAction"
          />
        </div>
      </section>

      <DeploymentSaveBar
        :dirty="dirty"
        :saving="saving"
        :rewritten="form.applyToExisting ? rewrittenNames(settingList, form.bindingPolicy) : []"
        :binding-label="bindingLabel(copy, form.bindingPolicy)"
        :labels="labels"
        @save-shortcut="onSaveShortcut"
        @discard="discard"
        @save="save"
      />
    </div>

    <DeploymentSettingDrawer
      ref="drawerEl"
      :setting-list="settingList"
      :defaults="saved"
      :labels="labels"
      @submit="commitDraft"
    />

    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="copy.deleteTitle"
      :description="deleteDescription"
      :confirm-label="copy.delete"
      size="small"
      @confirm="remove"
    />
  </div>
</template>
```

## `sample.ts`

```ts
import type {
  DeploymentSettingsDefaults,
  DeploymentSettingsService,
  DeploymentSettingsSetting
} from './account-deployment-settings.vue'

const referenceTime = Date.UTC(2026, 10, 10, 12)
const daysAgo = (days: number) => new Date(referenceTime - days * 86_400_000)

export const sampleSettings: DeploymentSettingsSetting[] = [
  {
    id: 'ds-default',
    name: 'Default',
    description: 'Used by every environment that has no setting of its own.',
    system: true,
    bindingPolicy: 'STRICT',
    deploymentPolicy: 'single_version',
    status: 'Active',
    updatedAt: daysAgo(180),
    updatedBy: 'system'
  },
  {
    id: 'ds-storefront',
    name: 'storefront-production',
    description: 'Storefront and checkout publish together.',
    system: false,
    bindingPolicy: 'STRICT',
    deploymentPolicy: 'single_version',
    status: 'Active',
    updatedAt: daysAgo(2),
    updatedBy: 'jane.doe@example.com'
  },
  {
    id: 'ds-preview',
    name: 'preview-versioned',
    description: 'Every staging version keeps its own URL.',
    system: false,
    bindingPolicy: 'FLEXIBLE',
    deploymentPolicy: 'versioned_urls',
    status: 'Active',
    updatedAt: daysAgo(9),
    updatedBy: 'alex.morgan@example.com'
  },
  {
    id: 'ds-docs',
    name: 'docs-site',
    description: '',
    system: false,
    bindingPolicy: 'FLEXIBLE',
    deploymentPolicy: 'single_version',
    status: 'Active',
    updatedAt: daysAgo(21),
    updatedBy: 'sam.lee@example.com'
  },
  {
    id: 'ds-legacy',
    name: 'legacy-rollout',
    description: 'Kept for the old release pipeline.',
    system: false,
    bindingPolicy: 'FLEXIBLE',
    deploymentPolicy: 'single_version',
    status: 'Inactive',
    updatedAt: daysAgo(64),
    updatedBy: 'jane.doe@example.com'
  }
]

export const sampleServices: DeploymentSettingsService[] = [
  {
    id: 'svc-storefront',
    name: 'storefront',
    environments: [
      {
        name: 'Production',
        deploymentPolicy: 'single_version',
        settingId: 'ds-storefront',
        auto: false
      },
      { name: 'Staging', deploymentPolicy: 'versioned_urls', settingId: 'ds-preview', auto: true }
    ]
  },
  {
    id: 'svc-checkout',
    name: 'checkout-api',
    environments: [
      {
        name: 'Production',
        deploymentPolicy: 'single_version',
        settingId: 'ds-storefront',
        auto: false
      }
    ]
  },
  {
    id: 'svc-docs',
    name: 'docs-site',
    environments: [
      { name: 'Production', deploymentPolicy: 'single_version', settingId: 'ds-docs', auto: true },
      { name: 'Staging', deploymentPolicy: 'single_version', settingId: 'ds-default', auto: true }
    ]
  },
  {
    id: 'svc-status',
    name: 'status-page',
    environments: [
      {
        name: 'Production',
        deploymentPolicy: 'single_version',
        settingId: 'ds-default',
        auto: true
      }
    ]
  }
]

export const sampleDefaults: DeploymentSettingsDefaults = {
  bindingPolicy: 'STRICT',
  deploymentPolicy: 'single_version'
}

export const sampleCurrentUser = 'jane.doe@example.com'
```

## `deployment-policies.ts`

```ts
import type {
  DeploymentSettingsBindingPolicy,
  DeploymentSettingsDeploymentPolicy,
  DeploymentSettingsService,
  DeploymentSettingsSetting,
  DeploymentSettingsStatus
} from './account-deployment-settings.vue'
import type { DeploymentSettingsCopy } from './deployment-settings-copy'

/** How many services publish with a setting. */
export type SettingsRowReach = 'Shared' | 'Dedicated' | 'Unused'

/** A row of the settings table: the setting and the services that publish with it. */
export type SettingsRowData = DeploymentSettingsSetting & {
  type: string
  reach: SettingsRowReach
  services: string[]
}

/** A policy choice: its value, name and what it does. */
export interface DeploymentPolicyOption<T> {
  /** The policy value. */
  value: T
  /** The policy name. */
  label: string
  /** What the policy does. */
  description: string
}

export const bindingPolicies = (
  copy: DeploymentSettingsCopy
): DeploymentPolicyOption<DeploymentSettingsBindingPolicy>[] => [
  { value: 'STRICT', label: copy.bindingStrict, description: copy.bindingStrictDescription },
  { value: 'FLEXIBLE', label: copy.bindingFlexible, description: copy.bindingFlexibleDescription }
]

export const deploymentPolicies = (
  copy: DeploymentSettingsCopy
): DeploymentPolicyOption<DeploymentSettingsDeploymentPolicy>[] => [
  {
    value: 'single_version',
    label: copy.deploymentSingle,
    description: copy.deploymentSingleDescription
  },
  {
    value: 'versioned_urls',
    label: copy.deploymentVersioned,
    description: copy.deploymentVersionedDescription
  }
]

export const bindingLabel = (copy: DeploymentSettingsCopy, value: unknown): string =>
  bindingPolicies(copy).find((policy) => policy.value === value)?.label ?? String(value ?? '')

export const deploymentLabel = (copy: DeploymentSettingsCopy, value: unknown): string =>
  deploymentPolicies(copy).find((policy) => policy.value === value)?.label ?? String(value ?? '')

const reachKeys = {
  Shared: 'reachShared',
  Dedicated: 'reachDedicated',
  Unused: 'reachUnused'
} as const satisfies Record<SettingsRowReach, keyof DeploymentSettingsCopy>

export const reachOptions = (copy: DeploymentSettingsCopy) =>
  (Object.keys(reachKeys) as SettingsRowReach[]).map((value) => ({
    value,
    label: copy[reachKeys[value]]
  }))

const statusKeys = {
  Active: 'statusActive',
  Inactive: 'statusInactive'
} as const satisfies Record<DeploymentSettingsStatus, keyof DeploymentSettingsCopy>

export const statusLabel = (copy: DeploymentSettingsCopy, value: unknown): string =>
  copy[statusKeys[value as DeploymentSettingsStatus]] ?? String(value ?? '')

export const statusOptions = (copy: DeploymentSettingsCopy) =>
  (Object.keys(statusKeys) as DeploymentSettingsStatus[]).map((value) => ({
    value,
    label: copy[statusKeys[value]]
  }))

export const settingNameIn = (settings: DeploymentSettingsSetting[], id: unknown): string =>
  settings.find((setting) => setting.id === String(id))?.name ?? ''

export const servicesBoundTo = (
  services: DeploymentSettingsService[],
  id: string
): DeploymentSettingsService[] =>
  services.filter((service) =>
    service.environments.some((environment) => environment.settingId === id)
  )

export const settingRows = (
  settings: DeploymentSettingsSetting[],
  services: DeploymentSettingsService[],
  copy: DeploymentSettingsCopy
): SettingsRowData[] =>
  settings.map((setting) => {
    const bound = servicesBoundTo(services, setting.id).map((service) => service.name)
    return {
      ...setting,
      type: setting.system ? copy.typeSystem : copy.typeCustom,
      reach: bound.length > 1 ? 'Shared' : bound.length === 1 ? 'Dedicated' : 'Unused',
      services: bound
    }
  })

export const rewrittenNames = (
  settings: { name: string; system: boolean; bindingPolicy: unknown }[],
  policy: unknown
): string[] =>
  settings
    .filter((setting) => !setting.system && setting.bindingPolicy !== policy)
    .map((setting) => setting.name)

export const withBindingPolicy = (
  settings: DeploymentSettingsSetting[],
  bindingPolicy: DeploymentSettingsBindingPolicy,
  updatedBy: string
): DeploymentSettingsSetting[] =>
  settings.map((setting) =>
    setting.system ? setting : { ...setting, bindingPolicy, updatedAt: new Date(), updatedBy }
  )

export const savedDefaultsDescription = (
  copy: DeploymentSettingsCopy,
  settings: DeploymentSettingsSetting[],
  bindingPolicy: DeploymentSettingsBindingPolicy,
  applied: boolean
): string =>
  applied
    ? copy.defaultsAppliedDescription(
        settings.filter((setting) => !setting.system).length,
        bindingLabel(copy, bindingPolicy)
      )
    : copy.defaultsSavedDescription

export const withEnvironmentBound = (
  services: DeploymentSettingsService[],
  serviceId: string,
  environmentName: string,
  settingId: string
): DeploymentSettingsService[] =>
  services.map((item) =>
    item.id !== serviceId
      ? item
      : {
          ...item,
          environments: item.environments.map((env) =>
            env.name === environmentName ? { ...env, settingId, auto: false } : env
          )
        }
  )

export const withSettingUnbound = (
  services: DeploymentSettingsService[],
  removedId: string,
  fallbackId: string
): DeploymentSettingsService[] =>
  services.map((service) => ({
    ...service,
    environments: service.environments.map((environment) =>
      environment.settingId === removedId
        ? { ...environment, settingId: fallbackId, auto: true }
        : environment
    )
  }))
```

## `deployment-settings-copy.ts`

```ts
const services = (count: number) =>
  count === 0 ? 'No services' : count === 1 ? '1 service' : `${count} services`

export const DEPLOYMENT_SETTINGS_COPY = {
  title: 'Build and deployment',
  description:
    'Every environment is linked to a Deployment Setting automatically, matching its deployment policy. Point two environments at the same setting when they should publish together.',
  documentation: 'Documentation',
  documentationLabel: 'Documentation (opens in a new tab)',
  createSetting: 'Create deployment setting',
  infoAlert:
    'A Deployment Setting holds a binding policy, a deployment policy and rollout defaults. Only a setting with the same deployment policy as an environment can be chosen for it.',
  servicesCount: services,

  bindingStrict: 'Strict',
  bindingStrictDescription: 'Lock resource IDs to each version. Promoted versions stay Strict.',
  bindingFlexible: 'Flexible',
  bindingFlexibleDescription: 'Allow resource IDs to change across versions.',
  deploymentSingle: 'Single',
  deploymentSingleDescription:
    'One version serves the environment. Deploying replaces what is live.',
  deploymentVersioned: 'Versioned',
  deploymentVersionedDescription:
    'Each version keeps its own URL, so several are reachable at once.',
  typeSystem: 'System',
  typeCustom: 'Custom',
  reachShared: 'Shared',
  reachDedicated: 'Dedicated',
  reachUnused: 'Unused',
  statusActive: 'Active',
  statusInactive: 'Inactive',

  saveFailed: "The deployment defaults weren't saved.",
  retry: 'Retry',
  defaultsSaved: 'Deployment defaults saved.',
  defaultsAppliedDescription: (count: number, binding: string) =>
    `${count} settings now use the ${binding} binding policy. Default is never changed.`,
  defaultsSavedDescription: 'The next service is created with them. Existing settings keep theirs.',
  rebound: (service: string, environment: string, setting: string) =>
    `${service} · ${environment} now publishes with ${setting}.`,
  reboundSharedDescription: (setting: string, count: number) =>
    `A deploy into ${setting} reaches ${services(count)}.`,
  reboundDescription: 'It reaches this service only.',
  settingSaved: (name: string) => `${name} saved.`,
  settingSavedDescription: 'Environments that publish with it use the change on their next deploy.',
  settingCreated: (name: string) => `${name} created.`,
  settingCreatedDescription:
    'Point an environment at it under All services to start publishing with it.',
  settingCloned: (name: string, source: string) => `${name} created from ${source}.`,
  settingClonedDescription: 'The copy has the same policies and no environment yet.',
  settingDeleted: (name: string) => `${name} deleted.`,
  deleteTitle: 'Delete deployment setting',
  deleteUnusedDescription: (name: string) =>
    `${name} is deleted. No environment publishes with it.`,
  deleteBoundDescription: (name: string, count: number) =>
    `${name} is deleted, and ${services(count)} fall back to Default on their next deploy.`,
  delete: 'Delete',

  defaultsLabel: 'New service defaults',
  defaultsHint: 'What the Deployment Setting created with the next service starts with.',
  bindingPolicy: 'Binding policy',
  bindingPolicyDescription:
    'Whether a version locks the resource IDs it shipped with. Changing it does not touch the settings that already exist.',
  deploymentPolicy: 'Deployment policy',
  deploymentPolicyDescription:
    'Single serves one version and a deploy replaces it; Versioned gives each version its own URL. An environment can only use a setting that matches its own.',
  applyToExisting: 'Apply to existing Deployment Settings',
  applyToExistingDescription:
    'Give every setting this account already holds the binding policy above when you save. Default is never changed.',

  saveBarMessage: 'You have unsaved changes.',
  saveBarRewrite: (count: number, binding: string) =>
    `Saving moves ${count} ${count === 1 ? 'setting' : 'settings'} to the ${binding} binding policy.`,
  confirmRewriteTitle: (count: number) =>
    `Change ${count} Deployment ${count === 1 ? 'Setting' : 'Settings'}`,
  confirmRewriteDescription: (names: string, count: number, binding: string) =>
    `${names} ${count === 1 ? 'takes' : 'take'} the ${binding} binding policy. Their other values and Default stay as they are.`,
  discard: 'Discard',
  save: 'Save',

  servicesLabel: 'All services',
  servicesHint:
    'Every service, every environment, and the Deployment Setting each one publishes with.',
  noServicesTitle: 'No services yet',
  noServicesDescription:
    'Each environment of a new service is linked to a matching Deployment Setting automatically.',
  sharedServices: (count: number) => `${count} on a shared setting`,
  searchServicesPlaceholder: 'Search services or settings',
  searchServicesLabel: 'Search services or Deployment Settings',
  noMatchingServices: 'No matching services',
  noMatchingServicesDescription: (query: string) => `No service or setting matches “${query}”.`,
  clearSearch: 'Clear search',
  servicesList: 'Services',
  servicesDestination: 'Services',
  settingFor: (service: string, environment: string) =>
    `Deployment Setting for ${service} ${environment}`,
  linkedAutomatically: 'Linked automatically',
  sharedReach: (count: number) => `Shared · ${services(count)}`,
  servicesPages: 'Services pages',

  tableLabel: 'Deployment Settings',
  tableHint: 'Every setting this account holds, and the services each one publishes to.',
  filterPlaceholder: 'Filter deployment settings',
  refresh: 'Refresh',
  downloadCsv: 'Download CSV',
  tablePreferences: 'Table preferences',
  columnName: 'Name',
  columnServices: 'Services',
  columnType: 'Type',
  columnBindingPolicy: 'Binding policy',
  columnDeploymentPolicy: 'Deployment policy',
  columnStatus: 'Status',
  columnUpdatedAt: 'Last modified',
  filterReach: 'Reach',
  noEnvironment: 'No environment publishes with this setting yet.',
  actions: 'Actions',
  edit: 'Edit',
  clone: 'Clone',
  noMatchingSettings: 'No matching Deployment Settings',
  noMatchingSettingsDescription: 'No setting matches these filters.',
  clearFilters: 'Clear filters',

  editTitle: 'Edit deployment setting',
  saveChanges: 'Save changes',
  drawerDescription:
    'A Deployment Setting says how a deploy routes: whether versions lock the resource IDs they shipped with, and how many of them take traffic. An environment publishes with exactly one.',
  general: 'General',
  generalHint: 'How this setting reads in this list and in the field that applies it.',
  name: 'Name',
  namePlaceholder: 'production-hardened',
  nameHint: 'Name it after the services or the traffic it serves.',
  nameRequired: 'This field is required.',
  nameTaken: 'A Deployment Setting with this name already exists.',
  descriptionLabel: 'Description',
  descriptionHint: 'Optional. Used for internal identification.',
  active: 'Active',
  activeHint: 'When off, the setting stays in the list but no environment can choose it.',
  routing: 'Routing and policy',
  routingHint: 'How versions bind to the resources they ship with, and how traffic reaches them.',
  deploymentPolicyLocked: 'Cannot be changed after the setting is created.',
  cancel: 'Cancel',
  shortcutGroup: 'Drawer'
}

export type DeploymentSettingsCopy = typeof DEPLOYMENT_SETTINGS_COPY
```

## `parts/deployment-defaults-group.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Skeleton from '@aziontech/ui/skeleton'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import type { DeploymentSettingsDefaultsValues } from '../account-deployment-settings.vue'
  import {
    bindingLabel,
    bindingPolicies,
    deploymentLabel,
    deploymentPolicies
  } from '../deployment-policies'
  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from '../deployment-settings-copy'

  export interface DeploymentDefaultsGroupProps {
    /** The first load is in flight: skeletons replace the controls. */
    firstLoad: boolean
    /** The defaults save is in flight. */
    saving: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentDefaultsGroupProps>(), {
    labels: () => ({})
  })

  const form = defineModel<DeploymentSettingsDefaultsValues>('form', { required: true })

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))
</script>

<template>
  <SettingsGroup
    :label="copy.defaultsLabel"
    anchor="new-service-defaults"
    :hint="copy.defaultsHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.bindingPolicy"
            :description="copy.bindingPolicyDescription"
          >
            <Skeleton
              v-if="firstLoad"
              height="2.5rem"
            />
            <Select
              :options="bindingPolicies(copy)"
              v-else
              v-model="form.bindingPolicy"
              size="large"
              class="w-full"
              :disabled="saving"
              :display-value="(value: unknown) => bindingLabel(copy, value)"
            >
              <Select.Trigger :aria-label="copy.bindingPolicy" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            :title="copy.deploymentPolicy"
            :description="copy.deploymentPolicyDescription"
          >
            <Skeleton
              v-if="firstLoad"
              height="2.5rem"
            />
            <Select
              :options="deploymentPolicies(copy)"
              v-else
              v-model="form.deploymentPolicy"
              size="large"
              class="w-full"
              :disabled="saving"
              :display-value="(value: unknown) => deploymentLabel(copy, value)"
            >
              <Select.Trigger :aria-label="copy.deploymentPolicy" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            :title="copy.applyToExisting"
            :description="copy.applyToExistingDescription"
            variant="compact"
          >
            <Switch
              v-model="form.applyToExisting"
              :disabled="saving || firstLoad"
              :aria-label="copy.applyToExisting"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/deployment-save-bar.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from '../deployment-settings-copy'

  export interface DeploymentSaveBarProps {
    /** The defaults differ from the saved ones. */
    dirty: boolean
    /** The defaults save is in flight. */
    saving: boolean
    /** Names of the settings the save rewrites with Apply to existing; empty rewrites none. */
    rewritten: string[]
    /** The binding policy those settings take. */
    bindingLabel: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentSaveBarProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    'save-shortcut': [event: KeyboardEvent]
    discard: [event: MouseEvent]
    save: [event: MouseEvent]
  }>()

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const confirmOpen = ref(false)
  const count = computed(() => props.rewritten.length)
  const message = computed(() =>
    count.value
      ? copy.value.saveBarRewrite(count.value, props.bindingLabel)
      : copy.value.saveBarMessage
  )
  const confirmDescription = computed(() =>
    copy.value.confirmRewriteDescription(
      props.rewritten.join(', '),
      count.value,
      props.bindingLabel
    )
  )

  const onSaveShortcut = (event: KeyboardEvent) => {
    if (count.value) confirmOpen.value = true
    else emit('save-shortcut', event)
  }
  const discard = (event: MouseEvent) => emit('discard', event)
  const save = (event: MouseEvent) => {
    if (count.value) confirmOpen.value = true
    else emit('save', event)
  }
  const confirmSave = (event: MouseEvent) => {
    confirmOpen.value = false
    emit('save', event)
  }
</script>

<template>
  <Transition
    enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="translate-y-2 opacity-0"
    leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
    leave-to-class="translate-y-2 opacity-0"
  >
    <SaveBar
      v-if="dirty || saving"
      shortcut="meta+s"
      @save="onSaveShortcut"
    >
      {{ message }}
      <template #actions>
        <Button
          type="button"
          :label="copy.discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="discard"
        />
        <Button
          variant="primary"
          size="medium"
          :loading="saving"
          @click="save"
          :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
        >
          {{ copy.save }}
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
  <ConfirmDialog
    v-model:open="confirmOpen"
    variant="primary"
    :title="copy.confirmRewriteTitle(count)"
    :description="confirmDescription"
    :confirm-label="copy.save"
    size="small"
    @confirm="confirmSave"
  />
</template>
```

## `parts/deployment-services-group.vue`

```ts
<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Input from '@aziontech/ui/input'
  import Pagination from '@aziontech/ui/pagination-root'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Skeleton from '@aziontech/ui/skeleton'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import type {
    DeploymentSettingsEnvironment,
    DeploymentSettingsService,
    DeploymentSettingsSetting
  } from '../account-deployment-settings.vue'
  import { deploymentLabel, servicesBoundTo, settingNameIn } from '../deployment-policies'
  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from '../deployment-settings-copy'

  export interface DeploymentServicesGroupProps {
    /** Every service and its environments. */
    serviceList: DeploymentSettingsService[]
    /** Every Deployment Setting of the account. */
    settingList: DeploymentSettingsSetting[]
    /** The first load is in flight. */
    firstLoad: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentServicesGroupProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    rebind: [
      service: DeploymentSettingsService,
      environment: DeploymentSettingsEnvironment,
      value: unknown
    ]
  }>()

  const SERVICES_PAGE_SIZE = 10

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const settingName = (id: unknown): string => settingNameIn(props.settingList, id)
  const boundTo = (id: string) => servicesBoundTo(props.serviceList, id)

  const serviceRows = computed(() =>
    props.serviceList.map((service) => ({
      ...service,
      settings: service.environments
        .map((environment) => settingName(environment.settingId))
        .join(' ')
    }))
  )
  const {
    items: pagedServices,
    totalCount: matchingServiceCount,
    filterProps: serviceFilterProps,
    paginationProps: servicePaginationProps,
    clearFilters: clearServiceSearch
  } = useCollection({
    items: serviceRows,
    columns: [{ accessorKey: 'name' }, { accessorKey: 'settings' }],
    filtering: { fields: ['name', 'settings'] },
    pagination: { pageSize: SERVICES_PAGE_SIZE, pageSizeOptions: [SERVICES_PAGE_SIZE] }
  })
  const sharedCount = computed(
    () =>
      props.serviceList.filter((service) =>
        service.environments.some((environment) => boundTo(environment.settingId).length > 1)
      ).length
  )
  const optionsFor = (environment: DeploymentSettingsEnvironment) =>
    props.settingList.filter(
      (setting) =>
        setting.deploymentPolicy === environment.deploymentPolicy ||
        setting.id === environment.settingId
    )

  const rebind = (
    service: DeploymentSettingsService,
    environment: DeploymentSettingsEnvironment,
    value: unknown
  ) => emit('rebind', service, environment, value)
</script>

<template>
  <SettingsGroup
    :label="copy.servicesLabel"
    anchor="all-services"
    :hint="copy.servicesHint"
  >
    <Card :padded="false">
      <template #default>
        <div
          v-if="firstLoad"
          class="flex flex-col gap-(--spacing-sm) p-(--spacing-md)"
        >
          <Skeleton
            width="40%"
            height="1.25rem"
          />
          <Skeleton height="2.5rem" />
        </div>
        <EmptyState
          :heading-level="3"
          v-else-if="!serviceList.length"
          size="small"
          icon="az az-server"
          :title="copy.noServicesTitle"
          :description="copy.noServicesDescription"
        />
        <Accordion
          v-else
          type="single"
          icon-position="leading"
          collapsible
        >
          <Accordion.Item value="all-services">
            <Accordion.Trigger :heading-level="3">
              <span class="flex flex-1 flex-wrap items-center gap-(--spacing-sm)">
                <span class="text-label-md text-(--text-default)">{{ copy.servicesLabel }}</span>
                <span
                  class="text-body-sm text-(--text-muted)"
                  dir="auto"
                  >{{ copy.servicesCount(serviceList.length) }}</span
                >
                <Tag
                  v-if="sharedCount"
                  :label="copy.sharedServices(sharedCount)"
                  severity="warning"
                  size="small"
                />
              </span>
            </Accordion.Trigger>
            <Accordion.Content>
              <div class="flex min-w-0 flex-col gap-(--spacing-md)">
                <Input
                  v-bind="serviceFilterProps"
                  size="medium"
                  :placeholder="copy.searchServicesPlaceholder"
                  :aria-label="copy.searchServicesLabel"
                  class="w-full"
                >
                  <template #leading>
                    <i
                      class="az az-search"
                      aria-hidden="true"
                    />
                  </template>
                </Input>
                <div
                  v-if="!matchingServiceCount"
                  role="status"
                >
                  <EmptyState
                    :heading-level="3"
                    size="small"
                    icon="az az-search"
                    :title="copy.noMatchingServices"
                    :description="
                      copy.noMatchingServicesDescription(String(serviceFilterProps.modelValue))
                    "
                  >
                    <template #actions>
                      <Button
                        :label="copy.clearSearch"
                        variant="outline"
                        size="small"
                        @click="clearServiceSearch"
                      />
                    </template>
                  </EmptyState>
                </div>
                <ul
                  v-else
                  class="m-0 flex list-none flex-col p-0"
                  :aria-label="copy.servicesList"
                >
                  <li
                    v-for="service in pagedServices"
                    :key="service.id"
                    class="flex min-w-0 flex-col gap-(--spacing-xs) border-b border-(--border-muted) py-(--spacing-sm) last:border-b-0"
                  >
                    <TableCellLink
                      :label="service.name"
                      :href="`/services/${service.id}`"
                      :destination="copy.servicesDestination"
                    />
                    <div
                      v-for="environment in service.environments"
                      :key="environment.name"
                      class="flex min-w-0 flex-wrap items-center gap-(--spacing-sm)"
                    >
                      <Tag
                        :label="environment.name"
                        severity="neutral"
                        size="small"
                      />
                      <Tag
                        :label="deploymentLabel(copy, environment.deploymentPolicy)"
                        severity="info"
                        size="small"
                      />
                      <Select
                        :model-value="environment.settingId"
                        size="medium"
                        class="min-w-0 grow basis-(--container-2xs)"
                        :display-value="settingName"
                        @update:model-value="(value) => rebind(service, environment, value)"
                      >
                        <Select.Trigger
                          :aria-label="copy.settingFor(service.name, environment.name)"
                        />
                        <Select.Content>
                          <Select.Item
                            v-for="option in optionsFor(environment)"
                            :key="option.id"
                            :value="option.id"
                            :disabled="option.status === 'Inactive'"
                          >
                            {{ option.name }}
                          </Select.Item>
                        </Select.Content>
                      </Select>
                      <Tag
                        v-if="environment.auto"
                        key="auto"
                        :label="copy.linkedAutomatically"
                        severity="neutral"
                        size="small"
                      />
                      <Tag
                        key="shared"
                        v-if="boundTo(environment.settingId).length > 1"
                        :label="copy.sharedReach(boundTo(environment.settingId).length)"
                        severity="warning"
                        size="small"
                      />
                    </div>
                  </li>
                </ul>
                <Pagination
                  v-if="matchingServiceCount > SERVICES_PAGE_SIZE"
                  v-bind="servicePaginationProps"
                  :aria-label="copy.servicesPages"
                />
              </div>
            </Accordion.Content>
          </Accordion.Item>
        </Accordion>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/deployment-setting-drawer.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref } from 'vue'

  import type {
    DeploymentSettingsDefaults,
    DeploymentSettingsSetting,
    DeploymentSettingsStatus
  } from '../account-deployment-settings.vue'
  import { bindingPolicies, deploymentPolicies } from '../deployment-policies'
  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from '../deployment-settings-copy'

  /** What a valid submit of the drawer sends. */
  export type DeploymentSettingDraftValues = Pick<
    DeploymentSettingsSetting,
    'name' | 'description' | 'bindingPolicy' | 'deploymentPolicy' | 'status'
  >

  export interface DeploymentSettingDrawerProps {
    /** Every Deployment Setting of the account; a name must be unique among them. */
    settingList: DeploymentSettingsSetting[]
    /** The policies a new setting starts with. */
    defaults: DeploymentSettingsDefaults
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentSettingDrawerProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, editingId: string, values: DeploymentSettingDraftValues]
  }>()

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const blankDraft = () => ({
    name: '',
    description: '',
    active: true,
    bindingPolicy: props.defaults.bindingPolicy,
    deploymentPolicy: props.defaults.deploymentPolicy
  })
  const drawerOpen = ref(false)
  const editingId = ref('')
  const draft = reactive(blankDraft())
  const nameError = ref('')
  const formEl = ref<HTMLFormElement | null>(null)
  const drawerTitle = computed(() =>
    editingId.value ? copy.value.editTitle : copy.value.createSetting
  )
  const submitLabel = computed(() =>
    editingId.value ? copy.value.saveChanges : copy.value.createSetting
  )

  const openCreate = () => {
    editingId.value = ''
    Object.assign(draft, blankDraft())
    nameError.value = ''
    drawerOpen.value = true
  }
  const openEdit = (setting: DeploymentSettingsSetting) => {
    editingId.value = setting.id
    Object.assign(draft, {
      name: setting.name,
      description: setting.description,
      active: setting.status === 'Active',
      bindingPolicy: setting.bindingPolicy,
      deploymentPolicy: setting.deploymentPolicy
    })
    nameError.value = ''
    drawerOpen.value = true
  }

  const submit = (event: Event) => {
    const name = draft.name.trim()
    nameError.value = !name
      ? copy.value.nameRequired
      : props.settingList.some((setting) => setting.name === name && setting.id !== editingId.value)
        ? copy.value.nameTaken
        : ''
    if (nameError.value) {
      nextTick(() => formEl.value?.querySelector<HTMLElement>('#deployment-settings-name')?.focus())
      return
    }
    emit('submit', event, editingId.value, {
      name,
      description: draft.description.trim(),
      bindingPolicy: draft.bindingPolicy,
      deploymentPolicy: draft.deploymentPolicy,
      status: (draft.active ? 'Active' : 'Inactive') as DeploymentSettingsStatus
    })
    drawerOpen.value = false
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => submitLabel.value,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => drawerOpen.value,
    handler: () => formEl.value?.requestSubmit()
  })

  defineExpose({
    /** Opens the drawer on a blank setting. */
    openCreate,
    /** Opens the drawer on a setting to edit. */
    openEdit
  })
</script>

<template>
  <Drawer
    v-model:open="drawerOpen"
    size="large"
    side="end"
    dismissible
    closable
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="drawerTitle"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ drawerTitle }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.drawerDescription }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset class="m-0 flex min-w-0 flex-col border-0 p-0">
            <legend class="sr-only">{{ drawerTitle }}</legend>
            <SettingsGroup
              :label="copy.general"
              :hint="copy.generalHint"
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  required
                  :invalid="Boolean(nameError)"
                >
                  <Field.Label for="deployment-settings-name">{{ copy.name }}</Field.Label>
                  <Input
                    id="deployment-settings-name"
                    v-model="draft.name"
                    size="large"
                    :placeholder="copy.namePlaceholder"
                    autocomplete="off"
                    @update:model-value="nameError = ''"
                  />
                  <Field.Description>{{ nameError || copy.nameHint }}</Field.Description>
                </Field>
                <Field>
                  <Field.Label for="deployment-settings-description">{{
                    copy.descriptionLabel
                  }}</Field.Label>
                  <Textarea
                    id="deployment-settings-description"
                    v-model="draft.description"
                    :rows="3"
                  />
                  <Field.Description>{{ copy.descriptionHint }}</Field.Description>
                </Field>
                <Field orientation="horizontal">
                  <Switch
                    id="deployment-settings-active"
                    v-model="draft.active"
                  />
                  <Field.Content>
                    <Field.Label for="deployment-settings-active">{{ copy.active }}</Field.Label>
                    <Field.Description>{{ copy.activeHint }}</Field.Description>
                  </Field.Content>
                </Field>
              </div>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.routing"
              :hint="copy.routingHint"
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <fieldset class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
                  <Field.Legend type="label">{{ copy.bindingPolicy }}</Field.Legend>
                  <RadioGroup
                    v-model="draft.bindingPolicy"
                    name="deployment-settings-binding"
                    :aria-label="copy.bindingPolicy"
                  >
                    <RadioGroup.Item
                      v-for="policy in bindingPolicies(copy)"
                      :key="policy.value"
                      :value="policy.value"
                      :description="policy.description"
                      >{{ policy.label }}</RadioGroup.Item
                    >
                  </RadioGroup>
                </fieldset>
                <fieldset class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
                  <Field.Legend type="label">{{ copy.deploymentPolicy }}</Field.Legend>
                  <RadioGroup
                    v-model="draft.deploymentPolicy"
                    name="deployment-settings-policy"
                    :aria-label="copy.deploymentPolicy"
                    :disabled="Boolean(editingId)"
                  >
                    <RadioGroup.Item
                      v-for="policy in deploymentPolicies(copy)"
                      :key="policy.value"
                      :value="policy.value"
                      :description="policy.description"
                      >{{ policy.label }}</RadioGroup.Item
                    >
                  </RadioGroup>
                  <Field.Description>{{ copy.deploymentPolicyLocked }}</Field.Description>
                </fieldset>
              </div>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full justify-end gap-(--spacing-xs)">
            <Button
              type="button"
              :label="copy.cancel"
              variant="outline"
              size="medium"
              @click="drawerOpen = false"
            />
            <Button
              type="submit"
              variant="primary"
              size="medium"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ submitLabel }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
```

## `parts/deployment-settings-table.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import type {
    DeploymentSettingsService,
    DeploymentSettingsSetting
  } from '../account-deployment-settings.vue'
  import {
    bindingLabel,
    bindingPolicies,
    deploymentLabel,
    reachOptions,
    settingRows,
    type SettingsRowData,
    statusLabel,
    statusOptions
  } from '../deployment-policies'
  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from '../deployment-settings-copy'

  export interface DeploymentSettingsTableProps {
    /** Every Deployment Setting of the account. */
    settingList: DeploymentSettingsSetting[]
    /** Every service and its environments. */
    serviceList: DeploymentSettingsService[]
    /** The page data is loading. */
    loading: boolean
    /** The first load is in flight. */
    firstLoad: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentSettingsTableProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    action: [event: Event, value: DropdownMenuItemValue, row: SettingsRowData]
  }>()

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const rows = computed<SettingsRowData[]>(() =>
    settingRows(props.settingList, props.serviceList, copy.value)
  )

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.columnName,
      sortable: true,
      principal: true,
      hideable: false
    },
    { accessorKey: 'services', header: copy.value.columnServices, minWidth: 170 },
    { accessorKey: 'type', header: copy.value.columnType, sortable: true, minWidth: 110 },
    {
      accessorKey: 'bindingPolicy',
      header: copy.value.columnBindingPolicy,
      sortable: true,
      minWidth: 140
    },
    {
      accessorKey: 'deploymentPolicy',
      header: copy.value.columnDeploymentPolicy,
      sortable: true,
      minWidth: 160
    },
    { accessorKey: 'status', header: copy.value.columnStatus, sortable: true, minWidth: 110 },
    { accessorKey: 'updatedAt', header: copy.value.columnUpdatedAt, sortable: true, minWidth: 170 },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.columnName },
    { key: 'reach', label: copy.value.filterReach, options: reachOptions(copy.value) },
    {
      key: 'bindingPolicy',
      label: copy.value.columnBindingPolicy,
      options: bindingPolicies(copy.value).map(({ value, label }) => ({ value, label }))
    },
    { key: 'status', label: copy.value.columnStatus, options: statusOptions(copy.value) }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    matchingItems,
    clearFilters
  } = useCollection({
    items: rows,
    columns,
    filtering: { fields: ['name', 'description', 'reach', 'status'] },
    propertyFiltering: { properties },
    sorting: { defaultState: [{ desc: true, id: 'updatedAt' }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'deployment-settings',
      defaults: { columns: [{ id: 'type', visible: false }] }
    }
  })

  const settingsTableEl = ref<TableExposed<SettingsRowData> | null>(null)
  const exportCsv = () => settingsTableEl.value?.exportCsv({ filename: 'deployment-settings.csv' })

  const onAction = (event: Event, value: DropdownMenuItemValue, row: SettingsRowData) =>
    emit('action', event, value, row)
</script>

<template>
  <SettingsGroup
    :label="copy.tableLabel"
    anchor="deployment-settings"
    :hint="copy.tableHint"
  >
    <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <header class="flex flex-wrap items-start gap-(--layout-group-gap)">
        <div class="flex min-w-0 grow basis-(--container-2xs)">
          <PropertyFilter
            v-bind="propertyFilterProps"
            :placeholder="copy.filterPlaceholder"
            :aria-label="copy.filterPlaceholder"
          />
        </div>
        <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
          <Tooltip
            :content="copy.refresh"
            class="shrink-0"
          >
            <IconButton
              icon="az az-refresh"
              variant="outline"
              size="medium"
              :loading="loading && !firstLoad"
              :aria-label="copy.refresh"
              @click="emit('refresh', $event)"
            />
          </Tooltip>
          <Tooltip
            :content="copy.downloadCsv"
            class="shrink-0"
          >
            <IconButton
              icon="az az-download"
              variant="outline"
              size="medium"
              :disabled="!matchingItems.length"
              :aria-label="copy.downloadCsv"
              @click="exportCsv"
            />
          </Tooltip>
          <CollectionPreferences
            v-bind="preferencesProps"
            :title="copy.tablePreferences"
          />
        </div>
      </header>

      <Card :padded="false">
        <template #default>
          <DataTable
            ref="settingsTableEl"
            v-bind="tableProps"
            :loading="loading"
            sortable
            :bordered="false"
            :aria-label="copy.tableLabel"
          >
            <template #cell-name="{ row }">
              <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                <span class="truncate">{{ row.name }}</span>
                <Tag
                  v-if="row.system"
                  :label="copy.typeSystem"
                  severity="neutral"
                  size="small"
                  class="shrink-0"
                />
              </span>
            </template>
            <template #cell-services="{ row }">
              <Tooltip
                :content="row.services.length ? row.services.join(' · ') : copy.noEnvironment"
              >
                <span
                  class="flex min-w-0 items-center gap-(--spacing-xs)"
                  tabindex="0"
                >
                  <Tag
                    v-if="row.reach === 'Shared'"
                    :label="copy.reachShared"
                    severity="warning"
                    size="small"
                    class="shrink-0"
                  />
                  <span
                    class="truncate"
                    dir="auto"
                    :data-unused="row.reach === 'Unused' || null"
                    >{{ copy.servicesCount(row.services.length) }}</span
                  >
                </span>
              </Tooltip>
            </template>
            <template #cell-type="{ value }">
              <TableCellCategory :label="value" />
            </template>
            <template #cell-bindingPolicy="{ value }">
              <span class="truncate">{{ bindingLabel(copy, value) }}</span>
            </template>
            <template #cell-deploymentPolicy="{ value }">
              <span class="truncate">{{ deploymentLabel(copy, value) }}</span>
            </template>
            <template #cell-status="{ value }">
              <TableCellStatus
                :label="statusLabel(copy, value)"
                :severity="value === 'Active' ? 'success' : 'neutral'"
              />
            </template>
            <template #cell-updatedAt="{ row }">
              <TableCellTime
                :value="row.updatedAt"
                :author="row.system ? '' : row.updatedBy"
              />
            </template>
            <template #header-actions>
              <span class="sr-only">{{ copy.actions }}</span>
            </template>
            <template #cell-actions="{ row }">
              <TableCellActions
                v-if="!row.system"
                :name="row.name"
                @select="(event, value) => onAction(event, value, row)"
              >
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="edit"
                    :label="copy.edit"
                  />
                  <DropdownMenu.Item
                    value="clone"
                    :label="copy.clone"
                  />
                </DropdownMenu.Group>
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="delete"
                    :label="copy.delete"
                    severity="danger"
                  />
                </DropdownMenu.Group>
              </TableCellActions>
            </template>
            <template #empty>
              <EmptyState
                size="small"
                icon="az az-search"
                :title="copy.noMatchingSettings"
                :description="copy.noMatchingSettingsDescription"
              >
                <template #actions>
                  <Button
                    :label="copy.clearFilters"
                    variant="outline"
                    size="small"
                    @click="clearFilters"
                  />
                </template>
              </EmptyState>
            </template>
            <template #pagination>
              <DataTablePagination
                v-bind="paginationProps"
                manual
              />
            </template>
          </DataTable>
        </template>
      </Card>
    </div>
  </SettingsGroup>
</template>
```
