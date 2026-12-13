import './reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import FlowDiagram from '../components/data/flow-diagram/flow-diagram.vue'

afterEach(async () => {
  await page.viewport(1280, 800)
})

describe('FlowDiagram card end rows', () => {
  it('puts Details on the bottom edge of a card that uniform stretches, stacked on a phone', async () => {
    await page.viewport(390, 800)
    await waitFor(() => expect(window.innerWidth).toBe(390))
    const view = render(FlowDiagram, {
      props: {
        uniform: true,
        nodes: [
          {
            id: 'edge',
            title: 'Edge application',
            description:
              'Receives every request for the domain, applies the rules engine and caches the response close to the user.',
            fields: [{ label: 'Domain', value: 'app.example.com' }]
          },
          { id: 'origin', title: 'Origin', fields: [{ label: 'Host', value: 'api.example.com' }] }
        ],
        edges: [{ from: 'edge', to: 'origin' }]
      }
    })
    await waitFor(() =>
      expect(view.container.querySelectorAll('[data-testid$="__node-toggle"]')).toHaveLength(2)
    )
    await waitFor(() => {
      const toggles = [
        ...view.container.querySelectorAll<HTMLElement>('[data-testid$="__node-toggle"]')
      ]
      const last = toggles.at(-1)!
      const card = last.closest<HTMLElement>('[data-node-key]')!
      const cards = toggles.map((toggle) => toggle.closest<HTMLElement>('[data-node-key]')!)
      expect(card.getBoundingClientRect().height).toBeGreaterThan(0)
      expect(Math.round(cards[0]!.getBoundingClientRect().height)).toBe(
        Math.round(card.getBoundingClientRect().height)
      )
      expect(
        Math.abs(card.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom)
      ).toBeLessThanOrEqual(1)
    })
  })
})
