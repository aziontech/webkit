import { inject } from 'vue'

import { type FieldContext, FieldInjectionKey } from '../injection-key'

export function useFieldContext(): FieldContext {
  const ctx = inject(FieldInjectionKey, null)
  if (!ctx) {
    throw new Error('useFieldContext must be used inside <Field>.')
  }
  return ctx
}
