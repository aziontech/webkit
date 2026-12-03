import { render, screen, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, type PropType } from 'vue'

import AiChatDrawer from '../../../../blocks/ai/ai-chat-drawer/ai-chat-drawer.vue'
import ToolViews from '../../../../blocks/ai/ai-chat-drawer/variants/tool-views.vue'
import type {
  AiChatMessage,
  AiChatStructuredOutputPart,
  AiChatTool,
  AiChatToolCallPart,
  AiChatToolResultPart
} from '../../../utils/ai-chat'

interface ToolScope {
  call: AiChatToolCallPart
  result?: AiChatToolResultPart
  status: string
  tool?: AiChatTool
}

interface StructuredScope {
  part: AiChatStructuredOutputPart
  data: unknown
}

const prompt: AiChatMessage = {
  id: 'u1',
  role: 'user',
  parts: [{ type: 'text', content: 'How is storefront doing?' }]
}

const answer = (parts: AiChatMessage['parts']): AiChatMessage[] => [
  prompt,
  { id: 'a1', role: 'assistant', parts }
]

const metricsCall: AiChatToolCallPart = {
  type: 'tool-call',
  id: 'call-1',
  name: 'get_workload_metrics',
  arguments: '{"workload":"storefront"}',
  input: { workload: 'storefront' },
  state: 'input-complete'
}

const metricsResult: AiChatToolResultPart = {
  type: 'tool-result',
  toolCallId: 'call-1',
  content: '{"errorRate":4.2}',
  state: 'complete'
}

const q = (selector: string) => document.body.querySelector(selector)

const shown = () => waitFor(() => expect(q('[data-testid="chat-message"]')).not.toBeNull())

const tools: Record<string, AiChatTool> = {
  get_workload_metrics: { title: 'Read workload metrics' }
}

function host(
  toolScopes: ToolScope[] = [],
  structuredScopes: StructuredScope[] = [],
  viewTools: string[] = ['get_workload_metrics']
) {
  return defineComponent({
    props: {
      messages: { type: Array as PropType<AiChatMessage[]>, required: true },
      loading: { type: Boolean, default: false }
    },
    setup(props) {
      return () =>
        h(
          AiChatDrawer,
          { messages: props.messages, loading: props.loading, tools },
          {
            tool: (scope: ToolScope) => {
              toolScopes.push(scope)
              return viewTools.includes(scope.call.name)
                ? h('p', { 'data-testid': 'metrics-view' }, `Error rate ${scope.status}`)
                : null
            },
            structured: (scope: StructuredScope) => {
              structuredScopes.push(scope)
              return h('p', { 'data-testid': 'structured-view' }, JSON.stringify(scope.data))
            }
          }
        )
    }
  })
}

