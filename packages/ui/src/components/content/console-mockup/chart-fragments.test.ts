import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent } from 'vue'

import ConsoleMockup, { type ConsoleMockupName } from './console-mockup.vue'

const host = (name: ConsoleMockupName) =>
  defineComponent({
    components: { ConsoleMockup },
    setup: () => ({ name }),
    template: `
      <div style="width: 420px; height: 320px">
        <ConsoleMockup :name="name" motion="still" />
      </div>
    `
  })

const settled = async (name: ConsoleMockupName, selector: string) => {
  const view = render(host(name))
  const root: Element = view.container
  await waitFor(() => expect(root.querySelector(selector)).not.toBeNull(), { timeout: 5000 })
  return root
}

describe('ConsoleMockup', () => {
  it('bot-manager-traffic draws a DonutChart and holds the Bad Bot slice forward when still', async () => {
    const root = await settled('bot-manager-traffic', '[data-slot="donut-chart"]')
    await waitFor(() =>
      expect(root.querySelector('circle[data-series="bad-bot"][data-active]')).not.toBeNull()
    )
    expect(root.querySelectorAll('circle[data-dimmed]')).toHaveLength(3)
  })

  it('bot-manager-metrics ranks the impacted URLs in a BarList on the Breakdown beat', async () => {
    const root = await settled('bot-manager-metrics', '[data-slot="bar-list"]')
    const names = [...root.querySelectorAll('[data-testid="bar-list__name"]')].map((node) =>
      node.textContent?.trim()
    )
    expect(names).toEqual(['/login', '/checkout', '/api/cart', '/account/reset'])
  })

  it('ddos-requests-metric reads the attack peak with the Chart tooltip when still', async () => {
    const root = await settled('ddos-requests-metric', '[data-slot="chart-tooltip"]')
    await waitFor(() =>
      expect(root.querySelector('[data-slot="chart-tooltip"]')?.textContent).toContain('14:24')
    )
    expect(root.querySelector('[data-cursor="peak"]')).not.toBeNull()
  })

  it('real-time-events-volume stacks a histogram Chart under StatTile KPIs and reads the spike bucket', async () => {
    const root = await settled('real-time-events-volume', '[data-slot="chart-tooltip"]')
    expect(root.querySelectorAll('[data-slot="stat-tile"]')).toHaveLength(3)
    await waitFor(() =>
      expect(root.querySelector('[data-testid="chart-tooltip__total"]')).not.toBeNull()
    )
    expect(root.querySelector('[data-cursor="bar-27"]')).not.toBeNull()
  })
})
