import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import AiChatMetricsView from '../../../../blocks/ai/ai-chat/parts/ai-chat-metrics-view.vue'
import AiChatStructuredFields from '../../../../blocks/ai/ai-chat/parts/ai-chat-structured-fields.vue'
import {
  sampleCacheOverview,
  sampleDiagnosis,
  sampleDiagnosisFields,
  sampleEveryComponent,
  sampleMetrics,
  sampleTrafficView,
  sampleUnsafeTree,
  sampleWafEvents,
  sampleWafOverview
} from '../../../../blocks/ai/ai-chat/sample'
import AiChatDrawerStructuredFields from '../../../../blocks/ai/ai-chat-drawer/parts/ai-chat-structured-fields.vue'
import { sampleDiagnosisFields as drawerDiagnosisFields } from '../../../../blocks/ai/ai-chat-drawer/sample'
import type { ToolCallStatus } from '../../../components/ai/tool-call/tool-call.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import type { AiChatToolCallPart, AiChatToolResultPart } from '../../../utils/ai-chat'
import { loadGenerativeCatalog, validateGenerativeTree } from '../../../utils/generative'
import { expectNoA11yViolations } from '../../axe'

const tiles = (container: Element) => container.querySelectorAll('[data-testid="stat-tile"]')

const call = (output?: unknown): AiChatToolCallPart => ({
  type: 'tool-call',
  id: 'metrics-call',
  name: 'get_metrics',
  arguments: '{"application":"acme-store"}',
  state: 'complete',
  ...(output === undefined ? {} : { output })
})

const result = (content: string): AiChatToolResultPart => ({
  type: 'tool-result',
  toolCallId: 'metrics-call',
  content,
  state: 'complete'
})

const metricsView = (
  status: ToolCallStatus,
  part = call(sampleMetrics),
  res?: AiChatToolResultPart
) =>
  render(AiChatMetricsView, {
    props: { call: part, result: res, status, ariaLabel: 'shop.example.com, last hour' }
  })

describe('ai/ai-chat structured fields part', () => {
  it('holds a Skeleton for each missing field and stays busy while streaming', async () => {
    const view = render(AiChatStructuredFields, {
      props: {
        data: { workload: 'acme-store', domain: 'shop.example.com' },
        fields: sampleDiagnosisFields,
        streaming: true,
        ariaLabel: 'Workload diagnosis'
      }
    })
    const list = view.getByLabelText('Workload diagnosis')
    expect(list.closest('[aria-busy="true"]')).not.toBeNull()
    expect(list.textContent).toContain('acme-store')
    expect(list.querySelectorAll('[data-testid="skeleton"]')).toHaveLength(3)
    expect(view.queryByTestId('status-indicator')).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('draws every value and the status as a StatusIndicator once complete', async () => {
    const view = render(AiChatStructuredFields, {
      props: { data: sampleDiagnosis, fields: sampleDiagnosisFields, ariaLabel: 'Diagnosis' }
    })
    const list = view.getByLabelText('Diagnosis')
    expect(view.container.querySelector('[aria-busy]')).toBeNull()
    expect(list.querySelectorAll('[data-testid="skeleton"]')).toHaveLength(0)
    expect(view.getByTestId('status-indicator').textContent).toContain('Healthy')
    for (const value of Object.values(sampleDiagnosis)) expect(list.textContent).toContain(value)
    await expectNoA11yViolations(view.container)
  })

  it('works the same in the drawer copy of the part', async () => {
    const view = render(AiChatDrawerStructuredFields, {
      props: { data: { cause: 'Expired' }, fields: drawerDiagnosisFields, streaming: true }
    })
    expect(view.container.textContent).toContain('Expired')
    expect(view.container.querySelectorAll('[data-testid="skeleton"]')).toHaveLength(3)
  })
})

describe('ai/ai-chat metrics view part', () => {
  it('draws the four tiles from the call output', async () => {
    const view = metricsView('success')
    const group = view.getByRole('group', { name: 'shop.example.com, last hour' })
    expect(tiles(group)).toHaveLength(4)
    for (const label of ['Requests', 'Cache hit ratio', 'Error rate', 'Latency p95'])
      expect(group.textContent).toContain(label)
    expect(group.querySelector('[data-loading]')).toBeNull()
    expect(group.textContent).toContain('94.2')
    await expectNoA11yViolations(view.container)
  })

  it('writes the percentages in the locale of the app', () => {
    const view = render(() =>
      h(ConfigProvider, { locale: 'pt-BR' }, () =>
        h(AiChatMetricsView, { call: call(sampleMetrics), status: 'success' })
      )
    )
    expect(view.container.textContent).toContain('94,2')
    expect(view.container.textContent).not.toContain('94.2')
  })

  it('reads the JSON of the tool result when the call has no output', () => {
    const view = metricsView('success', call(), result(JSON.stringify(sampleMetrics)))
    const group = view.getByRole('group', { name: 'shop.example.com, last hour' })
    expect(tiles(group)).toHaveLength(4)
    expect(group.textContent).toContain('38')
  })

  it('loads while the tool is pending, streams or runs', () => {
    for (const status of ['pending', 'streaming', 'running'] satisfies ToolCallStatus[]) {
      const view = metricsView(status, call())
      const found = tiles(view.container)
      expect(found).toHaveLength(4)
      for (const tile of found) expect(tile).toHaveAttribute('data-loading')
      view.unmount()
    }
  })

  it('draws nothing when the tool fails, is denied or is canceled', () => {
    for (const status of ['error', 'denied', 'canceled'] satisfies ToolCallStatus[]) {
      const view = metricsView(status)
      expect(tiles(view.container)).toHaveLength(0)
      view.unmount()
    }
  })

  it('takes its labels from the copy', () => {
    const view = render(AiChatMetricsView, {
      props: {
        call: call(sampleMetrics),
        status: 'success',
        labels: { metricsRequests: 'Requisições' }
      }
    })
    expect(view.container.textContent).toContain('Requisições')
  })
})

describe('ai/ai-chat sample trees', () => {
  it('validates every sample tree against the catalog', async () => {
    const catalog = await loadGenerativeCatalog()
    for (const tree of [
      sampleCacheOverview,
      sampleWafEvents,
      sampleWafOverview,
      sampleTrafficView,
      sampleEveryComponent
    ])
      expect(validateGenerativeTree(tree, catalog)).toEqual([])
  })

  it('refuses the unsafe sample tree', async () => {
    const issues = validateGenerativeTree(sampleUnsafeTree, await loadGenerativeCatalog())
    expect(issues.length).toBeGreaterThan(0)
  })
})
