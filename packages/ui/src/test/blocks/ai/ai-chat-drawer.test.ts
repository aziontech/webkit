import { render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, type PropType, ref } from 'vue'

import AiChatDrawer from '../../../../blocks/ai/ai-chat-drawer/ai-chat-drawer.vue'
import SampleConsole from '../../../../blocks/ai/ai-chat-drawer/parts/sample-console.vue'
import { sampleDrawerProps } from '../../../../blocks/ai/ai-chat-drawer/sample'
import Generative from '../../../../blocks/ai/ai-chat-drawer/variants/generative.vue'
import ToolViews from '../../../../blocks/ai/ai-chat-drawer/variants/tool-views.vue'
import type {
  AiChatMessage,
  AiChatStructuredView,
  AiChatTool,
  AiChatToolCallPart,
  AiChatToolResultPart,
  AiChatToolView
} from '../../../utils/ai-chat'
import { recordAnnouncements } from '../../announcer'

type ToolScope = AiChatToolView
type StructuredScope = AiChatStructuredView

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
  viewTools: string[] = ['get_workload_metrics'],
  drawStructured = true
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
          { open: true, messages: props.messages, loading: props.loading, tools },
          {
            tool: (scope: ToolScope) => {
              toolScopes.push(scope)
              return viewTools.includes(scope.call.name)
                ? h('p', { 'data-testid': 'metrics-view' }, `Error rate ${scope.status}`)
                : null
            },
            structured: (scope: StructuredScope) => {
              structuredScopes.push(scope)
              return drawStructured
                ? h('p', { 'data-testid': 'structured-view' }, JSON.stringify(scope.data))
                : null
            }
          }
        )
    }
  })
}

describe('ai/ai-chat-drawer composer', () => {
  const field = () =>
    waitFor(() => {
      const found =
        q('[data-testid="prompt-input"] [role="textbox"]') ??
        q('[data-testid="conversation__composer"] textarea')
      expect(found).not.toBeNull()
      return found as HTMLElement
    })

  it('leaves focus on the page when an answer finishes, and takes it when focus is idle', async () => {
    const outside = document.createElement('input')
    document.body.append(outside)
    await page.viewport(1280, 900)
    try {
      const loading = ref(true)
      const open = ref(false)
      render(() =>
        h(SampleConsole, null, {
          default: () =>
            h(AiChatDrawer, {
              open: open.value,
              placement: { pinned: true },
              messages: [prompt],
              loading: loading.value
            })
        })
      )
      open.value = true
      const composer = await field()
      await waitFor(() => expect(document.activeElement).toBe(composer))
      await new Promise((done) => setTimeout(done, 300))
      outside.focus()
      loading.value = false
      await nextTick()
      expect(document.activeElement).toBe(outside)
      loading.value = true
      await nextTick()
      outside.blur()
      loading.value = false
      await nextTick()
      await waitFor(() => expect(document.activeElement).toBe(composer))
    } finally {
      outside.remove()
      await page.viewport(414, 896)
    }
  })

  it('keeps the draft in the composer when a follow-up or a starter is sent', async () => {
    const view = render(AiChatDrawer, {
      props: { open: true, suggestions: [{ id: 's1', label: 'Show the errors' }] }
    })
    await userEvent.fill(await field(), 'Half a question')
    await userEvent.click(screen.getByRole('button', { name: 'Show the errors' }))
    await view.rerender({
      messages: answer([{ type: 'text', content: 'It is healthy.' }]),
      followUps: [{ id: 'f1', label: 'What changed?' }]
    })
    await userEvent.click(await screen.findByRole('button', { name: 'What changed?' }))
    const sent = view.emitted('send') as [Event, unknown][]
    expect(sent.map((call) => call[1])).toEqual(['Show the errors', 'What changed?'])
    expect(await field()).toHaveValue('Half a question')
  })
})

describe('ai/ai-chat-drawer queue', () => {
  it('announces the first queued message and the emptied queue', async () => {
    const view = render(AiChatDrawer, {
      props: { open: true, messages: [prompt], loading: true, queue: [] }
    })
    await shown()
    const spoken = recordAnnouncements()
    await view.rerender({ queue: [{ id: 'w1', content: 'Then purge the cache' }] })
    await waitFor(() => expect(spoken.messages).toContain('1 message queued'))
    await view.rerender({ queue: [] })
    await waitFor(() => expect(spoken.messages).toContain('No messages queued'))
    spoken.stop()
  })
})

