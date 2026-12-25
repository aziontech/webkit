import { inject } from 'vue'

import { type PanelContext, PanelInjectionKey } from '../injection-key'

export function usePanelContext(): PanelContext {
  const ctx = inject(PanelInjectionKey, null)
  if (!ctx) {
    throw new Error('usePanelContext must be used inside <Panel>.')
  }
  return ctx
}
