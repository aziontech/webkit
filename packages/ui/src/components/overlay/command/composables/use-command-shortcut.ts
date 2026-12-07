import { defaultWindow, useEventListener } from '@vueuse/core'
import { computed, type MaybeRefOrGetter, onMounted, onScopeDispose, toValue, watch } from 'vue'

import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
import { matchesShortcut } from '../lib/command-order'
import { claimShortcut } from '../shortcut-registry'

export function useCommandShortcut(shortcut: MaybeRefOrGetter<string>, toggle: () => void): void {
  const { enabled } = useShortcutsEnabled()
  const isMac = computed(
    () =>
      typeof navigator !== 'undefined' &&
      /mac/i.test(navigator.platform || navigator.userAgent || '')
  )

  useEventListener(defaultWindow, 'keydown', (event: globalThis.KeyboardEvent) => {
    if (!enabled.value || !matchesShortcut(toValue(shortcut), event, isMac.value)) return
    event.preventDefault()
    toggle()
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
