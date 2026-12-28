<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { nextSortDirection, type TableSortDirection } from '../injection-key'

  defineOptions({
    name: 'TableSortButton',
    inheritAttrs: false
  })

  export type { TableSortDirection }

  export interface TableSortButtonProps {
    /** Current sort direction shown by the glyph. */
    sortDirection?: TableSortDirection
  }

  const props = withDefaults(defineProps<TableSortButtonProps>(), {
    sortDirection: 'none'
  })

  const emit = defineEmits<{
    sort: [direction: TableSortDirection]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ tableSortButton: en.tableSortButton })

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'table-sort-button'
  )

  const icon = computed<string>(() => {
    if (props.sortDirection === 'ascending') return 'az az-arrow-up-narrow-wide'
    if (props.sortDirection === 'descending') return 'az az-arrow-down-wide-narrow'
    return 'az az-chevrons-up-down'
  })

  const ariaLabel = computed<string>(() => {
    if (attrs['aria-labelledby']) return ''
    if (props.sortDirection === 'ascending') return t('tableSortButton.ascending')
    if (props.sortDirection === 'descending') return t('tableSortButton.descending')
    return t('tableSortButton.unsorted')
  })

  const onClick = () => {
    emit('sort', nextSortDirection(props.sortDirection))
  }
</script>

<template>
  <IconButton
    data-slot="table-sort-button"
    v-bind="{ ...$attrs, ariaLabel }"
    :icon="icon"
    variant="ghost"
    size="small"
    :data-testid="testId"
    :data-sort="sortDirection"
    @click="onClick"
  />
</template>
