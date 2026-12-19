<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import Button from '../../action/button/button.vue'
  import type { ModuleHeaderAction } from '../../layout/module-header/module-header.vue'
  import QuoteTabs from '../../marketing/quote-tabs/quote-tabs.vue'
  import { useNewTabName } from '../lib/use-new-tab-name'
  import SectionBand from '../parts/section-band.vue'

  defineOptions({
    name: 'ClientQuotesSection',
    inheritAttrs: false
  })

  export type { ModuleHeaderAction }

  /** One client quotation, featured while its client card is selected. */
  export type ClientQuotesSectionItem = {
    /** The quotation itself. */
    text: string
    /** Who said it, the attribution's lead. */
    name?: string
    /** Their role and company, as one line under the name. */
    jobTitle?: string
    /** Registry name of the client's one-ink mark. */
    mark?: string
    /** URL of the client's colour logo; wins over mark. */
    logo?: string
    /** The client's name in prose, naming its card. */
    clientName?: string
    /** URL of the person's likeness, drawn beside the attribution. */
    photo?: string
  }

  export interface ClientQuotesSectionProps {
    /** In-page id set on the band so a hash link can target it. */
    anchor?: string
    /** Eyebrow above the headline; shown only with a title. */
    eyebrow?: string
    /** Headline over the client cards; the band draws no header when empty. */
    title?: string
    /** Accessible name of the quote carousel. */
    ariaLabel?: string
    /** The quotes, in order. */
    items?: ClientQuotesSectionItem[]
    /** Button under the quotes; omitted when absent. */
    primaryAction?: ModuleHeaderAction
    /** Advances to the next quote on a timer, as QuoteTabs does, with its visible pause control; pauses under the pointer or keyboard focus and never runs under reduced motion. */
    autoplay?: boolean
    /** Milliseconds each quote is held before the band advances. */
    autoplayInterval?: number
  }

  const props = withDefaults(defineProps<ClientQuotesSectionProps>(), {
    anchor: '',
    eyebrow: '',
    title: '',
    ariaLabel: '',
    items: () => [],
    primaryAction: undefined,
    autoplay: true,
    autoplayInterval: 5000
  })

  /** Index of the selected quote, passed through to QuoteTabs; left unbound the band starts on the first quote. */
  const model = defineModel<number>({ default: 0 })

  const attrs = useAttrs()
  const newTabName = useNewTabName()

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'client-quotes-section'
  )

  const quotes = computed(() => props.items.filter((item) => Boolean(item.text)))

  const hasItems = computed(() => quotes.value.length > 0)
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :anchor="anchor"
    :data-testid="testId"
    data-slot="client-quotes-section"
    :filled="hasItems"
    :label="title"
    :eyebrow="eyebrow"
    :title="title"
    header-padding="small"
  >
    <QuoteTabs
      :aria-label="ariaLabel || undefined"
      v-model="model"
      :items="quotes"
      :autoplay="autoplay"
      :autoplay-interval="autoplayInterval"
    >
      <template #actions>
        <Button
          v-if="primaryAction"
          :label="primaryAction.label"
          :href="primaryAction.href"
          :target="primaryAction.target"
          :aria-label="newTabName(primaryAction)"
          variant="secondary"
          size="large"
          :icon="primaryAction.trailing ? 'az az-chevron-right' : ''"
          icon-position="trailing"
          :animated="Boolean(primaryAction.trailing)"
        />
      </template>
    </QuoteTabs>
  </SectionBand>
</template>
