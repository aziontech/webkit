<script setup lang="ts">
  import { computed, nextTick, ref } from 'vue'

  import { eventDirection, logicalArrowKey } from '../../../../composables/use-direction'
  import {
    type HandleMenuAction,
    type HandleMenuItem,
    useHandleMenu
  } from '../../../../composables/use-handle-menu'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { LazyHandleMenu } from '../../../navigation/dropdown-menu/lib/lazy-handle-menu'

  defineOptions({ name: 'TableResizeHandle' })

  const props = defineProps<{
    /** Test id of the header cell. */
    testId: string
    /** Id of the element that holds the column's label. */
    labelId: string
    /** Whether the column is being dragged. */
    resizing: boolean
    /** Starts the drag, or changes the width by `step` pixels when it is given. */
    resizeHandler?: (event: MouseEvent | TouchEvent | KeyboardEvent, step?: number) => void
    /** Whether Tab reaches the button; the arrow keys reach it either way. */
    tabStop: boolean
  }>()

  const STEP = 48
  const ITEMS: HandleMenuItem[] = [{ value: 'wider' }, { value: 'narrower' }]

  const { t } = useTranslate({ tableHeadCell: en.tableHeadCell })
  const menu = useHandleMenu()
  const buttonEl = ref<HTMLElement | null>(null)
  const width = ref<number>()
  const buttonId = computed(() => `${props.labelId}-resize`)
  const panelId = computed(() => `${props.labelId}-resize-menu`)

  const TARGET_OF: Record<string, (at: number, last: number) => number> = {
    ArrowLeft: (at) => at - 1,
    ArrowRight: (at) => at + 1,
    Home: () => 0,
    End: (_at, last) => last
  }

  const onKeydown = (event: KeyboardEvent): void => {
    const target = TARGET_OF[logicalArrowKey(event.key, eventDirection(event))]
    if (!target || !buttonEl.value) return
    event.preventDefault()
    const row = buttonEl.value.closest('tr')
    const shown = [
      ...(row?.querySelectorAll<HTMLElement>('[data-slot="table-resize-menu"]') ?? [])
    ].filter((button) => button.getClientRects().length > 0)
    shown[target(shown.indexOf(buttonEl.value), shown.length - 1)]?.focus()
  }

  const onSelect = async (
    event: MouseEvent | KeyboardEvent,
    action: HandleMenuAction
  ): Promise<void> => {
    props.resizeHandler?.(event, action === 'wider' ? STEP : -STEP)
    await nextTick()
    width.value = buttonEl.value?.closest('th')?.offsetWidth
  }

  const ROW_END_CLASS =
    'group-data-[row-end]/head:hidden @max-sm/table:group-data-[narrow-row-end]/head:hidden ' +
    'group-data-[row-end]/head:group-data-[overflow-start]/scroll:flex group-data-[row-end]/head:group-data-[overflow-end]/scroll:flex ' +
    '@max-sm/table:group-data-[narrow-row-end]/head:group-data-[overflow-start]/scroll:flex @max-sm/table:group-data-[narrow-row-end]/head:group-data-[overflow-end]/scroll:flex'

  const LINE_CLASS =
    'absolute inset-0 z-20 cursor-col-resize touch-none select-none pointer-coarse:start-auto pointer-coarse:w-2 ' +
    'before:absolute before:inset-y-0 before:end-[calc(0.75rem*var(--table-resize-reach))] before:w-[2px] before:bg-transparent ' +
    "before:content-[''] before:transition-colors before:duration-moderate-01 " +
    'pointer-coarse:before:end-0 before:ease-out motion-reduce:before:transition-none hover:before:bg-(--border-strong) ' +
    'data-[resizing]:before:bg-(--ring-color) data-[state=open]:before:bg-(--ring-color)'

  const BUTTON_CLASS =
    'absolute inset-y-0 end-[calc(-0.75rem*var(--table-resize-reach))] z-20 flex w-6 shrink-0 ' +
    'group-data-[row-end]/head:group-data-[align=end]/head:w-3 @max-sm/table:group-data-[narrow-row-end]/head:group-data-[align=end]/head:w-3 ' +
    'items-center justify-center bg-transparent text-(--text-muted) focus-ring-inset ' +
    'pointer-coarse:static pointer-coarse:size-(--height-control-sm) pointer-coarse:rounded-(--shape-button) ' +
    '[--table-resize-reach:1] group-data-[row-end]/head:[--table-resize-reach:0] @max-sm/table:group-data-[narrow-row-end]/head:[--table-resize-reach:0] ' +
    ROW_END_CLASS

  const ICON_CLASS = 'relative hidden size-full items-center justify-center pointer-coarse:flex'
</script>

<template>
  <button
    v-if="resizeHandler"
    :id="buttonId"
    ref="buttonEl"
    type="button"
    data-slot="table-resize-menu"
    :aria-label="t('tableHeadCell.resize')"
    :aria-labelledby="`${buttonId} ${labelId}`"
    :aria-description="t('tableHeadCell.resizeHint')"
    :tabindex="tabStop ? undefined : -1"
    aria-haspopup="menu"
    :aria-expanded="menu.open.value"
    :aria-controls="menu.open.value ? panelId : undefined"
    :data-testid="`${testId}__resize`"
    :class="BUTTON_CLASS"
    @click.stop="(event: MouseEvent) => menu.onClick(event)"
    @keydown="onKeydown"
  >
    <span
      aria-hidden="true"
      :class="ICON_CLASS"
    >
      <span
        data-slot="touch-target"
        class="absolute inset-[min(0rem,calc(50%-22px))]"
      />
      <i class="az az-ellipsis-vertical" />
    </span>
    <span
      aria-hidden="true"
      data-slot="table-resize-handle"
      :data-resizing="resizing || null"
      :data-state="menu.open.value ? 'open' : 'closed'"
      :class="LINE_CLASS"
      @pointerdown="menu.onPointerdown"
      @mousedown.stop="(event: MouseEvent) => resizeHandler?.(event)"
      @touchstart.stop="(event: TouchEvent) => resizeHandler?.(event)"
    />
  </button>
  <LazyHandleMenu
    v-if="menu.used.value"
    :menu="menu"
    :items="ITEMS"
    :panel-id="panelId"
    :aria-label="t('tableHeadCell.resize')"
    :test-id="`${testId}__resize-menu`"
    :pixels="width"
    @select="onSelect"
  />
</template>
