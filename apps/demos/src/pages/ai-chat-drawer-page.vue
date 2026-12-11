<script setup lang="ts">
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { toast } from '@aziontech/ui/toast'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import type { GenerativeAction } from '@aziontech/ui/utils/generative'
  import { useChat } from '@tanstack/ai-vue'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleSuggestions } from '../blocks/ai-chat-drawer.sample'
  import AiChatDrawer from '../blocks/ai-chat-drawer.vue'
  import AssistantDiagnosis from '../components/assistant-diagnosis.vue'
  import AssistantGeneratedView from '../components/assistant-generated-view.vue'
  import AssistantMetrics from '../components/assistant-metrics.vue'
  import { actionOutcome, whenSettled } from '../lib/assistant-actions'
  import {
    assistantConnection,
    assistantTools,
    deployWorkload,
    getMetricsClient,
    purgeCache,
    renderUiClient
  } from '../lib/assistant-model'
  import { findWorkload } from '../lib/workloads'

  const route = useRoute()
  const router = useRouter()
  const workload = computed(() => findWorkload(route.params.name))
  if (route.params.name && !workload.value) router.replace('/app/workloads')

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
    tools: [deployWorkload, getMetricsClient, renderUiClient, purgeCache]
  })

  const open = ref(false)
  const modelKey = ref('auto')
  const toolKeys = ref<string[]>([])

  const suggestions: SuggestionGroupItem[] = [
    { id: 'metrics', label: 'How is shop.example.com doing?', icon: 'az az-chart-line' },
    { id: 'diagnosis', label: 'Diagnose acme-store', icon: 'az az-wave-pulse' },
    {
      id: 'cache-overview',
      label: 'Show me the cache overview for acme-store',
      icon: 'az az-gauge'
    },
    ...sampleSuggestions
  ]

  type ChatMessages = Parameters<typeof setMessages>[0]

  function edit(message: AiChatMessage, text: string) {
    const at = messages.value.findIndex((entry) => entry.id === message.id)
    setMessages(messages.value.slice(0, at) as unknown as ChatMessages)
    void sendMessage(text, { body: { model: modelKey.value, tools: toolKeys.value } })
  }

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
  <AiChatDrawer
    :data-layout-fill="route.query.tab === 'topology' ? '' : undefined"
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
    :workload="workload"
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
  </AiChatDrawer>
</template>
