<script setup lang="ts">
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { useChat } from '@tanstack/ai-vue'

  import AiChat from '../blocks/ai-chat.vue'
  import { mcpAppConnection, mcpAppTools, useMcpAppHost } from '../lib/mcp-app-model'
  import { resolvedTheme, settings } from '../lib/settings'

  const { messages, isLoading, error, sendMessage, stop, reload, clear } = useChat({
    connection: mcpAppConnection,
    threadId: 'demo-mcp-app'
  })

  const suggestions: SuggestionGroupItem[] = [
    { id: 'traffic', label: 'Show the traffic of acme-store', icon: 'az az-chart-line' }
  ]

  const { onAppMessage } = useMcpAppHost(messages, () => ({
    theme: resolvedTheme.value,
    displayMode: 'inline',
    locale: settings.locale
  }))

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
    :messages="messages"
    :suggestions="suggestions"
    :loading="isLoading"
    :error="error"
    :tools="mcpAppTools"
    :voice="false"
    @send="(_event, content) => sendMessage(content)"
    @stop="stop()"
    @retry="reload()"
    @new-chat="clear()"
    @app-message="onAppMessage"
  />
</template>
