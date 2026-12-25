import AccordionRoot from './accordion.vue'
import AccordionContent from './accordion-content/accordion-content.vue'
import AccordionItem from './accordion-item/accordion-item.vue'
import AccordionTrigger from './accordion-trigger/accordion-trigger.vue'

type CompoundAccordion = typeof AccordionRoot & {
  Item: typeof AccordionItem
  Trigger: typeof AccordionTrigger
  Content: typeof AccordionContent
}

const Accordion = Object.assign(AccordionRoot, {
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent
}) as CompoundAccordion

export default Accordion
export { AccordionContent, AccordionItem, AccordionTrigger }
export type { AccordionValue } from './accordion.vue'
export type { AccordionProps } from './accordion.vue'
export type { AccordionContentProps } from './accordion-content/accordion-content.vue'
export type { AccordionItemProps } from './accordion-item/accordion-item.vue'
export type { AccordionTriggerProps } from './accordion-trigger/accordion-trigger.vue'
export { useAccordionContext } from './composables/use-accordion-context'
export { useAccordionItemContext } from './composables/use-accordion-item-context'
export type {
  AccordionContext,
  AccordionIconPosition,
  AccordionItemContext,
  AccordionSize,
  AccordionType
} from './injection-key'
