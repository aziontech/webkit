<script setup lang="ts">
  import Button from '../../../action/button/button.vue'
  import { useConversationHistoryContext } from '../composables/use-conversation-history-context'

  defineOptions({ name: 'ConversationHistoryError' })

  export interface ConversationHistoryErrorProps {
    /** Message of the failed load. */
    message: string
    /** Shows the Try again button. */
    retryable?: boolean
  }

  withDefaults(defineProps<ConversationHistoryErrorProps>(), { retryable: false })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const { testId, t } = useConversationHistoryContext()
</script>

<template>
  <div
    role="alert"
    :data-testid="`${testId}__error`"
    class="flex min-h-40 flex-col items-start gap-(--spacing-xs) px-(--spacing-sm) pointer-coarse:min-h-55"
  >
    <p class="m-0 flex items-center gap-(--spacing-2xs) text-label-md text-(--text-danger)">
      <i
        aria-hidden="true"
        class="az az-circle-alert text-(--danger-mark)"
      />
      {{ t('conversationHistory.errorTitle') }}
    </p>
    <p
      v-if="message"
      class="m-0 text-body-sm text-(--text-muted)"
    >
      {{ message }}
    </p>
    <Button
      v-if="retryable"
      :label="t('conversationHistory.retry')"
      variant="secondary"
      size="small"
      icon="az az-refresh"
      :data-testid="`${testId}__retry`"
      @click="(event: MouseEvent) => emit('retry', event)"
    />
  </div>
</template>
