import { inject } from 'vue'

import { type RadioGroupContext, RadioGroupInjectionKey } from '../injection-key'

export function useRadioGroupContext(): RadioGroupContext {
  const ctx = inject(RadioGroupInjectionKey, null)
  if (!ctx) {
    throw new Error('useRadioGroupContext must be used inside <RadioGroup>.')
  }
  return ctx
}
