import {
  type GenerativeTree,
  loadGenerativeCatalog,
  validateGenerativeTree
} from '@aziontech/ui/utils/generative'
import generativeViewHtml from '@aziontech/ui-mcp/dist/generative-view.html?raw'
import { chat, chatParamsFromRequestBody, type ModelMessage, toolDefinition } from '@tanstack/ai'
import { type FakeResponse, type FakeResponseStep, fakeText } from '@tanstack/ai/testing'
import { stream } from '@tanstack/ai-vue'

const GENERATIVE_VIEW_URI = 'ui://azion-ui/generative-view'
const MCP_APP_MIME_TYPE = 'text/html;profile=mcp-app'

export const ALLOWED_VIEW_ACTIONS = ['purge_cache']

const trafficView: GenerativeTree = [
  {
    component: 'StatTileGroup',
    key: 'traffic',
    props: { ariaLabel: 'Traffic of acme-store, last hour' },
    children: [
      {
        component: 'StatTile',
        key: 'requests',
        props: { label: 'Requests', value: 182400, delta: 4.2, deltaLabel: 'vs last hour' }
      },
      {
        component: 'StatTile',
        key: 'cache',
        props: { label: 'Cache hit ratio', value: 94.2, unit: '%' }
      },
      {
        component: 'StatTile',
        key: 'errors',
        props: { label: 'Error rate', value: 0.3, unit: '%', delta: -0.1, inverse: true }
      }
    ]
  },
  {
    component: 'Button',
    key: 'purge',
    props: { label: 'Purge cache', variant: 'secondary' },
    action: { name: 'purge_cache', args: { domain: 'shop.example.com' } }
  }
]

const renderUi = toolDefinition({
  name: 'render_ui',
  description: 'Show the reader a generated view drawn with Azion UI components',
  inputSchema: {
    type: 'object',
    properties: {
      tree: { type: 'array' },
      title: { type: 'string' }
    },
    required: ['tree']
  },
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

const textOf = (message: ModelMessage | undefined): string =>
  typeof message?.content === 'string'
    ? message.content
    : (message?.content ?? []).map((part) => (part.type === 'text' ? part.content : '')).join('')

const reply: FakeResponseStep = ({ request }): FakeResponse => {
  const last = request.messages[request.messages.length - 1]
  if (last?.role === 'tool') {
    return { text: 'The view above has the last hour of acme-store. Purge the cache from it.' }
  }
  if (/traffic|view/i.test(textOf(last))) {
    return {
      text: 'Drawing the traffic of acme-store.',
      toolCalls: [
        { name: 'render_ui', input: { tree: trafficView, title: 'Traffic of acme-store' } }
      ]
    }
  }
  return { text: 'Ask for the traffic of acme-store and I will draw it as a view.' }
}

const model = fakeText({ tokensPerSecond: 120 })

export const mcpAppConnection = stream(async function* (_messages, _data, _signal, input) {
  model.setResponses([reply, reply])
  const params = await chatParamsFromRequestBody(input)
  yield* chat({
    adapter: model,
    messages: params.messages,
    threadId: params.threadId,
    runId: params.runId,
    tools: [renderUiServer]
  })
})

export const mcpAppTools = {
  render_ui: { title: 'Traffic view from the Azion UI MCP server' }
}
