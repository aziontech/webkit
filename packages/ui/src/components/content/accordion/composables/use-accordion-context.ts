import { inject } from 'vue'

import { type AccordionContext, AccordionInjectionKey } from '../injection-key'

export function useAccordionContext(): AccordionContext {
  const context = inject(AccordionInjectionKey, null)

  if (!context) {
    throw new Error('useAccordionContext must be used within Accordion.')
  }

  return context
}
