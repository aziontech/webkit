<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'

  export interface ApplicationsNoMatchProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<ApplicationsNoMatchProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    clear: [event: MouseEvent]
  }>()

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))
</script>

<template>
  <EmptyState
    size="medium"
    icon="az az-filter-off"
    :title="copy.noMatchTitle"
    :description="copy.noMatchDescription"
  >
    <template #actions>
      <Button
        :label="copy.clearFilters"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('clear', event)"
      />
    </template>
  </EmptyState>
</template>
