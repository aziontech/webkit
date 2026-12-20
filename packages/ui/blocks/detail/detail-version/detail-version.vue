<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Resizable from '@aziontech/ui/resizable'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref } from 'vue'

  import { useVersionDescription } from './composables/use-version-description'
  import { useVersionNavigation } from './composables/use-version-navigation'
  import { useVersionSettings } from './composables/use-version-settings'
  import { useVersionTabs } from './composables/use-version-tabs'
  import {
    defaultTrail,
    hasPanel,
    isLiveUnknown,
    saveActions,
    unknownVersion,
    versionTabs
  } from './detail-version-states'
  import {
    isEditableState,
    saveActionOf,
    type VersionActionId,
    versionActions
  } from './lib/version-actions'
  import CreatingWire from './parts/creating-wire.vue'
  import ResourceErrorState from './parts/resource-error-state.vue'
  import ResourcePageSkeleton from './parts/resource-page-skeleton.vue'
  import SettingsPanel from './parts/settings-panel.vue'
  import VersionBar from './parts/version-bar.vue'
  import VersionExternalTab from './parts/version-external-tab.vue'
  import VersionHistory from './parts/version-history.vue'
  import VersionLeaveDialog from './parts/version-leave-dialog.vue'
  import VersionTabBar from './parts/version-tab-bar.vue'
  import VersionTabPanel from './parts/version-tab-panel.vue'
  import VersionTrail from './parts/version-trail.vue'
  import {
    sampleNow,
    sampleResource,
    sampleRevertDiff,
    sampleSettings,
    sampleVersions
  } from './sample'
  import type {
    VersionDetailAction,
    VersionDetailActionId,
    VersionDetailActionRequest,
    VersionDetailCrumb,
    VersionDetailEnvironment,
    VersionDetailItem,
    VersionDetailList,
    VersionDetailLists,
    VersionDetailResource,
    VersionDetailRevertDiff,
    VersionDetailSave,
    VersionDetailSettings,
    VersionDetailState,
    VersionDetailTab,
    VersionDetailTabItem,
    VersionDetailVersion
  } from './types'
  import { VERSION_COPY, type VersionCopy } from './version-copy'

  /** Copy that replaces the English defaults, key by key. */
  export type VersionDetailLabels = Partial<VersionCopy>

  export interface VersionDetailProps {
    /** The resource; left out, the sample resource renders. */
    resource?: VersionDetailResource
    /** Every version, newest first; left out, the sample versions render. */
    versions?: VersionDetailVersion[]
    /** The settings as last saved, the baseline of the leave guard; left out, a save commits the edited ones. */
    savedSettings?: VersionDetailSettings
    /** The diff the revert dialog shows; left out, the sample diff renders. */
    revertDiff?: VersionDetailRevertDiff
    /** The environments; when set, the trail starts with an environment crumb and the switcher tags the versions they serve. Left out, the page has no environment pieces. */
    environments?: VersionDetailEnvironment[]
    /** A ready version offers Revert to the deployed one, with its diff dialog; false offers Deploy, emitted as an action. */
    revertable?: boolean
    /** A new version is being copied from the viewed one. */
    creating?: boolean
    /** A revert to the viewed version is running. */
    reverting?: boolean
    /** The draft is building: it is read-only and the bar offers Cancel build. */
    building?: boolean
    /** The deployment policy is latest: every build deploys, so a draft's primary action reads Build and deploy. */
    deploysOnBuild?: boolean
    /** The draft's save actions, primary first; left out, they follow `deploysOnBuild`. */
    actions?: VersionDetailAction[]
    /** The workspace tabs; left out, Settings, Source, Device Groups, Cache Settings, Functions Instances and Rules Engine. */
    tabs?: VersionDetailTabItem[]
    /** The crumbs before the version switcher; left out, Resources and the resource. */
    breadcrumbs?: VersionDetailCrumb[]
    /** The records and request state of the list tabs the page renders when their slot is left out. */
    lists?: VersionDetailLists
    /** A fixed reference time for the relative times; left out, the real clock reads (the sample brings its own). */
    now?: string | number | Date
    /** True while the versions load: with none yet, the resource page wire stands in for the workspace, never the sample. */
    loading?: boolean
    /** The failed request: 401 or 403 shows the permission state, 404 not found, anything else the error with Try again. */
    error?: ResourceErrorInput
    /** Copy that replaces the English defaults, key by key. */
    labels?: VersionDetailLabels
    /** Why the viewed version cannot change, shown in the read-only Settings tab; empty uses a line for its state. */
    readonlyReason?: string
    /** Why the page cannot tell which version serves traffic; set, a built version offers Deploy in place of Revert. */
    liveUnknownReason?: string
  }

  const props = withDefaults(defineProps<VersionDetailProps>(), {
    resource: undefined,
    versions: undefined,
    savedSettings: undefined,
    revertDiff: undefined,
    environments: undefined,
    revertable: true,
    creating: false,
    reverting: false,
    building: false,
    deploysOnBuild: false,
    actions: undefined,
    tabs: undefined,
    breadcrumbs: undefined,
    lists: () => ({}),
    now: undefined,
    loading: false,
    error: null,
    labels: () => ({}),
    readonlyReason: '',
    liveUnknownReason: ''
  })

  const emit = defineEmits<{
    save: [event: MouseEvent, payload: VersionDetailSave]
    'cancel-build': [event: MouseEvent]
    'item-submit': [event: Event, item: VersionDetailItem]
    'item-remove': [event: MouseEvent, item: VersionDetailItem]
    'save-description': [event: MouseEvent | KeyboardEvent, description: string]
    'add-version': [event: MouseEvent | KeyboardEvent]
    'add-environment': [event: MouseEvent | KeyboardEvent]
    redeploy: [event: MouseEvent]
    revert: [event: MouseEvent, version: VersionDetailVersion]
    'version-change': [event: Event, versionId: string]
    'open-version': [event: Event, versionId: string]
    action: [event: MouseEvent | KeyboardEvent, request: VersionDetailActionRequest]
    retry: [event: MouseEvent]
    refresh: [event: MouseEvent, list: VersionDetailList]
    columns: [event: MouseEvent, list: VersionDetailList]
  }>()

  const versionId = defineModel<string>('versionId', { default: '' })
  const activeTab = defineModel<VersionDetailTab>('tab', { default: 'main-settings' })
  const historyExpanded = defineModel<boolean>('historyOpen', { default: false })
  const environment = defineModel<string>('environment', { default: '' })
  const settings = defineModel<VersionDetailSettings>('settings', {
    default: () => ({ ...sampleSettings, modules: { ...sampleSettings.modules } })
  })

  defineSlots<{
    /** The Source tab panel; left out, the built-in file browser renders. */
    source?(props: { label: string; readonly: boolean }): unknown
    /** The Device Groups tab panel. */
    'device-groups'?(props: { label: string; readonly: boolean }): unknown
    /** The Cache Settings tab panel. */
    'cache-settings'?(props: { label: string; readonly: boolean }): unknown
    /** The Functions Instances tab panel. */
    'functions-instances'?(props: { label: string; readonly: boolean }): unknown
    /** The Rules Engine tab panel; left out, an empty state links to its own page. */
    'rules-engine'?(props: { label: string; readonly: boolean }): unknown
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const resource = computed(() => props.resource ?? sampleResource)
  const versions = computed(
    () => props.versions ?? (props.loading || props.error ? [] : sampleVersions)
  )
  const blocked = computed(() => !!props.error || (props.loading && !versions.value.length))
  const revertDiff = computed(() => props.revertDiff ?? sampleRevertDiff)
  const environments = computed(() => props.environments ?? [])
  const viewed = computed<VersionDetailVersion>(
    () =>
      versions.value.find((entry) => entry.id === versionId.value) ??
      versions.value[0] ??
      unknownVersion(versionId.value)
  )
  const clock = computed(() => props.now ?? (props.versions === undefined ? sampleNow : undefined))
  const viewedState = computed<VersionDetailState>(() =>
    props.building && isEditableState(viewed.value.state) ? 'building' : viewed.value.state
  )
  const editable = computed(() => isEditableState(viewedState.value) && !props.creating)
  const deployed = computed(() => versions.value.find((entry) => entry.state === 'deployed'))
  const version = computed(() =>
    viewed.value.state === 'ready' ? (deployed.value ?? viewed.value) : viewed.value
  )
  const earlier = computed(() =>
    versions.value.slice(versions.value.findIndex((entry) => entry.id === version.value.id) + 1)
  )
  const liveUnknown = computed(() =>
    isLiveUnknown(viewed.value, version.value, props.liveUnknownReason)
  )
  const {
    tabs,
    label: tabLabel,
    enterFrom
  } = useVersionTabs(
    () => props.tabs,
    activeTab,
    () => versionTabs(copy.value)
  )
  const barActions = computed(() =>
    versionActions(viewedState.value, {
      saveActions: props.actions ?? saveActions(props.deploysOnBuild, copy.value),
      revertTo: props.revertable && !liveUnknown.value ? viewed.value.name : undefined,
      copy: copy.value
    })
  )
  const crumbs = computed(() => props.breadcrumbs ?? defaultTrail(resource.value, copy.value))

  const { form, leaveGuard, snapshot } = useVersionSettings({
    model: settings,
    saved: () => props.savedSettings,
    viewedId: () => viewed.value.id,
    editable: () => isEditableState(viewed.value.state)
  })
  const historyBasis = ref(348)
  const phone = useMediaQuery('(max-width: 767px)')
  const draftText = ref('')
  const editing = ref(false)
  const { description, openHistory, saveDescription } = useVersionDescription({
    draftText,
    editing,
    comment: () => version.value.comment,
    historyOpen: historyExpanded,
    onSave: (event, text) => emit('save-description', event, text)
  })

  const environmentName = computed(() => environment.value || environments.value[0]?.name || '')

  const { openVersion, pickVersion, pickEnvironment } = useVersionNavigation({
    viewedId: () => viewed.value.id,
    environments: () => environments.value,
    versionId,
    environment,
    confirmLeave: () => leaveGuard.confirmLeave(),
    onOpen: (event, id) => emit('open-version', event, id),
    onChange: (event, id) => emit('version-change', event, id)
  })

  const ACTION_EVENTS: Partial<Record<VersionActionId, (event: MouseEvent) => void>> = {
    'cancel-build': (event) => emit('cancel-build', event),
    'new-version': (event) => emit('add-version', event),
    redeploy: (event) => emit('redeploy', event),
    revert: (event) => emit('revert', event, viewed.value)
  }
  const runAction = (event: MouseEvent | KeyboardEvent, action: VersionActionId) => {
    const saveAction = saveActionOf(action)
    if (saveAction)
      return emit('save', event as MouseEvent, { action: saveAction, settings: snapshot() })
    const dedicated = ACTION_EVENTS[action]
    if (dedicated) return dedicated(event as MouseEvent)
    emit('action', event, { action: action as VersionDetailActionId, versionId: viewed.value.id })
  }

  const TAB_PANEL_CLASS =
    'grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] transition-opacity duration-moderate-01 ' +
    'ease-productive-entrance data-processing:opacity-32 motion-reduce:transition-none'
</script>

<script lang="ts">
  export type * from './types'
</script>

<template>
  <div
    data-block="detail/detail-version"
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <ConfigProvider
      :now="clock"
      class="min-h-0 flex-1"
    >
      <h1 class="sr-only">{{ copy.versionHeadingNamed(viewed.name) }}</h1>
      <template v-if="blocked">
        <ConsoleLayout.Breadcrumb :items="crumbs" />
        <ResourceErrorState
          v-if="error"
          :error="error"
          :label="versionId ? copy.versionNamed(versionId) : copy.thisVersion"
          :labels="labels"
          @retry="(event) => emit('retry', event)"
        />
        <ResourcePageSkeleton
          v-else
          :label="copy.loadingVersion"
        />
      </template>
      <div
        v-else
        class="flex h-full min-h-0 flex-col"
      >
        <VersionTrail
          :items="crumbs"
          :resource="resource"
          :versions="versions"
          :environments="environments"
          :viewed-id="viewed.id"
          :environment-name="environmentName"
          :labels="labels"
          @pick-version="pickVersion"
          @pick-environment="pickEnvironment"
          @add-version="(event) => emit('add-version', event)"
          @add-environment="(event) => emit('add-environment', event)"
        />
        <div class="grid min-h-0 flex-1">
          <Resizable
            :orientation="phone ? 'vertical' : 'horizontal'"
            :aria-label="copy.workspaceLabel"
          >
            <Resizable.Pane :aria-label="copy.settingsPaneLabel">
              <div class="flex min-h-0 min-w-0 flex-1 flex-col">
                <VersionTabBar
                  v-model:tab="activeTab"
                  :tabs="tabs"
                  :viewed="viewed"
                  :history-expanded="historyExpanded"
                  :creating="creating"
                  :labels="labels"
                  @select="openHistory"
                />

                <Transition
                  mode="out-in"
                  enter-active-class="
                    data-[enter-from=end]:animate-content-enter-from-end
                    data-[enter-from=start]:animate-content-enter-from-start
                    not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
                  "
                >
                  <SettingsPanel
                    v-if="activeTab === 'main-settings' && !creating"
                    :form="form"
                    :data-enter-from="enterFrom ?? undefined"
                    :resource-name="resource.name"
                    :version-name="viewed.name"
                    :state="viewedState"
                    :readonly-reason="readonlyReason"
                    :live-unknown="liveUnknown"
                    :labels="labels"
                  />
                  <CreatingWire
                    v-else-if="activeTab === 'main-settings'"
                    :data-enter-from="enterFrom ?? undefined"
                    :version-name="viewed.name"
                    :labels="labels"
                  />
                  <section
                    v-else-if="hasPanel(activeTab, !!$slots[activeTab])"
                    :data-enter-from="enterFrom ?? undefined"
                    :key="activeTab"
                    :class="TAB_PANEL_CLASS"
                  >
                    <slot
                      :name="activeTab"
                      :label="tabLabel"
                      :readonly="!editable"
                    >
                      <VersionTabPanel
                        :tab="activeTab"
                        :lists="lists"
                        :readonly="!editable"
                        :labels="labels"
                        @refresh="(event, list) => emit('refresh', event, list)"
                        @columns="(event, list) => emit('columns', event, list)"
                        @item-submit="(event, item) => emit('item-submit', event, item)"
                        @item-remove="(event, item) => emit('item-remove', event, item)"
                      />
                    </slot>
                  </section>
                  <section
                    v-else
                    :data-enter-from="enterFrom ?? undefined"
                    :key="`external-${activeTab}`"
                    :class="TAB_PANEL_CLASS"
                  >
                    <VersionExternalTab
                      :label="tabLabel"
                      :href="`${resource.href}/versions/${viewed.id}/${activeTab}`"
                      :labels="labels"
                    />
                  </section>
                </Transition>

                <VersionBar
                  :viewed="viewed"
                  :version="version"
                  :revert-diff="revertDiff"
                  :creating="creating"
                  :reverting="reverting"
                  :building="viewedState === 'building'"
                  :actions="barActions"
                  :live-unknown-reason="liveUnknownReason"
                  :labels="labels"
                  @action="runAction"
                />
              </div>
            </Resizable.Pane>
            <Resizable.Handle
              v-if="historyExpanded"
              :aria-label="copy.resizeHistory"
            />
            <Resizable.Pane
              v-model:basis="historyBasis"
              v-model:open="historyExpanded"
              collapsible
              :min="280"
              :max="560"
              :aria-label="copy.historyPaneLabel"
              @keydown.esc="historyExpanded = false"
            >
              <VersionHistory
                v-model:open="historyExpanded"
                v-model:editing="editing"
                v-model:draft-text="draftText"
                :resource-href="resource.href"
                :viewed-id="viewed.id"
                :version="version"
                :earlier="earlier"
                :description="description"
                :labels="labels"
                @save="saveDescription"
                @open="openVersion"
              />
            </Resizable.Pane>
          </Resizable>
        </div>
      </div>
    </ConfigProvider>
    <VersionLeaveDialog :guard="leaveGuard" />
  </div>
</template>
