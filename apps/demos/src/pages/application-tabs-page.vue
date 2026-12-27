<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { RESOURCE_COPY, resourceTabsOf } from '../blocks/detail-resource.resource-copy'
  import {
    application as sampleApplication,
    applicationEdges,
    applicationTargets,
    applicationTopology,
    buildRepository,
    buildToken,
    type ResourceVersionRow
  } from '../blocks/detail-resource.sample'
  import {
    type TopologyStagedChange,
    useTopologyStaging
  } from '../blocks/detail-resource.use-topology-staging'
  import ApplicationDeploymentsTab from '../blocks/detail-resource-application-deployments-tab.vue'
  import ApplicationOverview, {
    type ApplicationOverviewApplication
  } from '../blocks/detail-resource-application-overview.vue'
  import DeployAction from '../blocks/detail-resource-deploy-action.vue'
  import DeployDrawer from '../blocks/detail-resource-deploy-drawer.vue'
  import ResourceBuildTab, {
    type ResourceBuildSettings
  } from '../blocks/detail-resource-resource-build-tab.vue'
  import ResourceTabBar from '../blocks/detail-resource-resource-tab-bar.vue'
  import ResourceVersionsTab from '../blocks/detail-resource-resource-versions-tab.vue'
  import TopologyChanges from '../blocks/detail-resource-topology-changes.vue'
  import TopologyPanel from '../blocks/detail-resource-topology-panel.vue'
  import EditResource, { type EditResourceProject } from '../blocks/edit-resource.vue'
  import type { CardViewApplication } from '../blocks/view-card.vue'
  import {
    activeVersionOf,
    applicationProject,
    applyBindings,
    bindingsOf,
    saveSettings,
    settingsOf
  } from '../lib/application-tabs'
  import { useMockRequest, useMockSave } from '../lib/mock-request'
  import { addDeployment } from '../lib/products'
  import {
    addVersion,
    buildOf,
    deploymentRows,
    deploymentSeverity,
    deployVersion,
    servingDeployment,
    updateBuild,
    versionsOf
  } from '../lib/resource-tabs'
  import { useTabRoute } from '../lib/tab-routes'

  export interface ApplicationTabsPageProps {
    /** The application the page shows. */
    application: CardViewApplication
  }

  const props = defineProps<ApplicationTabsPageProps>()

  const TABS = ['overview', 'versions', 'build', 'deployments', 'settings']

  const SETTINGS_LABELS = {
    projectDescription: 'Core configuration for this application.',
    projectGeneralHint:
      'How this application is identified across the platform, and whether it is serving traffic.',
    projectNameDescription: 'A unique and descriptive name to identify the application.',
    projectActiveDescription: 'When disabled, the application stops serving traffic.',
    projectModulesHint:
      'The capabilities this application runs with, each of which can be toggled here.',
    projectChanged: 'Application settings changed.',
    projectSaveFailed: "The application settings weren't saved."
  }

  const router = useRouter()
  const tab = useTabRoute('application', TABS)
  const tabs = resourceTabsOf(RESOURCE_COPY)

  const project = computed(() => applicationProject(props.application))
  const overview = computed<ApplicationOverviewApplication>(() => {
    const serving = servingDeployment(project.value)
    return {
      name: props.application.name,
      host: props.application.domain,
      deployment: serving?.id ?? '',
      deploymentHref: `/console/deployments/${serving?.id ?? ''}`,
      version: activeVersionOf(props.application),
      framework: sampleApplication.framework,
      source: sampleApplication.source,
      createdAt: sampleApplication.createdAt,
      createdBy: sampleApplication.createdBy,
      createdByAvatar: sampleApplication.createdByAvatar
    }
  })

  const breadcrumb = computed(() => [
    { label: 'Build', href: '/console/resources' },
    { label: 'Applications', href: '/console/applications' },
    { label: props.application.name }
  ])

  const onApplicationAction = async (_event: Event, value: unknown) => {
    if (value === 'settings') tab.value = 'settings'
    if (value !== 'copy-url') return
    if (await copyText(`https://${props.application.domain}`))
      toast.success('URL copied.', { closable: true })
    else toast.error('The URL could not be copied.', { closable: true })
  }

  const expanded = ref(['firewall'])
  const deployOpen = ref(false)

  const publish = (changes: TopologyStagedChange[]) =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        applyBindings(
          props.application.id,
          Object.fromEntries(
            changes.map(({ key, to }) => [key, to === RESOURCE_COPY.removed ? '' : to])
          )
        )
        addDeployment(project.value, overview.value.version)
        resolve()
      }, 1500)
    })

  const staging = useTopologyStaging({
    targets: applicationTargets,
    bound: bindingsOf(props.application.id),
    get name() {
      return props.application.name
    },
    toastId: `application-deploy-${props.application.id}`,
    onEdit: () => {
      void router.push(`/console/applications/${props.application.id}`)
    },
    request: publish
  })
  const { stagedCount, stagedChanges, stagedNote, deploying, slotNode } = staging

  const nodes = computed(() => [
    { ...applicationTopology.domain, title: props.application.domain },
    { ...applicationTopology.workload, title: props.application.name },
    slotNode('firewall'),
    { ...applicationTopology.application, title: props.application.name },
    slotNode('function')
  ])

  const runDeploy = () => {
    deployOpen.value = false
    void staging.deploy()
  }

  const { loading: refreshing, run: refresh } = useMockRequest(700)

  const onAddVersion = () => {
    const version = addVersion(project.value)
    toast.success(`Version ${version.name} created.`, { closable: true })
  }

  const onDeployVersion = (_event: Event, version: ResourceVersionRow) => {
    deployVersion(project.value, version)
    toast.success(`Production serves version ${version.name}.`, { closable: true })
  }

  const build = computed(() => buildOf(project.value))
  const { loading: savingBuild, run: runSaveBuild } = useMockSave(700)
  const disconnecting = ref(false)

  const onSaveBuild = (_event: Event, settings: ResourceBuildSettings) =>
    runSaveBuild(() => {
      updateBuild(project.value, { settings })
      toast.success('Build settings saved.', { closable: true })
    })

  const onConnect = () => {
    updateBuild(project.value, { connected: true })
    toast.success('Repository connected.', { closable: true })
  }

  const onDisconnect = () => {
    updateBuild(project.value, { connected: false })
    disconnecting.value = false
    toast.success('Repository disconnected.', { closable: true })
  }

  const settings = computed(() => settingsOf(props.application))
  const { loading: savingSettings, run: runSaveSettings } = useMockSave(900)

  const onSubmitSettings = (_event: Event, values: EditResourceProject) =>
    runSaveSettings(() => {
      saveSettings(props.application, values)
      toast.success(`${values.name.trim()} saved.`, { closable: true })
    })
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <div class="flex min-h-0 flex-1 flex-col">
    <ResourceTabBar
      v-model="tab"
      :heading="application.name"
      :tabs="tabs"
    >
      <template #actions>
        <DeployAction
          v-if="tab !== 'build'"
          :staged-count="stagedCount"
          :loading="deploying"
          @deploy="deployOpen = true"
        />
      </template>
    </ResourceTabBar>

    <section
      v-if="tab === 'overview'"
      class="min-h-0 flex-1"
    >
      <div class="layout-column layout-boundary flex min-w-0 flex-col">
        <ApplicationOverview
          :application="overview"
          @open-version="tab = 'versions'"
          @application-action="onApplicationAction"
        />
        <TopologyPanel
          v-model:open-keys="expanded"
          class="flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap)"
          description="How a request reaches this application in Production. Bind or remove a firewall or a function here; the change is staged until you deploy."
          :nodes="nodes"
          :edges="applicationEdges"
          :staged-count="stagedCount"
          :staged-note="stagedNote"
          @bind="staging.bind"
          @remove="staging.unbind"
          @create="router.push('/console/create')"
        />
      </div>
    </section>
    <ResourceVersionsTab
      v-else-if="tab === 'versions'"
      :versions="versionsOf(project)"
      :loading="refreshing"
      :export-name="`${application.name}-versions.csv`"
      @add-version="onAddVersion"
      @refresh="refresh()"
      @deploy="onDeployVersion"
    />
    <ResourceBuildTab
      v-else-if="tab === 'build'"
      :connected="build.connected"
      :settings="build.settings"
      :repository="buildRepository"
      :token="buildToken"
      framework="Next.js"
      :saving="savingBuild"
      @connect="onConnect"
      @disconnect="disconnecting = true"
      @deploy="deployOpen = true"
      @save="onSaveBuild"
    />
    <section
      v-else-if="tab === 'deployments'"
      class="min-h-0 flex-1"
    >
      <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
        <ApplicationDeploymentsTab
          :deployments="deploymentRows(project)"
          :severity="deploymentSeverity"
          :deployment-href="(deployment) => `/console/deployments/${deployment.id}`"
        />
      </div>
    </section>
    <EditResource
      v-else
      :resource="settings"
      :loading="savingSettings"
      :page-tabs="false"
      :labels="SETTINGS_LABELS"
      @submit="onSubmitSettings"
    />

    <DeployDrawer
      v-model:open="deployOpen"
      :title="`Deploy ${application.name}`"
      @deploy="runDeploy"
    >
      <template #description>
        Version {{ overview.version }} goes to Production. The version that is live keeps serving
        until the new one is ready.
      </template>
      <TopologyChanges
        heading-id="application-deploy-changes"
        :changes="stagedChanges"
        empty-text="No topology change is staged. The deploy publishes the active version as it is."
      />
    </DeployDrawer>
  </div>
  <ConfirmDialog
    v-model:open="disconnecting"
    title="Disconnect repository"
    :description="`New pushes stop deploying ${application.name}. The version in Production keeps running.`"
    confirm-label="Disconnect repository"
    @confirm="onDisconnect"
  />
</template>
