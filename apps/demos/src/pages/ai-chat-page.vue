<script setup lang="ts">
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { toast } from '@aziontech/ui/toast'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import type { GenerativeAction } from '@aziontech/ui/utils/generative'
  import { useChat } from '@tanstack/ai-vue'
  import { computed, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleLongThread, sampleSuggestions } from '../blocks/ai-chat.sample'
  import AiChat from '../blocks/ai-chat.vue'
  import AssistantDiagnosis from '../components/assistant-diagnosis.vue'
  import AssistantGeneratedView from '../components/assistant-generated-view.vue'
  import AssistantMetrics from '../components/assistant-metrics.vue'
  import { answerFor } from '../lib/assistant'
  import { actionOutcome, whenSettled } from '../lib/assistant-actions'
  import {
    assistantConnection,
    assistantTools,
    deployWorkload,
    getMetricsClient,
    purgeCache,
    renderUiClient
  } from '../lib/assistant-model'

  const {
    messages,
    isLoading,
    error,
    interrupts,
    interruptErrors,
    queue,
    hasOlderMessages,
    connectionStatus,
    resuming,
    isHydrating,
    sessionGenerating,
    sendMessage,
    addToolResult,
    retryInterrupts,
    stop,
    reload,
    setMessages,
    clear,
    cancelQueued,
    loadOlderMessages
  } = useChat({
    connection: assistantConnection,
    threadId: 'demo-assistant',
    tools: [deployWorkload, getMetricsClient, renderUiClient, purgeCache]
  })

  const suggestions: SuggestionGroupItem[] = [
    { id: 'metrics', label: 'How is shop.example.com doing?', icon: 'az az-chart-line' },
    { id: 'diagnosis', label: 'Diagnose acme-store', icon: 'az az-wave-pulse' },
    {
      id: 'cache-overview',
      label: 'Show me the cache overview for acme-store',
      icon: 'az az-gauge'
    },
    { id: 'every-component', label: 'Show every component', icon: 'az az-layout-grid' },
    ...sampleSuggestions
  ]

  const loadingOlder = ref(false)

  type ChatMessages = Parameters<typeof setMessages>[0]

  function toChat(list: readonly AiChatMessage[]): ChatMessages {
    return list as unknown as ChatMessages
  }

  const route = useRoute()
  watch(
    () => route.params.chatId,
    (chatId) => setMessages(chatId ? toChat(sampleLongThread) : []),
    { immediate: true }
  )
  const modelKey = ref('auto')
  const toolKeys = ref<string[]>([])

  async function loadOlder() {
    if (loadingOlder.value) return
    loadingOlder.value = true
    try {
      await loadOlderMessages()
    } finally {
      loadingOlder.value = false
    }
  }

  const questionBefore = (index: number) => {
    const question = messages.value
      .slice(0, index)
      .reverse()
      .find((message) => message.role === 'user')
    return question?.parts.map((part) => (part.type === 'text' ? part.content : '')).join('') ?? ''
  }

  const withSources = computed<AiChatMessage[]>(() =>
    messages.value.map((message, index) =>
      message.role === 'assistant' && !message.parts.some((part) => part.type === 'tool-call')
        ? {
            ...message,
            metadata: { ...message.metadata, sources: answerFor(questionBefore(index)).sources }
          }
        : message
    )
  )

  function edit(message: AiChatMessage, text: string) {
    const at = messages.value.findIndex((entry) => entry.id === message.id)
    setMessages(messages.value.slice(0, at))
    void sendMessage(text, { body: { model: modelKey.value, tools: toolKeys.value } })
  }

  const followUps = computed(() => {
    const last = withSources.value[withSources.value.length - 1]
    if (isLoading.value || last?.role !== 'assistant' || !last.metadata?.sources) return []
    return answerFor(questionBefore(withSources.value.length - 1)).followUps
  })

  function runAction(action: GenerativeAction) {
    const outcome = actionOutcome(action)
    if ('refused' in outcome) {
      toast.warning(outcome.refused, { closable: true })
      return
    }
    void whenSettled(isLoading).then(() =>
      sendMessage(outcome.prompt, { body: { model: modelKey.value, tools: toolKeys.value } })
    )
  }
</script>

<template>
  <AiChat
    :history="false"
    :messages="withSources"
    :follow-ups="followUps"
    :suggestions="suggestions"
    :loading="isLoading"
    :error="error"
    :tools="assistantTools"
    :interrupts="interrupts"
    :queue="queue"
    :more-messages="hasOlderMessages"
    :loading-more="loadingOlder"
    :connection="connectionStatus"
    :resuming="resuming"
    :interrupt-errors="interruptErrors"
    :hydrating="isHydrating"
    :session-generating="sessionGenerating"
    :voice="false"
    v-model:model-key="modelKey"
    v-model:tool-keys="toolKeys"
    @send="
      (_event, content) => sendMessage(content, { body: { model: modelKey, tools: toolKeys } })
    "
    @answer-tool="(_event, answer) => addToolResult(answer)"
    @retry-interrupts="retryInterrupts()"
    @remove-queued="(_event, item) => cancelQueued(item.id)"
    @load-more="loadOlder()"
    @stop="stop()"
    @retry="reload()"
    @edit="(_event, message, text) => edit(message, text)"
    @version-change="(next) => setMessages(toChat(next))"
    @new-chat="clear()"
  >
    <template #tool="{ call, result, status }">
      <AssistantGeneratedView
        v-if="call.name === 'render_ui'"
        :call="call"
        :status="status"
        @action="(_event, action) => runAction(action)"
      />
      <AssistantMetrics
        v-else
        :call="call"
        :result="result"
        :status="status"
      />
    </template>
    <template #structured="{ part, data }">
      <AssistantDiagnosis
        :data="data"
        :streaming="part.status === 'streaming'"
      />
    </template>
  </AiChat>
</template>
