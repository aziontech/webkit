import { inject } from 'vue'

import { type ToastContext, ToastInjectionKey } from '../injection-key'

export function useToastContext(): ToastContext {
  const ctx = inject(ToastInjectionKey, null)
  if (!ctx) {
    throw new Error('useToastContext must be used inside <Toaster>.')
  }
  return ctx
}