describe('ai/ai-chat-drawer tool slot', () => {
  it('draws the app view under a completed call with its call, result, status and tool', async () => {
    const toolScopes: ToolScope[] = []
    render(host(toolScopes), {
      props: { messages: answer([metricsCall, metricsResult]) }
    })
    await shown()
    const row = q('[data-testid="tool-call"]')
    const wrapper = q('[data-testid="ai-chat-tool-segment__view"]')
    expect(row).toHaveAttribute('data-status', 'success')
    expect(wrapper?.textContent).toBe('Error rate success')
    expect(row!.compareDocumentPosition(wrapper!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const scope = toolScopes.at(-1)!
    expect(scope.call.id).toBe('call-1')
    expect(scope.result?.toolCallId).toBe('call-1')
    expect(scope.status).toBe('success')
    expect(scope.tool).toEqual(tools['get_workload_metrics'])
  })

  it('passes no tool entry for a tool the app does not describe', async () => {
    const toolScopes: ToolScope[] = []
    render(host(toolScopes, [], ['list_domains']), {
      props: { messages: answer([{ ...metricsCall, name: 'list_domains' }]) }
    })
    await shown()
    expect(toolScopes.at(-1)?.tool).toBeUndefined()
    expect(toolScopes.at(-1)?.status).toBe('running')
  })

  it('draws no wrapper when the slot renders nothing for a call', async () => {
    render(host([], [], []), {
      props: { messages: answer([{ ...metricsCall, name: 'list_domains' }]) }
    })
    await shown()
    expect(q('[data-testid="tool-call"]')).not.toBeNull()
    expect(q('[data-testid="ai-chat-tool-segment__view"]')).toBeNull()
  })

  it('keeps the row without the view while the call waits for approval or was denied', async () => {
    const pending: AiChatToolCallPart = {
      ...metricsCall,
      state: 'approval-requested',
      approval: { id: 'approval-1', needsApproval: true }
    }
    const toolScopes: ToolScope[] = []
    const view = render(host(toolScopes), { props: { messages: answer([pending]) } })
    await shown()
    expect(q('[data-testid="tool-approval"]')).not.toBeNull()
    expect(q('[data-testid="ai-chat-tool-segment__view"]')).toBeNull()
    await view.rerender({
      messages: answer([
        { ...pending, approval: { id: 'approval-1', needsApproval: true, approved: false } }
      ])
    })
    await shown()
    expect(q('[data-testid="ai-chat-tool-segment__view"]')).toBeNull()
    expect(toolScopes).toHaveLength(0)
    await view.rerender({
      messages: answer([
        {
          ...pending,
          state: 'approval-responded',
          approval: { id: 'approval-1', needsApproval: true, approved: true }
        },
        metricsResult
      ])
    })
    await shown()
    expect(q('[data-testid="ai-chat-tool-segment__view"]')?.textContent).toBe('Error rate success')
  })

  it('keeps the tool row output beside the view', async () => {
    render(host(), { props: { messages: answer([metricsCall, metricsResult]) } })
    await shown()
    expect(q('[data-testid="tool-call"]')).not.toBeNull()
    expect(screen.getByTestId('metrics-view')).toBeInTheDocument()
  })
})

describe('ai/ai-chat-drawer structured slot', () => {
  it('replaces the JSON with the app view and hands it the partial data while it streams', async () => {
    const structuredScopes: StructuredScope[] = []
    const view = render(host([], structuredScopes), {
      props: {
        messages: answer([
          {
            type: 'structured-output',
            status: 'streaming',
            raw: '{"cause":"Origin time',
            partial: { cause: 'Origin time' }
          }
        ]),
        loading: true
      }
    })
    await shown()
    expect(q('[data-testid="code-block"]')).toBeNull()
    expect(screen.getByTestId('structured-view').textContent).toBe('{"cause":"Origin time"}')
    expect(structuredScopes.at(-1)?.part.status).toBe('streaming')
    await view.rerender({
      messages: answer([
        {
          type: 'structured-output',
          status: 'complete',
          raw: '{"cause":"Origin timeout"}',
          partial: { cause: 'Origin timeout' },
          data: { cause: 'Origin timeout', origin: 'origin.example.com' }
        }
      ]),
      loading: false
    })
    await shown()
    expect(screen.getByTestId('structured-view').textContent).toBe(
      '{"cause":"Origin timeout","origin":"origin.example.com"}'
    )
  })

  it('keeps the JSON when the app leaves the slot out', async () => {
    render(AiChatDrawer, {
      props: {
        messages: answer([
          {
            type: 'structured-output',
            status: 'complete',
            raw: '{"plan":"Business"}',
            data: { plan: 'Business' }
          }
        ])
      }
    })
    await shown()
    expect(q('[data-testid="code-block"]')?.textContent).toContain('"plan": "Business"')
  })

  it('still shows the Alert for a failed structured answer, without calling the slot', async () => {
    const structuredScopes: StructuredScope[] = []
    render(host([], structuredScopes), {
      props: {
        messages: answer([
          {
            type: 'structured-output',
            status: 'error',
            raw: '',
            errorMessage: 'The diagnosis is missing.'
          }
        ])
      }
    })
    await shown()
    expect(document.body.textContent).toContain('The structured answer failed')
    expect(document.body.textContent).toContain('The diagnosis is missing.')
    expect(screen.queryByTestId('structured-view')).toBeNull()
    expect(structuredScopes).toHaveLength(0)
  })
})

describe('ai/ai-chat-drawer ToolViews variant', () => {
  it('draws the metrics as stat tiles under the row and the diagnosis as a key-value list', async () => {
    render(ToolViews)
    await shown()
    expect(q('[data-testid="tool-call"]')).not.toBeNull()
    expect(screen.getByRole('group', { name: 'Storefront, last hour' })).toBeInTheDocument()
    expect(document.body.querySelectorAll('[data-testid="stat-tile"]')).toHaveLength(3)
    expect(q('[data-testid="code-block"][aria-busy]')).toBeNull()
    const list = q('[aria-label="Diagnosis"]')
    expect(list?.textContent).toContain('api.example.com')
    expect(list?.textContent).toContain('Renew the certificate of api.example.com')
  })
})
