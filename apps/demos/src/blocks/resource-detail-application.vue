<script setup lang="ts">
  import { computed, ref } from 'vue'

  import {
    application as sampleApplication,
    applicationDeployments,
    applicationDeploymentSeverity,
    applicationEdges,
    applicationTargets,
    applicationTopology,
    applicationVersions
  } from './resource-detail.sample'
  import { useTopologyStaging } from './resource-detail.use-topology-staging'
  import ApplicationDeploymentsTab from './resource-detail-application-deployments-tab.vue'
  import ApplicationOverview, {
    type ApplicationOverviewApplication
  } from './resource-detail-application-overview.vue'
  import ApplicationVersionsTab from './resource-detail-application-versions-tab.vue'
  import DeployAction from './resource-detail-deploy-action.vue'
  import DeployDrawer from './resource-detail-deploy-drawer.vue'
  import ResourceTabBar from './resource-detail-resource-tab-bar.vue'
  import TopologyChanges from './resource-detail-topology-changes.vue'
  import TopologyPanel from './resource-detail-topology-panel.vue'

  export interface DetailResourceApplicationProps {
    /** The application to show; read once, so key the variant by the application. Left out, the sample renders. */
    application?: ApplicationOverviewApplication
  }

  const props = withDefaults(defineProps<DetailResourceApplicationProps>(), {
    application: undefined
  })

  const current = computed(() => props.application ?? sampleApplication)

  const tabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'versions', label: 'Versions' },
    { value: 'deployments', label: 'Deployments' },
    { value: 'topology', label: 'Topology' }
  ]
  const activeTab = ref('overview')
  const expanded = ref(['firewall'])
  const deployOpen = ref(false)

  const staging = useTopologyStaging({
    targets: applicationTargets,
    bound: { firewall: 'edge-guard', function: '' },
    name: current.value.name,
    toastId: 'application-deploy',
    dismissOnLeave: true,
    onEdit: () => {
      activeTab.value = 'topology'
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
    >
      <template #actions>
        <DeployAction
          :staged-count="stagedCount"
          :loading="deploying"
          @deploy="deployOpen = true"
        />
      </template>
    </ResourceTabBar>

    <section class="min-h-0 flex-1">
      <div class="layout-column layout-boundary flex min-w-0 flex-col">
        <ApplicationOverview
          v-if="activeTab === 'overview'"
          :application="current"
          @open-version="activeTab = 'versions'"
        />
        <ApplicationVersionsTab
          v-else-if="activeTab === 'versions'"
          :versions="applicationVersions"
          :latest="current.version"
        />
        <ApplicationDeploymentsTab
          v-else-if="activeTab === 'deployments'"
          :deployments="applicationDeployments"
          :severity="applicationDeploymentSeverity"
        />
        <TopologyPanel
          v-else
          v-model:open-keys="expanded"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap)"
          description="How a request reaches this application in Production. Bind or remove a firewall or a function here; the change is staged until you deploy."
          :nodes="nodes"
          :edges="applicationEdges"
          :staged-count="stagedCount"
          :staged-note="stagedNote"
          @bind="staging.bind"
          @remove="staging.unbind"
          @create="staging.createTarget"
        />
      </div>
    </section>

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
