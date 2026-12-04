import { inject } from 'vue'

import type { SidebarContext } from '../injection-key'
import { SidebarInjectionKey } from '../injection-key'

export function useSidebarContext(): SidebarContext {
  const context = inject(SidebarInjectionKey, null)

  if (!context) {
    throw new Error('useSidebarContext must be used within a Sidebar.')
  }

  return context
}
