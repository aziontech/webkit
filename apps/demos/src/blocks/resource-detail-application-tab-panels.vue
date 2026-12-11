<script setup lang="ts">
  import type { FlowDiagramNodeData } from '@aziontech/ui/flow-diagram-root'

  import {
    applicationDeployments,
    applicationDeploymentSeverity,
    applicationEdges,
    applicationVersions
  } from './resource-detail.sample'
  import ApplicationDeploymentsTab from './resource-detail-application-deployments-tab.vue'
  import ApplicationOverview, {
    type ApplicationOverviewApplication
  } from './resource-detail-application-overview.vue'
  import ApplicationVersionsTab from './resource-detail-application-versions-tab.vue'
  import TopologyPanel from './resource-detail-topology-panel.vue'

  export interface ApplicationTabPanelsProps {
    /** The application the panels show. */
    application: ApplicationOverviewApplication
    /** What the topology shows and what can change in it. */
    topologyDescription: string
    /** The nodes of the topology diagram. */
    nodes: FlowDiagramNodeData[]
    /** How many changes wait for the next deploy. */
    stagedCount: number
    /** The last thing that was staged. */
    stagedNote: string
  }

  defineProps<ApplicationTabPanelsProps>()

  const activeTab = defineModel<string>({ required: true })
  const openKeys = defineModel<string[]>('openKeys', { required: true })

  const emit = defineEmits<{
    bind: [key: string, value: string]
    remove: [key: string]
    create: [key: string]
  }>()
</script>

<template>
  <section class="min-h-0 flex-1">
    <div class="layout-column layout-boundary flex min-w-0 flex-col">
      <ApplicationOverview
        v-if="activeTab === 'overview'"
        :application="application"
        @open-version="activeTab = 'versions'"
      />
      <ApplicationVersionsTab
        v-else-if="activeTab === 'versions'"
        :versions="applicationVersions"
        :latest="application.version"
      />
      <ApplicationDeploymentsTab
        v-else-if="activeTab === 'deployments'"
        :deployments="applicationDeployments"
        :severity="applicationDeploymentSeverity"
      />
      <TopologyPanel
        v-else
        v-model:open-keys="openKeys"
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap)"
        :description="topologyDescription"
        :nodes="nodes"
        :edges="applicationEdges"
        :staged-count="stagedCount"
        :staged-note="stagedNote"
        @bind="(key: string, value: string) => emit('bind', key, value)"
        @remove="(key: string) => emit('remove', key)"
        @create="(key: string) => emit('create', key)"
      />
    </div>
  </section>
</template>
