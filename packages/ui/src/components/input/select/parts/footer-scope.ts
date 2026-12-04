import { defineComponent, type InjectionKey, provide } from 'vue'

/** True for an option rendered in the panel's pinned footer (an action such as Add …), not in the list. */
export const SelectFooterKey: InjectionKey<boolean> = Symbol('SelectFooter')

/** Marks the options in its slot as footer rows, so the list state does not count them. */
const FooterScope = defineComponent({
  name: 'SelectFooterScope',
  setup(_, { slots }) {
    provide(SelectFooterKey, true)
    return () => slots['default']?.()
  }
})

export default FooterScope
