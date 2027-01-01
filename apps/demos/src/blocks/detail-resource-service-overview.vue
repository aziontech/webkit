<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY as copy, resourceMenu } from './detail-resource.resource-copy'
  import {
    productionSteps,
    sampleService,
    serviceEnvironments,
    serviceTargets,
    serviceTopology
  } from './detail-resource.sample'
  import { useTopologyStaging } from './detail-resource.use-topology-staging'
  import DeployAction from './detail-resource-deploy-action.vue'
  import DeployDrawer from './detail-resource-deploy-drawer.vue'
  import ResourceTabBar from './detail-resource-resource-tab-bar.vue'
  import ServiceEnvironmentSwitch from './detail-resource-service-environment-switch.vue'
  import ServiceOverviewTab from './detail-resource-service-overview-tab.vue'
  import TabRouteEmpty from './detail-resource-tab-route-empty.vue'
  import TopologyChanges from './detail-resource-topology-changes.vue'

  const emit = defineEmits<{
    /** An item of the … menu on the tabs line was picked, `copy-url`, `manage-domains`, `logs` or `metrics`. */
    'service-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const tabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'deployments', label: 'Deployments' },
    { value: 'settings', label: 'Settings' }
  ]

  const menu = resourceMenu(copy, {
    addressed: true,
    items: [{ value: 'manage-domains', label: copy.manageDomains, icon: 'az az-globe' }]
  })

  const activeTab = ref('overview')
  const tabLabel = computed(() => tabs.find((tab) => tab.value === activeTab.value)?.label ?? '')
  const environment = ref('Production')
  const deployOpen = ref(false)
  const overviewEl = ref<InstanceType<typeof ServiceOverviewTab> | null>(null)

  const staging = useTopologyStaging({
    targets: serviceTargets,
    bound: { policy: '', errorPage: '', origin: 'web-app-storage' },
    name: 'service-01',
    toastId: 'service-deploy',
    onEdit: () => overviewEl.value?.reveal(),
    request: () => new Promise((resolve) => setTimeout(resolve, 1500))
  })
  const { stagedCount, stagedChanges, deploying } = staging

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
    <ServiceEnvironmentSwitch
      v-model:environment="environment"
      service="service-01"
      service-href="/services/1020655"
      :environments="serviceEnvironments"
    />
    <ResourceTabBar
      v-model="activeTab"
      heading="service-01"
      :tabs="tabs"
      :menu="menu"
      logs-href="/real-time-events?service=service-01&period=15m"
      metrics-href="/real-time-metrics?product=applications&service=service-01"
      :menu-label="copy.serviceActions"
      @menu-select="(event, value) => emit('service-action', event, value)"
    >
      <template #actions>
        <DeployAction
          :staged-count="stagedCount"
          :loading="deploying"
          @deploy="deployOpen = true"
        />
      </template>
    </ResourceTabBar>

    <section
      v-if="activeTab === 'overview'"
      class="min-h-0 flex-1"
    >
      <ServiceOverviewTab
        ref="overviewEl"
        v-model:environment="environment"
        :staging="staging"
        :service="sampleService"
        :nodes="serviceTopology"
        :steps="productionSteps"
      />
    </section>
    <section
      v-else
      class="min-h-0 flex-1"
    >
      <TabRouteEmpty
        :label="tabLabel"
        :href="`/services/service-01/${activeTab}`"
      />
    </section>

    <DeployDrawer
      v-model:open="deployOpen"
      title="Deploy service-01"
      @deploy="runDeploy"
    >
      <template #description>
        The service goes to Production with the changes below. The deployment that is live keeps
        serving until the new one is ready.
      </template>
      <TopologyChanges
        heading-id="service-deploy-changes"
        :changes="stagedChanges"
        empty-text="No topology change is staged. The deploy publishes the service as it is."
      />
    </DeployDrawer>
  </div>
</template>
