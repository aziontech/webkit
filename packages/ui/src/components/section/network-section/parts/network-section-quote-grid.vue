<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import type { CardGridColumns } from '../../../layout/card-grid/card-grid.vue'
  import CardGrid from '../../../layout/card-grid/card-grid.vue'
  import CardGridCell from '../../../layout/card-grid/card-grid-cell/card-grid-cell.vue'
  import Quote from '../../../marketing/quote/quote.vue'
  import type { NetworkSectionOutcome } from '../network-section.vue'

  defineOptions({ name: 'NetworkSectionQuoteGrid', inheritAttrs: false })

  export interface NetworkSectionQuoteGridProps {
    /** The client results, one quote cell each, on one column per entry from two to four. */
    items?: NetworkSectionOutcome[]
  }

  const props = withDefaults(defineProps<NetworkSectionQuoteGridProps>(), {
    items: () => []
  })

  const attrs = useAttrs()
  const testId = computed(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'network-section-quote-grid'
  )

  const columns = computed<CardGridColumns>(() =>
    props.items.length <= 2 ? 2 : props.items.length === 3 ? 3 : 4
  )
</script>

<template>
  <CardGrid
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="network-section-quote-grid"
    flush
    variant="frame"
    :columns="columns"
    class="border-t border-(--border-default)"
  >
    <CardGridCell
      v-for="item in items"
      :key="item.logoAlt || item.text"
      variant="canvas"
    >
      <Quote
        :text="item.text"
        :highlights="item.highlights ?? []"
        class="h-full"
      >
        <template
          v-if="item.logo"
          #mark
        >
          <img
            :src="item.logo"
            :alt="item.logoAlt ?? ''"
            decoding="async"
            :data-treatment="item.logoTreatment ?? 'color'"
            class="h-full w-auto max-w-32 object-contain data-[treatment=monochrome]:brightness-0 dark:data-[treatment=monochrome]:invert"
          />
        </template>
      </Quote>
    </CardGridCell>
  </CardGrid>
</template>
