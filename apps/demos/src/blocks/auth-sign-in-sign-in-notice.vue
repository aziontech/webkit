<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'

  import type { CardNotice } from './auth-sign-in.sign-in-rules'

  export interface SignInNoticeProps {
    /** What the notice shows. */
    notice: CardNotice
    /** The label of the Try again action. */
    retryLabel: string
    /** A request is in flight: Try again spins. */
    loading: boolean
  }

  defineProps<SignInNoticeProps>()

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()
</script>

<template>
  <Alert
    :severity="notice.severity"
    size="small"
    :label="notice.label"
  >
    <template
      v-if="notice.retry"
      #actions
    >
      <Button
        :label="retryLabel"
        variant="secondary"
        size="small"
        :loading="loading"
        @click="(event: MouseEvent) => emit('retry', event)"
      />
    </template>
  </Alert>
</template>
