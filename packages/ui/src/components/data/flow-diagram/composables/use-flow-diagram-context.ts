import { inject } from 'vue'

import type { FlowDiagramContext } from '../injection-key'
import { FlowDiagramInjectionKey } from '../injection-key'

export function useFlowDiagramContext(): FlowDiagramContext {
  const context = inject(FlowDiagramInjectionKey, null)

  if (!context) {
    throw new Error('useFlowDiagramContext must be used within a FlowDiagram.')
  }

  return context
}
