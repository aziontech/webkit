<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import Tag from '../../../content/tag/tag.vue'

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
  <Tag
    v-if="label"
    data-slot="table-cell-category"
    v-bind="$attrs"
    :data-testid="testId"
    severity="neutral"
    :icon="icon"
    size="medium"
    class="max-w-full min-w-0"
  >
    <span
      dir="auto"
      class="min-w-0 truncate"
      >{{ label }}</span
    >
  </Tag>
  <span
    v-else
    data-slot="table-cell-category"
    v-bind="$attrs"
    :data-testid="testId"
    class="text-body-sm text-(--text-muted)"
    >—</span
  >
</template>
