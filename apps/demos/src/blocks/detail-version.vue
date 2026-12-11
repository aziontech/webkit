<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Resizable from '@aziontech/ui/resizable'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref } from 'vue'

  import type { VersionDetailItem, VersionDetailLists } from './detail-version.detail-version-lists'
  import { defaultTrail, hasPanel, saveActions, unknownVersion } from './detail-version.detail-version-states'
  import {
    sampleNow,
    sampleResource,
    sampleRevertDiff,
    sampleSettings,
    sampleVersions
  } from './detail-version.sample'
  import { usePhoneWidth } from './detail-version.use-phone-width'
  import { useVersionDescription } from './detail-version.use-version-description'
  import { useVersionNavigation } from './detail-version.use-version-navigation'
  import { useVersionSettings } from './detail-version.use-version-settings'
  import { useVersionTabs } from './detail-version.use-version-tabs'
  import {
    isEditableState,
    saveActionOf,
    type VersionActionId,
    versionActions,
    type VersionSaveAction,
    type VersionState
  } from './detail-version.version-actions'
  import CreatingWire from './detail-version-creating-wire.vue'
  import VersionHistory from './detail-version-parts-version-history.vue'
  import ResourceErrorState from './detail-version-resource-error-state.vue'
  import ResourcePageSkeleton from './detail-version-resource-page-skeleton.vue'
  import SettingsPanel from './detail-version-settings-panel.vue'
  import VersionBar from './detail-version-version-bar.vue'
  import VersionExternalTab from './detail-version-version-external-tab.vue'
  import VersionLeaveDialog from './detail-version-version-leave-dialog.vue'
  import VersionTabBar from './detail-version-version-tab-bar.vue'
  import VersionTabPanel from './detail-version-version-tab-panel.vue'
  import VersionTrail from './detail-version-version-trail.vue'

  /** Where a version is in its life: draft and failed are editable; building, ready, deploying, deployed and archived are read-only. */
  export type VersionDetailState = VersionState

  /** A tab of the version workspace. */
  export type VersionDetailTab =
    | 'main-settings'
    | 'source'
    | 'device-groups'
    | 'cache-settings'
    | 'functions-instances'
    | 'rules-engine'

  /** A tab of the version tab bar. */
  export interface VersionDetailTabItem {
    /** The tab, also the name of the slot that holds its panel. */
    value: VersionDetailTab
    /** The tab label. */
    label: string
  }

  /** A crumb of the trail before the version switcher. */
  export interface VersionDetailCrumb {
    /** Crumb label. */
    label: string
    /** Link of the crumb; left out, it is plain text. */
    href?: string
  }

  /** What a save from the version bar asks for. */
  export type VersionDetailSaveAction = VersionSaveAction

  /** An action of the version bar that has no event of its own. */
  export type VersionDetailActionId = Extract<
    VersionActionId,
    'deploy' | 'archive' | 'delete-version'
  >

  /** The payload of the action event. */
  export interface VersionDetailActionRequest {
    /** The action picked. */
    action: VersionDetailActionId
    /** The version it acts on. */
    versionId: string
  }

  /** A save action of the version bar's split button. */
  export interface VersionDetailAction {
    /** The action the save event carries. */
    value: VersionDetailSaveAction
    /** The button or menu label: Save, Save and build, Build and deploy. */
    label: string
  }

  /** The resource the version belongs to. */
  export interface VersionDetailResource {
    /** Resource name, shown in the trail and in the page links. */
    name: string
    /** Link to the resource page. */
    href: string
  }

  /** One version of the resource. */
  export interface VersionDetailVersion {
    /** Version id, used in the route. */
    id: string
    /** Version name shown in the trail and the history. */
    name: string
    /** Lifecycle state; it decides whether the page is editable. */
    state: VersionDetailState
    /** The version description. */
    comment: string
    /** Who created the version. */
    author: string
    /** The author's photo URL; empty shows the initials. */
    authorAvatar?: string
    /** When it was created, as an ISO 8601 string. */
    createdAt: string
    /** Creation date shown in the tab row of a built version. */
    createdOn?: string
  }

  /** The values of the Settings tab. */
  export interface VersionDetailSettings {
    /** Resource name. */
    name: string
    /** Whether the resource serves traffic. */
    active: boolean
    /** Module switches, keyed by module key. */
    modules: Record<string, boolean>
  }

  /** One setting a revert changes. */
  export interface VersionDetailChange {
    /** Setting name. */
    setting: string
    /** Value on the deployed version. */
    from: string
    /** Value after the revert. */
    to: string
  }

  /** What reverting to the viewed version changes against the deployed one. */
  export interface VersionDetailRevertDiff {
    /** The settings that change. */
    settings: VersionDetailChange[]
    /** Rules the revert adds. */
    rulesAdded: number
    /** Rules the revert removes. */
    rulesRemoved: number
    /** One sentence on the rules that change. */
    rulesNote: string
  }

  /** An environment the resource deploys to. */
  export interface VersionDetailEnvironment {
    /** Environment name. */
    name: string
    /** Deployment policy shown as its tag. */
    policy: string
    /** Id of the version live there, or an empty string. */
    serves: string
  }

  /** The payload of a save from the version bar. */
  export interface VersionDetailSave {
    /** The save action picked in the split button. */
    action: VersionDetailSaveAction
    /** The settings as edited. */
    settings: VersionDetailSettings
  }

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
    /** True while the version loads: the resource page wire stands in for the workspace, never the sample. */
    loading?: boolean
    /** The failed request: 401 or 403 shows the permission state, 404 not found, anything else the error with Retry. */
    error?: ResourceErrorInput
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
    error: null
  })

  const emit = defineEmits<{
    save: [event: MouseEvent, payload: VersionDetailSave]
    'cancel-build': [event: MouseEvent]
    'item-submit': [event: Event, item: VersionDetailItem]
    'item-remove': [event: MouseEvent, item: VersionDetailItem]
    'save-description': [event: MouseEvent, description: string]
    'add-version': [event: MouseEvent | KeyboardEvent]
    'add-environment': [event: MouseEvent | KeyboardEvent]
    redeploy: [event: MouseEvent]
    revert: [event: MouseEvent, version: VersionDetailVersion]
    'version-change': [event: Event, versionId: string]
    'open-version': [event: Event, versionId: string]
    action: [event: MouseEvent | KeyboardEvent, request: VersionDetailActionRequest]
    retry: [event: MouseEvent]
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

  const resource = computed(() => props.resource ?? sampleResource)
  const versions = computed(() => props.versions ?? sampleVersions)
  const revertDiff = computed(() => props.revertDiff ?? sampleRevertDiff)
  const environments = computed(() => props.environments ?? [])
  const viewed = computed<VersionDetailVersion>(
    () =>
      versions.value.find((entry) => entry.id === versionId.value) ??
      versions.value[0] ??
      unknownVersion(versionId.value)
  )
  const clock = computed(() => props.now ?? (props.versions === undefined ? sampleNow : undefined))
  const viewedState = computed<VersionState>(() =>
    props.building && isEditableState(viewed.value.state) ? 'building' : viewed.value.state
  )
  const isDraft = computed(() => isEditableState(viewed.value.state))
  const editable = computed(() => isEditableState(viewedState.value) && !props.creating)
  const deployed = computed(() => versions.value.find((entry) => entry.state === 'deployed'))
  const version = computed(() =>
    viewed.value.state === 'ready' ? (deployed.value ?? viewed.value) : viewed.value
  )
  const earlier = computed(() =>
    versions.value.slice(versions.value.findIndex((entry) => entry.id === version.value.id) + 1)
  )
  const { tabs, label: tabLabel, enterFrom } = useVersionTabs(() => props.tabs, activeTab)
  const barActions = computed(() =>
    versionActions(viewedState.value, {
      saveActions: props.actions ?? saveActions(props.deploysOnBuild),
      revertTo: props.revertable && deployed.value ? viewed.value.name : undefined
    })
  )
  const crumbs = computed(() => props.breadcrumbs ?? defaultTrail(resource.value))

  const { form, leaveGuard, snapshot } = useVersionSettings({
    model: settings,
    saved: () => props.savedSettings,
    viewedId: () => viewed.value.id,
    editable: () => isDraft.value
  })
  const historyBasis = ref(348)
  const phone = usePhoneWidth()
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

<template>
  <div
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <ConfigProvider
      :now="clock"
      class="min-h-0 flex-1"
    >
      <ResourcePageSkeleton
        v-if="loading"
        label="Loading version."
      />
      <ResourceErrorState
        v-else-if="error"
        :error="error"
        :label="versionId ? `version ${versionId}` : 'this version'"
        @retry="(event) => emit('retry', event)"
      />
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
          @pick-version="pickVersion"
          @pick-environment="pickEnvironment"
          @add-version="(event) => emit('add-version', event)"
          @add-environment="(event) => emit('add-environment', event)"
        />
        <div class="grid min-h-0 flex-1">
          <Resizable
            :orientation="phone ? 'vertical' : 'horizontal'"
            aria-label="Version workspace"
          >
            <Resizable.Pane aria-label="Version settings">
              <div class="flex min-h-0 min-w-0 flex-1 flex-col">
                <VersionTabBar
                  v-model:tab="activeTab"
                  :tabs="tabs"
                  :viewed="viewed"
                  :history-expanded="historyExpanded"
                  :creating="creating"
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
                    :data-enter-from="enterFrom ?? undefined"
                    :form="form"
                    :resource-name="resource.name"
                    :version-name="viewed.name"
                    :is-draft="editable"
                  />
                  <CreatingWire
                    v-else-if="activeTab === 'main-settings'"
                    :data-enter-from="enterFrom ?? undefined"
                    :version-name="viewed.name"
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
                      :href="`${resource.href}/${activeTab}`"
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
                  @action="runAction"
                />
              </div>
            </Resizable.Pane>
            <Resizable.Handle
              v-if="historyExpanded"
              aria-label="Resize the version history"
            />
            <Resizable.Pane
              v-model:basis="historyBasis"
              v-model:open="historyExpanded"
              collapsible
              :min="280"
              :max="560"
              aria-label="Version history"
              @keydown.esc="historyExpanded = false"
            >
              <VersionHistory
                v-model:open="historyExpanded"
                v-model:editing="editing"
                v-model:draft-text="draftText"
                :resource-name="resource.name"
                :resource-href="resource.href"
                :viewed-id="viewed.id"
                :version="version"
                :earlier="earlier"
                :description="description"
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
