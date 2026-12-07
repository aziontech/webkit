import { inject } from 'vue'

import type { TableContext } from '../injection-key'
import { TableInjectionKey } from '../injection-key'

export function useTableContext(): TableContext {
  const context = inject(TableInjectionKey, null)

  if (!context) {
    throw new Error('useTableContext must be used within a Table.')
  }

  return context
}
