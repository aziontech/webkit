<script setup lang="ts">
  import { computed, provide, useAttrs } from 'vue'

  import { useTransferListMoves } from './composables/use-transfer-list-moves'
  import {
    TransferListInjectionKey,
    type TransferListItems,
    type TransferListMoveDirection,
    type TransferListOption,
    type TransferListSide,
    type TransferListValue
  } from './injection-key'

  defineOptions({
    name: 'TransferList',
    inheritAttrs: false
  })

  export interface TransferListProps {
    /** Item field that uniquely identifies a record (the same name as Cards); keys the selection and the rows. */
    itemKey?: string
    /** Disables all selection and move controls and applies disabled tokens. */
    disabled?: boolean
    /** When true (default), double-clicking an item moves it to the opposite list. Set false to keep `item-double-click` firing without the move. */
    moveOnDoubleClick?: boolean
    /** The full list of choices. When non-empty the two lists come from it and `targetKeys`, and each row shows its option label. */
    options?: TransferListOption[]
  }

  const props = withDefaults(defineProps<TransferListProps>(), {
    itemKey: '',
    disabled: false,
    moveOnDoubleClick: true,
    options: () => []
  })

  const emit = defineEmits<{
    move: [
      event: Event,
      payload: { direction: TransferListMoveDirection; items: TransferListItems }
    ]
    'item-double-click': [
      event: MouseEvent,
      payload: { list: TransferListSide; item: unknown; index: number }
    ]
  }>()

  /** Bound pair of lists as [sourceItems, targetItems] (v-model); not used when `options` is set. */
  const model = defineModel<TransferListValue>({ default: () => [[], []] })

  /** With `options`: the values on the target side, in their order (v-model:targetKeys). */
  const targetKeys = defineModel<string[]>('targetKeys', { default: () => [] })

  defineSlots<{
    default(props: {
      move: (event: Event, direction: TransferListMoveDirection) => void
      moveAll: (event: Event, direction: TransferListMoveDirection) => void
      hasSelection: (side: TransferListSide) => boolean
      count: (side: TransferListSide) => number
      disabled: boolean
      loading: boolean
    }): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'transfer-list'
  )

  const fromOptions = computed<boolean>(() => props.options.length > 0)

  const pair = computed<TransferListValue>(() => {
    if (!fromOptions.value) return [model.value?.[0] ?? [], model.value?.[1] ?? []]
    const byValue = new Map(props.options.map((option) => [option.value, option]))
    const picked = new Set(targetKeys.value)
    const target = targetKeys.value
      .map((key) => byValue.get(key))
      .filter((option): option is TransferListOption => option !== undefined)
    return [props.options.filter((option) => !picked.has(option.value)), target]
  })

  const valueOf = (item: unknown): string => {
    const value: unknown = item && typeof item === 'object' ? Reflect.get(item, 'value') : item
    return String(value)
  }

  const mergeTargetKeys = (shown: string[]): string[] => {
    const known = new Set(props.options.map((option) => option.value))
    const kept = targetKeys.value.filter((key) => !known.has(key) || shown.includes(key))
    return [...kept, ...shown.filter((key) => !kept.includes(key))]
  }

  const write = (next: TransferListValue): void => {
    if (fromOptions.value) targetKeys.value = mergeTargetKeys(next[1].map(valueOf))
    else model.value = next
  }

  const ctx = useTransferListMoves({
    pair,
    write,
    keyField: () => props.itemKey || (fromOptions.value ? 'value' : ''),
    disabled: () => props.disabled,
    moveOnDoubleClick: () => props.moveOnDoubleClick,
    onMove: (event, payload) => emit('move', event, payload),
    onItemDoubleClick: (event, payload) => emit('item-double-click', event, payload)
  })

  const { move, moveAll, hasSelection, count, anyLoading } = ctx

  provide(TransferListInjectionKey, ctx)

  defineExpose({ move, moveAll, hasSelection, count })
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="transfer-list"
    :data-disabled="disabled || null"
    :role="disabled ? 'group' : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    class="grid grid-cols-1 items-stretch gap-(--spacing-sm) data-[disabled]:opacity-60 md:grid-cols-[1fr_auto_1fr]"
  >
    <slot
      :move="move"
      :move-all="moveAll"
      :has-selection="hasSelection"
      :count="count"
      :disabled="disabled"
      :loading="anyLoading"
    />
  </div>
</template>
