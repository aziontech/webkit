import { inject } from 'vue'

import type { ItemContext } from '../injection-key'
import { ItemInjectionKey } from '../injection-key'

export function useItemContext(): ItemContext {
  const context = inject(ItemInjectionKey, null)

  if (!context) {
    throw new Error('useItemContext must be used within an Item.')
  }

  return context
}
