<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import Resizable from '@aziontech/ui/resizable'
  import { computed, ref, watch } from 'vue'

  import { usePhoneWidth } from './composables/use-phone-width'
  import { useVersionSettings } from './composables/use-version-settings'
  import type { VersionDetailItem, VersionDetailLists } from './detail-version-lists'
  import {
    ADD_ENVIRONMENT,
    ADD_VERSION,
    BUILT_IN_TABS,
    saveActions,
    VERSION_TABS
  } from './detail-version-states'
  import CreatingWire from './parts/creating-wire.vue'
  import SettingsPanel from './parts/settings-panel.vue'
  import VersionBar from './parts/version-bar.vue'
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

  /** Where a version is in its life: an editable draft, the deployed one, or an earlier built one. */
  export type VersionDetailState = 'draft' | 'deployed' | 'ready'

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
  export type VersionDetailSaveAction = 'save' | 'build' | 'deploy'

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
    /** The environments; when set, the trail starts with an environment crumb. */
    environments?: VersionDetailEnvironment[]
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
  }

  const props = withDefaults(defineProps<VersionDetailProps>(), {
    resource: undefined,
    versions: undefined,
    savedSettings: undefined,
    revertDiff: undefined,
    environments: undefined,
    creating: false,
    reverting: false,
    building: false,
    deploysOnBuild: false,
    actions: undefined,
    tabs: undefined,
    breadcrumbs: undefined,
    lists: () => ({}),
    now: undefined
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
      versions.value[0] ?? {
        name: versionId.value,
        id: versionId.value,
        state: 'ready',
        comment: '',
        author: '',
        createdAt: ''
      }
  )
  const clock = computed(() => props.now ?? (props.versions === undefined ? sampleNow : undefined))
  const isDraft = computed(() => viewed.value.state === 'draft')
  const editable = computed(() => isDraft.value && !props.building && !props.creating)
  const deployed = computed(() => versions.value.find((entry) => entry.state === 'deployed'))
  const version = computed(() =>
    viewed.value.state === 'ready' ? (deployed.value ?? viewed.value) : viewed.value
  )
  const earlier = computed(() =>
    versions.value.slice(versions.value.findIndex((entry) => entry.id === version.value.id) + 1)
  )
  const tabs = computed(() => props.tabs ?? VERSION_TABS)
  const actions = computed(() => props.actions ?? saveActions(props.deploysOnBuild))
  const crumbs = computed(
    () =>
      props.breadcrumbs ?? [
        { label: 'Resources', href: '/resources' },
        { label: resource.value.name, href: resource.value.href }
      ]
  )
  const tabLabel = computed(
    () => tabs.value.find((tab) => tab.value === activeTab.value)?.label ?? ''
  )
  const hasPanel = (tab: VersionDetailTab, slotted: boolean) =>
    slotted || BUILT_IN_TABS.includes(tab)

  const { form, leaveGuard, snapshot } = useVersionSettings({
    model: settings,
    saved: () => props.savedSettings,
    viewedId: () => viewed.value.id,
    editable: () => isDraft.value
  })
  const historyBasis = ref(348)
  const phone = usePhoneWidth()
  const description = ref('')
  const draftText = ref('')
  const editing = ref(false)

  const environmentName = computed(() => environment.value || environments.value[0]?.name || '')

  watch(
    () => version.value.comment,
    (next) => {
      description.value = next
    },
    { immediate: true }
  )

  const changeVersion = async (next: string) => {
    if (next === viewed.value.id || !(await leaveGuard.confirmLeave())) return
    const event = new CustomEvent('version-change', { cancelable: true, detail: next })
    emit('version-change', event, next)
    if (!event.defaultPrevented) versionId.value = next
  }
  const pickVersion = (value: unknown) => {
    if (value !== ADD_VERSION && value !== undefined && value !== null)
      void changeVersion(String(value))
  }
  const pickEnvironment = (value: unknown) => {
    if (value === ADD_ENVIRONMENT || value === undefined || value === null) return
    environment.value = String(value)
    const served = environments.value.find((entry) => entry.name === value)?.serves
    if (served) void changeVersion(served)
  }

  const openHistory = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'history' && historyExpanded.value) {
      historyExpanded.value = false
      return
    }
    editing.value = value === 'edit'
    if (editing.value) draftText.value = description.value
    historyExpanded.value = true
  }
  const saveDescription = (event: MouseEvent) => {
    description.value = draftText.value.trim()
    editing.value = false
    emit('save-description', event, description.value)
  }
  const save = (event: MouseEvent, action: VersionDetailSaveAction) =>
    emit('save', event, { action, settings: snapshot() })
  const confirmRevert = (event: MouseEvent) => emit('revert', event, viewed.value)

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
      <div class="flex h-full min-h-0 flex-col">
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
                  enter-active-class="animate-content-enter motion-reduce:animate-none"
                >
                  <SettingsPanel
                    v-if="activeTab === 'main-settings' && !creating"
                    :form="form"
                    :resource-name="resource.name"
                    :version-name="viewed.name"
                    :is-draft="editable"
                  />
                  <CreatingWire
                    v-else-if="activeTab === 'main-settings'"
                    :version-name="viewed.name"
                  />
                  <section
                    v-else-if="hasPanel(activeTab, !!$slots[activeTab])"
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
                    :key="`external-${activeTab}`"
                    :class="TAB_PANEL_CLASS"
                  >
                    <div class="layout-column layout-boundary flex min-w-0 flex-col">
                      <div class="layout-section-start">
                        <EmptyState
                          size="medium"
                          icon="az az-external-link"
                          :title="tabLabel"
                          :description="`${tabLabel} opens on its own page.`"
                        >
                          <template #actions>
                            <Button
                              :label="`Open ${tabLabel}`"
                              variant="outline"
                              size="small"
                              :href="`/resources/${resource.name}/${activeTab}`"
                            />
                          </template>
                        </EmptyState>
                      </div>
                    </div>
                  </section>
                </Transition>

                <VersionBar
                  :viewed="viewed"
                  :version="version"
                  :revert-diff="revertDiff"
                  :creating="creating"
                  :reverting="reverting"
                  :building="building"
                  :actions="actions"
                  @save="save"
                  @cancel-build="(event) => emit('cancel-build', event)"
                  @add-version="(event) => emit('add-version', event)"
                  @redeploy="(event) => emit('redeploy', event)"
                  @revert="confirmRevert"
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
                :viewed-id="viewed.id"
                :version="version"
                :earlier="earlier"
                :description="description"
                @save="saveDescription"
              />
            </Resizable.Pane>
          </Resizable>
        </div>
      </div>
    </ConfigProvider>
    <VersionLeaveDialog :guard="leaveGuard" />
  </div>
</template>
