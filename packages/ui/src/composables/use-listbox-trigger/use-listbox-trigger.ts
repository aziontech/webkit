import { type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import type { ListboxFocusIntent } from '../use-listbox-content'
import { passPress } from '../use-shortcuts/lib/pass-press'

export interface UseListboxTriggerOptions {
  open: MaybeRefOrGetter<boolean>
  setOpen: (value: boolean) => void
  /** Blocks every key while disabled or read-only. */
  locked: MaybeRefOrGetter<boolean>
  pendingFocus: Ref<ListboxFocusIntent>
}

export interface UseListboxTriggerReturn {
  onKeydown: (event: globalThis.KeyboardEvent) => void
}

function openIntent(event: globalThis.KeyboardEvent): ListboxFocusIntent | null {
  const key = event.key
  if (key === 'Enter' || key === ' ' || key === 'ArrowDown' || key === 'ArrowUp') return ''
  if (key === 'Home') return 'first'
  if (key === 'End') return 'last'
  if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) return `type:${key}`
  return null
}

export function useListboxTrigger(options: UseListboxTriggerOptions): UseListboxTriggerReturn {
  const onKeydown = (event: globalThis.KeyboardEvent) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      const trigger = event.currentTarget
      passPress(event, trigger instanceof Element ? trigger.parentElement : null)
      return
    }
    if (toValue(options.locked)) return
    if (event.key === 'Escape') {
      if (!toValue(options.open)) return
      event.preventDefault()
      options.setOpen(false)
      return
    }
    if (toValue(options.open)) return
    const intent = openIntent(event)
    if (intent === null) return
    event.preventDefault()
    options.pendingFocus.value = intent
    options.setOpen(true)
  }

  return { onKeydown }
}
