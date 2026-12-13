<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { toast } from '@aziontech/ui/toast'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { type GenerativeAction, generativeTreeOf } from '@aziontech/ui/utils/generative'
  import { useChat } from '@tanstack/ai-vue'
  import { computed, onBeforeUnmount, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleAgentTools,
    sampleDiagnosisFields,
    sampleGenerativeActions,
    sampleSuggestions
  } from '../blocks/ai-chat.sample'
  import AiChat from '../blocks/ai-chat.vue'
  import AiChatMetricsView from '../blocks/ai-chat-metrics-view.vue'
  import AiChatStructuredFields from '../blocks/ai-chat-structured-fields.vue'
  import { answerFor } from '../lib/assistant'
  import { actionOutcome, whenSettled } from '../lib/assistant-actions'
  import {
    assistantConnection,
    deployWorkload,
    getMetricsClient,
    purgeCache,
    renderUiClient
  } from '../lib/assistant-model'
  import { chatThread, saveChatThread, startChat } from '../lib/copilot-chats'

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
  const router = useRouter()
  const chatIdOf = (value: unknown) => (typeof value === 'string' ? value : '')
  const saveThread = (id: string) => {
    if (id) saveChatThread(id, messages.value as unknown as AiChatMessage[])
  }
  const adopted = ref('')

  watch(
    () => chatIdOf(route.params.chatId),
    (chatId, previous) => {
      saveThread(previous || adopted.value)
      if (chatId && chatId === adopted.value) return
      adopted.value = ''
      setMessages(toChat(chatId ? chatThread(chatId) : []))
    },
    { immediate: true }
  )

  watch(
    () => messages.value.length,
    () => {
      if (chatIdOf(route.params.chatId) || adopted.value) return
      const first = messages.value.find((message) => message.role === 'user')
      if (!first) return
      const title = first.parts.map((part) => (part.type === 'text' ? part.content : '')).join('')
      adopted.value = startChat(title || LABELS.heading)
    }
  )

  watch(
    () =>
      Boolean(adopted.value) &&
      !isLoading.value &&
      !interrupts.value.length &&
      !chatIdOf(route.params.chatId),
    (ready) => {
      if (ready) void router.replace(`/app/assistant/c/${adopted.value}`)
    }
  )

  onBeforeUnmount(() => saveThread(chatIdOf(route.params.chatId) || adopted.value))

  const newChat = () => {
    if (!chatIdOf(route.params.chatId)) {
      clear()
      return
    }
    void router.push('/app/assistant')
  }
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
    const outcome = actionOutcome(action, sampleGenerativeActions)
    if ('refused' in outcome) {
      toast.warning(outcome.refused, { closable: true })
      return
    }
    void whenSettled(isLoading).then(() =>
      sendMessage(outcome.prompt, { body: { model: modelKey.value, tools: toolKeys.value } })
    )
  }

  const LABELS = {
    heading: 'Agent',
    conversation: 'Conversation with the Agent',
    disclaimer: 'The Agent can make mistakes. Check important information before you act on it.'
  }
</script>

<template>
  <AiChat
    :history="false"
    :labels="LABELS"
    :messages="withSources"
    :follow-ups="followUps"
    :suggestions="suggestions"
    :loading="isLoading"
    :error="error"
    :tools="sampleAgentTools"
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
    @new-chat="newChat"
  >
    <template #tool="{ call, result, status }">
      <GenerativeView
        v-if="
          call.name === 'render_ui' &&
          (generativeTreeOf(call.input, call.arguments).length || status === 'streaming')
        "
        :tree="generativeTreeOf(call.input, call.arguments)"
        :streaming="status === 'streaming'"
        @action="(_event, action) => runAction(action)"
      />
      <AiChatMetricsView
        v-else-if="call.name === 'get_metrics'"
        :call="call"
        :result="result"
        :status="status"
        aria-label="shop.example.com, last hour"
      />
    </template>
    <template #structured="{ part, data }">
      <AiChatStructuredFields
        :data="data"
        :fields="sampleDiagnosisFields"
        :streaming="part.status === 'streaming'"
        aria-label="acme-store diagnosis"
      />
    </template>
  </AiChat>
</template>
