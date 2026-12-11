<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  export type TableCellType = 'default' | 'checkbox' | 'action'
  export type TableCellAlign = 'start' | 'center' | 'end'
  export type TableCellGrow = 1 | 2 | 3
  export type TableCellFrozen = 'start' | 'end'

  defineOptions({
    name: 'TableCell',
    inheritAttrs: false
  })

  export interface TableCellProps {
    /** checkbox holds the row checkbox; action holds the row menu trigger. */
    type?: TableCellType
    /** Text alignment. */
    align?: TableCellAlign
    /** Flex weight; the principal column uses 2 (see `principal`). */
    grow?: TableCellGrow
    /** Marks the principal column — defaults its weight to `grow: 2` when `grow` is not set. */
    principal?: boolean
    /** Pins the column to the start or end edge of the scroll container. */
    frozen?: TableCellFrozen
    /** Underlines the cell text to signal it links somewhere. */
    clickable?: boolean
    /** Draws a line on the cell's end edge, for a table that rules its columns; the last cell of a row never draws one. */
    divided?: boolean
  }

  const props = withDefaults(defineProps<TableCellProps>(), {
    type: 'default',
    align: 'start',
    grow: undefined,
    principal: false,
    frozen: undefined,
    clickable: false,
    divided: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const fallbackTestId = 'table-cell'

  const stopOwnedClick = (event: MouseEvent) => {
    if (props.clickable || props.type === 'action' || props.type === 'checkbox')
      event.stopPropagation()
  }

  const cellEl = ref<HTMLElement | null>(null)
  onMounted(() => cellEl.value?.addEventListener('click', stopOwnedClick))
  onBeforeUnmount(() => cellEl.value?.removeEventListener('click', stopOwnedClick))

  const ROOT_CLASS =
    'flex min-h-12 min-w-0 max-w-[100cqi] items-center gap-(--spacing-xs) px-(--spacing-sm) py-(--spacing-xs) whitespace-nowrap text-label-md text-(--text-default) ' +
    'data-[align=start]:text-start data-[align=center]:text-center data-[align=end]:text-end data-[align=start]:justify-start data-[align=center]:justify-center ' +
    'data-[align=end]:justify-end ' +
    'data-[grow=1]:flex-[1_0_5rem] data-[grow=2]:flex-[2_0_5rem] data-[grow=3]:flex-[3_0_5rem] ' +
    'data-[grow=2]:min-w-(--size-44) data-[grow=3]:min-w-(--size-44) data-[grow=2]:contain-inline-size data-[grow=3]:contain-inline-size ' +
    'data-[principal]:max-w-[max(var(--size-48),50cqi)] ' +
    'data-[type=checkbox]:w-10 data-[type=checkbox]:flex-none data-[type=checkbox]:justify-center data-[type=checkbox]:px-0 data-[type=action]:ms-auto data-[type=action]:w-10 ' +
    'data-[type=action]:flex-none data-[type=action]:justify-center data-[type=action]:px-0 ' +
    'data-[frozen=start]:sticky data-[frozen=start]:start-0 data-[frozen=end]:sticky data-[frozen=end]:end-0 data-[frozen]:z-10 data-[frozen]:bg-[var(--table-row-bg,var(--bg-surface))] ' +
    'data-[frozen=start]:after:pointer-events-none data-[frozen=start]:after:absolute data-[frozen=start]:after:inset-y-0 data-[frozen=start]:after:-end-6 data-[frozen=start]:after:w-6 ' +
    "data-[frozen=start]:after:content-[''] " +
    'group-data-[overflow-start]/scroll:data-[frozen=start]:after:bg-gradient-to-l ' +
    'rtl:group-data-[overflow-start]/scroll:data-[frozen=start]:after:bg-gradient-to-r ' +
    'data-[frozen=start]:after:from-transparent data-[frozen=start]:after:to-[var(--table-row-bg,var(--bg-surface))] data-[frozen=end]:before:pointer-events-none ' +
    "data-[frozen=end]:before:absolute data-[frozen=end]:before:inset-y-0 data-[frozen=end]:before:-start-6 data-[frozen=end]:before:w-6 data-[frozen=end]:before:content-[''] " +
    'group-data-[overflow-end]/scroll:data-[frozen=end]:before:bg-gradient-to-r ' +
    'rtl:group-data-[overflow-end]/scroll:data-[frozen=end]:before:bg-gradient-to-l ' +
    'data-[frozen=end]:before:from-transparent data-[frozen=end]:before:to-[var(--table-row-bg,var(--bg-surface))] ' +
    'data-[clickable]:cursor-pointer data-[clickable]:underline ' +
    'data-[divided]:not-last:border-e-(length:--border-width-default) data-[divided]:not-last:border-solid data-[divided]:border-(--border-default) ' +
    'data-[column-shift]:transition-[translate] data-[column-shift]:duration-moderate-01 data-[column-shift]:ease-productive-entrance motion-reduce:data-[column-shift]:transition-none ' +
    'data-[column-dragging]:relative data-[column-dragging]:z-2 data-[column-dragging]:bg-(--bg-surface-raised) ' +
    'data-[column-dragging]:[--table-drag-glow:color-mix(in_srgb,var(--text-default)_24%,transparent)] ' +
    'data-[column-dragging]:shadow-[inset_1px_0_0_var(--border-default),inset_-1px_0_0_var(--border-default),-8px_0_12px_-8px_var(--table-drag-glow),8px_0_12px_-8px_var(--table-drag-glow)]'
</script>

<template>
  <td
    ref="cellEl"
    data-slot="table-cell"
    v-bind="$attrs"
    :data-testid="$attrs['data-testid'] ?? fallbackTestId"
    :data-type="type"
    :data-align="align"
    :data-grow="type === 'default' ? (grow ?? (principal ? 2 : 1)) : null"
    :data-frozen="frozen ?? null"
    :data-principal="(type === 'default' && principal) || null"
    :data-clickable="clickable || null"
    :data-divided="divided || null"
    :class="ROOT_CLASS"
  >
    <slot />
  </td>
</template>
