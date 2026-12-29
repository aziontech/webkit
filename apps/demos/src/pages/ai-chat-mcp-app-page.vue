<script setup lang="ts">
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import type { AiChatMessage, AiChatSendContent } from '@aziontech/ui/utils/ai-chat'
  import { useChat } from '@tanstack/ai-vue'
  import { computed, onBeforeUnmount, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import AiChat from '../blocks/ai-chat.vue'
  import {
    chatComposer,
    chatOptions,
    chatPath,
    chatThread,
    chatTitleOf,
    findChat,
    saveChatThread,
    startChat
  } from '../lib/copilot-chats'
  import { mcpAppConnection, mcpAppTools, useMcpAppHost } from '../lib/mcp-app-model'
  import { resolvedTheme, settings } from '../lib/settings'
  import AiChatConversation from './ai-chat-conversation.vue'

  const HOME = '/console/assistant/mcp-app'

  const { messages, isLoading, error, sendMessage, stop, reload, clear, setMessages } = useChat({
    connection: mcpAppConnection,
    threadId: 'demo-mcp-app'
  })

  type ChatMessages = Parameters<typeof setMessages>[0]

  const toChat = (list: readonly AiChatMessage[]) => list as unknown as ChatMessages

  const suggestions: SuggestionGroupItem[] = [
    { id: 'traffic', label: 'Show the traffic of acme-store', icon: 'az az-chart-line' }
  ]

  const { onAppMessage } = useMcpAppHost(messages, () => ({
    theme: resolvedTheme.value,
    displayMode: 'inline',
    locale: settings.locale
  }))

  const route = useRoute()
  const router = useRouter()
  const chatId = computed(() => (typeof route.query.chat === 'string' ? route.query.chat : ''))
  const chatView = ref(0)
  let shownChatId = ''

  const saveShown = () => {
    if (isLoading.value) stop()
    if (findChat(shownChatId))
      saveChatThread(shownChatId, messages.value as unknown as AiChatMessage[])
  }

  watch(
    chatId,
    (next) => {
      if (next === shownChatId || route.path !== HOME) return
      saveShown()
      shownChatId = next
      setMessages(toChat(next ? chatThread(next) : []))
      chatView.value += 1
    },
    { immediate: true }
  )

  onBeforeUnmount(saveShown)

  function send(content: AiChatSendContent) {
    if (!shownChatId) {
      shownChatId = startChat(chatTitleOf(content), true)
      void router.replace(chatPath(shownChatId))
    }
    void sendMessage(content)
  }

  function edit(message: AiChatMessage, text: string) {
    const at = messages.value.findIndex((entry) => entry.id === message.id)
    setMessages(messages.value.slice(0, at))
    send(text)
  }

  const newChat = () => {
    if (shownChatId) void router.push(HOME)
    else clear()
  }
</script>

<template>
  <AiChatConversation
    v-slot="{ actions, threads, labels }"
    :chat-id="chatId"
    :home="HOME"
  >
    <AiChat
      v-bind="chatOptions"
      :key="chatView"
      :history="false"
      :labels="labels"
      :threads="threads"
      :active-key="chatId || null"
      :messages="messages"
      :suggestions="suggestions"
      :loading="isLoading"
      :error="error"
      :tools="mcpAppTools"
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
      @stop="stop()"
      @retry="reload()"
      @edit="(_event, message, text) => edit(message, text)"
      @version-change="(next) => setMessages(toChat(next))"
      @new-chat="newChat"
      @app-message="onAppMessage"
      @share="actions.share()"
      @branch="(_event, message) => actions.branch(messages, message)"
      @share-chat="actions.share()"
      @rename-chat="actions.rename()"
      @archive-chat="actions.archive()"
      @remove-chat="actions.remove()"
    />
  </AiChatConversation>
</template>
