import { computed, nextTick, readonly, type Ref, ref, watch } from 'vue'

import { createTypeahead } from '../../../../composables/use-listbox-content/lib/option-focus'
import type { TransferListContext, TransferListSide } from '../injection-key'

export interface UseTransferListSideReturn {
  activeIndex: Readonly<Ref<number>>
  tabindexFor: (index: number) => number
  onFocus: (index: number) => void
  onKeydown: (index: number, event: globalThis.KeyboardEvent) => void
}

/** The option index a navigation key moves to, or undefined when the key does not navigate. */
function stepTo(key: string, index: number, last: number): number | undefined {
  if (key === 'ArrowDown') return Math.min(last, index + 1)
  if (key === 'ArrowUp') return Math.max(0, index - 1)
  if (key === 'Home') return 0
  if (key === 'End') return last
  return undefined
}

export function useTransferListSide(
  side: TransferListSide,
  ctx: TransferListContext,
  list: Ref<HTMLElement | null>
): UseTransferListSideReturn {
  const activeIndex = ref<number>(0)
  const total = computed<number>(() => ctx.items(side).length)

  watch(total, (count) => {
    if (activeIndex.value > count - 1) activeIndex.value = Math.max(0, count - 1)
  })

  const focusOption = async (index: number): Promise<void> => {
    activeIndex.value = index
    await nextTick()
    list.value
      ?.querySelector<HTMLElement>(`[role="option"][data-index="${index}"]:not([data-leaving])`)
      ?.focus()
  }

  const typeahead = createTypeahead(list, ref(null), 'input, textarea')
  const isPrintable = (event: globalThis.KeyboardEvent): boolean =>
    event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey

  const tabindexFor = (index: number): number =>
    !ctx.disabled.value && index === activeIndex.value ? 0 : -1

  const onFocus = (index: number): void => {
    activeIndex.value = index
  }

  const onKeydown = (index: number, event: globalThis.KeyboardEvent): void => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault()
      ctx.toggleSelection(side, index)
      return
    }
    const next = stepTo(event.key, index, total.value - 1)
    if (next === undefined) {
      if (isPrintable(event) && typeahead(event.key)) event.preventDefault()
      return
    }
    event.preventDefault()
    if (next < 0) return
    if (event.shiftKey && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      ctx.setSelected(side, index, true)
      ctx.setSelected(side, next, true)
    }
    void focusOption(next)
  }

  return { activeIndex: readonly(activeIndex), tabindexFor, onFocus, onKeydown }
}
