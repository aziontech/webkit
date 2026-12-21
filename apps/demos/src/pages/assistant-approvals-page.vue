<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { onBeforeUnmount, ref } from 'vue'

  import {
    sampleApprovedMessages,
    sampleDeniedMessages,
    sampleFailedMessages,
    sampleMessages,
    sampleRunningMessages
  } from '../blocks/ai-action-approval.sample'
  import AiActionApproval from '../blocks/ai-action-approval.vue'
  import { useDemoState } from '../lib/demo-state'

  const { state, clear } = useDemoState()
  const messages = ref<AiChatMessage[]>(
    state.value === 'error' ? sampleFailedMessages : sampleMessages
  )
  const loading = ref(false)
  let runTimer: ReturnType<typeof setTimeout> | undefined

  const runDeploy = () => {
    clearTimeout(runTimer)
    if (state.value) clear()
    messages.value = sampleRunningMessages
    loading.value = true
    runTimer = setTimeout(() => {
      loading.value = false
      messages.value = sampleApprovedMessages
      toast.success('storefront deployed to production.', { closable: true })
    }, 1400)
  }

  const onDeny = () => {
    clearTimeout(runTimer)
    loading.value = false
    messages.value = sampleDeniedMessages
  }

  const onStop = () => {
    clearTimeout(runTimer)
    loading.value = false
    messages.value = sampleMessages
    toast.info('The deployment was stopped before it started.')
  }

  onBeforeUnmount(() => clearTimeout(runTimer))
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Approvals"
        description="Actions the Agent waits for you to approve before it runs them."
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <AiActionApproval
          :messages="messages"
          :loading="loading"
          @approve="runDeploy"
          @deny="onDeny"
          @stop="onStop"
          @retry="runDeploy"
          @send="toast.info('Sending new messages is not part of this mock.')"
          @answer-interrupt="toast.info('Answering questions is not part of this mock.')"
          @retry-interrupts="toast.info('Retrying questions is not part of this mock.')"
        />
      </section>
    </div>
  </div>
</template>
