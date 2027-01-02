import { inject } from 'vue'

import type { AppHeaderContext } from '../injection-key'
import { AppHeaderInjectionKey } from '../injection-key'

export function useAppHeaderContext(): AppHeaderContext {
  const context = inject(AppHeaderInjectionKey, null)

  if (!context) {
    throw new Error('useAppHeaderContext must be used within an AppHeader.')
  }

  return context
}
