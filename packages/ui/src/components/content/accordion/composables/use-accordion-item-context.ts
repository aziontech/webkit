import { inject } from 'vue'

import { type AccordionItemContext, AccordionItemInjectionKey } from '../injection-key'

export function useAccordionItemContext(): AccordionItemContext {
  const context = inject(AccordionItemInjectionKey, null)

  if (!context) {
    throw new Error('useAccordionItemContext must be used within Accordion.Item.')
  }

  return context
}
