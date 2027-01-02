import { computed, type ComputedRef, ref } from 'vue'

import {
  type HandleMenuAction,
  type HandleMenuItem,
  useHandleMenu,
  type UseHandleMenuReturn
} from '../../../../composables/use-handle-menu'
import { clamp } from '../lib/trace-model'
import type { TraceRange } from '../types'

export interface UseTraceZoomMenuOptions {
  /** The window shown now. */
  win: () => TraceRange
  /** Length of the run in milliseconds. */
  total: () => number
  /** Smallest window in milliseconds. */
  minSpan: () => number
  /** Shows another window. */
  setWindow: (low: number, high: number) => void
}

export interface UseTraceZoomMenuReturn {
  /** State of the menu a click on the track opens. */
  menu: UseHandleMenuReturn
  /** The steps, disabled where the window cannot go further. */
  items: ComputedRef<HandleMenuItem[]>
  /** Opens the menu; zooming in then centres on the clicked time. */
  openAt: (event: MouseEvent | KeyboardEvent, at: number, focusEl: HTMLElement | null) => void
  /** Zooms or moves the window by one step. */
  step: (action: HandleMenuAction) => void
}

export function useTraceZoomMenu(options: UseTraceZoomMenuOptions): UseTraceZoomMenuReturn {
  const menu = useHandleMenu()
  const anchor = ref<number | null>(null)

  const show = (start: number, span: number): void => {
    const low = clamp(start, 0, Math.max(0, options.total() - span))
    options.setWindow(low, low + span)
  }

  const zoomTo = (span: number, center: number): void => {
    const next = clamp(span, options.minSpan(), options.total())
    show(center - next / 2, next)
  }

  const STEPS: Partial<Record<HandleMenuAction, (low: number, span: number) => void>> = {
    'zoom-in': (low, span) => zoomTo(span / 2, anchor.value ?? low + span / 2),
    'zoom-out': (low, span) => zoomTo(span * 2, low + span / 2),
    earlier: (low, span) => show(low - span / 2, span),
    later: (low, span) => show(low + span / 2, span),
    'reset-zoom': () => options.setWindow(0, options.total())
  }

  return {
    menu,
    items: computed(() => {
      const [low, high] = options.win()
      const whole = low <= 0 && high >= options.total()
      return [
        { value: 'zoom-in', disabled: high - low <= options.minSpan() },
        { value: 'zoom-out', disabled: whole },
        { value: 'earlier', disabled: low <= 0 },
        { value: 'later', disabled: high >= options.total() },
        { value: 'reset-zoom', disabled: whole, closes: true }
      ]
    }),
    openAt: (event, at, focusEl) => {
      anchor.value = at
      menu.onClick(event, focusEl)
    },
    step: (action) => {
      const [low, high] = options.win()
      if (action !== 'zoom-in') anchor.value = null
      STEPS[action]?.(low, high - low)
    }
  }
}
