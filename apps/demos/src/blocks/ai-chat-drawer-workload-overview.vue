<script setup lang="ts">
  import { computed } from 'vue'

  import WorkloadDetail from '../components/workload-detail.vue'
  import { findWorkload, type Workload, workloads } from '../lib/workloads'

  /** What the page shows about the workload behind the drawer. */
  export type WorkloadOverviewData = Workload

  const props = defineProps<{ open: boolean; workload?: WorkloadOverviewData }>()

  const emit = defineEmits<{ open: [] }>()

  const shown = computed(() => props.workload ?? findWorkload('storefront') ?? workloads.value[0])
</script>

<template>
  <WorkloadDetail
    v-if="shown"
    :key="shown.name"
    :workload="shown"
    :agent-open="open"
    @agent="emit('open')"
  />
</template>
