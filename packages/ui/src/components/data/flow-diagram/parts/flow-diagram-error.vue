<script setup lang="ts">
  import Button from '../../../action/button/button.vue'
  import EmptyState from '../../../feedback/empty-state/empty-state.vue'

  defineOptions({ name: 'FlowDiagramError' })

  interface Props {
    /** Title of the failed state. */
    title: string
    /** Message of the failed load. */
    description: string
    /** Label of the Try again button; empty hides it. */
    retryLabel: string
    /** Test id of the diagram, the prefix of the inner ids. */
    testId: string
  }

  defineProps<Props>()

  const emit = defineEmits<{
    /** The Try again button was pressed. */
    retry: [event: MouseEvent]
  }>()
</script>

<template>
  <EmptyState
    severity="danger"
    icon="az az-circle-alert"
    size="small"
    :title="title"
    :description="description"
  >
    <template
      v-if="retryLabel"
      #actions
    >
      <Button
        :label="retryLabel"
        variant="secondary"
        size="small"
        icon="az az-refresh"
        :data-testid="`${testId}__retry`"
        @click="emit('retry', $event)"
      />
    </template>
  </EmptyState>
</template>
