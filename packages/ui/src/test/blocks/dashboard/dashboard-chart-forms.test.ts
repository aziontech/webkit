import '../../reflow.css'

import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { type Component, h } from 'vue'

import MetricsPage from '../../../../blocks/dashboard/dashboard-analytics/parts/metrics-page.vue'
import DashboardBreakdown from '../../../../blocks/dashboard/dashboard-breakdown/dashboard-breakdown.vue'
import { breakdownSample, metricsSample } from './sample-props'

afterEach(() => cleanup())

const inFrame = (block: Component, props: object, width: string) =>
  render({ render: () => h('div', { style: { width } }, [h(block, props)]) })

const cards: [string, Component, object, string][] = [
  ['Cost breakdown', DashboardBreakdown, breakdownSample, 'Spend by category'],
  ['Metrics', MetricsPage, metricsSample, 'Status codes']
]

describe('chart form of a dashboard card beside an open sidebar', () => {
  it.each(cards)(
    '%s offers it in the menu when the toggle is hidden',
    async (_name, block, props, card) => {
      await page.viewport(900, 800)
      const view = inFrame(block, props, '560px')
      expect(view.queryByRole('radiogroup', { name: `Chart form for ${card}` })).toBeNull()
      await fireEvent.click(view.getByRole('button', { name: `More options for ${card}` }))
      await waitFor(() =>
        expect(document.querySelectorAll('[role="menuitemradio"]').length).toBeGreaterThan(1)
      )
      const other = document.querySelector<HTMLElement>(
        '[role="menuitemradio"][aria-checked="false"]'
      )!
      const label = other.textContent!.trim()
      await fireEvent.click(other)
      const checked = view
        .getAllByRole('radio', { name: label, hidden: true })
        .some((radio) => radio.getAttribute('aria-checked') === 'true')
      expect(checked).toBe(true)
    }
  )

  it.each(cards)(
    '%s keeps it out of the menu while the toggle shows',
    async (_name, block, props, card) => {
      await page.viewport(900, 800)
      const view = inFrame(block, props, '860px')
      expect(view.getByRole('radiogroup', { name: `Chart form for ${card}` })).toBeTruthy()
      await fireEvent.click(view.getByRole('button', { name: `More options for ${card}` }))
      await waitFor(() => expect(document.querySelector('[role="menuitem"]')).not.toBeNull())
      expect(document.querySelector('[role="menuitemradio"]')).toBeNull()
    }
  )
})
