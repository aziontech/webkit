<script setup lang="ts">
  import { computed, onScopeDispose, ref, useAttrs } from 'vue'

  import { eventDirection, logicalArrowKey } from '../../../../composables/use-direction'
  import { useElementListener } from '../../../../composables/use-element-listener'
  import {
    type HandleMenuAction,
    type HandleMenuItem,
    useHandleMenu,
    useHandleMenuTrigger
  } from '../../../../composables/use-handle-menu'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { LazyHandleMenu } from '../../../navigation/dropdown-menu/lib/lazy-handle-menu'
  import { useChartCardContext } from '../composables/use-chart-card-context'

  defineOptions({ name: 'ChartCardResizeHandle', inheritAttrs: false })

  export interface ChartCardResizeHandleProps {
    /** Accessible name of the handle. Empty uses the locale catalog (`Resize card`). */
    ariaLabel?: string
  }

  interface DragOrigin {
    pointerId: number
    x: number
    y: number
    span: number
    height: number
    previousHeight: number | undefined
    columnWidth: number
  }

  withDefaults(defineProps<ChartCardResizeHandleProps>(), {
    ariaLabel: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ chartCard: en.chartCard })
  const ctx = useChartCardContext()
  const handleEl = ref<globalThis.HTMLElement | null>(null)

  const HEIGHT_STEP = 24
  const MENU_HEIGHT_STEP = 48

  let origin: DragOrigin | null = null
  let resizing = false

  const menu = useHandleMenu()
  const menuHeight = ref(0)
  const currentHeight = () => ctx.height.value ?? ctx.measure().height

  const menuItems = computed<HandleMenuItem[]>(() => [
    { value: 'wider', disabled: ctx.span.value >= ctx.maxSpan.value },
    { value: 'narrower', disabled: ctx.span.value <= ctx.minSpan.value },
    { value: 'taller', disabled: menuHeight.value >= ctx.maxHeight.value },
    { value: 'shorter', disabled: menuHeight.value <= ctx.minHeight.value }
  ])

  function onClick(event: globalThis.MouseEvent | globalThis.KeyboardEvent) {
    menuHeight.value = currentHeight()
    menu.onClick(event)
  }

  function onStep(
    event: globalThis.MouseEvent | globalThis.KeyboardEvent,
    action: HandleMenuAction
  ) {
    if (action === 'wider') ctx.setSpan(ctx.span.value + 1)
    else if (action === 'narrower') ctx.setSpan(ctx.span.value - 1)
    else
      ctx.setHeight(currentHeight() + (action === 'taller' ? MENU_HEIGHT_STEP : -MENU_HEIGHT_STEP))
    menuHeight.value = currentHeight()
    ctx.endResize(event)
  }

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'chart-card-resize-handle'
  )

  const valueText = computed(() => {
    const columns = t('chartCard.columns', { span: ctx.span.value, max: ctx.maxSpan.value })
    return ctx.height.value === undefined
      ? columns
      : t('chartCard.columnsAndHeight', { columns, height: String(ctx.height.value) })
  })

  function release() {
    const handle = handleEl.value
    if (origin && handle?.hasPointerCapture(origin.pointerId))
      handle.releasePointerCapture(origin.pointerId)
    origin = null
  }

  function onPointerdown(event: globalThis.PointerEvent) {
    if (event.button !== 0) return
    menu.onPointerdown(event)
    const measure = ctx.measure()
    origin = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      span: ctx.span.value,
      height: measure.height,
      previousHeight: ctx.height.value,
      columnWidth: measure.columnWidth
    }
    try {
      handleEl.value?.setPointerCapture(event.pointerId)
    } catch {}
    event.preventDefault()
  }

  function onPointermove(event: globalThis.PointerEvent) {
    if (!origin || event.pointerId !== origin.pointerId || !menu.dragged.value) return
    if (!resizing) {
      resizing = true
      ctx.startResize(event)
    }
    const dx = (event.clientX - origin.x) * (eventDirection(event) === 'rtl' ? -1 : 1)
    const dy = event.clientY - origin.y
    if (origin.columnWidth > 0) ctx.setSpan(origin.span + Math.round(dx / origin.columnWidth))
    ctx.setHeight(origin.height + dy)
  }

  function onPointerup(event: globalThis.PointerEvent) {
    if (!origin || event.pointerId !== origin.pointerId) return
    release()
    if (resizing) ctx.endResize(event)
    resizing = false
  }

  function onKeydown(event: globalThis.KeyboardEvent) {
    if (event.key === 'Escape' && origin) {
      ctx.setSpan(origin.span)
      ctx.setHeight(origin.previousHeight)
      release()
      resizing = false
      ctx.endResize(event)
      event.preventDefault()
      return
    }
    const key = logicalArrowKey(event.key, eventDirection(event))
    if (key === 'ArrowRight') ctx.setSpan(ctx.span.value + 1)
    else if (key === 'ArrowLeft') ctx.setSpan(ctx.span.value - 1)
    else if (event.key === 'ArrowDown') ctx.setHeight(currentHeight() + HEIGHT_STEP)
    else if (event.key === 'ArrowUp') ctx.setHeight(currentHeight() - HEIGHT_STEP)
    else if (event.key === 'Home') ctx.setSpan(ctx.minSpan.value)
    else if (event.key === 'End') ctx.setSpan(ctx.maxSpan.value)
    else return
    event.preventDefault()
    ctx.endResize(event)
  }

  useElementListener(handleEl, 'keydown', onKeydown)
  useHandleMenuTrigger(handleEl, onClick)

  onScopeDispose(release)

  const ROOT_CLASS =
    "absolute bottom-0 end-0 z-1 flex size-6 before:absolute before:-inset-2 pointer-coarse:before:-inset-5 before:content-[''] " +
    'cursor-nwse-resize rtl:cursor-nesw-resize touch-none items-center justify-center rounded-(--shape-button) text-(--text-muted) transition-colors duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:text-(--text-default) focus-ring ' +
    '@max-3xl/dashboard-grid:hidden'
</script>

<template>
  <div
    v-if="ctx.resizable.value"
    ref="handleEl"
    v-bind="$attrs"
    role="separator"
    tabindex="0"
    :aria-label="ariaLabel || t('chartCard.resize')"
    :aria-valuenow="ctx.span.value"
    :aria-valuemin="ctx.minSpan.value"
    :aria-valuemax="ctx.maxSpan.value"
    :aria-valuetext="valueText"
    :data-testid="testId"
    data-slot="chart-card-resize-handle"
    :class="ROOT_CLASS"
    @pointerdown="onPointerdown"
    @pointermove="onPointermove"
    @pointerup="onPointerup"
    @pointercancel="onPointerup"
  >
    <svg
      viewBox="0 0 10 10"
      aria-hidden="true"
      class="size-2.5"
    >
      <path
        d="M9 3 3 9M9 6 6 9"
        fill="none"
        stroke="currentColor"
        stroke-width="1.25"
        stroke-linecap="round"
      />
    </svg>
    <LazyHandleMenu
      v-if="menu.used.value"
      :menu="menu"
      :items="menuItems"
      :aria-label="ariaLabel || t('chartCard.resize')"
      :value-text="valueText"
      :test-id="`${testId}__menu`"
      @select="onStep"
    />
  </div>
</template>
