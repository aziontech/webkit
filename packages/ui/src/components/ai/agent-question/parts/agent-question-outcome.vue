<script setup lang="ts">
  import { defineAsyncComponent } from 'vue'

  import StatusIndicator from '../../../feedback/status-indicator/status-indicator.vue'

  defineOptions({ name: 'AgentQuestionOutcome' })

  interface ReviewItem {
    id: string
    label: string
    icon: string
    disabled: boolean
  }

  interface Props {
    /** Test id of the card; the outcome takes it as its prefix. */
    testId: string
    /** The outcome text, such as the answer given. */
    label: string
    /** Colour of the outcome: success for an answer, neutral otherwise. */
    severity: 'neutral' | 'success'
    /** Whether the reader can page through the answers of the run. */
    reviewable: boolean
    /** Position of the answer on show, such as Question 2 of 3. */
    position: string
    /** The previous and next answer buttons. */
    items: ReviewItem[]
    /** Accessible name of the answer buttons. */
    answersLabel: string
  }

  defineProps<Props>()

  const emit = defineEmits<{
    /** The reader pressed the previous or next answer button. */
    review: [event: MouseEvent | KeyboardEvent, id: string]
  }>()

  const ButtonGroup = defineAsyncComponent(
    () => import('../../../action/button-group/button-group.vue')
  )

  function onReview(event: MouseEvent | KeyboardEvent, id: string): void {
    emit('review', event, id)
  }
</script>

<template>
  <div class="flex w-full min-w-0 flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-xs)">
    <StatusIndicator
      :severity="severity"
      :label="label"
      :data-testid="`${testId}__outcome`"
      class="me-auto min-w-0"
    />
    <div
      v-if="reviewable"
      :data-testid="`${testId}__review`"
      class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)"
    >
      <span
        :data-testid="`${testId}__position`"
        class="text-body-sm whitespace-nowrap text-(--text-muted) tabular-nums"
        ><bdi>{{ position }}</bdi></span
      >
      <ButtonGroup
        :items="items"
        variant="contained"
        size="medium"
        :aria-label="answersLabel"
        :data-testid="`${testId}__answers`"
        @click="onReview"
      />
    </div>
  </div>
</template>
