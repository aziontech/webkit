<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import TableCellStatus from '../table-cell-status/table-cell-status.vue'

  defineOptions({
    name: 'TableCellCategory',
    inheritAttrs: false
  })

  export interface TableCellCategoryProps {
    /** Which kind the row is: an environment, a type or a tier. Empty renders a muted dash. */
    label?: string
    /** Azion icon class for a leading glyph, shared by the column or picked from one shared map. */
    icon?: string
  }

  withDefaults(defineProps<TableCellCategoryProps>(), {
    label: '',
    icon: ''
  })

  const attrs = useAttrs()
  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'table-cell-category'
  })
</script>

<template>
  <TableCellStatus
    data-slot="table-cell-category"
    v-bind="$attrs"
    :data-testid="testId"
    :label="label"
    :icon="icon || undefined"
    severity="neutral"
  />
</template>
