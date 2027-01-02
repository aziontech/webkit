<script setup lang="ts">
  import { computed, inject, useAttrs, useId } from 'vue'

  import AccordionContent from '../../content/accordion/accordion-content/accordion-content.vue'
  import AccordionItem from '../../content/accordion/accordion-item/accordion-item.vue'
  import AccordionTrigger from '../../content/accordion/accordion-trigger/accordion-trigger.vue'
  import { AccordionInjectionKey } from '../../content/accordion/injection-key'

  defineOptions({ name: 'DocAccordion', inheritAttrs: false })

  export interface DocAccordionProps {
    /** The question the trigger shows inside a `DocAccordionGroup`. */
    title?: string
    /** Opens this entry on first render. */
    defaultOpen?: boolean
  }

  const props = withDefaults(defineProps<DocAccordionProps>(), { title: '', defaultOpen: false })

  defineSlots<{
    /** The answer shown when the entry is open. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const group = inject(AccordionInjectionKey, null)
  const value = useId()

  if (group && props.defaultOpen) group.openByDefault(value)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'doc-accordion')
</script>

<template>
  <AccordionItem
    v-if="group"
    data-slot="doc-accordion"
    v-bind="$attrs"
    :value="value"
    :data-testid="testId"
  >
    <div
      data-doc-chrome
      class="contents"
    >
      <AccordionTrigger
        :heading-level="3"
        class="py-(--spacing-xs) focus-visible:ring-inset [&>span]:text-heading-xs [&>span]:[text-wrap-style:pretty]"
        >{{ title }}</AccordionTrigger
      >
    </div>
    <AccordionContent :padded="false">
      <div
        class="px-(--spacing-md) pt-(--spacing-sm) pb-(--spacing-md) [&>*>*:first-child]:mt-0 [&>*>*:first-child]:pt-0"
      >
        <div class="contents">
          <slot />
        </div>
      </div>
    </AccordionContent>
  </AccordionItem>
  <div
    v-else
    data-slot="doc-accordion"
    v-bind="$attrs"
    :data-testid="testId"
    class="contents"
  >
    <slot />
  </div>
</template>
