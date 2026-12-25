<script setup lang="ts">
  import { computed, provide, ref, useAttrs, useId } from 'vue'

  import { useItemRegistry } from '../../../composables/use-item-registry'
  import { idToken } from '../../../utils/id-token'
  import {
    type AccordionIconPosition,
    AccordionInjectionKey,
    type AccordionItemRegistration,
    type AccordionSize,
    type AccordionType,
    type AccordionValue
  } from './injection-key'
  import AccordionItems from './parts/accordion-items.vue'

  export type { AccordionValue } from './injection-key'

  defineOptions({
    name: 'Accordion',
    inheritAttrs: false
  })

  export interface AccordionProps {
    /** Whether one or multiple items can be open at the same time. */
    type?: AccordionType
    /** Initial open item(s) when uncontrolled. */
    defaultValue?: AccordionValue
    /** In single mode, lets the open item collapse so that no item is open. */
    collapsible?: boolean
    /** Size token; affects header height, padding, and typography. Provided to every item via context. */
    size?: AccordionSize
    /** Side of the header the chevron sits on. Provided to every item via context. */
    iconPosition?: AccordionIconPosition
  }

  const props = withDefaults(defineProps<AccordionProps>(), {
    type: 'single',
    defaultValue: null,
    collapsible: true,
    size: 'medium',
    iconPosition: 'trailing'
  })

  const model = defineModel<AccordionValue | undefined>({ default: undefined })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const baseId = useId()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'accordion')

  const seeded = ref<string[]>([])

  const seededValue = computed<AccordionValue>(() => {
    if (props.type === 'multiple')
      return [...(Array.isArray(props.defaultValue) ? props.defaultValue : []), ...seeded.value]
    return props.defaultValue ?? seeded.value[0] ?? null
  })

  const openValue = computed<AccordionValue>(() =>
    model.value === undefined ? seededValue.value : model.value
  )

  const setOpen = (next: AccordionValue) => {
    model.value = next
  }

  const isOpen = (value: string): boolean => {
    const current = openValue.value
    if (Array.isArray(current)) return current.includes(value)
    return current === value
  }

  const toggle = (value: string) => {
    if (props.type === 'multiple') {
      const current = Array.isArray(openValue.value) ? [...openValue.value] : []
      const index = current.indexOf(value)
      if (index === -1) current.push(value)
      else current.splice(index, 1)
      setOpen(current)
      return
    }

    if (openValue.value === value) {
      if (props.collapsible) setOpen(null)
      return
    }
    setOpen(value)
  }

  const registry = useItemRegistry<AccordionItemRegistration>()

  const getEnabled = () =>
    registry.items.value.flatMap((item) => (item.data && !item.data.disabled ? [item.data] : []))

  const focusTrigger = (item: AccordionItemRegistration | undefined) => {
    const trigger = item?.el.value?.querySelector<globalThis.HTMLButtonElement>('button')
    trigger?.focus()
  }

  const focusSibling = (value: string, direction: 1 | -1) => {
    const enabled = getEnabled()
    if (!enabled.length) return
    const currentIndex = enabled.findIndex((item) => item.value === value)
    const startIndex = currentIndex === -1 ? 0 : currentIndex
    const nextIndex = (startIndex + direction + enabled.length) % enabled.length
    focusTrigger(enabled[nextIndex])
  }

  const focusEdge = (edge: 'first' | 'last') => {
    const enabled = getEnabled()
    if (!enabled.length) return
    focusTrigger(edge === 'first' ? enabled[0] : enabled[enabled.length - 1])
  }

  const triggerId = (value: string) => `${baseId}-trigger-${idToken(value)}`
  const contentId = (value: string) => `${baseId}-content-${idToken(value)}`

  provide(AccordionInjectionKey, {
    value: computed(() => openValue.value),
    toggle,
    isOpen,
    type: computed(() => props.type),
    collapsible: computed(() => props.collapsible),
    size: computed(() => props.size),
    iconPosition: computed(() => props.iconPosition),
    openByDefault: (value) => {
      seeded.value = [...seeded.value, value]
    },
    register: registry.register,
    attach: registry.attach,
    unregister: registry.unregister,
    focusSibling,
    focusEdge,
    triggerId,
    contentId
  })
</script>

<template>
  <div
    data-slot="accordion"
    v-bind="$attrs"
    :data-testid="testId"
    data-orientation="vertical"
    :data-type="type"
    :data-size="size"
    :data-icon-position="iconPosition"
    class="flex w-full flex-col"
  >
    <AccordionItems><slot /></AccordionItems>
  </div>
</template>
