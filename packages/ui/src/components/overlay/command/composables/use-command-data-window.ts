import { type ComputedRef, shallowRef } from 'vue'

import type { CommandDataWindow } from '../injection-key'

export interface UseCommandDataWindowReturn {
  ordered: () => boolean
  count: (fallback: ComputedRef<number>) => number
  reveal: (key: string, index: number, length: number) => boolean
  register: (window: CommandDataWindow) => () => void
}

export function useCommandDataWindow(): UseCommandDataWindowReturn {
  const current = shallowRef<CommandDataWindow | null>(null)

  const reveal = (key: string, index: number, length: number): boolean => {
    const window = current.value
    if (!window?.more.value) return false
    if (key === 'End' || (key === 'ArrowUp' && index <= 0)) window.revealAll()
    else if (key === 'ArrowDown' && index === length - 1) window.grow()
    else return false
    return true
  }

  const register = (window: CommandDataWindow): (() => void) => {
    current.value = window
    return () => {
      if (current.value === window) current.value = null
    }
  }

  return {
    ordered: () => current.value !== null,
    count: (fallback) => current.value?.total.value ?? fallback.value,
    reveal,
    register
  }
}
