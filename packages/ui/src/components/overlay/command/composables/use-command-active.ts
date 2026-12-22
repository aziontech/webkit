import { type ComputedRef, nextTick, readonly, type Ref, ref } from 'vue'

import type { CommandItemValue, CommandRegisteredItem } from '../injection-key'

export interface UseCommandActiveReturn {
  activeValue: Readonly<Ref<CommandItemValue | null>>
  setActive: (value: CommandItemValue | null) => void
  isActive: (value: CommandItemValue) => boolean
  resetActive: () => void
  syncActive: () => void
  onInputKeydown: (event: globalThis.KeyboardEvent) => void
}

const MOVE_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End'])

function nextIndex(key: string, current: number, length: number): number {
  if (key === 'Home') return 0
  if (key === 'End') return length - 1
  const next = current + (key === 'ArrowDown' ? 1 : -1)
  if (next < 0) return length - 1
  return next >= length ? 0 : next
}

export function useCommandActive(
  navigableItems: ComputedRef<CommandRegisteredItem[]>,
  query: Ref<string>,
  popPage: () => boolean,
  reveal: (key: string, index: number, length: number) => boolean = () => false
): UseCommandActiveReturn {
  const activeValue = ref<CommandItemValue | null>(null)
  let picked = false

  const resetActive = () => {
    picked = false
    activeValue.value = navigableItems.value[0]?.value ?? null
  }

  const syncActive = () => {
    const present = navigableItems.value.some((item) => item.value === activeValue.value)
    if (!picked || !present) resetActive()
  }

  const move = (key: string) => {
    const list = navigableItems.value
    if (list.length) {
      const current = list.findIndex((item) => item.value === activeValue.value)
      if (reveal(key, current, list.length)) {
        void nextTick(() => move(key))
        return
      }
      picked = true
      activeValue.value = list[nextIndex(key, current, list.length)].value
    } else if (key === 'ArrowDown' || key === 'ArrowUp') activeValue.value = null
  }

  const goBack = (event: globalThis.KeyboardEvent) => {
    if (event.key === 'Escape' && query.value !== '') query.value = ''
    else if ((event.key === 'Backspace' && query.value !== '') || !popPage()) return
    event.preventDefault()
  }

  const onInputKeydown = (event: globalThis.KeyboardEvent) => {
    if (event.isComposing || event.keyCode === 229) return
    const { key } = event
    if (MOVE_KEYS.has(key)) {
      event.preventDefault()
      move(key)
    } else if (key === 'Backspace' || key === 'Escape') goBack(event)
    else if (key === 'Enter') {
      event.preventDefault()
      navigableItems.value.find((item) => item.value === activeValue.value)?.activate(event)
    }
  }

  return {
    activeValue: readonly(activeValue),
    setActive: (value) => {
      picked = value !== null
      activeValue.value = value
    },
    isActive: (value) => activeValue.value === value,
    resetActive,
    syncActive,
    onInputKeydown
  }
}
