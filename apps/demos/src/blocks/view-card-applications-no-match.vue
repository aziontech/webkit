<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ListState from '@aziontech/ui/list-state'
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
  <ListState
    size="medium"
    :count="0"
    filtered
    :no-match="copy.noMatchTitle"
    :no-match-description="copy.noMatchDescription"
  >
    <template #no-match-actions>
      <Button
        :label="copy.clearFilters"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('clear', event)"
      />
    </template>
  </ListState>
</template>
