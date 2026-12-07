<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import Accordion from '../../content/accordion/accordion.vue'

  defineOptions({ name: 'DocAccordionGroup', inheritAttrs: false })

  /** Whether one or several entries can be open at once. */
  export type DocAccordionGroupType = 'single' | 'multiple'

  export interface DocAccordionGroupProps {
    /** Whether one or several entries can be open at once. */
    type?: DocAccordionGroupType
  }

  withDefaults(defineProps<DocAccordionGroupProps>(), { type: 'single' })

  defineSlots<{
    /** The `DocAccordion` children, in order. */
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'doc-accordion-group'
  )
</script>

<template>
  <div
    data-slot="doc-accordion-group"
    v-bind="$attrs"
    data-doc-block
    :data-testid="testId"
    class="w-full overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface)"
  >
    <Accordion
      :type="type"
      size="large"
      collapsible
    >
      <slot />
    </Accordion>
  </div>
</template>
