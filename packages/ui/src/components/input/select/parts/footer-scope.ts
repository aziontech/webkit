import { defineComponent, type InjectionKey, provide } from 'vue'

export const SelectFooterInjectionKey: InjectionKey<boolean> = Symbol('SelectFooter')

const FooterScope = defineComponent({
  name: 'SelectFooterScope',
  setup(_, { slots }) {
    provide(SelectFooterInjectionKey, true)
    return () => slots['default']?.()
  }
})

export default FooterScope
