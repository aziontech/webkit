<script setup lang="ts">
  import { computed, useId } from 'vue'

  import { resolveDirection } from '../../../../composables/use-direction'
  import {
    type HandleMenuAction,
    type HandleMenuItem,
    useHandleMenu
  } from '../../../../composables/use-handle-menu'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { LazyHandleMenu } from '../../../navigation/dropdown-menu/lib/lazy-handle-menu'
  import type { TableHeadCellMoveDirection } from '../injection-key'

  defineOptions({ name: 'TableHeadCellGrip' })

  const props = defineProps<{
    /** Test id of the header cell. */
    testId: string
    /** Id of the element that holds the column's label. */
    labelId: string
    /** Sides the column can still move to. */
    directions: TableHeadCellMoveDirection[]
  }>()

  const emit = defineEmits<{
    'move-start': [event: PointerEvent]
    'move-keydown': [event: KeyboardEvent]
    'move-step': [event: MouseEvent | KeyboardEvent, direction: TableHeadCellMoveDirection]
  }>()

  const { t } = useTranslate({ tableHeadCell: en.tableHeadCell })

  const moveById = useId()
  const moveHintId = useId()
  const panelId = useId()
  const menu = useHandleMenu()

  const SIDES: HandleMenuAction[] = ['left', 'right']
  const directionOf = (side: HandleMenuAction): TableHeadCellMoveDirection =>
    (side === 'left') === (resolveDirection(menu.handleEl.value) === 'ltr') ? 'start' : 'end'

  const items = computed<HandleMenuItem[]>(() =>
    SIDES.map((value) => ({
      value,
      closes: true,
      disabled: !props.directions.includes(directionOf(value))
    }))
  )

  const MOVE_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End']

  const onPointerdown = (event: PointerEvent) => {
    if (event.button !== 0 || event.pointerType === 'touch') return
    menu.onPointerdown(event)
    emit('move-start', event)
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (MOVE_KEYS.includes(event.key)) emit('move-keydown', event)
  }

  const GRIP_CLASS =
    'relative flex size-full cursor-grab touch-none items-center justify-center rounded-(--shape-control) ' +
    'bg-transparent text-(--text-muted) transition-colors duration-moderate-01 ease-out motion-reduce:transition-none ' +
    'hover:bg-(--bg-hover) hover:text-(--text-default) active:cursor-grabbing focus-ring ' +
    "before:absolute before:inset-y-0 before:-inset-x-1 before:content-['']"
</script>

<template>
  <button
    type="button"
    data-column-grip
    :data-testid="`${props.testId}__grip`"
    :aria-labelledby="`${moveById} ${props.labelId}`"
    :aria-describedby="moveHintId"
    aria-haspopup="menu"
    :aria-expanded="menu.open.value"
    :aria-controls="menu.open.value ? panelId : undefined"
    :class="GRIP_CLASS"
    @click.stop="(event: MouseEvent) => menu.onClick(event)"
    @pointerdown="onPointerdown"
    @keydown="onKeydown"
  >
    <i
      aria-hidden="true"
      class="az az-grip-vertical"
    />
  </button>
  <span
    :id="moveById"
    hidden
    >{{ t('tableHeadCell.move') }}</span
  >
  <span
    :id="moveHintId"
    hidden
    >{{ t('tableHeadCell.moveHint') }}</span
  >
  <LazyHandleMenu
    v-if="menu.used.value"
    :menu="menu"
    :items="items"
    :panel-id="panelId"
    :aria-label="t('tableHeadCell.move')"
    :test-id="`${props.testId}__move-menu`"
    @select="(event, action) => emit('move-step', event, directionOf(action))"
  />
</template>
