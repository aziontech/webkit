import { inject } from 'vue'

import { type SelectContext, SelectInjectionKey } from '../injection-key'

export function useSelectContext(): SelectContext {
  const ctx = inject(SelectInjectionKey, null)
  if (!ctx) throw new Error('Select.* sub-components must be used inside <Select>.')
  return ctx
}
