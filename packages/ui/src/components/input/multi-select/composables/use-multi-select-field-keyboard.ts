import { nextTick } from 'vue'

import type { MultiSelectContext } from '../injection-key'

export interface UseMultiSelectFieldKeyboardReturn {
  onInputKeydown: (event: KeyboardEvent) => void
}

export function useMultiSelectFieldKeyboard(
  ctx: MultiSelectContext
): UseMultiSelectFieldKeyboardReturn {
  const onArrow = (event: KeyboardEvent) => {
    event.preventDefault()
    const edge = event.key === 'ArrowDown' ? 'Home' : 'End'
    const wasOpen = ctx.open.value
    ctx.setOpen(true)
    if (wasOpen) ctx.navigate.value?.(edge)
    else void nextTick(() => nextTick(() => ctx.navigate.value?.(edge)))
  }

  const onEnter = (event: KeyboardEvent) => {
    event.preventDefault()
    if (ctx.showCreate.value) ctx.create(event)
    else ctx.setOpen(true)
  }

  const onEscape = (event: KeyboardEvent) => {
    if (ctx.open.value) {
      event.preventDefault()
      ctx.setOpen(false)
    } else if (ctx.query.value) {
      event.preventDefault()
      ctx.setQuery('')
    }
  }

  const onTab = (event: KeyboardEvent) => {
    if (!event.shiftKey && ctx.enterPanel.value?.()) event.preventDefault()
    else if (ctx.open.value) ctx.setOpen(false)
  }

  const onBackspace = () => {
    const last = (ctx.modelValue.value ?? []).at(-1)
    if (!ctx.query.value && last !== undefined) ctx.toggleValue(last)
  }

  const handlers: Record<string, ((event: KeyboardEvent) => void) | undefined> = {
    ArrowDown: onArrow,
    ArrowUp: onArrow,
    Enter: onEnter,
    Escape: onEscape,
    Tab: onTab,
    Backspace: onBackspace
  }

  const onInputKeydown = (event: KeyboardEvent) => {
    if (ctx.locked() || event.isComposing || event.keyCode === 229) return
    handlers[event.key]?.(event)
  }

  return { onInputKeydown }
}
