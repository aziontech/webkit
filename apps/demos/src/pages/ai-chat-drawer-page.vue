<script setup lang="ts">
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { useChat } from '@tanstack/ai-vue'
  import { ref } from 'vue'

  import { sampleSuggestions } from '../blocks/ai-chat-drawer.sample'
  import AiChatDrawer from '../blocks/ai-chat-drawer.vue'
  import AssistantDiagnosis from '../components/assistant-diagnosis.vue'
  import AssistantMetrics from '../components/assistant-metrics.vue'
  import {
    assistantConnection,
    assistantTools,
    deployWorkload,
    getMetricsClient
  } from '../lib/assistant-model'

  const {
    messages,
    isLoading,
    error,
    interrupts,
    interruptErrors,
    queue,
    connectionStatus,
    sendMessage,
    addToolResult,
    retryInterrupts,
    stop,
    reload,
    setMessages,
    clear,
    cancelQueued
  } = useChat({
    connection: assistantConnection,
    threadId: 'demo-workload-assistant',
    tools: [deployWorkload, getMetricsClient]
  })

  const open = ref(false)
  const modelKey = ref('auto')
  const toolKeys = ref<string[]>([])

  const suggestions: SuggestionGroupItem[] = [
    { id: 'metrics', label: 'How is shop.example.com doing?', icon: 'az az-chart-line' },
    { id: 'diagnosis', label: 'Diagnose acme-store', icon: 'az az-wave-pulse' },
    ...sampleSuggestions
  ]

  type ChatMessages = Parameters<typeof setMessages>[0]

  function edit(message: AiChatMessage, text: string) {
    const at = messages.value.findIndex((entry) => entry.id === message.id)
    setMessages(messages.value.slice(0, at) as unknown as ChatMessages)
    void sendMessage(text, { body: { model: modelKey.value, tools: toolKeys.value } })
  }
</script>

<template>
  <AiChatDrawer
    v-model:open="open"
    v-model:model-key="modelKey"
    v-model:tool-keys="toolKeys"
    :messages="messages"
    :suggestions="suggestions"
    :loading="isLoading"
    :error="error"
    :tools="assistantTools"
    :interrupts="interrupts"
    :interrupt-errors="interruptErrors"
    :queue="queue"
    :connection="connectionStatus"
    :voice="false"
    @send="
      (_event, content) => sendMessage(content, { body: { model: modelKey, tools: toolKeys } })
    "
    @answer-tool="(_event, answer) => addToolResult(answer)"
    @retry-interrupts="retryInterrupts()"
    @remove-queued="(_event, item) => cancelQueued(item.id)"
    @stop="stop()"
    @retry="reload()"
    @edit="(_event, message, text) => edit(message, text)"
    @version-change="(next) => setMessages(next as unknown as ChatMessages)"
    @new-chat="clear()"
  >
    <template #tool="{ call, result, status }">
      <AssistantMetrics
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
  </AiChatDrawer>
</template>
