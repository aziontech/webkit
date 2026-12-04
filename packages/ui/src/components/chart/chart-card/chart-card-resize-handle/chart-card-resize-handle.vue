<script setup lang="ts">
  import { computed, onScopeDispose, ref, useAttrs } from 'vue'

  import { eventDirection, logicalArrowKey } from '../../../../composables/use-direction'
  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { useChartCardContext } from '../composables/use-chart-card-context'

  defineOptions({ name: 'ChartCardResizeHandle', inheritAttrs: false })

  export interface ChartCardResizeHandleProps {
    /** Accessible name of the handle. Empty uses the locale catalog (`Resize card`). */
    ariaLabel?: string
  }

  withDefaults(defineProps<ChartCardResizeHandleProps>(), {
    ariaLabel: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ chartCard: en.chartCard })
  const ctx = useChartCardContext()
  const handleEl = ref<globalThis.HTMLElement | null>(null)

  const HEIGHT_STEP = 24

  interface DragOrigin {
    pointerId: number
    x: number
    y: number
    span: number
    height: number
    previousHeight: number | undefined
    columnWidth: number
  }

  let origin: DragOrigin | null = null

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
    ctx.startResize(event)
  }

  function onPointermove(event: globalThis.PointerEvent) {
    if (!origin || event.pointerId !== origin.pointerId) return
    const dx = (event.clientX - origin.x) * (eventDirection(event) === 'rtl' ? -1 : 1)
    const dy = event.clientY - origin.y
    if (origin.columnWidth > 0) ctx.setSpan(origin.span + Math.round(dx / origin.columnWidth))
    ctx.setHeight(origin.height + dy)
  }

  function onPointerup(event: globalThis.PointerEvent) {
    if (!origin || event.pointerId !== origin.pointerId) return
    release()
    ctx.endResize(event)
  }

  function onKeydown(event: globalThis.KeyboardEvent) {
    if (event.key === 'Escape' && origin) {
      ctx.setSpan(origin.span)
      ctx.setHeight(origin.previousHeight)
      release()
      ctx.endResize(event)
      event.preventDefault()
      return
    }
    const current = () => ctx.height.value ?? ctx.measure().height
    const key = logicalArrowKey(event.key, eventDirection(event))
    if (key === 'ArrowRight') ctx.setSpan(ctx.span.value + 1)
    else if (key === 'ArrowLeft') ctx.setSpan(ctx.span.value - 1)
    else if (event.key === 'ArrowDown') ctx.setHeight(current() + HEIGHT_STEP)
    else if (event.key === 'ArrowUp') ctx.setHeight(current() - HEIGHT_STEP)
    else if (event.key === 'Home') ctx.setSpan(ctx.minSpan.value)
    else if (event.key === 'End') ctx.setSpan(ctx.maxSpan.value)
    else return
    event.preventDefault()
    ctx.endResize(event)
  }

  useElementListener(handleEl, 'keydown', onKeydown)

  onScopeDispose(release)

  const ROOT_CLASS =
    "absolute bottom-0 end-0 z-1 flex size-6 before:absolute before:-inset-2 pointer-coarse:before:-inset-2.5 before:content-[''] " +
    'cursor-nwse-resize rtl:cursor-nesw-resize touch-none items-center justify-center rounded-(--shape-button) text-(--text-muted) transition-colors duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:text-(--text-default) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color) ' +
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
  </div>
</template>
