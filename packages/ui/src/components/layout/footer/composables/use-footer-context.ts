import { inject } from 'vue'

import type { FooterContext } from '../injection-key'
import { FooterInjectionKey } from '../injection-key'

export function useFooterContext(): FooterContext {
  const context = inject(FooterInjectionKey, null)

  if (!context) {
    throw new Error('useFooterContext must be used within a Footer.')
  }

  return context
}
