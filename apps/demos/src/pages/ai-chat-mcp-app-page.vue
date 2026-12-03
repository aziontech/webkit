<script setup lang="ts">
  import type { McpAppFrameMessage } from '@aziontech/ui/mcp-app-frame'
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import type { AiChatUiResourcePart } from '@aziontech/ui/utils/ai-chat'
  import { useChat } from '@tanstack/ai-vue'
  import { watch } from 'vue'

  import AiChat from '../blocks/ai-chat.vue'
  import { ALLOWED_VIEW_ACTIONS, mcpAppConnection, mcpAppTools } from '../lib/mcp-app-model'
  import { resolvedTheme, settings } from '../lib/settings'

  type Reply = (message: McpAppFrameMessage) => void

  const { messages, isLoading, error, sendMessage, stop, reload, clear } = useChat({
    connection: mcpAppConnection,
    threadId: 'demo-mcp-app'
  })

  const suggestions: SuggestionGroupItem[] = [
    { id: 'traffic', label: 'Show the traffic of acme-store', icon: 'az az-chart-line' }
  ]

  const replies = new Map<string, Reply>()

  const hostContext = () => ({
    theme: resolvedTheme.value,
    displayMode: 'inline',
    locale: settings.locale
  })

  watch(resolvedTheme, () => {
    for (const reply of replies.values()) {
      reply({
        jsonrpc: '2.0',
        method: 'ui/notifications/host-context-changed',
        params: hostContext()
      })
    }
  })

  function inputOf(toolCallId: string): Record<string, unknown> {
    for (const message of messages.value) {
      for (const part of message.parts) {
        if (part.type !== 'tool-call' || part.id !== toolCallId) continue
        try {
          const input: unknown = JSON.parse(part.arguments)
          return input && typeof input === 'object' ? (input as Record<string, unknown>) : {}
        } catch {
          return {}
        }
      }
    }
    return {}
  }

  function domainOf(args: unknown): string {
    const domain = args && typeof args === 'object' ? Reflect.get(args, 'domain') : undefined
    return typeof domain === 'string' ? domain : 'the domain'
  }

  function onAppMessage(message: McpAppFrameMessage, part: AiChatUiResourcePart, reply: Reply) {
    if (!('jsonrpc' in message)) return
    if (message.method === 'ui/initialize' && message.id !== undefined) {
      replies.set(part.toolCallId, reply)
      reply({
        jsonrpc: '2.0',
        id: message.id,
        result: {
          protocolVersion: '2026-01-26',
          hostInfo: { name: 'Azion UI demos', version: '0.1.0' },
          hostCapabilities: {},
          hostContext: hostContext()
        }
      })
      return
    }
    if (message.method === 'ui/notifications/initialized') {
      const input = inputOf(part.toolCallId)
      reply({ jsonrpc: '2.0', method: 'ui/notifications/tool-input', params: { arguments: input } })
      reply({
        jsonrpc: '2.0',
        method: 'ui/notifications/tool-result',
        params: { content: [{ type: 'text', text: 'Shown.' }], structuredContent: input }
      })
      return
    }
    if (message.method === 'tools/call' && message.id !== undefined) {
      const params = message.params && !Array.isArray(message.params) ? message.params : {}
      const name = String(params['name'] ?? '')
      reply(
        ALLOWED_VIEW_ACTIONS.includes(name)
          ? {
              jsonrpc: '2.0',
              id: message.id,
              result: {
                content: [
                  { type: 'text', text: `Purged the cache of ${domainOf(params['arguments'])}.` }
                ]
              }
            }
          : {
              jsonrpc: '2.0',
              id: message.id,
              error: { code: -32000, message: 'This action is not available here.' }
            }
      )
    }
  }
</script>

<template>
  <AiChat
    class="max-md:[&_span:has(>button[aria-label='Open_conversation_history'])]:hidden"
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
