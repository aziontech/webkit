import { inject } from 'vue'

import { type ResizableContext, ResizableInjectionKey } from '../injection-key'

export function useResizableContext(): ResizableContext {
  const context = inject(ResizableInjectionKey, null)
  if (!context) throw new Error('useResizableContext must be used within <Resizable>.')
  return context
}
