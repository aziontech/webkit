<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import StatusIndicator, {
    type StatusIndicatorSeverity
  } from '../../../feedback/status-indicator/status-indicator.vue'

  defineOptions({
    name: 'TableCellStatus',
    inheritAttrs: false
  })

  export interface TableCellStatusProps {
    /** The state text. Empty renders a muted dash. */
    label?: string
    /** Semantic colour of the status dot; keep it from one shared helper per status set. */
    severity?: StatusIndicatorSeverity
    /** Transitional status (Deploying): a spinner replaces the dot and the label gains an ellipsis. */
    loading?: boolean
  }

  withDefaults(defineProps<TableCellStatusProps>(), {
    label: '',
    severity: 'neutral',
    loading: false
  })

  const attrs = useAttrs()
  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'table-cell-status'
  })
</script>

<template>
  <StatusIndicator
    v-if="label"
    data-slot="table-cell-status"
    v-bind="$attrs"
    :data-testid="testId"
    :label="label"
    :severity="severity"
    :loading="loading"
    class="max-w-full min-w-0"
  />
  <span
    v-else
    data-slot="table-cell-status"
    v-bind="$attrs"
    :data-testid="testId"
    class="text-body-sm text-(--text-muted)"
    >—</span
  >
</template>
