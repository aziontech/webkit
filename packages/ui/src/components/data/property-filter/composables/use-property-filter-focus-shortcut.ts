import { type MaybeRefOrGetter, toValue } from 'vue'

import { useShortcuts } from '../../../../composables/use-shortcuts'
import type { Translate } from '../lib/suggestion'

export interface UsePropertyFilterFocusShortcutOptions {
  field: () => HTMLElement | null
  disabled: MaybeRefOrGetter<boolean>
  t: Translate
}

export function usePropertyFilterFocusShortcut(
  options: UsePropertyFilterFocusShortcutOptions
): void {
  useShortcuts({
    keys: '/',
    label: () => options.t('propertyFilter.focusShortcut'),
    element: options.field,
    when: () => !toValue(options.disabled),
    handler: () => options.field()?.querySelector('input')?.focus()
  })
}
