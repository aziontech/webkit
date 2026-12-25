import { defaultWindow, useEventListener } from '@vueuse/core'
import { type MaybeRefOrGetter, onMounted, onScopeDispose, toValue, watch } from 'vue'

import { matchesShortcut, parseShortcutKeys } from '../../../../composables/use-shortcuts/lib/keys'
import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
import { claimShortcut } from '../shortcut-registry'

export function useCommandShortcut(shortcut: MaybeRefOrGetter<string>, toggle: () => void): void {
  const { enabled } = useShortcutsEnabled()

  useEventListener(defaultWindow, 'keydown', (event: globalThis.KeyboardEvent) => {
    if (!enabled.value || event.defaultPrevented) return
    if (event.isComposing || event.keyCode === 229) return
    const combination = parseShortcutKeys(toValue(shortcut))
    if (!combination || !matchesShortcut(event, combination)) return
    event.preventDefault()
    if (!event.repeat) toggle()
  })

  let release = () => {}

  onMounted(() => {
    watch(
      () => [toValue(shortcut), enabled.value] as const,
      ([combo, on]) => {
        release()
        release = on ? claimShortcut(combo) : () => {}
      },
      { immediate: true }
    )
  })

  onScopeDispose(() => release())
}
