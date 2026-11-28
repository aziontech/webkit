<script setup lang="ts">
  import { h, useAttrs } from 'vue'

  import {
    TRANSFER_LIST_SIDE_DEFAULTS,
    type TransferListItemSlotProps,
    type TransferListSideEmits,
    type TransferListSideProps
  } from '../injection-key'
  import TransferListPanel from '../parts/transfer-list-panel.vue'

  defineOptions({
    name: 'TransferListSource',
    inheritAttrs: false
  })

  /** Props of one list: its heading and its list states. */
  export type TransferListSourceProps = TransferListSideProps

  const props = withDefaults(defineProps<TransferListSourceProps>(), TRANSFER_LIST_SIDE_DEFAULTS)

  const emit = defineEmits<TransferListSideEmits>()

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
        side: 'source',
        'data-slot': 'transfer-list-source',
        onRetry: (event: MouseEvent) => emit('retry', event),
        onLoadMore: (event: MouseEvent) => emit('load-more', event)
      },
      slots
    )
</script>

<template>
  <Panel />
</template>
