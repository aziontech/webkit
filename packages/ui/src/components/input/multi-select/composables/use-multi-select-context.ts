import { inject } from 'vue'

import { type MultiSelectContext, MultiSelectInjectionKey } from '../injection-key'

export function useMultiSelectContext(): MultiSelectContext {
  const ctx = inject(MultiSelectInjectionKey, null)
  if (!ctx) throw new Error('MultiSelect.* sub-components must be used inside <MultiSelect>.')
  return ctx
}
