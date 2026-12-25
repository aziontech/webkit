<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import type {
    ModuleHeaderAction,
    ModuleHeaderAlign,
    ModuleHeaderSize
  } from '../../layout/module-header/module-header.vue'
  import Stats from '../../marketing/stats/stats.vue'
  import { sectionActions } from '../lib/section-actions'
  import SectionActions from '../parts/section-actions.vue'
  import SectionBand from '../parts/section-band.vue'

  defineOptions({
    name: 'StatsSection',
    inheritAttrs: false
  })

  export type { ModuleHeaderAction, ModuleHeaderAlign, ModuleHeaderSize }

  /** One headline figure and the caption naming what it measures. */
  export type StatsSectionItem = {
    /** The figure itself, set at big-number scale. */
    value: string
    /** Caption naming what the figure measures. */
    label: string
    /** Qualifier set before the figure. */
    prefix?: string
    /** Unit set after the figure. */
    suffix?: string
  }

  export interface StatsSectionProps {
    /**
     * The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }`
     * where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and
     * unit set beside it.
     */
    items?: StatsSectionItem[]
    /** In-page id set on the band so a `#hash` link can scroll to it. */
    anchor?: string
    /** Eyebrow above the headline; shown only with a title. */
    eyebrow?: string
    /** Headline over the figures; the band draws no header when empty. */
    title?: string
    /** Supporting sentence under the headline; shown only with a title. */
    description?: string
    /** Layout of the header: `center` stacks and centers it, `start` stacks it at the start edge, `split` sets the headline and its description in two columns. */
    titleAlign?: ModuleHeaderAlign
    /** Step of the headline on the heading scale. */
    size?: ModuleHeaderSize
    /** Large button in the header; `{ label, href, trailing?, target? }`. Shown only with a title, a label and a link. */
    primaryAction?: ModuleHeaderAction
    /** Second, outlined button beside the first; `{ label, href, trailing?, target? }`. Shown only with a title, a label and a link. */
    secondaryAction?: ModuleHeaderAction
  }

  const props = withDefaults(defineProps<StatsSectionProps>(), {
    items: () => [],
    anchor: '',
    eyebrow: '',
    title: '',
    description: '',
    titleAlign: 'center',
    size: 'medium',
    primaryAction: undefined,
    secondaryAction: undefined
  })

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'stats-section')

  const hasItems = computed(() => props.items.length > 0)

  const headerActions = computed(() =>
    props.title ? sectionActions(props.primaryAction, props.secondaryAction) : []
  )
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :anchor="anchor"
    :data-testid="testId"
    data-slot="stats-section"
    :filled="hasItems"
    :label="title"
    :eyebrow="eyebrow"
    :title="title"
    :description="description"
    :align="titleAlign"
    :header-size="size"
    header-padding="small"
  >
    <template
      v-if="headerActions.length"
      #header-actions
    >
      <SectionActions :actions="headerActions" />
    </template>
    <Stats :items="items" />
  </SectionBand>
</template>
