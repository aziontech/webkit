import type { FunctionalComponent, VNodeChild } from 'vue'

export interface StateOutletProps {
  render?: () => unknown
}

const StateOutlet: FunctionalComponent<StateOutletProps> = (props): VNodeChild =>
  props.render?.() as VNodeChild

StateOutlet.props = ['render']

export default StateOutlet
