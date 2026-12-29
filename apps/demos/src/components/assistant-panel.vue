<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { toast } from '@aziontech/ui/toast'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { type GenerativeAction, generativeTreeOf } from '@aziontech/ui/utils/generative'
  import { type UIMessage, useChat } from '@tanstack/ai-vue'
  import { onBeforeUnmount } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    sampleAgentTools,
    sampleDiagnosisFields,
    sampleGenerativeActions
  } from '../blocks/ai-chat.sample'
  import {
    sampleAccessModes,
    sampleContexts,
    sampleModels,
    sampleModes,
    sampleProviders,
    sampleSpeeds,
    sampleSuggestions,
    sampleToggles,
    sampleTools
  } from '../blocks/ai-chat-drawer.sample'
  import AiChatDrawer from '../blocks/ai-chat-drawer.vue'
  import AiChatStructuredFields from '../blocks/ai-chat-drawer-ai-chat-structured-fields.vue'
  import AiChatMetricsView from '../blocks/ai-chat-metrics-view.vue'
  import { actionOutcome, whenSettled } from '../lib/assistant-actions'
  import {
    assistantConnection,
    deployWorkload,
    getMetricsClient,
    purgeCache,
    renderUiClient
  } from '../lib/assistant-model'
  import { branchChat, chatPath, findChat, saveChatThread, startChat } from '../lib/copilot-chats'
  import { panelChat, panels, usePanelOpen } from '../lib/panels'

  type ChatMessages = Parameters<ReturnType<typeof useChat>['setMessages']>[0]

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
    threadId: 'demo-assistant-panel',
    initialMessages: [...panelChat.messages] as unknown as UIMessage[],
    tools: [deployWorkload, getMetricsClient, renderUiClient, purgeCache]
  })

  onBeforeUnmount(() => {
    panelChat.messages = messages.value as unknown as AiChatMessage[]
  })

  const open = usePanelOpen('assistant')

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

  function edit(message: AiChatMessage, text: string) {
    const at = messages.value.findIndex((entry) => entry.id === message.id)
    setMessages(messages.value.slice(0, at) as unknown as ChatMessages)
    void sendMessage(text, { body: { model: panelChat.model, tools: panelChat.tools } })
  }

  const router = useRouter()

  const saveConversation = () => {
    const list = messages.value as unknown as AiChatMessage[]
    if (!findChat(panelChat.savedId)) {
      const question = list.find((message) => message.role === 'user')
      const title = question?.parts
        .map((part) => (part.type === 'text' ? part.content : ''))
        .join('')
        .trim()
      panelChat.savedId = startChat(title || 'New chat')
    }
    saveChatThread(panelChat.savedId, list)
    return panelChat.savedId
  }

  const share = async () => {
    const { href } = router.resolve(chatPath(saveConversation()))
    if (await copyText(new URL(href, globalThis.location.origin).href))
      toast.success('Link copied.', { closable: true })
    else toast.error('The link could not be copied.', { closable: true })
  }

  const branch = (message: AiChatMessage) => {
    const id = saveConversation()
    router.push(chatPath(branchChat(id, messages.value as unknown as AiChatMessage[], message.id)))
  }

  const newChat = () => {
    panelChat.savedId = ''
    clear()
  }

  function runAction(action: GenerativeAction) {
    const outcome = actionOutcome(action, sampleGenerativeActions)
    if ('refused' in outcome) {
      toast.warning(outcome.refused, { closable: true })
      return
    }
    void whenSettled(isLoading).then(() =>
      sendMessage(outcome.prompt, { body: { model: panelChat.model, tools: panelChat.tools } })
    )
  }

  const LABELS = {
    heading: 'Agent',
    conversation: 'Conversation with the Agent',
    startDescription:
      'The Agent reads your settings and metrics to answer. It cites the documentation it uses.',
    disclaimer: 'The Agent can make mistakes. Check important information before you act on it.'
  }
</script>

<template>
  <AiChatDrawer
    v-model:open="open"
    v-model:dock="panels.assistant.dock"
    v-model:model-key="panelChat.model"
    v-model:tool-keys="panelChat.tools"
    v-model:context-key="panelChat.context"
    :labels="LABELS"
    :providers="sampleProviders"
    :models="sampleModels"
    :modes="sampleModes"
    :contexts="sampleContexts"
    :speeds="sampleSpeeds"
    :toggles="sampleToggles"
    :access-modes="sampleAccessModes"
    :tool-options="sampleTools"
    :favorite-keys="['gemini-4-neon', 'claude-opus-4-5']"
    :messages="messages"
    :suggestions="suggestions"
    :loading="isLoading"
    :error="error"
    :tools="sampleAgentTools"
    :interrupts="interrupts"
    :interrupt-errors="interruptErrors"
    :queue="queue"
    :connection="connectionStatus"
    :voice="false"
    @send="
      (_event, content) =>
        sendMessage(content, { body: { model: panelChat.model, tools: panelChat.tools } })
    "
    @answer-tool="(_event, answer) => addToolResult(answer)"
    @retry-interrupts="retryInterrupts()"
    @remove-queued="(_event, item) => cancelQueued(item.id)"
    @stop="stop()"
    @retry="reload()"
    @edit="(_event, message, text) => edit(message, text)"
    @version-change="(next) => setMessages(next as unknown as ChatMessages)"
    @new-chat="newChat"
    @share="share"
    @branch="(_event, message) => branch(message)"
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
  </AiChatDrawer>
</template>
