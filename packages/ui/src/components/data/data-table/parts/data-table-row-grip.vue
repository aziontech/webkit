<script setup lang="ts">
  import { computed, useId } from 'vue'

  import {
    type HandleMenuAction,
    type HandleMenuItem,
    useHandleMenu
  } from '../../../../composables/use-handle-menu'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { LazyHandleMenu } from '../../../navigation/dropdown-menu/lib/lazy-handle-menu'
  import { useDataTableContext } from '../composables/use-data-table-context'

  defineOptions({ name: 'DataTableRowGrip' })

  const props = defineProps<{
    /** Key of the row the grip moves. */
    rowId: string
    /** Place of the row in the list, from zero. */
    index: number
    /** Whether the row cannot move now. */
    disabled: boolean
  }>()

  const { testId, view } = useDataTableContext()
  const { reorder } = view
  const menu = useHandleMenu()
  const panelId = useId()

  const KEY_OF: Partial<Record<HandleMenuAction, string>> = {
    up: 'ArrowUp',
    down: 'ArrowDown',
    top: 'Home',
    bottom: 'End'
  }
  const ACTIONS: HandleMenuAction[] = ['up', 'down', 'top', 'bottom']

  const items = computed<HandleMenuItem[]>(() =>
    ACTIONS.map((value) => ({
      value,
      closes: true,
      disabled: !reorder.canStep(props.rowId, KEY_OF[value] ?? '')
    }))
  )

  const onPointerdown = (event: PointerEvent): void => {
    menu.onPointerdown(event)
    reorder.onPointerdown(event, props.rowId)
  }
</script>

<template>
  <IconButton
    icon="az az-menu"
    variant="outline"
    size="small"
    :aria-label="reorder.labelOf(rowId, index)"
    :aria-describedby="reorder.hintId"
    aria-haspopup="menu"
    :aria-expanded="menu.open.value"
    :aria-controls="menu.open.value ? panelId : undefined"
    :disabled="disabled"
    :data-reorder-handle="rowId"
    :data-testid="`${testId}__reorder-handle`"
    class="cursor-grab touch-none active:cursor-grabbing"
    @click.stop="(event: MouseEvent) => menu.onClick(event)"
    @keydown="(event: KeyboardEvent) => reorder.onKeydown(event, rowId)"
    @pointerdown="onPointerdown"
    @pointermove="reorder.onPointermove"
    @pointerup="reorder.onPointerup"
    @pointercancel="reorder.onPointercancel"
  />
  <LazyHandleMenu
    v-if="menu.used.value"
    :menu="menu"
    :items="items"
    :panel-id="panelId"
    :aria-label="reorder.labelOf(rowId, index)"
    :test-id="`${testId}__reorder-menu`"
    @select="(event, action) => reorder.step(event, rowId, KEY_OF[action] ?? '')"
  />
</template>
