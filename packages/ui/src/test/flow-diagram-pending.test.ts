import './reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { computed, ref } from 'vue'

import FlowDiagram from '../components/data/flow-diagram/flow-diagram.vue'
import { FlowDiagramPendingInjectionKey } from '../components/data/flow-diagram/injection-key'
import FlowDiagramPending from '../components/data/flow-diagram/parts/flow-diagram-pending.vue'
import type { FlowDiagramNodeData } from '../components/data/flow-diagram/types'
import { expectNoA11yViolations } from './axe'

const nodes: FlowDiagramNodeData[] = [
  { id: 'you', eyebrow: 'You', icon: 'az az-user', title: 'Browser', status: 'Working' },
  { id: 'azion', eyebrow: 'Azion', icon: 'az az-azion', title: 'Ashburn, US', status: 'Blocked' },
  { id: 'app', eyebrow: 'Application', icon: 'az az-box', title: 'Store', status: 'Not reached' }
].map((node) => ({ ...node, message: 'What this step does.' }))
const edges = [
  { from: 'you', to: 'azion' },
  { from: 'azion', to: 'app' }
]

const atWidth = async (width: number): Promise<void> => {
  await page.viewport(width, 800)
  await waitFor(() => expect(window.innerWidth).toBe(width))
}

const pending = (error?: Error) =>
  render(FlowDiagramPending, {
    props: { error },
    global: {
      provide: {
        [FlowDiagramPendingInjectionKey as symbol]: {
          props: { nodes, edges, align: 'start', uniform: true, showControls: false },
          testId: computed(() => 'flow-diagram'),
          orientation: ref('responsive')
        }
      }
    }
  })

const heightOf = (element: Element): number => element.getBoundingClientRect().height

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 800)
})

describe('FlowDiagram before its map arrives', () => {
  it('draws the steps on the first render, as tall as the map that replaces them', async () => {
    await atWidth(1280)
    const view = render(FlowDiagram, { props: { nodes, edges, uniform: true } })
    const root = view.getByTestId('flow-diagram')
    expect(view.getByTestId('flow-diagram__pending').textContent).toContain('Application')
    await waitFor(() => expect(view.queryByTestId('flow-diagram__pending')).toBeNull())
    await waitFor(() => expect(root.querySelector('[data-ready]')).not.toBeNull())
    const height = heightOf(root)
    view.unmount()
    expect(
      Math.abs(heightOf(pending().getByTestId('flow-diagram__pending')) - height)
    ).toBeLessThan(4)
  })

  it('stacks the steps on a phone, about as tall as the map', async () => {
    await atWidth(390)
    const view = render(FlowDiagram, { props: { nodes, edges, uniform: true } })
    const root = view.getByTestId('flow-diagram')
    await waitFor(() => expect(root.querySelector('[data-stacked] [data-ready]')).not.toBeNull())
    const height = heightOf(root)
    view.unmount()
    const steps = pending().getByTestId('flow-diagram__pending')
    await waitFor(() => expect(steps.hasAttribute('data-row')).toBe(false))
    expect(Math.abs(heightOf(steps) - height)).toBeLessThan(48)
  })

  it('keeps the steps as a plain list when the map cannot load', async () => {
    const view = pending(new Error('Failed to fetch dynamically imported module'))
    const steps = view.getByTestId('flow-diagram__pending')
    expect(steps.hasAttribute('data-row')).toBe(false)
    expect(view.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'YouWorkingBrowser',
      'AzionBlockedAshburn, US',
      'ApplicationNot reachedStore'
    ])
    await expectNoA11yViolations(view.container)
  })
})
