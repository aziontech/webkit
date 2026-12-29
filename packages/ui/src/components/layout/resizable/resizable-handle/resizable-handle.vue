<script setup lang="ts">
  import { computed, inject, ref, useAttrs } from 'vue'

  import { useDirection } from '../../../../composables/use-direction'
  import { useElementListener } from '../../../../composables/use-element-listener'
  import {
    type HandleMenuItem,
    useHandleMenu,
    useHandleMenuTrigger
  } from '../../../../composables/use-handle-menu'
  import { usePointerDrag } from '../../../../composables/use-pointer-drag'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { LazyHandleMenu } from '../../../navigation/dropdown-menu/lib/lazy-handle-menu'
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
  const MENU_STEP = 2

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

  const movable = () => (props.disabled ? null : target())

  const current = computed(() => {
    void ctx?.revision.value
    return target()?.pane ?? null
  })

  const valueNow = computed(() => (current.value?.collapsed() ? 0 : (current.value?.basis() ?? 0)))
  const valueMin = computed(() => (current.value?.collapsible() ? 0 : (current.value?.min() ?? 0)))
  const valueMax = computed(() => current.value?.max() ?? 0)
  const valueText = computed(() => {
    if (!current.value) return undefined
    if (current.value.collapsed()) return t('resizable.collapsed')
    return t('resizable.pixels', { value: Math.round(valueNow.value) })
  })

  const startResize = (event: globalThis.PointerEvent) => {
    const hit = movable()
    if (!hit) return

    const horizontal = orientation.value === 'horizontal'
    const origin = horizontal ? event.clientX : event.clientY
    const start = hit.pane.measure()

    startDrag(event, {
      captureEl: handleEl.value,
      cursor: horizontal ? 'col-resize' : 'row-resize',
      onMove: (moveEvent) => {
        if (!menu.dragged.value) return
        const physical = (horizontal ? moveEvent.clientX : moveEvent.clientY) - origin
        const delta = horizontal && dir.value === 'rtl' ? -physical : physical
        hit.pane.setBasis(start + delta * hit.sign)
      }
    })
  }

  const menu = useHandleMenu()

  const menuItems = computed<HandleMenuItem[]>(() => {
    const collapsed = current.value?.collapsed() ?? false
    const size = valueNow.value
    const across = orientation.value === 'horizontal'
    return [
      { value: across ? 'wider' : 'taller', disabled: size >= valueMax.value },
      {
        value: across ? 'narrower' : 'shorter',
        disabled: collapsed || size <= (current.value?.min() ?? 0)
      },
      ...(current.value?.collapsible()
        ? [{ value: collapsed ? 'expand' : 'collapse', closes: true } as const]
        : [])
    ]
  })

  const onPointerdown = (event: globalThis.PointerEvent) => {
    menu.onPointerdown(event)
    startResize(event)
  }

  const onClick = (event: globalThis.MouseEvent | globalThis.KeyboardEvent) => {
    if (movable()) menu.onClick(event)
  }

  const step = (action: string) => {
    if (action === 'collapse' || action === 'expand') return toggleCollapse()
    const hit = movable()
    if (hit) nudge((action === 'wider' || action === 'taller' ? MENU_STEP : -MENU_STEP) * hit.sign)
  }

  const nudge = (direction: number) => {
    const hit = movable()
    if (!hit) return
    if (hit.pane.collapsed() && direction * hit.sign < 0) return
    const from = hit.pane.collapsed()
      ? hit.pane.basis()
      : Math.min(hit.pane.basis(), hit.pane.measure())
    hit.pane.setBasis(from + NUDGE_STEP * direction * hit.sign)
  }

  const toExtreme = (edge: 'min' | 'max') => {
    const hit = movable()
    if (!hit) return
    hit.pane.setBasis(hit.pane[edge]())
  }

  const toggleCollapse = () => {
    const hit = movable()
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
  useHandleMenuTrigger(handleEl, onClick)

  const ROOT_CLASS =
    'relative z-10 shrink-0 touch-none bg-(--border-default) outline-none ' +
    'data-[orientation=horizontal]:pointer-coarse:before:-inset-x-5 data-[orientation=vertical]:pointer-coarse:before:-inset-y-5 ' +
    "transition-colors duration-fast-02 ease-productive-entrance before:absolute before:content-[''] hover:bg-(--border-strong) focus-visible:bg-(--accent) focus-ring-offset " +
    'data-[orientation=horizontal]:w-(--spacing-2xs) not-data-[disabled]:data-[orientation=horizontal]:cursor-col-resize data-[orientation=horizontal]:before:inset-y-0 ' +
    'data-[orientation=horizontal]:before:-inset-x-2 data-[orientation=vertical]:h-(--spacing-2xs) not-data-[disabled]:data-[orientation=vertical]:cursor-row-resize ' +
    'data-[orientation=vertical]:before:inset-x-0 data-[orientation=vertical]:before:-inset-y-2 ' +
    'data-[resizing]:bg-(--accent) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-(--border-default) data-[disabled]:opacity-40 ' +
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
    @pointerdown="onPointerdown"
  >
    <LazyHandleMenu
      v-if="menu.used.value"
      :menu="menu"
      :items="menuItems"
      :aria-label="ariaLabel || t('resizable.handle')"
      :value-text="valueText"
      :test-id="`${testId}__menu`"
      @select="(_event, action) => step(action)"
    />
  </div>
</template>
