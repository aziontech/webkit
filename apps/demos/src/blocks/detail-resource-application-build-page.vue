<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Tag from '@aziontech/ui/tag'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy, resourceMenu, resourceTabsOf } from './detail-resource.resource-copy'
  import { BUILD_SETTINGS_DEFAULTS, DEPLOYMENT_SEVERITY } from './detail-resource.resource-defaults'
  import type { BuildApplication } from './detail-resource.resource-types'
  import ApplicationBuildForm, { type ApplicationBuildSettings } from './detail-resource-application-build-form.vue'
  import ApplicationBuildOverview from './detail-resource-application-build-overview.vue'
  import ApplicationDeploymentsTab, {
    type ApplicationDeploymentRow
  } from './detail-resource-application-deployments-tab.vue'
  import ApplicationVersionsTab, {
    type ApplicationVersionRow
  } from './detail-resource-application-versions-tab.vue'
  import DeployDrawer from './detail-resource-deploy-drawer.vue'
  import ProjectDropTarget from './detail-resource-project-drop-target.vue'
  import ResourceTabBar from './detail-resource-resource-tab-bar.vue'
  import TabRouteEmpty from './detail-resource-tab-route-empty.vue'

  export interface ApplicationBuildPageProps {
    /** The application the page shows. */
    application: BuildApplication
    /** The versions of the Versions tab, newest first. */
    versions?: ApplicationVersionRow[]
    /** The deployments of the Deployments tab, newest first. */
    deployments?: ApplicationDeploymentRow[]
    /** The stored build settings the form starts from, read once; left out, the defaults of a new application. */
    settings?: ApplicationBuildSettings
    /** The API token the build deploys with; empty hides its band. */
    token?: string
    /** A save is in flight; the parent sets it while it stores the settings, and they count as saved when it turns false. */
    saving?: boolean
    /** The save failed with this message; the settings stay unsaved and the leave guard holds. */
    saveError?: string
    /** A deploy is in flight; Deploy on the tab row shows its loading state. */
    deploying?: boolean
    /** The disconnect request is in flight: the dialog stays open and Disconnect spins; when it ends with no `disconnectError`, the dialog closes. */
    disconnecting?: boolean
    /** Why the disconnect was refused, shown in the dialog, which stays open for another try. */
    disconnectError?: string
    /** Address of the Events page filtered to this application; left out, View logs is hidden. */
    logsHref?: string
    /** Address of the Metrics page filtered to this application; left out, View metrics is hidden. */
    metricsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationBuildPageProps>(), {
    versions: () => [],
    deployments: () => [],
    settings: undefined,
    token: '',
    saving: false,
    saveError: '',
    deploying: false,
    disconnecting: false,
    disconnectError: '',
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** The disconnect was confirmed in its dialog. */
    disconnect: [event: MouseEvent]
    /** Save was pressed or the save shortcut ran, with the settings to store. */
    save: [event: Event | undefined, settings: ApplicationBuildSettings]
    /** Deploy was pressed in the deploy drawer, with the source it names. */
    deploy: [event: MouseEvent, source: string]
    /** An item of the … menu on the tabs line was picked, `copy-url`, `logs` or `metrics`. */
    'application-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    /** New version was pressed on the Versions tab. */
    'add-version': [event: MouseEvent]
  }>()

  /** The open tab. */
  const currentTab = defineModel<string>('tab', { default: 'overview' })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const tabs = computed(() => resourceTabsOf(copy.value))
  const menu = computed(() =>
    resourceMenu(copy.value, { addressed: Boolean(props.application.host) })
  )

  const build = reactive<ApplicationBuildSettings>({
    ...BUILD_SETTINGS_DEFAULTS,
    ...props.settings
  })
  const saving = computed(() => props.saving)
  let pending: ApplicationBuildSettings | null = null

  const settle = () => {
    if (!pending) return
    const saved = pending
    pending = null
    if (!props.saveError) guard.commit(saved)
  }

  const settled = () =>
    nextTick().then(
      () =>
        new Promise<void>((resolve) => {
          if (!saving.value) {
            settle()
            return resolve()
          }
          const stop = watch(saving, (now) => {
            if (now) return
            stop()
            resolve()
          })
        })
    )

  const commitSave = (event?: Event) => {
    if (saving.value) return settled()
    pending = { ...build }
    emit('save', event, { ...pending })
    return settled()
  }

  watch(saving, (now, before) => {
    if (before && !now) settle()
  })

  const guard = useLeaveGuard(() => build, {
    onDiscard: (baseline) => Object.assign(build, baseline),
    onSave: commitSave
  })
  guard.commit()
  const dirty = guard.isDirty
  const onSaveShortcut = () => {
    if (!dirty.value || saving.value) return
    void commitSave()
  }
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  const activeTab = computed({
    get: () => currentTab.value,
    set: async (value) => {
      if (!value || value === currentTab.value) return
      if (currentTab.value === 'build' && !(await guard.confirmLeave())) return
      currentTab.value = value
    }
  })

  const dragDepth = ref(0)
  const dragging = computed(() => dragDepth.value > 0)
  const dropped = ref('')

  const hasFiles = (event: DragEvent) =>
    Array.from(event.dataTransfer?.types ?? []).includes('Files')

  const onDragenter = (event: DragEvent) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepth.value += 1
  }

  const onDragover = (event: DragEvent) => {
    if (hasFiles(event)) event.preventDefault()
  }

  const onDragleave = (event: DragEvent) => {
    if (!hasFiles(event)) return
    dragDepth.value = Math.max(0, dragDepth.value - 1)
  }

  const deployOpen = ref(false)

  const reviewDeploy = ([first]: File[]) => {
    dropped.value =
      first?.webkitRelativePath.split('/')[0] || first?.name || copy.value.droppedFiles
    deployOpen.value = true
  }

  const onDrop = (event: DragEvent) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepth.value = 0
    reviewDeploy(Array.from(event.dataTransfer?.files ?? []))
  }

  const picker = useFilePicker({ directory: true })

  const chooseFolder = async () => {
    const files = await picker.open()
    if (files.length > 0) reviewDeploy(files)
  }

  const dropZoneEl = ref<HTMLElement | null>(null)
  onMounted(() => {
    dropZoneEl.value?.addEventListener('dragenter', onDragenter)
    dropZoneEl.value?.addEventListener('dragover', onDragover)
    dropZoneEl.value?.addEventListener('dragleave', onDragleave)
    dropZoneEl.value?.addEventListener('drop', onDrop)
  })
  onBeforeUnmount(() => {
    dropZoneEl.value?.removeEventListener('dragenter', onDragenter)
    dropZoneEl.value?.removeEventListener('dragover', onDragover)
    dropZoneEl.value?.removeEventListener('dragleave', onDragleave)
    dropZoneEl.value?.removeEventListener('drop', onDrop)
  })

  const openDeploy = () => {
    dropped.value = ''
    deployOpen.value = true
  }

  const deploySource = computed(
    () => dropped.value || copy.value.branchSource(build.productionBranch)
  )

  const runDeploy = (event: MouseEvent) => {
    deployOpen.value = false
    emit('deploy', event, deploySource.value)
  }
