import type { FunctionalComponent, Slots, VNodeChild } from 'vue'

export interface SlotOutletProps {
  slots: Slots
  name: string
  scope?: Record<string, unknown>
  /** Changes when a slot function does, so an outlet with the same scope renders it again. */
  version?: number
}

const SlotOutlet: FunctionalComponent<SlotOutletProps> = (props): VNodeChild =>
  props.slots[props.name]?.(props.scope ?? {})

export default SlotOutlet
