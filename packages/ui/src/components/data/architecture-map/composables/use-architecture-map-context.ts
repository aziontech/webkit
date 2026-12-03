import { inject } from 'vue'

import type { ArchitectureMapContext } from '../injection-key'
import { ArchitectureMapInjectionKey } from '../injection-key'

export function useArchitectureMapContext(): ArchitectureMapContext {
  const context = inject(ArchitectureMapInjectionKey, null)

  if (!context) {
    throw new Error('useArchitectureMapContext must be used within an ArchitectureMap.')
  }

  return context
}
