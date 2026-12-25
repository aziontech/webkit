import { inject } from 'vue'

import { type DashboardGridContext, DashboardGridInjectionKey } from '../injection-key'

export function useDashboardGridContext(): DashboardGridContext {
  const context = inject(DashboardGridInjectionKey, null)
  if (!context) throw new Error('useDashboardGridContext must be used within <DashboardGrid>.')
  return context
}
