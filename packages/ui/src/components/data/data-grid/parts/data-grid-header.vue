<script setup lang="ts">
  import { computed, shallowRef } from 'vue'

  import {
    type HandleMenuAction,
    type HandleMenuItem,
    useHandleMenu
  } from '../../../../composables/use-handle-menu'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Checkbox from '../../../input/checkbox/checkbox.vue'
  import { LazyHandleMenu } from '../../../navigation/dropdown-menu/lib/lazy-handle-menu'
  import type { UseDataGridCellsReturn } from '../composables/use-data-grid-cells'
  import type { UseDataGridCursorReturn } from '../composables/use-data-grid-cursor'
  import { MAX_WIDTH, type UseDataGridResizeReturn } from '../composables/use-data-grid-resize'
  import { SELECT_ALL_CLASS } from '../lib/grid-classes'
  import { HEADER } from '../lib/grid-values'
  import type { DataGridColumn } from '../types'
  import DataGridResizeHandle from './data-grid-resize-handle.vue'

  defineOptions({ name: 'DataGridHeader', inheritAttrs: false })

  interface Props {
    /** Column geometry of the grid. */
    cells: UseDataGridCellsReturn
    /** Cursor of the grid. */
    cursor: UseDataGridCursorReturn
    /** Column resize state of the grid. */
    resize: UseDataGridResizeReturn
    /** Every row is selected. */
    allSelected: boolean
    /** At least one row is selected. */
    someSelected: boolean
    /** Test id of the grid. */
    testId: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    'focus-cell': [col: number]
    'press-cell': [event: PointerEvent, col: number]
    'toggle-all': []
  }>()

  const { t } = useTranslate({ dataGrid: en.dataGrid })

  const STEP = 48
  const menu = useHandleMenu()
  const menuColumn = shallowRef<DataGridColumn>()

  const menuItems = computed<HandleMenuItem[]>(() => {
    const column = menuColumn.value
    return [
      { value: 'wider', disabled: !column || !props.resize.canResizeBy(column, STEP) },
      { value: 'narrower', disabled: !column || !props.resize.canResizeBy(column, -STEP) }
    ]
  })

  const onHandlePointerdown = (event: PointerEvent, col: number): void => {
    const column = props.cells.columnAt(col)
    if (!column) return
    menu.onPointerdown(event)
    props.resize.startResize(event, column)
  }

  const onHandleClick = (event: MouseEvent | KeyboardEvent, col: number): void => {
    menuColumn.value = props.cells.columnAt(col)
    menu.onClick(event)
  }

  const onStep = (_event: Event, action: HandleMenuAction): void => {
    if (menuColumn.value) props.resize.resizeBy(menuColumn.value, action === 'wider' ? STEP : -STEP)
  }
</script>

<template>
  <div
    role="row"
    aria-rowindex="1"
    class="sticky top-0 z-2 flex border-b-(length:--border-width-default) border-solid border-(--border-default) bg-(--bg-surface-raised)"
  >
    <div
      v-for="col in cells.colCount.value"
      :id="cells.cellId(HEADER, col - 1)"
      :key="col"
      role="columnheader"
      :tabindex="cursor.isActive(HEADER, col - 1) ? 0 : -1"
      :aria-colindex="col"
      :data-frozen="cells.frozen(col - 1)"
      :data-resizing="resize.resizing.value === cells.columnAt(col - 1)?.id || null"
      :data-testid="
        cells.columnAt(col - 1)
          ? `${testId}__head-${cells.columnAt(col - 1)?.id}`
          : `${testId}__select-all`
      "
      :style="{ width: `${cells.widthAt(col - 1)}px`, ...cells.frozenStyle(col - 1) }"
      :class="SELECT_ALL_CLASS"
      @focus="emit('focus-cell', col - 1)"
      @pointerdown="(event) => emit('press-cell', event, col - 1)"
    >
      <Checkbox
        v-if="col - 1 < cells.offset.value"
        :model-value="allSelected"
        :indeterminate="someSelected && !allSelected"
        :tabindex="-1"
        :aria-label="t('dataGrid.selectAll')"
        class="mx-auto"
        @update:model-value="emit('toggle-all')"
      />
      <template v-else>
        <span
          :data-align="cells.columnAt(col - 1)?.align ?? 'start'"
          class="min-w-0 flex-1 truncate text-start data-[align=end]:text-end"
          >{{ cells.columnAt(col - 1)?.header }}</span
        >
        <DataGridResizeHandle
          :id="`${cells.cellId(HEADER, col - 1)}-resize`"
          :width="cells.widthAt(col - 1)"
          :min-width="cells.columnAt(col - 1)?.minWidth ?? 64"
          :max-width="MAX_WIDTH"
          :aria-label="t('dataGrid.resize', { column: cells.columnAt(col - 1)?.header ?? '' })"
          :data-testid="`${testId}__resize-${cells.columnAt(col - 1)?.id}`"
          @pointerdown="(event: PointerEvent) => onHandlePointerdown(event, col - 1)"
          @open="(event) => onHandleClick(event, col - 1)"
        />
      </template>
    </div>
    <LazyHandleMenu
      v-if="menu.used.value"
      :menu="menu"
      :items="menuItems"
      :aria-label="t('dataGrid.resize', { column: menuColumn?.header ?? '' })"
      :pixels="menuColumn && cells.widthOf(menuColumn)"
      :test-id="`${testId}__resize-menu`"
      @select="onStep"
    />
  </div>
</template>
