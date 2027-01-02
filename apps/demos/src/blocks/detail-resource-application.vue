<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, resourceMenu, resourceTabsOf } from './detail-resource.resource-copy'
  import {
    application as sampleApplication,
    applicationDeployments,
    applicationTargets,
    applicationTopology,
    applicationVersions
  } from './detail-resource.sample'
  import { useTopologyStaging } from './detail-resource.use-topology-staging'
  import { type ApplicationOverviewApplication } from './detail-resource-application-overview.vue'
  import ApplicationTabPanels from './detail-resource-application-tab-panels.vue'
  import DeployAction from './detail-resource-deploy-action.vue'
  import DeployDrawer from './detail-resource-deploy-drawer.vue'
  import ResourceTabBar from './detail-resource-resource-tab-bar.vue'
  import TopologyChanges from './detail-resource-topology-changes.vue'

  export interface DetailResourceApplicationProps {
    /** The application to show; read once, so key the variant by the application. Left out, the sample renders. */
    application?: ApplicationOverviewApplication
  }

  const props = withDefaults(defineProps<DetailResourceApplicationProps>(), {
    application: undefined
  })

  const emit = defineEmits<{
    /** An item of the … menu on the tabs line was picked, `copy-url`, `logs` or `metrics`. */
    'application-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    /** New version was pressed on the Versions tab. */
    'add-version': [event: MouseEvent]
  }>()

  const current = computed(() => props.application ?? sampleApplication)

  const tabs = resourceTabsOf(RESOURCE_COPY)
  const menu = resourceMenu(RESOURCE_COPY, { addressed: true })
  const logsHref = computed(
    () =>
      `/real-time-events?${new URLSearchParams({ application: current.value.name, period: '15m' })}`
  )
  const metricsHref = computed(
    () =>
      `/real-time-metrics?${new URLSearchParams({ product: 'applications', application: current.value.name })}`
  )
  const activeTab = ref('overview')
  const expanded = ref(['firewall'])
  const deployOpen = ref(false)

  const staging = useTopologyStaging({
    targets: applicationTargets,
    bound: { firewall: 'edge-guard', function: '' },
    name: current.value.name,
    toastId: 'application-deploy',
    onEdit: () => {
      activeTab.value = 'overview'
    },
    request: () => new Promise((resolve) => setTimeout(resolve, 1500))
  })
  const { stagedCount, stagedChanges, stagedNote, deploying, slotNode } = staging

  const nodes = computed(() => [
    applicationTopology.domain,
    applicationTopology.workload,
    slotNode('firewall'),
    { ...applicationTopology.application, title: current.value.name },
    slotNode('function')
  ])

  const runDeploy = () => {
    deployOpen.value = false
    void staging.deploy()
  }
</script>

<template>
  <div
    data-block="detail/detail-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <ResourceTabBar
      v-model="activeTab"
      :heading="current.name"
      :tabs="tabs"
      :menu="menu"
      :logs-href="logsHref"
      :metrics-href="metricsHref"
      :menu-label="RESOURCE_COPY.applicationActions"
      @menu-select="(event, value) => emit('application-action', event, value)"
    >
      <template #actions>
        <DeployAction
          :staged-count="stagedCount"
          :loading="deploying"
          @deploy="deployOpen = true"
        />
      </template>
    </ResourceTabBar>

    <ApplicationTabPanels
      v-model="activeTab"
      v-model:open-keys="expanded"
      :application="current"
      :versions="applicationVersions"
      :deployments="applicationDeployments"
      topology-description="How a request reaches this application in Production. Bind or remove a firewall or a function here; the change is staged until you deploy."
      :nodes="nodes"
      :staged-count="stagedCount"
      :staged-note="stagedNote"
      @bind="staging.bind"
      @remove="staging.unbind"
      @create="staging.createTarget"
      @add-version="(event) => emit('add-version', event)"
    />

    <DeployDrawer
      v-model:open="deployOpen"
      :title="`Deploy ${current.name}`"
      @deploy="runDeploy"
    >
      <template #description>
        Version {{ current.version }} goes to Production. The version that is live keeps serving
        until the new one is ready.
      </template>
      <TopologyChanges
        heading-id="application-deploy-changes"
        :changes="stagedChanges"
        empty-text="No topology change is staged. The deploy publishes the active version as it is."
      />
    </DeployDrawer>
  </div>
</template>
