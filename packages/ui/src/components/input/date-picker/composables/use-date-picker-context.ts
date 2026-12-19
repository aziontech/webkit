import { inject } from 'vue'

import { type DatePickerContext, DatePickerInjectionKey } from '../injection-key'

export function useDatePickerContext(): DatePickerContext {
  const ctx = inject(DatePickerInjectionKey, null)
  if (!ctx) {
    throw new Error('useDatePickerContext must be used inside <DatePicker>.')
  }
  return ctx
}
