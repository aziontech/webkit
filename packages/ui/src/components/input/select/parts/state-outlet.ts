import type { FunctionalComponent, Slot, VNodeChild } from 'vue'

export interface StateOutletProps {
  render?: Slot
}

const StateOutlet: FunctionalComponent<StateOutletProps> = (props): VNodeChild => props.render?.()

StateOutlet.props = ['render']

export default StateOutlet
