<script setup lang="ts">
  import type { FlowDiagramNodeData } from '@aziontech/ui/flow-diagram-root'

  import { computed } from 'vue'

  import { RESOURCE_COPY, resourceTabsOf } from './detail-resource.resource-copy'
  import {
    applicationDeployments,
    applicationDeploymentSeverity,
    applicationEdges,
    applicationVersions
  } from './detail-resource.sample'
  import ApplicationDeploymentsTab from './detail-resource-application-deployments-tab.vue'
  import ApplicationOverview, {
    type ApplicationOverviewApplication
  } from './detail-resource-application-overview.vue'
  import ApplicationVersionsTab from './detail-resource-application-versions-tab.vue'
  import TabRouteEmpty from './detail-resource-tab-route-empty.vue'
  import TopologyPanel from './detail-resource-topology-panel.vue'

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

  const props = defineProps<ApplicationTabPanelsProps>()

  const activeTab = defineModel<string>({ required: true })
  const openKeys = defineModel<string[]>('openKeys', { required: true })

  const emit = defineEmits<{
    bind: [key: string, value: string]
    remove: [key: string]
    create: [key: string]
  }>()

  const routeTab = computed(() =>
    resourceTabsOf(RESOURCE_COPY).find(
      (tab) => tab.value === activeTab.value && (tab.value === 'build' || tab.value === 'settings')
    )
  )
</script>

<template>
  <section class="min-h-0 flex-1">
    <TabRouteEmpty
      v-if="routeTab"
      :label="routeTab.label"
      :href="`/applications/${props.application.name}/${routeTab.value}`"
    />
    <div
      v-else
      class="layout-column layout-boundary flex min-w-0 flex-col"
    >
      <template v-if="activeTab === 'overview'">
        <ApplicationOverview
          :application="application"
          @open-version="activeTab = 'versions'"
        />
        <TopologyPanel
          v-model:open-keys="openKeys"
          class="flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap)"
          :description="topologyDescription"
          :nodes="nodes"
          :edges="applicationEdges"
          :staged-count="stagedCount"
          :staged-note="stagedNote"
          @bind="(key: string, value: string) => emit('bind', key, value)"
          @remove="(key: string) => emit('remove', key)"
          @create="(key: string) => emit('create', key)"
        />
      </template>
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
    </div>
  </section>
</template>
