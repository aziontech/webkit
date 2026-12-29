import { onScopeDispose, readonly, type Ref, ref, shallowRef } from 'vue'

import { useElementListener, type UseElementListenerTarget } from '../use-element-listener'

const CLICK_SLOP = 4

/** One step a drag handle offers by click; the menu holds its label and its icon. */
export type HandleMenuAction =
  | 'wider'
  | 'narrower'
  | 'taller'
  | 'shorter'
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'earlier'
  | 'later'
  | 'zoom-in'
  | 'zoom-out'
  | 'reset-zoom'
  | 'fit'
  | 'collapse'
  | 'expand'

export interface HandleMenuItem {
  /** The step the row asks for. */
  value: HandleMenuAction
  /** The step cannot go further, or does not apply now. */
  disabled?: boolean
  /** Closes the menu when picked; a row without it leaves the menu open for the next click. */
  closes?: boolean
}

export interface UseHandleMenuReturn {
  /** True from the first click on, so the menu is only loaded when somebody opens it. */
  used: Readonly<Ref<boolean>>
  /** Whether the menu is open. */
  open: Readonly<Ref<boolean>>
  /** Whether the running press, or the last one, moved far enough to be a drag. */
  dragged: Readonly<Ref<boolean>>
  /** Where the menu opened, in viewport pixels. */
  point: Readonly<Ref<{ x: number; y: number }>>
  /** The element that was clicked. */
  handleEl: Readonly<Ref<HTMLElement | null>>
  /** The element that takes focus back when the menu closes. */
  focusEl: Readonly<Ref<HTMLElement | null>>
  /** Starts telling a click from a drag; bind it beside the drag's own handler. */
  onPointerdown: (event: PointerEvent) => void
  /** Opens the menu at the pointer, or at the handle for a key, or closes it; does nothing after a drag. */
  onClick: (event: MouseEvent | KeyboardEvent, focusEl?: HTMLElement | null) => void
  /** Opens or closes the menu where it last opened. */
  setOpen: (value: boolean) => void
}

const pointOf = (
  event: MouseEvent | KeyboardEvent,
  handle: HTMLElement
): { x: number; y: number } => {
  if (event instanceof MouseEvent && (event.detail > 0 || event.clientX > 0 || event.clientY > 0))
    return { x: event.clientX, y: event.clientY }
  const box = handle.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

const usePress = (
  onDrag: () => void
): Pick<UseHandleMenuReturn, 'dragged' | 'onPointerdown'> & {
  forget: () => void
} => {
  const dragged = ref(false)
  let stopTracking: (() => void) | null = null

  const onPointerdown = (event: PointerEvent): void => {
    if (event.button !== 0) return
    stopTracking?.()
    dragged.value = false
    const { pointerId, clientX, clientY } = event
    const onMove = (next: PointerEvent): void => {
      if (dragged.value || next.pointerId !== pointerId) return
      if (Math.hypot(next.clientX - clientX, next.clientY - clientY) < CLICK_SLOP) return
      dragged.value = true
      onDrag()
    }
    const onEnd = (next: PointerEvent): void => {
      if (next.pointerId === pointerId) stopTracking?.()
    }
    stopTracking = () => {
      globalThis.removeEventListener('pointermove', onMove, true)
      globalThis.removeEventListener('pointerup', onEnd, true)
      globalThis.removeEventListener('pointercancel', onEnd, true)
      stopTracking = null
    }
    globalThis.addEventListener('pointermove', onMove, true)
    globalThis.addEventListener('pointerup', onEnd, true)
    globalThis.addEventListener('pointercancel', onEnd, true)
  }

  onScopeDispose(() => stopTracking?.())

  return {
    dragged: readonly(dragged),
    onPointerdown,
    forget: () => {
      dragged.value = false
    }
  }
}

export function useHandleMenu(): UseHandleMenuReturn {
  const used = ref(false)
  const open = ref(false)
  const point = ref({ x: 0, y: 0 })
  const handleEl = shallowRef<HTMLElement | null>(null)
  const focusEl = shallowRef<HTMLElement | null>(null)
  const { dragged, onPointerdown, forget } = usePress(() => {
    open.value = false
  })

  const onClick = (event: MouseEvent | KeyboardEvent, focus?: HTMLElement | null): void => {
    if (event instanceof KeyboardEvent) {
      event.preventDefault()
      event.stopPropagation()
      if (event.repeat) return
    }
    const wasDrag = dragged.value && event.detail > 0
    forget()
    if (wasDrag || !(event.currentTarget instanceof HTMLElement)) return
    if (open.value && handleEl.value === event.currentTarget) {
      open.value = false
      focusEl.value?.focus({ preventScroll: true })
      return
    }
    handleEl.value = event.currentTarget
    focusEl.value = focus ?? event.currentTarget
    point.value = pointOf(event, event.currentTarget)
    used.value = true
    open.value = true
  }

  return {
    used: readonly(used),
    open: readonly(open),
    dragged,
    point: readonly(point),
    handleEl,
    focusEl,
    onPointerdown,
    onClick,
    setOpen: (value) => {
      open.value = value
    }
  }
}

export function useHandleMenuTrigger(
  target: UseElementListenerTarget,
  open: (event: MouseEvent | KeyboardEvent) => void
): void {
  useElementListener(target, 'click', open)
  useElementListener(target, 'keydown', (event) => {
    if (event.key === ' ') open(event)
  })
}
