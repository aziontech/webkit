<script setup lang="ts">
  import { computed } from 'vue'

  import { type Workload, type WorkloadDeployment, workloadDeployments } from '../lib/workloads'
  import DeploymentsTable from './deployments-table.vue'

  export interface WorkloadDeploymentsTabProps {
    /** The workload whose deployments the tab lists. */
    workload: Workload
    /** A deployment is in flight. */
    deploying?: boolean
  }

  const props = withDefaults(defineProps<WorkloadDeploymentsTabProps>(), { deploying: false })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
  }>()

  const deployments = computed(() =>
    workloadDeployments(props.workload.name).map((row) => ({
      ...row,
      workload: props.workload.name
    }))
  )

  const deploymentPath = (row: WorkloadDeployment) =>
    `/app/workloads/${props.workload.name}/deployments/${row.id}`
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
    <section
      class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
    >
      <DeploymentsTable
        :deployments="deployments"
        :deployment-path="deploymentPath"
        :name="workload.name"
        storage-key="workload-deployments-table"
        :show-workload="false"
        deployable
        :deploying="deploying"
        @deploy="(event: MouseEvent) => emit('deploy', event)"
      />
    </section>
  </div>
</template>
