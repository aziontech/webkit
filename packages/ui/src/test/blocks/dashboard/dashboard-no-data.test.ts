import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import type { Component } from 'vue'

import Alerts from '../../../../blocks/dashboard/dashboard-alerts/dashboard-alerts.vue'
import Analytics from '../../../../blocks/dashboard/dashboard-analytics/dashboard-analytics.vue'
import Metrics from '../../../../blocks/dashboard/dashboard-analytics/parts/metrics-page.vue'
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
import { switcherSample } from './sample-props'

afterEach(() => cleanup())

const pages: [string, Component, string][] = [
  ['alerts', Alerts, 'No alerts'],
  ['analytics', Analytics, 'No traffic yet'],
  ['analytics Metrics', Metrics, 'No traffic yet'],
  ['analytics Overview', Overview, 'No traffic yet'],
  ['analytics Usage', Usage, 'No usage'],
  ['breakdown', Breakdown, 'No spend'],
  ['configurable', Configurable, 'No requests yet'],
  ['executive-summary', Executive, 'No results reported for this quarter'],
  ['health-score', Health, 'No open incidents'],
  ['health-score RealUser', RealUser, 'Real-user monitoring'],
  ['home', Home, 'something new'],
  ['scan-results', ScanResults, 'No items yet'],
  ['security', Security, 'Add rule set'],
  ['security ByActor', ByActor, 'Request activity'],
  ['service-monitoring', ServiceMonitoring, 'No open alerts'],
  ['switcher', Switcher, 'No dashboards yet']
]

const sampleText =
  /marketing-site|docs-site|black-friday|resource-0\d|example\.(com|org|net)|Alex|Acme|\d(\.\d+)?[KMB]\b|\d\d%/

describe('dashboard blocks with no data', () => {
  it.each(pages)('%s shows its empty state and no sample record', async (_name, page, empty) => {
    const view = render(page)
    await waitFor(() => expect(view.container.textContent).toContain(empty))
    expect(view.container.textContent).not.toMatch(sampleText)
    expect(view.container.querySelector('[role="alert"]')).toBeNull()
    expect(view.container.querySelector('[data-loading]')).toBeNull()
  })

  it('switcher keeps its controls and reads as dashes when the view has no data', () => {
    const view = render(Switcher, { props: { views: switcherSample.views } })
    expect(view.getByRole('combobox', { name: 'Dashboard' })).toBeTruthy()
    expect(view.container.textContent).toContain('No data in this period')
    expect(view.container.textContent).not.toMatch(sampleText)
  })
})
