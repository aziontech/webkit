import { cleanup, fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import Alerts from '../../../../blocks/dashboard/dashboard-alerts/dashboard-alerts.vue'
import Analytics from '../../../../blocks/dashboard/dashboard-analytics/dashboard-analytics.vue'
import Overview from '../../../../blocks/dashboard/dashboard-analytics/parts/overview-page.vue'
import Usage from '../../../../blocks/dashboard/dashboard-analytics/parts/usage-page.vue'
import Breakdown from '../../../../blocks/dashboard/dashboard-breakdown/dashboard-breakdown.vue'
import Configurable from '../../../../blocks/dashboard/dashboard-configurable/dashboard-configurable.vue'
import Executive from '../../../../blocks/dashboard/dashboard-executive-summary/dashboard-executive-summary.vue'
import Health from '../../../../blocks/dashboard/dashboard-health-score/dashboard-health-score.vue'
import RealUser from '../../../../blocks/dashboard/dashboard-health-score/parts/real-user-page.vue'
import Home from '../../../../blocks/dashboard/dashboard-home/dashboard-home.vue'
import ScanResults from '../../../../blocks/dashboard/dashboard-scan-results/dashboard-scan-results.vue'
import Security from '../../../../blocks/dashboard/dashboard-security/dashboard-security.vue'
import ByActor from '../../../../blocks/dashboard/dashboard-security/parts/actor-page.vue'
import ServiceMonitoring from '../../../../blocks/dashboard/dashboard-service-monitoring/dashboard-service-monitoring.vue'
import Switcher from '../../../../blocks/dashboard/dashboard-switcher/dashboard-switcher.vue'
import { useToastRegion } from '../../toast-region'
import { executiveSample, switcherSample } from './sample-props'

useToastRegion()

afterEach(() => cleanup())

const dashboards = {
  Alerts,
  Analytics,
  Breakdown,
  ByActor,
  Configurable,
  Executive,
  Health,
  Home,
  Overview,
  ScanResults,
  Security,
  ServiceMonitoring,
  Switcher,
  Usage
}

const given: Record<string, object> = {
  Executive: { quarters: executiveSample.quarters },
  Switcher: { views: switcherSample.views }
}

describe('dashboard blocks · a failed period', () => {
  it.each(Object.entries(dashboards))(
    '%s shows one danger alert with one Try again, and only quiet tiles and wordless card bands',
    async (name, Dashboard) => {
      const view = render(Dashboard, {
        props: { ...given[name], error: 'The API answered 503.' }
      })
      const alerts = view.container.querySelectorAll(
        '[data-testid="alert"], [data-testid$="__error"]'
      )
      expect(new Set(alerts)).toHaveProperty('size', 1)
      expect(alerts[0]!.textContent).toContain('Could not load')
      expect(alerts[0]!.textContent).toContain('The API answered 503.')
      const retries = Array.from(view.container.querySelectorAll('button')).filter(
        (button) => button.textContent?.trim() === 'Try again'
      )
      expect(retries).toHaveLength(1)
      for (const band of view.container.querySelectorAll('[data-testid="stat-tile__empty-label"]'))
        expect(band.getAttribute('data-severity')).toBe('neutral')
      expect(view.container.textContent).not.toContain('Not available')
      const bands = view.container.querySelectorAll('[data-slot="unavailable-band"]')
      expect(bands.length).toBeGreaterThan(0)
      for (const band of bands) {
        expect(band.getAttribute('aria-hidden')).toBe('true')
        expect(band.textContent).toBe('')
      }
      await fireEvent.click(retries[0]!)
      expect(view.emitted('retry')).toHaveLength(1)
    }
  )

  it('RealUser shows one danger alert with Try again and every figure as a dash, unrated', async () => {
    const view = render(RealUser, {
      props: { trends: { 'page-load-time': [1.27] }, error: 'The API answered 503.' }
    })
    expect(view.getByTestId('real-user-page__error').textContent).toContain('The API answered 503.')
    expect(view.container.textContent).not.toContain('1.27')
    expect(view.container.querySelector('[data-testid="tag"]')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })
})

describe('dashboard sub-pages · the first load', () => {
  it.each(Object.entries({ ByActor, Overview, RealUser, Usage }))(
    '%s holds skeletons, no alert and no empty state',
    (_name, Page) => {
      const view = render(Page, { props: { loading: true } })
      expect(view.container.querySelectorAll('[data-loading]').length).toBeGreaterThan(0)
      expect(view.container.querySelector('[data-testid$="__error"]')).toBeNull()
      expect(view.container.textContent).not.toMatch(/No traffic yet|No usage|No requests/)
    }
  )
})
