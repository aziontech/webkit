import { inject } from 'vue'

import type { PaginationContext } from '../injection-key'
import { PaginationInjectionKey } from '../injection-key'

export function usePaginationContext(): PaginationContext {
  const context = inject(PaginationInjectionKey, null)

  if (!context) {
    throw new Error('usePaginationContext must be used within a Pagination.')
  }

  return context
}
