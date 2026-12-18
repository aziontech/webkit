<script setup>
  import Button from '@aziontech/ui/button'
  import FeedbackReasonDialog from '@aziontech/ui/feedback-reason-dialog'
  import { ref } from 'vue'

  const open = ref(false)
  const sent = ref('')
  const reasons = [
    { value: 'wrong-file', label: 'Changed the wrong file' },
    { value: 'tests', label: 'Broke the tests' },
    { value: 'style', label: 'Ignored the code style' },
    { value: 'other', label: 'Other' }
  ]

  function record(event, { reason, details }) {
    const label = reasons.find((item) => item.value === reason)?.label ?? reason
    sent.value = details ? `${label}: ${details}` : label
    open.value = false
  }
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col items-start gap-(--spacing-sm)">
    <Button
      variant="outline"
      label="Report a problem with this fix"
      @click="open = true"
    />
    <p class="text-body-sm text-(--text-muted)">
      {{ sent ? `Feedback sent: ${sent}` : 'Open the dialog to say what was wrong with the fix.' }}
    </p>
    <FeedbackReasonDialog
      v-model:open="open"
      title="What was wrong with this fix?"
      :reasons="reasons"
      @submit="record"
    />
  </div>
</template>
