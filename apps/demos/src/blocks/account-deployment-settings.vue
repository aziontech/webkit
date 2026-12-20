<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import PageHeader from '@aziontech/ui/page-header'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, onMounted, reactive, ref, watch } from 'vue'

  import {
    applySettingAction,
    bindingLabel,
    rewrittenNames,
    savedDefaultsDescription,
    servicesBoundTo,
    settingNameIn,
    withBindingPolicy,
    withEnvironmentBound
  } from './account-deployment-settings.deployment-policies'
  import { DEPLOYMENT_SETTINGS_COPY, type DeploymentSettingsCopy } from './account-deployment-settings.deployment-settings-copy'
  import { sampleCurrentUser, sampleDefaults, sampleServices, sampleSettings } from './account-deployment-settings.sample'
  import { type DeploymentSettingAction, useSettingActions } from './account-deployment-settings.use-setting-actions'
  import DeploymentDefaultsGroup from './account-deployment-settings-deployment-defaults-group.vue'
  import DeploymentNotices from './account-deployment-settings-deployment-notices.vue'
  import DeploymentSaveBar from './account-deployment-settings-deployment-save-bar.vue'
  import DeploymentServicesGroup from './account-deployment-settings-deployment-services-group.vue'
  import DeploymentSettingDrawer from './account-deployment-settings-deployment-setting-drawer.vue'
  import DeploymentSettingsTable from './account-deployment-settings-deployment-settings-table.vue'

  /** Whether a version locks the resource IDs it shipped with. */
  export type DeploymentSettingsBindingPolicy = 'STRICT' | 'FLEXIBLE'
  /** One live version, a URL per version, or every build deployed automatically. */
  export type DeploymentSettingsDeploymentPolicy = 'single_version' | 'versioned_urls' | 'latest'
  /** The policy of an environment: one live version or a URL per version. */
  export type DeploymentSettingsEnvironmentPolicy = Exclude<
    DeploymentSettingsDeploymentPolicy,
    'latest'
  >
  /** Whether environments can choose the setting. */
  export type DeploymentSettingsStatus = 'Active' | 'Inactive'
  /** A tab of the page: the settings table, the services and their bindings, or the new service defaults. */
  export type DeploymentSettingsTab = 'settings' | 'services' | 'defaults'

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
    /** The environment's own policy; only compatible settings can be chosen. */
    deploymentPolicy: DeploymentSettingsEnvironmentPolicy
    /** The id of the setting it publishes with. */
    settingId: string
    /** The link was made automatically and never changed. */
    auto: boolean
  }

  /** One service and its environments. */
  export interface DeploymentSettingsService {
    /** Stable key. */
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
    /** Why the page data could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Try again. */
    loadError?: ResourceErrorInput
    /** The defaults save is in flight: Save spins and Discard locks. */
    saving?: boolean
    /** Why the defaults save failed, shown in a danger toast; the edits are kept. */
    error?: string
    /** The app is carrying out the last create, edit, clone or delete; its toast waits for it. */
    pending?: boolean
    /** Why the last create, edit, clone or delete failed, shown in a danger toast with Try again. */
    actionError?: string
    /** The address of a service's page; without it the service name is plain text. */
    serviceHref?: (service: DeploymentSettingsService) => string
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
    loadError: '',
    saving: false,
    error: '',
    pending: false,
    actionError: '',
    serviceHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: MouseEvent | KeyboardEvent, values: DeploymentSettingsDefaultsValues]
    discard: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    bind: [binding: DeploymentSettingsBinding]
    create: [event: Event, setting: DeploymentSettingsSetting]
    update: [event: Event, setting: DeploymentSettingsSetting]
    clone: [
      event: Event,
      payload: { source: DeploymentSettingsSetting; copy: DeploymentSettingsSetting }
    ]
    delete: [event: Event, setting: DeploymentSettingsSetting]
  }>()

  const tab = defineModel<DeploymentSettingsTab>('tab', { default: 'settings' })

  const SAVE_TOAST = 'deployment-defaults-save'

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const settingsSource = computed<DeploymentSettingsSetting[]>(
    () => props.settings ?? (props.loading || props.loadError ? [] : sampleSettings)
  )
  const servicesSource = computed<DeploymentSettingsService[]>(
    () => props.services ?? (props.loading || props.loadError ? [] : sampleServices)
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

  const notify = (level: 'success' | 'warning', ...args: Parameters<typeof toast.success>) => {
    if (!props.settings) toast[level](...args)
  }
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
      notify('warning', title, {
        description: copy.value.reboundSharedDescription(settingName(id), reach)
      })
      return
    }
    notify('success', title, { description: copy.value.reboundDescription })
  }

  const drawerEl = ref<InstanceType<typeof DeploymentSettingDrawer> | null>(null)
  const openCreate = () => drawerEl.value?.openCreate()

  const sendAction = (event: Event, action: DeploymentSettingAction) => {
    if (action.type === 'clone')
      emit('clone', event, { source: action.source, copy: action.setting })
    else if (action.type === 'create') emit('create', event, action.setting)
    else if (action.type === 'update') emit('update', event, action.setting)
    else emit('delete', event, action.setting)
  }

  const applySample = (action: DeploymentSettingAction): DeploymentSettingAction => {
    const done = applySettingAction(
      settingList.value,
      serviceList.value,
      action.type,
      action.setting
    )
    settingList.value = done.settings
    serviceList.value = done.services
    return { ...action, setting: done.setting }
  }

  const { deleteOpen, deleteDescription, commitDraft, remove, onAction } = useSettingActions({
    settings: settingList,
    author,
    copy,
    pending: () => props.pending,
    error: () => props.actionError,
    sample: () => !props.settings,
    apply: applySample,
    send: sendAction,
    edit: (setting) => drawerEl.value?.openEdit(setting)
  })
</script>

<template>
  <div
    data-block="account/account-deployment-settings"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex flex-1 flex-col">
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

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <DeploymentNotices
          v-model:info-open="infoOpen"
          :load-error="loadError"
          :labels="labels"
          @retry="(event) => emit('retry', event)"
        />

        <Tabs
          v-if="!loadError"
          v-model="tab"
          class="min-h-0 min-w-0 flex-1"
        >
          <Tabs.List>
            <Tabs.Trigger
              value="settings"
              :label="copy.tabSettings"
            />
            <Tabs.Trigger
              value="services"
              :label="copy.tabServices"
            />
            <Tabs.Trigger
              value="defaults"
              :label="copy.tabDefaults"
              :dirty="dirty"
            />
          </Tabs.List>
          <Tabs.Content
            value="settings"
            class="flex-1"
          >
            <DeploymentSettingsTable
              :setting-list="settingList"
              :service-list="serviceList"
              :loading="loading"
              :first-load="firstLoad"
              :labels="labels"
              @refresh="(event) => emit('refresh', event)"
              @action="onAction"
            />
          </Tabs.Content>
          <Tabs.Content
            value="services"
            class="flex-1"
          >
            <DeploymentServicesGroup
              :service-list="serviceList"
              :setting-list="settingList"
              :first-load="firstLoad"
              :service-href="serviceHref"
              :labels="labels"
              @rebind="rebind"
            />
          </Tabs.Content>
          <Tabs.Content value="defaults">
            <DeploymentDefaultsGroup
              :form="form"
              :first-load="firstLoad"
              :saving="saving"
              :labels="labels"
            />
          </Tabs.Content>
        </Tabs>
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
