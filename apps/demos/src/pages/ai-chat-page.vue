<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { toast } from '@aziontech/ui/toast'
  import type { AiChatMessage, AiChatSendContent } from '@aziontech/ui/utils/ai-chat'
  import { type GenerativeAction, generativeTreeOf } from '@aziontech/ui/utils/generative'
  import { useChat } from '@tanstack/ai-vue'
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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
  import {
    chatComposer,
    chatOptions,
    chatPath,
    chatThread,
    chatTitleOf,
    findChat,
    holdFirstSend,
    newChatProject,
    saveChatThread,
    savedAnswer,
    startChat,
    takeFirstSend
  } from '../lib/copilot-chats'
  import { useDemoState } from '../lib/demo-state'
  import AiChatConversation from './ai-chat-conversation.vue'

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
  const chatHome = route.path.startsWith('/console/chat') ? '/console/chat' : '/console/assistant'
  const { state, clear: clearState } = useDemoState()
  const restoring = computed(() => isHydrating.value || state.value === 'loading')
  const failure = computed(() =>
    state.value === 'error' && messages.value.length > 0 && !isLoading.value
      ? { message: 'The server did not answer.' }
      : error.value
  )
  const chatIdOf = (value: unknown) => (typeof value === 'string' ? value : '')
  const saveThread = (id: string) => {
    if (findChat(id)) saveChatThread(id, messages.value as unknown as AiChatMessage[])
  }

  const chatId = computed(() => chatIdOf(route.params.chatId))
  const chatView = ref(0)
  let shownChatId = ''
  let mounted = false

  function sendHeld(): boolean {
    const held = takeFirstSend(shownChatId)
    if (held === undefined) return false
    send(held)
    return true
  }

  watch(
    chatId,
    (next) => {
      if (isLoading.value) stop()
      saveThread(shownChatId)
      shownChatId = next
      setMessages(toChat(next ? chatThread(next) : []))
      if (mounted && !sendHeld()) chatView.value += 1
    },
    { immediate: true }
  )

  onMounted(() => {
    mounted = true
    sendHeld()
  })

  onBeforeUnmount(() => {
    if (isLoading.value) stop()
    saveThread(shownChatId)
  })

  function send(content: AiChatSendContent) {
    if (shownChatId) {
      if (state.value) clearState()
      void sendMessage(content, {
        body: { model: chatComposer.modelKey, tools: chatComposer.toolKeys }
      })
      return
    }
    const id = startChat(chatTitleOf(content))
    holdFirstSend(id, content)
    void router.replace(chatPath(id, chatHome))
  }

  const newChat = () => {
    newChatProject.value = ''
    if (!chatId.value) {
      clear()
      return
    }
    void router.push(chatHome)
  }

  function retry() {
    if (state.value) clearState()
    void reload()
  }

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

  const answerAt = (index: number) =>
    savedAnswer(messages.value[index]?.id ?? '') ?? answerFor(questionBefore(index))

  const withSources = computed<AiChatMessage[]>(() =>
    messages.value.map((message, index) =>
      message.role === 'assistant' && !message.parts.some((part) => part.type === 'tool-call')
        ? {
            ...message,
            metadata: { ...message.metadata, sources: answerAt(index).sources }
          }
        : message
    )
  )

  const shownMessages = computed(() => (state.value === 'loading' ? [] : withSources.value))

  function edit(message: AiChatMessage, text: string) {
    const at = messages.value.findIndex((entry) => entry.id === message.id)
    setMessages(messages.value.slice(0, at))
    send(text)
  }

  const followUps = computed(() => {
    const last = withSources.value[withSources.value.length - 1]
    if (isLoading.value || last?.role !== 'assistant' || !last.metadata?.sources) return []
    return answerAt(withSources.value.length - 1).followUps
  })

  function runAction(action: GenerativeAction) {
    const outcome = actionOutcome(action, sampleGenerativeActions)
    if ('refused' in outcome) {
      toast.warning(outcome.refused, { closable: true })
      return
    }
    void whenSettled(isLoading).then(() => send(outcome.prompt))
  }
</script>

<template>
  <AiChatConversation
    v-slot="{ actions, threads, labels }"
    :chat-id="chatId"
    :home="chatHome"
  >
    <AiChat
      v-bind="chatOptions"
      :key="chatView"
      :history="false"
      :labels="labels"
      :threads="threads"
      :active-key="chatId || null"
      :messages="shownMessages"
      :follow-ups="followUps"
      :suggestions="suggestions"
      :loading="isLoading"
      :error="failure"
      :tools="sampleAgentTools"
      :interrupts="interrupts"
      :queue="queue"
      :more-messages="hasOlderMessages"
      :loading-more="loadingOlder"
      :connection="connectionStatus"
      :resuming="resuming"
      :interrupt-errors="interruptErrors"
      :hydrating="restoring"
      :session-generating="sessionGenerating"
      :voice="false"
      v-model:model-key="chatComposer.modelKey"
      v-model:tool-keys="chatComposer.toolKeys"
      v-model:mode-key="chatComposer.modeKey"
      v-model:context-key="chatComposer.contextKey"
      v-model:access-key="chatComposer.accessKey"
      v-model:speed-key="chatComposer.speedKey"
      v-model:toggle-keys="chatComposer.toggleKeys"
      v-model:favorite-keys="chatComposer.favoriteKeys"
      @send="(_event, content) => send(content)"
      @answer-tool="(_event, answer) => addToolResult(answer)"
      @retry-interrupts="retryInterrupts()"
      @remove-queued="(_event, item) => cancelQueued(item.id)"
      @load-more="loadOlder()"
      @stop="stop()"
      @retry="retry"
      @edit="(_event, message, text) => edit(message, text)"
      @version-change="(next) => setMessages(toChat(next))"
      @new-chat="newChat"
      @share="actions.share()"
      @branch="(_event, message) => actions.branch(shownMessages, message)"
      @share-chat="actions.share()"
      @rename-chat="actions.rename()"
      @archive-chat="actions.archive()"
      @remove-chat="actions.remove()"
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
  </AiChatConversation>
</template>
