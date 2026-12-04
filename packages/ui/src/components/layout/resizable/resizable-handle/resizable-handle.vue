<script setup lang="ts">
  import { computed, inject, ref, useAttrs } from 'vue'

  import { useDirection } from '../../../../composables/use-direction'
  import { useElementListener } from '../../../../composables/use-element-listener'
  import { usePointerDrag } from '../../../../composables/use-pointer-drag'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { ResizableInjectionKey, type ResizablePaneApi } from '../injection-key'

  defineOptions({ name: 'ResizableHandle', inheritAttrs: false })

  export interface ResizableHandleProps {
    /** Accessible name of the separator; name the edge it moves. Empty uses the locale catalog (`Resize panel`). */
    ariaLabel?: string
    /** Disables the drag and the keyboard nudge, and removes the separator from the tab order. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ResizableHandleProps>(), {
    ariaLabel: '',
    disabled: false
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ resizable: en.resizable })
  const ctx = inject(ResizableInjectionKey, null)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'resizable-handle'
  )

  const orientation = computed(() => ctx?.orientation.value ?? 'horizontal')

  const ariaOrientation = computed(() =>
    orientation.value === 'horizontal' ? 'vertical' : 'horizontal'
  )

  const NUDGE_STEP = 24

  const handleEl = ref<globalThis.HTMLElement | null>(null)
  const { dragging: resizing, startDrag } = usePointerDrag()
  const dir = useDirection(handleEl)

  const target = (): { pane: ResizablePaneApi; sign: 1 | -1 } | null => {
    const el = handleEl.value
    if (!el || !ctx) return null
    const before = ctx.paneFor(el.previousElementSibling)
    if (before && !before.flexible()) return { pane: before, sign: 1 }
    const after = ctx.paneFor(el.nextElementSibling)
    if (after && !after.flexible()) return { pane: after, sign: -1 }
    return null
  }

  const current = computed(() => {
    const el = handleEl.value
    if (!el || !ctx) return null
    void ctx.revision.value
    const before = ctx.paneFor(el.previousElementSibling)
    if (before && !before.flexible()) return before
    const after = ctx.paneFor(el.nextElementSibling)
    if (after && !after.flexible()) return after
    return null
  })

  // A collapsed pane sits at 0, inside a collapsible pane's range (A7-R3-10).
  const valueNow = computed(() => (current.value?.collapsed() ? 0 : (current.value?.basis() ?? 0)))
  const valueMin = computed(() => (current.value?.collapsible() ? 0 : (current.value?.min() ?? 0)))
  const valueMax = computed(() => current.value?.max() ?? 0)
  // The value with its unit, so a screen reader says "320 pixels", not a bare number (A7-R3-10).
  const valueText = computed(() => {
    if (!current.value) return undefined
    if (current.value.collapsed()) return t('resizable.collapsed')
    return t('resizable.pixels', { value: Math.round(valueNow.value) })
  })

  const startResize = (event: globalThis.PointerEvent) => {
    if (props.disabled) return
    const hit = target()
    if (!hit) return

    const horizontal = orientation.value === 'horizontal'
    const origin = horizontal ? event.clientX : event.clientY
    const start = hit.pane.measure()

    startDrag(event, {
      captureEl: handleEl.value,
      cursor: horizontal ? 'col-resize' : 'row-resize',
      onMove: (moveEvent) => {
        const physical = (horizontal ? moveEvent.clientX : moveEvent.clientY) - origin
        const delta = horizontal && dir.value === 'rtl' ? -physical : physical
        hit.pane.setBasis(start + delta * hit.sign)
      }
    })
  }

  const nudge = (direction: number) => {
    if (props.disabled) return
    const hit = target()
    if (!hit) return
    // Start from the rendered length, as a drag does: a squeezed pane moves at the first press (A7-R3-12).
    const from = hit.pane.collapsed()
      ? hit.pane.basis()
      : Math.min(hit.pane.basis(), hit.pane.measure())
    hit.pane.setBasis(from + NUDGE_STEP * direction * hit.sign)
  }

  const toExtreme = (edge: 'min' | 'max') => {
    if (props.disabled) return
    const hit = target()
    if (!hit) return
    hit.pane.setBasis(edge === 'min' ? hit.pane.min() : hit.pane.max())
  }

  const toggleCollapse = () => {
    if (props.disabled) return
    const hit = target()
    if (!hit || !hit.pane.collapsible()) return
    hit.pane.setBasis(hit.pane.collapsed() ? hit.pane.min() : 0)
  }

  const LARGE_STEP = 10

  const ARROW_STEPS: Partial<Record<string, ['horizontal' | 'vertical', number]>> = {
    ArrowLeft: ['horizontal', -1],
    ArrowRight: ['horizontal', 1],
    ArrowUp: ['vertical', -1],
    ArrowDown: ['vertical', 1]
  }

  const onKeydown = (event: globalThis.KeyboardEvent) => {
    const arrow = ARROW_STEPS[event.key]
    if (arrow) {
      const [axis, step] = arrow
      const size = event.shiftKey ? step * LARGE_STEP : step
      if (axis === orientation.value)
        nudge(axis === 'horizontal' && dir.value === 'rtl' ? -size : size)
    } else if (event.key === 'Home') toExtreme('min')
    else if (event.key === 'End') toExtreme('max')
    else if (event.key === 'Enter') toggleCollapse()
    else return
    event.preventDefault()
  }

  useElementListener(handleEl, 'keydown', onKeydown)

  const ROOT_CLASS =
    'relative z-10 shrink-0 touch-none bg-(--border-default) outline-none ' +
    'data-[orientation=horizontal]:pointer-coarse:before:-inset-x-4.5 data-[orientation=vertical]:pointer-coarse:before:-inset-y-4.5 ' +
    "transition-colors duration-fast-02 ease-productive-entrance before:absolute before:content-[''] hover:bg-(--border-strong) focus-visible:bg-(--accent) focus-visible:ring-2 " +
    'focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas) ' +
    'data-[orientation=horizontal]:w-(--spacing-2xs) data-[orientation=horizontal]:cursor-col-resize data-[orientation=horizontal]:before:inset-y-0 ' +
    'data-[orientation=horizontal]:before:-inset-x-2 data-[orientation=vertical]:h-(--spacing-2xs) data-[orientation=vertical]:cursor-row-resize ' +
    'data-[orientation=vertical]:before:inset-x-0 data-[orientation=vertical]:before:-inset-y-2 ' +
    'data-[resizing]:bg-(--accent) ' +
    'data-[disabled]:pointer-events-none data-[disabled]:cursor-default data-[disabled]:opacity-40 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <div
    ref="handleEl"
    data-slot="resizable-handle"
    v-bind="$attrs"
    role="separator"
    :tabindex="disabled ? undefined : 0"
    :aria-label="ariaLabel || t('resizable.handle')"
    :aria-orientation="ariaOrientation"
    :aria-controls="current?.id()"
    :aria-valuenow="valueNow"
    :aria-valuemin="valueMin"
    :aria-valuemax="valueMax"
    :aria-valuetext="valueText"
    :aria-disabled="disabled || undefined"
    :data-testid="testId"
    :data-orientation="orientation"
    :data-resizing="resizing || null"
    :data-disabled="disabled || null"
    :class="ROOT_CLASS"
    @pointerdown="startResize"
  />
</template>
