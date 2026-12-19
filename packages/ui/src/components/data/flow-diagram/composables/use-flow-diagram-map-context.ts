import { inject } from 'vue'

import type { FlowDiagramMapContext } from '../injection-key'
import { FlowDiagramMapInjectionKey } from '../injection-key'

export function useFlowDiagramMapContext(): FlowDiagramMapContext {
  const context = inject(FlowDiagramMapInjectionKey, null)

  if (!context) {
    throw new Error('useFlowDiagramMapContext must be used within a FlowDiagram.')
  }

  return context
}