</script>

<template>
  <div
    data-block="detail/detail-resource"
    ref="dropZoneEl"
    class="flex min-h-0 flex-1 flex-col"
  >
    <ResourceTabBar
      v-model="activeTab"
      :heading="application.name"
      :tabs="tabs"
      :dirty-tab="dirty ? 'build' : ''"
      :menu="menu"
      :logs-href="logsHref"
      :metrics-href="metricsHref"
      :menu-label="copy.applicationActions"
      @menu-select="(event, value) => emit('application-action', event, value)"
    >
      <template #actions>
        <Button
          :label="copy.deploy"
          variant="outline"
          size="medium"
          icon="az az-cloud-upload"
          :loading="props.deploying"
          @click="openDeploy"
        />
      </template>
    </ResourceTabBar>

    <section class="relative flex min-h-0 flex-1 flex-col">
      <ProjectDropTarget
        :name="application.name"
        :dragging="dragging"
        :labels="labels"
      />

      <ApplicationBuildForm
        v-if="activeTab === 'build'"
        :form="build"
        :repository="application.repository"
        :token="token"
        :dirty="dirty"
        :saving="saving"
        :save-error="saveError"
        :disconnecting="disconnecting"
        :disconnect-error="disconnectError"
        @save="(event: Event) => void commitSave(event)"
        @save-shortcut="onSaveShortcut"
        @discard="guard.discard()"
        :labels="labels"
        @disconnect="(event: MouseEvent) => emit('disconnect', event)"
      />

      <TabRouteEmpty
        v-else-if="activeTab === 'settings'"
        :label="copy.tabSettings"
        :href="`/applications/${application.name}/settings`"
        :labels="labels"
      />

      <div
        v-else
        class="layout-column layout-boundary flex min-w-0 flex-1 flex-col"
      >
        <ApplicationBuildOverview
          v-if="activeTab === 'overview'"
          :application="application"
          :branch="build.productionBranch"
          :labels="labels"
          @choose-folder="chooseFolder"
        />

        <ApplicationVersionsTab
          v-else-if="activeTab === 'versions'"
          :versions="versions"
          :latest="application.version"
          :labels="labels"
          @add-version="(event) => emit('add-version', event)"
        />

        <ApplicationDeploymentsTab
          v-else
          :deployments="deployments"
          :severity="DEPLOYMENT_SEVERITY"
          :labels="labels"
        />
      </div>
    </section>

    <DeployDrawer
      v-model:open="deployOpen"
      :title="copy.deployTitle(application.name)"
      :labels="labels"
      @deploy="runDeploy"
    >
      <template #description>
        {{ copy.deployDrawerDescription(application.name, deploySource) }}
      </template>
      <dl class="m-0 grid grid-cols-[auto_1fr] gap-x-(--spacing-md) gap-y-(--spacing-xs)">
        <dt class="text-label-sm text-(--text-muted)">{{ copy.source }}</dt>
        <dd class="m-0 min-w-0 text-body-sm wrap-anywhere text-(--text-default)">
          {{ deploySource }}
        </dd>
        <dt class="text-label-sm text-(--text-muted)">{{ copy.environment }}</dt>
        <dd class="m-0">
          <Tag
            :label="copy.production"
            severity="neutral"
            size="small"
          />
        </dd>
      </dl>
    </DeployDrawer>

    <ConfirmDialog v-bind="leaveDialog">
      <template #actions>
        <Button
          :label="leaveLabels.keepEditing"
          variant="ghost"
          size="medium"
          :disabled="leaveDialog.loading"
          @click="guard.keepEditing"
        />
        <Button
          :label="leaveLabels.discard"
          variant="outline"
          size="medium"
          :disabled="leaveDialog.loading"
          @click="guard.discardAndLeave"
        />
        <Button
          :label="leaveLabels.save"
          variant="primary"
          size="medium"
          :loading="leaveDialog.loading"
          @click="guard.saveAndLeave"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
