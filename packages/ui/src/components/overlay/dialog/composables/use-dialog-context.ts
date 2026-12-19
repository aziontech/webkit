import { inject } from 'vue'

import { type DialogContext, DialogInjectionKey } from '../injection-key'

export function useDialogContext(): DialogContext {
  const ctx = inject(DialogInjectionKey, null)
  if (!ctx) {
    throw new Error('useDialogContext must be used inside <Dialog>.')
  }
  return ctx
}
