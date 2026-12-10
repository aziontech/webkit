<script setup lang="ts">
  import { computed } from 'vue'

  import Checkbox from '../../../input/checkbox/checkbox.vue'
  import type { DataTableRow } from '../injection-key'

  defineOptions({ name: 'DataTableRowCheckbox' })

  export interface DataTableRowCheckboxProps {
    /** The row the checkbox selects. */
    row: DataTableRow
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
