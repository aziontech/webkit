import { inject } from 'vue'

import type { TabsContext } from '../injection-key'
import { TabsInjectionKey } from '../injection-key'

export function useTabsContext(): TabsContext {
  const context = inject(TabsInjectionKey, null)

  if (!context) {
    throw new Error('useTabsContext must be used within a Tabs.')
  }

  return context
}
