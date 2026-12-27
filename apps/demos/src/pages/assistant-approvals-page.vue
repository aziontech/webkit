<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import type { AiChatMessage, AiChatSendContent } from '@aziontech/ui/utils/ai-chat'
  import { computed, onBeforeUnmount, ref } from 'vue'

  import {
    sampleApprovedMessages,
    sampleContexts,
    sampleDeniedMessages,
    sampleFailedMessages,
    sampleMessages,
    sampleModels,
    sampleModes,
    sampleRunningMessages,
    sampleToolOptions
  } from '../blocks/ai-action-approval.sample'
  import AiActionApproval from '../blocks/ai-action-approval.vue'
  import { answerFor } from '../lib/assistant'
  import { useDemoState } from '../lib/demo-state'

  const { state, clear } = useDemoState()
  const messages = ref<AiChatMessage[]>(
    state.value === 'error' ? sampleFailedMessages : sampleMessages
  )
  const followUps = ref<AiChatMessage[]>([])
  const conversation = computed(() => [...messages.value, ...followUps.value])
  const loading = ref(false)
  const answering = ref(false)
  let messageCount = 0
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

  const textMessage = (role: 'user' | 'assistant', content: string): AiChatMessage => {
    messageCount += 1
    return {
      id: `follow-up-${messageCount}`,
      role,
      parts: [{ type: 'text', content }],
      createdAt: new Date()
    }
  }

  const answer = (question: string) => {
    clearTimeout(runTimer)
    loading.value = true
    answering.value = true
    runTimer = setTimeout(() => {
      loading.value = false
      answering.value = false
      followUps.value = [...followUps.value, textMessage('assistant', answerFor(question).content)]
    }, 900)
  }

  const textOf = (parts: Exclude<AiChatSendContent, string>['content']) =>
    parts.map((part) => (part.type === 'text' ? part.content : '')).join('')

  const onSend = (_event: MouseEvent | KeyboardEvent, content: AiChatSendContent) => {
    const question = typeof content === 'string' ? content : textOf(content.content)
    followUps.value = [...followUps.value, textMessage('user', question)]
    answer(question)
  }

  const onRetry = (_event: MouseEvent, message: AiChatMessage) => {
    const at = followUps.value.findIndex((entry) => entry.id === message.id)
    if (at < 0) {
      runDeploy()
      return
    }
    const question = followUps.value[at - 1]
    followUps.value = followUps.value.slice(0, at)
    answer(question?.parts.map((part) => (part.type === 'text' ? part.content : '')).join('') ?? '')
  }

  const onStop = () => {
    clearTimeout(runTimer)
    loading.value = false
    if (answering.value) {
      answering.value = false
      return
    }
    messages.value = sampleMessages
    toast.info('The deployment was stopped before it started.')
  }

  onBeforeUnmount(() => clearTimeout(runTimer))
</script>

<template>
  <div
    data-layout-fill
    class="layout-boundary flex min-h-0 flex-1 flex-col"
  >
    <div class="layout-column flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="Approvals"
        description="Actions the Agent waits for you to approve before it runs them."
      />
      <section class="layout-section-start flex min-h-0 flex-1 flex-col">
        <AiActionApproval
          :messages="conversation"
          :loading="loading"
          :voice="false"
          :models="sampleModels"
          :modes="sampleModes"
          :contexts="sampleContexts"
          :tool-options="sampleToolOptions"
          model-key="auto"
          context-key="storefront"
          @approve="runDeploy"
          @deny="onDeny"
          @stop="onStop"
          @retry="onRetry"
          @send="onSend"
        />
      </section>
    </div>
  </div>
</template>
