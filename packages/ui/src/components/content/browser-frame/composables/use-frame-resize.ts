import { computed, type ComputedRef, readonly, type Ref, ref } from 'vue'

import { eventDirection, logicalArrowKey } from '../../../../composables/use-direction'
import { useElementListener } from '../../../../composables/use-element-listener'
import {
  type HandleMenuAction,
  type HandleMenuItem,
  useHandleMenu,
  type UseHandleMenuReturn,
  useHandleMenuTrigger
} from '../../../../composables/use-handle-menu'

export type FrameResizeAxis = 'width' | 'height' | 'both'

const STEP = 100

const DELTAS: Partial<Record<HandleMenuAction, ['width' | 'height', number]>> = {
  wider: ['width', STEP],
  narrower: ['width', -STEP],
  taller: ['height', STEP],
  shorter: ['height', -STEP]
}

export interface FrameResizeOptions {
  width: Ref<number | undefined>
  height: Ref<number>
  container: ComputedRef<number>
  displayedWidth: ComputedRef<number>
  scale: ComputedRef<number>
  widthNow: ComputedRef<number>
  heightNow: ComputedRef<number>
  limits: { minWidth: number; maxWidth: number; minHeight: number; maxHeight: number }
  widthHandleEl: Ref<HTMLElement | null>
  heightHandleEl: Ref<HTMLElement | null>
}

export interface UseFrameResizeReturn {
  resizing: ComputedRef<boolean>
  widthValueNow: ComputedRef<number>
  heightValueNow: ComputedRef<number>
  startResize: (event: PointerEvent, axis: FrameResizeAxis) => void
  moveResize: (event: PointerEvent) => void
  stopResize: () => void
  menu: UseHandleMenuReturn
  menuAxis: Readonly<Ref<FrameResizeAxis>>
  menuItems: ComputedRef<HandleMenuItem[]>
  openMenu: (event: MouseEvent | KeyboardEvent, axis: FrameResizeAxis) => void
  step: (action: HandleMenuAction) => void
}

const clamp = (value: number, lower: number, upper: number): number =>
  Math.min(Math.max(value, lower), Math.max(lower, upper))

const useFrameKeys = (
  o: FrameResizeOptions,
  setWidth: (next: number) => void,
  setHeight: (next: number) => void,
  now: { width: ComputedRef<number>; height: ComputedRef<number> }
): void => {
  const onKeydown = (
    event: KeyboardEvent,
    targets: Record<string, number>,
    set: (next: number) => void
  ): void => {
    const next = targets[logicalArrowKey(event.key, eventDirection(event))]
    if (next === undefined) return
    event.preventDefault()
    set(next)
  }
  useElementListener(o.widthHandleEl, 'keydown', (event: KeyboardEvent) => {
    const step = event.shiftKey ? 100 : 10
    const targets = {
      ArrowLeft: now.width.value - step,
      ArrowRight: now.width.value + step,
      Home: o.limits.minWidth,
      End: o.limits.maxWidth
    }
    onKeydown(event, targets, setWidth)
  })
  useElementListener(o.heightHandleEl, 'keydown', (event: KeyboardEvent) => {
    const step = event.shiftKey ? 100 : 10
    const targets = {
      ArrowUp: now.height.value - step,
      ArrowDown: now.height.value + step,
      Home: o.limits.minHeight,
      End: o.limits.maxHeight
    }
    onKeydown(event, targets, setHeight)
  })
}

const useFrameMenu = (
  o: FrameResizeOptions,
  setWidth: (next: number) => void,
  setHeight: (next: number) => void,
  now: { width: ComputedRef<number>; height: ComputedRef<number> }
): Pick<UseFrameResizeReturn, 'menu' | 'menuAxis' | 'menuItems' | 'openMenu' | 'step'> => {
  const { limits } = o
  const menu = useHandleMenu()
  const menuAxis = ref<FrameResizeAxis>('both')
  const openMenu = (event: MouseEvent | KeyboardEvent, next: FrameResizeAxis): void => {
    menuAxis.value = next
    menu.onClick(event, next === 'both' ? o.widthHandleEl.value : null)
  }
  useHandleMenuTrigger(o.widthHandleEl, (event) => openMenu(event, 'width'))
  useHandleMenuTrigger(o.heightHandleEl, (event) => openMenu(event, 'height'))
  return {
    menu,
    menuAxis: readonly(menuAxis),
    menuItems: computed(() => {
      const across: HandleMenuItem[] = [
        { value: 'wider', disabled: now.width.value >= limits.maxWidth },
        { value: 'narrower', disabled: now.width.value <= limits.minWidth },
        { value: 'fit', disabled: o.width.value === undefined }
      ]
      const down: HandleMenuItem[] = [
        { value: 'taller', disabled: now.height.value >= limits.maxHeight },
        { value: 'shorter', disabled: now.height.value <= limits.minHeight }
      ]
      if (menuAxis.value === 'width') return across
      return menuAxis.value === 'height' ? down : [...across, ...down]
    }),
    openMenu,
    step: (action) => {
      if (action === 'fit') o.width.value = undefined
      const [side, delta] = DELTAS[action] ?? []
      if (side === 'width') setWidth(now.width.value + (delta ?? 0))
      if (side === 'height') setHeight(now.height.value + (delta ?? 0))
    }
  }
}

export function useFrameResize(o: FrameResizeOptions): UseFrameResizeReturn {
  const { limits, width, height } = o
  const axis = ref<FrameResizeAxis | null>(null)
  let origin = { x: 0, y: 0, width: 0, height: 0 }

  const widthValueNow = computed(() => clamp(o.widthNow.value, limits.minWidth, limits.maxWidth))
  const heightValueNow = computed(() =>
    clamp(o.heightNow.value, limits.minHeight, limits.maxHeight)
  )
  const setWidth = (next: number, upper = limits.maxWidth): void => {
    width.value = clamp(Math.round(next), limits.minWidth, upper)
  }
  const setHeight = (next: number): void => {
    height.value = clamp(Math.round(next), limits.minHeight, limits.maxHeight)
  }

  const now = { width: widthValueNow, height: heightValueNow }
  useFrameKeys(o, setWidth, setHeight, now)
  const frameMenu = useFrameMenu(o, setWidth, setHeight, now)
  const { menu } = frameMenu

  const startResize = (event: PointerEvent, next: FrameResizeAxis): void => {
    if (event.button !== 0) return
    menu.onPointerdown(event)
    try {
      ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    } catch {}
    origin = {
      x: event.clientX,
      y: event.clientY,
      width: o.displayedWidth.value,
      height: height.value
    }
    axis.value = next
    event.preventDefault()
  }

  const moveResize = (event: PointerEvent): void => {
    if (axis.value === null || !menu.dragged.value) return
    if (axis.value !== 'height') {
      const upper = o.container.value > 0 ? Math.min(o.container.value, limits.maxWidth) : undefined
      const sign = eventDirection(event) === 'rtl' ? -2 : 2
      setWidth(origin.width + (event.clientX - origin.x) * sign, upper)
    }
    if (axis.value !== 'width')
      setHeight(origin.height + (event.clientY - origin.y) / o.scale.value)
  }

  return {
    resizing: computed(() => axis.value !== null),
    widthValueNow,
    heightValueNow,
    startResize,
    moveResize,
    stopResize: () => {
      axis.value = null
    },
    ...frameMenu
  }
}
