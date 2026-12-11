<script setup lang="ts">
  import IntegrationCard from '@aziontech/ui/integration-card'

  import { FRAMEWORKS, MARKS } from './view-template-browser.template-catalog'
  import type {
    TemplateBrowserCategory,
    TemplateBrowserTemplate
  } from './view-template-browser.vue'

  export interface TemplateSectionProps {
    /** The category the section lists. */
    category: TemplateBrowserCategory
    /** The section heading. */
    label: string
    /** The templates of the category that match the filter. */
    items: TemplateBrowserTemplate[]
  }

  defineProps<TemplateSectionProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent, template: TemplateBrowserTemplate]
  }>()
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    :aria-labelledby="`templates-${category}`"
  >
    <h2
      :id="`templates-${category}`"
      class="text-label-sm text-(--text-muted)"
    >
      {{ label }}
    </h2>
    <ul
      class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 @xl/templates:grid-cols-2 @4xl/templates:grid-cols-3 @7xl/templates:grid-cols-4"
    >
      <li
        v-for="item in items"
        :key="item.id"
        class="flex min-w-0"
      >
        <IntegrationCard
          class="w-full"
          :title="item.title"
          :logo="[item.icon, MARKS[item.framework]].filter(Boolean).join(' ')"
          :description="item.description"
          :badges="[{ label: FRAMEWORKS[item.framework], severity: 'neutral' }]"
          @select="(event: MouseEvent) => emit('select', event, item)"
        />
      </li>
    </ul>
  </section>
</template>
