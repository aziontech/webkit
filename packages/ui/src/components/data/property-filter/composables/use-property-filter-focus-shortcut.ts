import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue, useAttrs } from 'vue'

import { useShortcuts } from '../../../../composables/use-shortcuts'
import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
import type { Translate } from '../lib/suggestion'

export interface UsePropertyFilterFocusShortcutOptions {
  fieldEl: Ref<HTMLElement | null>
  disabled: MaybeRefOrGetter<boolean>
  t: Translate
}

export interface UsePropertyFilterFocusShortcutReturn {
  keys: ComputedRef<string | undefined>
}

export function usePropertyFilterFocusShortcut(
  options: UsePropertyFilterFocusShortcutOptions
): UsePropertyFilterFocusShortcutReturn {
  const attrs = useAttrs()
  const field = () => options.fieldEl.value
  useShortcuts({
    keys: '/',
    label: () => options.t('propertyFilter.focusShortcut'),
    element: field,
    when: () => !toValue(options.disabled),
    handler: () => field()?.querySelector('input')?.focus()
  })
  const { enabled } = useShortcutsEnabled()
  const keys = computed<string | undefined>(() => {
    if (!enabled.value || toValue(options.disabled)) return undefined
    const own = attrs['aria-keyshortcuts']
    return typeof own === 'string' && own ? `/ ${own}` : '/'
  })
  return { keys }
}
