import type { McpAppFrameMessage } from '@aziontech/ui/mcp-app-frame'
import type { AiChatMessage, AiChatUiResourcePart } from '@aziontech/ui/utils/ai-chat'
import { loadGenerativeCatalog, validateGenerativeTree } from '@aziontech/ui/utils/generative'
import generativeViewHtml from '@aziontech/ui-mcp/dist/generative-view.html?raw'
import { chat } from '@tanstack/ai'
import { type FakeResponse, type FakeResponseStep, fakeText } from '@tanstack/ai/testing'
import { type Ref, watch } from 'vue'

import { sampleTrafficView } from '../blocks/ai-chat.sample'
import { chatOptionsOf, fakeConnection, renderUiTool, textOf } from './fake-model'

const GENERATIVE_VIEW_URI = 'ui://azion-ui/generative-view'
const MCP_APP_MIME_TYPE = 'text/html;profile=mcp-app'

const ALLOWED_VIEW_ACTIONS = ['purge_cache']

const renderUi = renderUiTool({
  description: 'Show the reader a generated view drawn with Azion UI components',
  title: true,
  metadata: {
    mcp: {
      serverId: 'azion-ui',
      serverToolName: 'render_ui',
      uiResourceUri: GENERATIVE_VIEW_URI,
      readResource: async (uri: string) => ({
        contents: [{ uri, mimeType: MCP_APP_MIME_TYPE, text: generativeViewHtml }]
      })
    }
  }
})

const treeOf = (input: unknown): unknown =>
  input && typeof input === 'object' ? Reflect.get(input, 'tree') : undefined

const renderUiServer = renderUi.server(async (input) => {
  const issues = validateGenerativeTree(treeOf(input), await loadGenerativeCatalog())
  if (issues.length) {
    throw new Error(issues.map((issue) => `${issue.path} ${issue.message}`).join('\n'))
  }
  return { ok: true, shown: true }
})

const reply: FakeResponseStep = ({ request }): FakeResponse => {
  const last = request.messages[request.messages.length - 1]
  if (last?.role === 'tool') {
    return { text: 'The view above has the last hour of acme-store. Purge the cache from it.' }
  }
  if (/traffic|view/i.test(textOf(last))) {
    return {
      text: 'Drawing the traffic of acme-store.',
      toolCalls: [
        { name: 'render_ui', input: { tree: sampleTrafficView, title: 'Traffic of acme-store' } }
      ]
    }
  }
  return { text: 'Ask for the traffic of acme-store and I will draw it as a view.' }
}

const model = fakeText({ tokensPerSecond: 120 })

export const mcpAppConnection = fakeConnection((params) => {
  model.setResponses([reply, reply])
  const { messages, threadId, runId } = chatOptionsOf(params)
  return chat({ adapter: model, messages, threadId, runId, tools: [renderUiServer] })
})

export const mcpAppTools = {
  render_ui: { title: 'Traffic view from the Azion UI MCP server' }
}

type Reply = (message: McpAppFrameMessage) => void

export interface McpAppHostContext {
  theme: string
  displayMode: string
  locale: string
}

function inputOf(messages: readonly AiChatMessage[], toolCallId: string): Record<string, unknown> {
  for (const message of messages) {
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

function toolCallReply(id: string | number, params: unknown): McpAppFrameMessage {
  const fields = params && typeof params === 'object' && !Array.isArray(params) ? params : {}
  const name = String(Reflect.get(fields, 'name') ?? '')
  if (!ALLOWED_VIEW_ACTIONS.includes(name)) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32000, message: 'This action is not available here.' }
    }
  }
  const text = `Purged the cache of ${domainOf(Reflect.get(fields, 'arguments'))}.`
  return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } }
}

export function useMcpAppHost(
  messages: Readonly<Ref<readonly AiChatMessage[]>>,
  hostContext: () => McpAppHostContext
) {
  const replies = new Map<string, Reply>()

  watch(hostContext, (params) => {
    for (const send of replies.values()) {
      send({
        jsonrpc: '2.0',
        method: 'ui/notifications/host-context-changed',
        params: { ...params }
      })
    }
  })

  function onAppMessage(message: McpAppFrameMessage, part: AiChatUiResourcePart, send: Reply) {
    if (!('jsonrpc' in message)) return
    if (message.method === 'ui/initialize' && message.id !== undefined) {
      replies.set(part.toolCallId, send)
      send({
        jsonrpc: '2.0',
        id: message.id,
        result: {
          protocolVersion: '2026-01-26',
          hostInfo: { name: 'Azion UI demos', version: '0.1.0' },
          hostCapabilities: {},
          hostContext: { ...hostContext() }
        }
      })
      return
    }
    if (message.method === 'ui/notifications/initialized') {
      const input = inputOf(messages.value, part.toolCallId)
      send({ jsonrpc: '2.0', method: 'ui/notifications/tool-input', params: { arguments: input } })
      send({
        jsonrpc: '2.0',
        method: 'ui/notifications/tool-result',
        params: { content: [{ type: 'text', text: 'Shown.' }], structuredContent: input }
      })
      return
    }
    if (message.method === 'tools/call' && message.id !== undefined) {
      send(toolCallReply(message.id, message.params))
    }
  }

  return { onAppMessage }
}