describe('ai/ai-chat-drawer tool slot', () => {
  it('draws the app view under a completed call with its call, result, status and tool', async () => {
    const toolScopes: ToolScope[] = []
    render(host(toolScopes), {
      props: { messages: answer([metricsCall, metricsResult]) }
    })
    await shown()
    const row = q('[data-testid="tool-call"]')
    const appView = q('[data-testid="metrics-view"]')
    expect(row).toHaveAttribute('data-status', 'success')
    expect(appView?.textContent).toBe('Error rate success')
    expect(row!.contains(appView)).toBe(false)
    expect(row!.compareDocumentPosition(appView!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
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

  it('draws nothing under the row when the slot renders nothing for a call', async () => {
    render(host([], [], []), {
      props: { messages: answer([{ ...metricsCall, name: 'list_domains' }]) }
    })
    await shown()
    const row = q('[data-testid="tool-call"]')
    expect(row).not.toBeNull()
    expect(q('[data-testid="metrics-view"]')).toBeNull()
    expect(row!.nextElementSibling).toBeNull()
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
    expect(q('[data-testid="metrics-view"]')).toBeNull()
    await view.rerender({
      messages: answer([
        { ...pending, approval: { id: 'approval-1', needsApproval: true, approved: false } }
      ])
    })
    await shown()
    expect(q('[data-testid="metrics-view"]')).toBeNull()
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
    expect(q('[data-testid="metrics-view"]')?.textContent).toBe('Error rate success')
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

  it('keeps the JSON, busy while it streams, when the slot renders nothing', async () => {
    const structuredScopes: StructuredScope[] = []
    render(host([], structuredScopes, [], false), {
      props: {
        messages: answer([
          {
            type: 'structured-output',
            status: 'streaming',
            raw: '{"plan":"Busi',
            partial: { plan: 'Busi' }
          }
        ]),
        loading: true
      }
    })
    await shown()
    expect(structuredScopes.at(-1)?.data).toEqual({ plan: 'Busi' })
    expect(screen.queryByTestId('structured-view')).toBeNull()
    const code = q('[data-testid="code-block"]')
    expect(code?.textContent).toContain('"plan": "Busi"')
    expect(code).toHaveAttribute('aria-busy', 'true')
  })

  it('keeps the JSON when the app leaves the slot out', async () => {
    render(AiChatDrawer, {
      props: {
        open: true,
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

describe('ai/ai-chat-drawer Generative variant', () => {
  it('draws the render_ui tree under its row and the structured tree in place of its JSON', async () => {
    render(Generative)
    const answer = await screen.findByRole('region', { name: 'storefront errors' })
    const row = q('[data-testid="tool-call"]')!
    expect(row.compareDocumentPosition(answer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await waitFor(() =>
      expect(answer.querySelectorAll('[data-testid="stat-tile"]')).toHaveLength(2)
    )
    expect(await within(answer).findByRole('button', { name: 'Roll back to b-4790' })).toBeTruthy()
    const diagnosis = await screen.findByRole('region', { name: 'Answer about storefront' })
    await waitFor(() => expect(diagnosis.textContent).toContain('api.example.com'))
    expect(document.body.querySelector('[data-testid="generative-view__issue"]')).toBeNull()
  })

  it('sends the allowed rollback back as a prompt', async () => {
    render(Generative)
    const answer = await screen.findByRole('region', { name: 'storefront errors' })
    await userEvent.click(
      await within(answer).findByRole('button', { name: 'Roll back to b-4790' })
    )
    await waitFor(() =>
      expect(document.body.textContent).toContain('Roll back storefront to b-4790')
    )
  })
})

describe('ai/ai-chat-drawer labels', () => {
  it('rewords its panel through labels', async () => {
    render(AiChatDrawer, {
      props: {
        ...sampleDrawerProps,
        labels: { heading: 'Assistente de IA', newChat: 'Nova conversa' }
      }
    })
    await waitFor(() => expect(document.body.textContent).toContain('Assistente de IA'))
    expect(screen.getByRole('button', { name: 'Nova conversa' })).toBeTruthy()
    expect(document.body.textContent).toContain('Ask about storefront')
  })

  it('shows no options of its own when the app passes no data', async () => {
    render(AiChatDrawer, { props: { open: true } })
    await waitFor(() => expect(document.body.textContent).toContain('AI assistant'))
    expect(screen.queryByTestId('prompt-input-model-picker')).toBeNull()
    expect(screen.queryByTestId('prompt-input-context-picker')).toBeNull()
    expect(document.body.textContent).not.toMatch(/storefront/i)
  })
})
