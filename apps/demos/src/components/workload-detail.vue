<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import type { DeployableResourceRecord } from '../blocks/edit-resource.use-deployable-settings'
  import { useTopologyStaging } from '../blocks/resource-detail.use-topology-staging'
  import DeployAction from '../blocks/resource-detail-deploy-action.vue'
  import DeployDrawer from '../blocks/resource-detail-deploy-drawer.vue'
  import ResourceTabBar from '../blocks/resource-detail-resource-tab-bar.vue'
  import TopologyChanges from '../blocks/resource-detail-topology-changes.vue'
  import { account } from '../lib/navigation'
  import { workloadBound, workloadTargets } from '../lib/workload-topology'
  import {
    deleteWorkload,
    recordDeployment,
    renameWorkload,
    type Workload,
    type WorkloadEnvironment
  } from '../lib/workloads'
  import WorkloadCrumb from './workload-crumb.vue'
  import WorkloadDeploymentsTab from './workload-deployments-tab.vue'
  import WorkloadOverviewTab from './workload-overview-tab.vue'
  import WorkloadSettingsTab from './workload-settings-tab.vue'

  export interface WorkloadDetailProps {
    /** The workload the page shows. */
    workload: Workload
    /** The assistant drawer is open. */
    agentOpen?: boolean
  }

  const props = withDefaults(defineProps<WorkloadDetailProps>(), { agentOpen: false })

  const emit = defineEmits<{
    agent: [event: MouseEvent]
  }>()

  const router = useRouter()

  const tabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'deployments', label: 'Deployments' },
    { value: 'settings', label: 'Settings' }
  ]

  const route = useRoute()
  const activeTab = ref(
    tabs.some((tab) => tab.value === route.query.tab) ? String(route.query.tab) : 'overview'
  )
  const environment = ref<string>(props.workload.environment)
  const deployOpen = ref(false)
  const settingsEl = ref<InstanceType<typeof WorkloadSettingsTab> | null>(null)

  const shownTab = computed({
    get: () => activeTab.value,
    set: async (value: string) => {
      if (!value || value === activeTab.value) return
      if (settingsEl.value && !(await settingsEl.value.confirmLeave())) return
      activeTab.value = value
    }
  })

  watch(activeTab, (value) => {
    void router.replace({
      query: { ...route.query, tab: value === 'overview' ? undefined : value }
    })
  })

  const settingsDirty = computed(() => Boolean(settingsEl.value?.dirty))

  const staging = useTopologyStaging({
    targets: workloadTargets(props.workload),
    bound: workloadBound(props.workload),
    name: props.workload.name,
    toastId: `workload-deploy-${props.workload.name}`,
    onEdit: () => {
      activeTab.value = 'overview'
    }
  })
  const { stagedCount, stagedChanges, deploying } = staging

  let deployedTo: WorkloadEnvironment = props.workload.environment

  const boundNow = (key: string) => {
    const node = staging.slotNode(key)
    return node.status === 'Active' ? String(node.boundValue ?? '') : ''
  }

  watch(deploying, (now, before) => {
    if (!before || now) return
    recordDeployment(props.workload.name, deployedTo, account.name, {
      firewall: boundNow('firewall'),
      errorPage: boundNow('errorPage'),
      origin: boundNow('origin') || props.workload.origin
    })
  })

  const openDeploy = () => {
    deployOpen.value = true
  }

  const runDeploy = () => {
    deployOpen.value = false
    deployedTo = environment.value as WorkloadEnvironment
    staging.deploy()
  }

  const onSaved = (record: DeployableResourceRecord) => {
    const next = record.name.trim()
    renameWorkload(props.workload.name, next, record.active)
    if (next !== props.workload.name)
      void router.replace({ path: `/app/workloads/${next}`, query: { tab: 'settings' } })
  }

  const onDelete = () => {
    const { name } = props.workload
    void router.push('/app/workloads').then(() => {
      deleteWorkload(name)
      toast.success(`Workload ${name} deleted.`, { closable: true })
    })
  }
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <WorkloadCrumb
      v-model:environment="environment"
      :name="workload.name"
    />
    <h1 class="sr-only">{{ workload.name }}</h1>
    <ResourceTabBar
      v-model="shownTab"
      :tabs="tabs"
      :dirty-tab="settingsDirty ? 'settings' : ''"
    >
      <template #actions>
        <Button
          label="Agent"
          variant="outline"
          size="medium"
          icon="az az-ask-azion"
          :aria-expanded="agentOpen ? 'true' : 'false'"
          @click="(event: MouseEvent) => emit('agent', event)"
        />
        <DeployAction
          :staged-count="stagedCount"
          :loading="deploying"
          @deploy="openDeploy"
        />
      </template>
    </ResourceTabBar>

    <section
      v-if="activeTab === 'overview'"
      class="min-h-0 flex-1"
    >
      <WorkloadOverviewTab
        :workload="workload"
        :environment="environment"
        :staging="staging"
        @settings="shownTab = 'settings'"
      />
    </section>
    <section
      v-else-if="activeTab === 'deployments'"
      class="flex min-h-0 flex-1 flex-col"
    >
      <WorkloadDeploymentsTab
        :workload="workload"
        :deploying="deploying"
        @deploy="openDeploy"
      />
    </section>
    <section
      v-else
      class="min-h-0 flex-1"
    >
      <WorkloadSettingsTab
        ref="settingsEl"
        :workload="workload"
        @save="onSaved"
        @delete="onDelete"
      />
    </section>

    <DeployDrawer
      v-model:open="deployOpen"
      :title="`Deploy ${workload.name}`"
      @deploy="runDeploy"
    >
      <template #description>
        {{ workload.name }} deploys to {{ environment }} with the staged changes. The live
        deployment keeps serving traffic until the new one is ready.
      </template>
      <TopologyChanges
        heading-id="workload-deploy-changes"
        :changes="stagedChanges"
        :empty-text="`No topology change is staged. Deploying runs ${workload.name} again as it is.`"
      />
    </DeployDrawer>
  </div>
</template>
