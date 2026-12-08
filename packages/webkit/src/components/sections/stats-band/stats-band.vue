<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import Button from '../../actions/button/button.vue'
  import FrameBox from '../../layout/frame-box/frame-box.vue'
  import BigNumbers from '../../marketing/big-numbers/big-numbers.vue'
  import SectionModule from '../../marketing/section-module/section-module.vue'
  import SectionTitle, {
    type SectionTitleKind,
    type SectionTitleSize
  } from '../../marketing/section-title/section-title.vue'

  defineOptions({
    name: 'StatsBand',
    inheritAttrs: false
  })

  /** One headline figure and the caption naming what it measures. */
  export type StatsBandItem = {
    /** The figure itself, set at big-number scale. */
    value: string
    /** Caption naming what the figure measures. */
    label: string
    /** Qualifier set before the figure. */
    prefix?: string
    /** Unit set after the figure. */
    suffix?: string
  }

  /** A button under the section title. */
  export type StatsBandAction = {
    /** Visible label of the action. */
    label: string
    /** Destination the action links to. */
    href: string
    /** Closes the label on a trailing chevron that reads as "go". */
    trailing?: boolean
    /** Link target of the action. */
    target?: '_blank' | '_self'
  }

  /** Layout of the header row. */
  export type StatsBandKind = SectionTitleKind
  /** Step of the section title on the heading scale. */
  export type StatsBandSize = SectionTitleSize

  interface Props {
    /** The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }` where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and unit set beside it. */
    items?: StatsBandItem[]
    /** Overline above the section title. */
    eyebrow?: string
    /** Headline of the band, rendered by the section title as its `h2`; the band renders no header when empty. */
    title?: string
    /** Supporting sentence under the headline. */
    description?: string
    /** Layout of the header: `centered`, `left`, or `horizontal` with the headline and description in two columns. */
    kind?: StatsBandKind
    /** Step of the section title on the heading scale. */
    size?: StatsBandSize
    /** Filled button under the section title; `{ label, href, trailing?, target? }`. */
    primaryAction?: StatsBandAction
    /** Outlined button beside the first; `{ label, href, trailing?, target? }`. */
    secondaryAction?: StatsBandAction
  }

  const props = withDefaults(defineProps<Props>(), {
    items: () => [],
    eyebrow: '',
    title: '',
    description: '',
    kind: 'centered',
    size: 'medium',
    primaryAction: undefined,
    secondaryAction: undefined
  })

  const attrs = useAttrs()

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'sections-stats-band'
  )

  const hasItems = computed(() => props.items.length > 0)

  const hasTitle = computed(() => props.title.length > 0)

  const primary = computed(() =>
    props.primaryAction?.label && props.primaryAction.href ? props.primaryAction : null
  )

  const secondary = computed(() =>
    props.secondaryAction?.label && props.secondaryAction.href ? props.secondaryAction : null
  )
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
  >
    <SectionModule
      v-if="hasItems"
      :divided="false"
      :padded="false"
    >
      <template
        v-if="hasTitle"
        #header
      >
        <SectionTitle
          :eyebrow="eyebrow"
          :title="title"
          :description="description"
          :kind="kind"
          :size="size"
        >
          <template
            v-if="primary || secondary"
            #actions
          >
            <Button
              v-if="primary"
              key="stats-band-primary"
              :label="primary.label"
              :href="primary.href"
              :target="primary.target"
              kind="secondary"
              :icon="primary.trailing ? 'pi pi-chevron-right' : ''"
              icon-position="trailing"
              :animated="Boolean(primary.trailing)"
              data-testid="sections-stats-band-primary-action"
            />
            <Button
              v-if="secondary"
              key="stats-band-secondary"
              :label="secondary.label"
              :href="secondary.href"
              :target="secondary.target"
              kind="outlined"
              :icon="secondary.trailing ? 'pi pi-chevron-right' : ''"
              icon-position="trailing"
              :animated="Boolean(secondary.trailing)"
              data-testid="sections-stats-band-secondary-action"
            />
          </template>
        </SectionTitle>
      </template>

      <FrameBox
        flush
        borders="y"
        marks="all"
      >
        <BigNumbers :items="items" />
      </FrameBox>
    </SectionModule>
  </div>
</template>
