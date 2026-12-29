import { render, screen, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import DashboardAnalytics from '../../../blocks/dashboard/dashboard-analytics/dashboard-analytics.vue'
import DeploymentPage from '../../../blocks/detail/detail-deployment-logs/parts/deployment-page.vue'
import DetailDnsZone from '../../../blocks/detail/detail-dns-zone/detail-dns-zone.vue'
import { sampleZone } from '../../../blocks/detail/detail-dns-zone/sample'
import DetailResource from '../../../blocks/detail/detail-resource/detail-resource.vue'
import ResourceTabBar from '../../../blocks/detail/detail-resource/parts/resource-tab-bar.vue'
import { sampleResource } from '../../../blocks/detail/detail-resource/sample'
import ConnectorForm from '../../../blocks/view/view-connectors/parts/connector-form.vue'
import { sampleBuckets, sampleConnector } from '../../../blocks/view/view-connectors/sample'
import ViewRuleList from '../../../blocks/view/view-rule-list/view-rule-list.vue'

const eventsHref = '/real-time-events?resource=storefront'

const PAGES: [string, object, Record<string, unknown>][] = [
  ['a resource', DetailResource, { resource: sampleResource }],
  [
    'the tab row of an application, a service or a function',
    ResourceTabBar,
    { heading: 'web-app', modelValue: 'overview', tabs: [{ value: 'overview', label: 'Overview' }] }
  ],
  ['a DNS zone', DetailDnsZone, { zone: sampleZone }],
  ['the rules of a firewall', ViewRuleList, { subject: 'firewall', rules: [] }],
  [
    'a connector',
    ConnectorForm,
    { connector: sampleConnector, connectorId: '1742108', buckets: sampleBuckets }
  ],
  ['the analytics', DashboardAnalytics, {}]
]

describe('View in Events', () => {
  it.each(PAGES)(
    'links %s to its events, and shows no link without an address',
    (_, page, props) => {
      const view = render(page, { props: { ...props, eventsHref } })
      expect(screen.getByRole('link', { name: 'View in Events' })).toHaveAttribute(
        'href',
        eventsHref
      )
      view.unmount()
      render(page, { props })
      expect(screen.queryByText('View in Events')).toBeNull()
    }
  )

  it('links a deployment to its events from the actions menu', async () => {
    render(DeploymentPage, {
      props: {
        eventsHref,
        severity: 'success',
        message: 'Published.',
        author: 'Taylor Reed',
        createdOn: '2026-11-03T12:00:00Z',
        status: { severity: 'success', label: 'Ready' },
        environment: 'Production',
        trigger: { label: 'CLI', icon: 'az az-code', command: 'azion deploy' }
      }
    })
    await userEvent.click(screen.getByRole('button', { name: 'Deployment actions' }))
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'View in Events' })).toHaveAttribute(
        'href',
        eventsHref
      )
    )
  })
})
