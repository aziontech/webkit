<script setup lang="ts">
  import type { UseTopologyStagingReturn } from '../blocks/resource-detail.use-topology-staging'
  import type { Workload } from '../lib/workloads'
  import WorkloadSummaryCard from './workload-summary-card.vue'
  import WorkloadTopology from './workload-topology.vue'

  export interface WorkloadOverviewTabProps {
    /** The workload the tab shows. */
    workload: Workload
    /** The environment the summary describes. */
    environment: string
    /** The staged topology of the workload. */
    staging: UseTopologyStagingReturn
  }

  defineProps<WorkloadOverviewTabProps>()

  const emit = defineEmits<{
    settings: [event: MouseEvent | KeyboardEvent]
  }>()
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <section
      class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
    >
      <WorkloadSummaryCard
        :workload="workload"
        :environment="environment"
        :deploying="staging.deploying.value"
        @settings="(event) => emit('settings', event)"
      />
      <WorkloadTopology
        :workload="workload"
        :staging="staging"
        @settings="(event) => emit('settings', event)"
      />
    </section>
  </div>
</template>
