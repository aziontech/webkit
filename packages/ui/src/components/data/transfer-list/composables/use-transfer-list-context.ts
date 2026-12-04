import { inject } from 'vue'

import { type TransferListContext, TransferListInjectionKey } from '../injection-key'

export function useTransferListContext(): TransferListContext {
  const ctx = inject(TransferListInjectionKey, null)
  if (!ctx) throw new Error('useTransferListContext must be used within <TransferList>.')
  return ctx
}
