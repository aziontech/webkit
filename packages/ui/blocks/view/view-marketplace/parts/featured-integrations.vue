<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IntegrationCard from '@aziontech/ui/integration-card'

  import type { MarketplaceContext, MarketplaceIntegration } from '../view-marketplace.vue'

  export interface FeaturedIntegrationsProps {
    /** The integrations of the Featured row. */
    items: MarketplaceIntegration[]
    /** Display text of each context, shown as the tile badge. */
    contextLabels: Record<MarketplaceContext, string>
  }

  defineProps<FeaturedIntegrationsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent, integration: MarketplaceIntegration]
  }>()

  const FEATURED_LIST_CLASS =
    '-m-(--spacing-2xs) flex list-none snap-x snap-mandatory scroll-px-(--spacing-2xs) gap-(--spacing-md) ' +
    'overflow-x-auto p-(--spacing-2xs) md:m-0 md:grid md:grid-cols-3 md:overflow-visible md:p-0'
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    aria-labelledby="marketplace-featured"
  >
    <h2
      id="marketplace-featured"
      class="text-title-sm text-(--text-default)"
    >
      Featured
    </h2>
    <ul
      data-testid="marketplace-featured-list"
      :class="FEATURED_LIST_CLASS"
    >
      <li
        v-for="item in items"
        :key="item.id"
        class="flex w-[85%] min-w-0 shrink-0 snap-start md:w-auto"
        :data-integration="item.id"
      >
        <IntegrationCard
          class="w-full"
          featured
          :title="item.name"
          :vendor="item.vendor"
          :logo="item.logo"
          :description="item.description"
          :badges="[{ label: contextLabels[item.context] }]"
          :installed="item.installedOn.length > 0"
          @select="(event: MouseEvent) => emit('select', event, item)"
        >
          <template #actions>
            <Button
              :label="item.installedOn.length ? 'Configure' : 'Install'"
              :aria-label="`${item.installedOn.length ? 'Configure' : 'Install'} ${item.name}`"
              variant="outline"
              size="small"
              @click="(event: MouseEvent) => emit('select', event, item)"
            />
          </template>
        </IntegrationCard>
      </li>
    </ul>
  </section>
</template>
