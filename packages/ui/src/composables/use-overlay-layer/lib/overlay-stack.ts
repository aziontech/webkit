import { shallowReactive } from 'vue'

export interface OverlayLayerEntry {
  id: symbol
  element: () => globalThis.HTMLElement | null | undefined
  transient: boolean
  chain: boolean
}

export const stack = shallowReactive<OverlayLayerEntry[]>([])

export const isTransientLayerOpen = (): boolean => stack[stack.length - 1]?.transient ?? false
