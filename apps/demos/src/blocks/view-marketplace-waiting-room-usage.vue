<script setup lang="ts">
  import { computed } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from './view-marketplace.marketplace-copy'

  export interface WaitingRoomUsageProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<MarketplaceCopy>
  }

  const props = withDefaults(defineProps<WaitingRoomUsageProps>(), { labels: () => ({}) })

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const HEADING_CLASS = 'm-0 text-title-sm text-(--text-default)'
  const TEXT_CLASS = 'm-0 text-body-sm text-(--text-default)'
  const CODE_CLASS = 'text-label-code-sm text-(--text-default)'
</script>

<template>
  <div class="flex max-w-(--container-md) flex-col gap-(--spacing-md)">
    <section class="flex flex-col gap-(--spacing-xs)">
      <h2 :class="HEADING_CLASS">{{ copy.setCapacity }}</h2>
      <p :class="TEXT_CLASS">
        {{ copy.setCapacityBefore }}
        <code :class="CODE_CLASS">capacity</code>
        {{ copy.setCapacityAfter }}
      </p>
    </section>
    <section class="flex flex-col gap-(--spacing-xs)">
      <h2 :class="HEADING_CLASS">{{ copy.fasterTitle }}</h2>
      <p :class="TEXT_CLASS">
        {{ copy.fasterBefore }}
        <code :class="CODE_CLASS">session_minutes</code>
        {{ copy.fasterAfter }}
      </p>
    </section>
    <section class="flex flex-col gap-(--spacing-xs)">
      <h2 :class="HEADING_CLASS">{{ copy.testIt }}</h2>
      <p :class="TEXT_CLASS">{{ copy.testItBody }}</p>
    </section>
  </div>
</template>
