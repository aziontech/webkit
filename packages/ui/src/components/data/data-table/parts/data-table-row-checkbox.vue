<script setup lang="ts">
  import type { Row } from '@tanstack/vue-table'
  import { computed } from 'vue'

  import Checkbox from '../../../input/checkbox/checkbox.vue'

  defineOptions({ name: 'DataTableRowCheckbox' })

  export interface DataTableRowCheckboxProps {
    /** The row the checkbox selects. */
    row: Row<Record<string, unknown>>
    /** Accessible name of the checkbox. */
    label: string
  }
  const props = defineProps<DataTableRowCheckboxProps>()

  const checked = computed(() => props.row.getIsSelected())
</script>

<template>
  <Checkbox
    :model-value="checked"
    :aria-label="label"
    @update:model-value="(v) => row.toggleSelected(!!v)"
  />
</template>
