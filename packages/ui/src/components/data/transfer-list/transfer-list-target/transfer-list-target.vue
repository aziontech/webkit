<script setup lang="ts">
  import { h, useAttrs } from 'vue'

  import type { TransferListItemSlotProps } from '../injection-key'
  import TransferListPanel from '../parts/transfer-list-panel.vue'

  defineOptions({
    name: 'TransferListTarget',
    inheritAttrs: false
  })

  export interface TransferListTargetProps {
    /** Heading text for the list; also its accessible name. */
    title?: string
    /** Shows the loading state in place of options and locks the move controls while data loads. */
    loading?: boolean
    /** Message of a failed load. Non-empty shows the failed state with a Try again button that emits `retry`. */
    error?: string
    /** More rows exist after the last one: a Load more button emits `load-more`. */
    moreRows?: boolean
    /** The next rows are loading: a loading-more row replaces the Load more button. */
    loadingMore?: boolean
    /** Title shown when the list has no rows. Empty uses the locale catalog. */
    emptyTitle?: string
    /** Supporting line under the empty title. */
    emptyDescription?: string
    /** Text shown when a search or filter leaves no rows. Empty uses the locale catalog. */
    noMatch?: string
  }

  const props = withDefaults(defineProps<TransferListTargetProps>(), {
    title: '',
    loading: false,
    error: '',
    moreRows: false,
    loadingMore: false,
    emptyTitle: '',
    emptyDescription: '',
    noMatch: ''
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'load-more': [event: MouseEvent]
  }>()

  const slots = defineSlots<{
    item(props: TransferListItemSlotProps): unknown
    title(): unknown
  }>()

  const attrs = useAttrs()

  const Panel = () =>
    h(
      TransferListPanel,
      {
        ...attrs,
        ...props,
        side: 'target',
        'data-slot': 'transfer-list-target',
        onRetry: (event: MouseEvent) => emit('retry', event),
        onLoadMore: (event: MouseEvent) => emit('load-more', event)
      },
      slots
    )
</script>

<template>
  <Panel />
</template>
