import '../reflow.css'

import { render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import DashboardAnalytics from '../../../blocks/dashboard/dashboard-analytics/dashboard-analytics.vue'
import SummaryZones from '../../../blocks/dashboard/dashboard-home/parts/summary-zones.vue'
import { sampleSummaryZones } from '../../../blocks/dashboard/dashboard-home/sample'
import DeploymentPage from '../../../blocks/detail/detail-deployment-logs/parts/deployment-page.vue'
import DetailDnsZone from '../../../blocks/detail/detail-dns-zone/detail-dns-zone.vue'
import { sampleZone } from '../../../blocks/detail/detail-dns-zone/sample'
import DetailDomainsCard from '../../../blocks/detail/detail-domains-card/detail-domains-card.vue'
import { sampleDomains } from '../../../blocks/detail/detail-domains-card/sample'
import DetailInvocations from '../../../blocks/detail/detail-invocations/detail-invocations.vue'
import { sampleFunction, sampleInvocations } from '../../../blocks/detail/detail-invocations/sample'
import DetailResource from '../../../blocks/detail/detail-resource/detail-resource.vue'
import ApplicationBuildPage from '../../../blocks/detail/detail-resource/parts/application-build-page.vue'
import FirstDeployServiceCard from '../../../blocks/detail/detail-resource/parts/first-deploy-service-card.vue'
import {
  buildApplication,
  firstDeployServices,
  sampleResource
} from '../../../blocks/detail/detail-resource/sample'
import ApplicationTabs from '../../../blocks/detail/detail-resource/variants/application.vue'
import Policy from '../../../blocks/detail/detail-resource/variants/policy.vue'
import ResourceVersions from '../../../blocks/detail/detail-resource/variants/resource-versions.vue'
import ServiceCard from '../../../blocks/detail/detail-resource/variants/service.vue'
import ServiceOverview from '../../../blocks/detail/detail-resource/variants/service-overview.vue'
import EditFunction from '../../../blocks/edit/edit-function/edit-function.vue'
import { sampleService as sampleFunctionService } from '../../../blocks/edit/edit-function/sample'
import EditResource from '../../../blocks/edit/edit-resource/edit-resource.vue'
import DataStreamPage from '../../../blocks/edit/edit-resource/parts/data-stream-page.vue'
import DeployableSettingsPage from '../../../blocks/edit/edit-resource/parts/deployable-settings-page.vue'
import PolicySettingsPage from '../../../blocks/edit/edit-resource/parts/policy-settings-page.vue'
import WafSettingsPage from '../../../blocks/edit/edit-resource/parts/waf-settings-page.vue'
import {
  sampleDataStream,
  sampleDeployableRecord,
  samplePolicy,
  sampleProject,
  sampleWafRuleSet
} from '../../../blocks/edit/edit-resource/sample'
import DetailPage from '../../../blocks/shell/shell-console/variants/detail-page.vue'
import { sampleApplications } from '../../../blocks/view/view-card/sample'
import ViewCard from '../../../blocks/view/view-card/view-card.vue'
import ConnectorForm from '../../../blocks/view/view-connectors/parts/connector-form.vue'
import {
  sampleBuckets as connectorBuckets,
  sampleConnector,
  sampleConnectors
} from '../../../blocks/view/view-connectors/sample'
import ViewConnectors from '../../../blocks/view/view-connectors/view-connectors.vue'
import CustomPageForm from '../../../blocks/view/view-custom-pages/parts/custom-page-form.vue'
import {
  sampleConnectorOptions,
  sampleCustomPage,
  sampleCustomPages
} from '../../../blocks/view/view-custom-pages/sample'
import ViewCustomPages from '../../../blocks/view/view-custom-pages/view-custom-pages.vue'
import BucketList from '../../../blocks/view/view-file-browser/parts/bucket-list.vue'
import {
  sampleBuckets,
  sampleFolders,
  sampleStorageName
} from '../../../blocks/view/view-file-browser/sample'
import ViewFileBrowser from '../../../blocks/view/view-file-browser/view-file-browser.vue'
import NetworkListDetail from '../../../blocks/view/view-network-lists/parts/network-list-detail.vue'
import { sampleNetworkLists } from '../../../blocks/view/view-network-lists/sample'
import ViewNetworkLists from '../../../blocks/view/view-network-lists/view-network-lists.vue'
import { sampleDatabaseName, sampleTables } from '../../../blocks/view/view-query-editor/sample'
import ViewQueryEditor from '../../../blocks/view/view-query-editor/view-query-editor.vue'
import RevocationListDetail from '../../../blocks/view/view-revocation-lists/parts/revocation-list-detail.vue'
import {
  sampleReferenceTime,
  sampleRevocationListDetail,
  sampleRevocationLists
} from '../../../blocks/view/view-revocation-lists/sample'
import ViewRevocationLists from '../../../blocks/view/view-revocation-lists/view-revocation-lists.vue'
import {
  sampleApplicationRules,
  sampleFirewallRules
} from '../../../blocks/view/view-rule-list/sample'
import ViewRuleList from '../../../blocks/view/view-rule-list/view-rule-list.vue'
import DeploymentsPage from '../../../blocks/view/view-table/parts/deployments-page.vue'
import { sampleDeployments, sampleResources } from '../../../blocks/view/view-table/sample'
import ViewTable from '../../../blocks/view/view-table/view-table.vue'
import { sampleMatches } from '../../../blocks/view/view-waf-tuning/sample'
import ViewWafTuning from '../../../blocks/view/view-waf-tuning/view-waf-tuning.vue'

const logsHref = '/real-time-events?resource=storefront&period=15m'
const metricsHref = '/real-time-metrics?product=applications&workload=storefront'
const now = new Date(sampleReferenceTime)

type Case = [name: string, block: object, props: Record<string, unknown>]

const PAGES: [...Case, menu: string][] = [
  ['a resource', DetailResource, { resource: sampleResource }, 'Resource actions'],
  [
    'an application',
    ApplicationBuildPage,
    { application: buildApplication, versions: [], deployments: [], token: '' },
    'Application actions'
  ],
  [
    'a service that waits for its first deploy',
    FirstDeployServiceCard,
    { service: firstDeployServices[0] },
    'Service actions'
  ],
  [
    'an invocation of a function',
    DetailInvocations,
    { functionDetail: sampleFunction, invocations: sampleInvocations },
    'Invocation actions'
  ],
  [
    'a deployment',
    DeploymentPage,
    {
      severity: 'success',
      message: 'Published.',
      author: 'Taylor Reed',
      createdOn: '2026-11-03T12:00:00Z',
      status: { severity: 'success', label: 'Ready' },
      environment: 'Production',
      trigger: { label: 'CLI', icon: 'az az-code', command: 'azion deploy' }
    },
    'Deployment actions'
  ],
  ['a DNS zone', DetailDnsZone, { zone: sampleZone }, 'Zone actions'],
  [
    'a firewall',
    ViewRuleList,
    { subject: 'firewall', rules: sampleFirewallRules },
    'Firewall actions'
  ],
  [
    'the rules of an application',
    ViewRuleList,
    { rules: sampleApplicationRules },
    'Application actions'
  ],
  ['a WAF', ViewWafTuning, { matches: sampleMatches }, 'WAF actions'],
  [
    'a connector',
    ConnectorForm,
    { connector: sampleConnector, connectorId: '1742108', buckets: connectorBuckets },
    'Connector actions'
  ],
  [
    'a custom page',
    CustomPageForm,
    { customPage: sampleCustomPage, customPageId: '30418', connectors: sampleConnectorOptions },
    'Custom Page actions'
  ],
  ['a network list', NetworkListDetail, { list: sampleNetworkLists[0] }, 'Network list actions'],
  [
    'a revocation list',
    RevocationListDetail,
    { list: sampleRevocationListDetail, now },
    'Revocation list actions'
  ],
  [
    'a bucket',
    ViewFileBrowser,
    { storageName: sampleStorageName, entries: sampleFolders[''] },
    'Bucket actions'
  ],
  [
    'a database',
    ViewQueryEditor,
    { name: sampleDatabaseName, tables: sampleTables },
    'Database actions'
  ],
  ['the settings tab of a resource', EditResource, { resource: sampleProject }, 'Resource actions'],
  [
    'the settings tab of a service',
    DeployableSettingsPage,
    { record: sampleDeployableRecord },
    'Resource actions'
  ],
  ['the settings of a policy', PolicySettingsPage, { record: samplePolicy }, 'Policy actions'],
  ['the settings of a WAF', WafSettingsPage, { record: sampleWafRuleSet }, 'WAF actions'],
  [
    'the editor of a function',
    EditFunction,
    { service: sampleFunctionService },
    'Function actions'
  ],
  ['a data stream', DataStreamPage, { stream: sampleDataStream }, 'Data Stream actions']
]

const LISTS: Case[] = [
  ['resources', ViewTable, { resources: sampleResources }],
  ['applications', ViewCard, { applications: sampleApplications }],
  ['deployments', DeploymentsPage, { deployments: sampleDeployments }],
  ['connectors', ViewConnectors, { connectors: sampleConnectors }],
  ['custom pages', ViewCustomPages, { customPages: sampleCustomPages }],
  ['network lists', ViewNetworkLists, { networkLists: sampleNetworkLists }],
  ['revocation lists', ViewRevocationLists, { revocationLists: sampleRevocationLists, now }],
  ['domains', DetailDomainsCard, { domains: sampleDomains }],
  ['buckets', BucketList, { buckets: sampleBuckets, bucketsHref: '/object-storage' }],
  ['DNS zones on Home', SummaryZones, { zones: sampleSummaryZones }]
]

const PREVIEWS: [
  name: string,
  block: object,
  menu: string,
  href: string,
  metrics: string | null
][] = [
  [
    'the tabs of an application',
    ApplicationTabs,
    'Application actions',
    '/real-time-events?application=',
    '/real-time-metrics?product=applications&application='
  ],
  [
    'the versions of a resource',
    ResourceVersions,
    'Resource actions',
    '/real-time-events?workload=analytics-app',
    '/real-time-metrics?product=applications&workload=analytics-app'
  ],
  [
    'an application in the console shell',
    DetailPage,
    'Application actions',
    '/real-time-events?application=azion-site',
    '/real-time-metrics?product=applications&application=azion-site'
  ],
  [
    'a service with its topology',
    ServiceOverview,
    'Service actions',
    '/real-time-events?service=service-01',
    '/real-time-metrics?product=applications&service=service-01'
  ],
  ['a policy', Policy, 'Policy actions', '/real-time-events?firewall=web-app', null]
]

const TABBED: [...Case, menu: string][] = [
  ['a resource', DetailResource, { resource: sampleResource, logsHref }, 'Resource actions'],
  [
    'an application',
    ApplicationBuildPage,
    { application: buildApplication, logsHref },
    'Application actions'
  ],
  ['a service', ServiceOverview, {}, 'Service actions'],
  ['a DNS zone', DetailDnsZone, { zone: sampleZone, logsHref }, 'Zone actions'],
  [
    'a database',
    ViewQueryEditor,
    { name: sampleDatabaseName, tables: sampleTables, logsHref },
    'Database actions'
  ],
  ['a function', EditFunction, { service: sampleFunctionService, logsHref }, 'Function actions']
]

const WITH_METRICS = [
  'a resource',
  'an application',
  'a service that waits for its first deploy',
  'an invocation of a function',
  'a DNS zone',
  'the rules of an application',
  'the settings tab of a resource',
  'the settings tab of a service',
  'the editor of a function',
  'resources',
  'applications',
  'domains',
  'DNS zones on Home'
]
const offersMetrics = ([name]: [string, ...unknown[]]) => WITH_METRICS.includes(name)

const item = (name = 'View logs') => screen.getByRole('menuitem', { name })

async function open(trigger: HTMLElement, name?: string) {
  await userEvent.click(trigger)
  await waitFor(() => expect(item(name)).toBeVisible())
}

function expectStandardItem() {
  expect(item().querySelector('.az-real-time-events')).not.toBeNull()
  const items = screen.getAllByRole('menuitem')
  for (const after of items.slice(items.indexOf(item()) + 1))
    expect(after).toHaveAccessibleName(/^(View metrics|Delete|Remove)/)
}

describe('View logs', () => {
  beforeEach(() => page.viewport(1280, 800))
  afterEach(() => page.viewport(414, 896))

  it.each(PAGES)(
    'is in the actions menu of %s, and nowhere else',
    async (_, block, props, menu) => {
      render(block, { props: { ...props, logsHref } })
      expect(screen.queryByText('View logs')).toBeNull()
      await open(await screen.findByRole('button', { name: menu }))
      expect(item()).toHaveAttribute('href', logsHref)
      expectStandardItem()
    }
  )

  it.each(PAGES)('leaves the item out of %s without an address', async (_, block, props, menu) => {
    render(block, { props })
    const trigger = screen.queryByRole('button', { name: menu })
    if (!trigger) return
    await userEvent.click(trigger)
    await screen.findByRole('menu')
    expect(screen.queryByRole('menuitem', { name: 'View logs' })).toBeNull()
  })

  it.each(LISTS)('is in the row menu of the list of %s', async (_, block, props) => {
    render(block, { props: { ...props, logsHref: () => logsHref } })
    const [trigger] = await screen.findAllByRole('button', { name: /^Actions for / })
    await open(trigger!)
    expect(item()).toHaveAttribute('href', logsHref)
    expectStandardItem()
  })

  it.each(PAGES.filter(offersMetrics))(
    'sits before View metrics in the menu of %s, and each is there alone',
    async (_, block, props, menu) => {
      const view = render(block, { props: { ...props, logsHref, metricsHref } })
      await open(await screen.findByRole('button', { name: menu }))
      expect(item('View metrics')).toHaveAttribute('href', metricsHref)
      expect(item('View metrics').querySelector('.az-real-time-metrics')).not.toBeNull()
      const names = screen.getAllByRole('menuitem').map((entry) => entry.textContent?.trim())
      expect(names.indexOf('View metrics')).toBe(names.indexOf('View logs') + 1)
      view.unmount()
      render(block, { props: { ...props, metricsHref } })
      await open(await screen.findByRole('button', { name: menu }), 'View metrics')
      expect(screen.queryByRole('menuitem', { name: 'View logs' })).toBeNull()
    }
  )

  it.each(LISTS.filter(offersMetrics))(
    'has View metrics in the row menu of the list of %s, with no logs needed',
    async (_, block, props) => {
      render(block, { props: { ...props, metricsHref: () => metricsHref } })
      const [trigger] = await screen.findAllByRole('button', { name: /^Actions for / })
      await open(trigger!, 'View metrics')
      expect(item('View metrics')).toHaveAttribute('href', metricsHref)
      expect(screen.queryByRole('menuitem', { name: 'View logs' })).toBeNull()
    }
  )

  it.each(PREVIEWS)('is in the actions menu of %s', async (_, block, menu, href, metrics) => {
    render(block)
    await open((await screen.findAllByRole('button', { name: menu }))[0]!)
    expect(
      screen.queryByRole('menuitem', { name: 'View metrics' })?.getAttribute('href') ?? null
    ).toEqual(metrics && expect.stringContaining(metrics))
    expect(item().getAttribute('href')).toContain(href)
    expect(item().getAttribute('href')).toMatch(/&period=15m$/)
    expectStandardItem()
  })

  describe.each([
    [390, 'ltr'],
    [390, 'rtl'],
    [1280, 'ltr']
  ] as const)('at %i px in %s', (width, dir) => {
    beforeEach(async () => {
      document.documentElement.dir = dir
      await page.viewport(width, 800)
    })
    afterEach(() => {
      document.documentElement.dir = ''
    })

    it.each(TABBED)(
      'keeps one menu, in one place, on every tab of %s',
      async (_, block, props, menu) => {
        render(block, { props })
        const tabs = within((await screen.findAllByRole('tablist'))[0]!)
          .getAllByRole('tab')
          .map((tab) => tab.textContent?.trim() ?? '')
        const places = new Set<string>()
        let words = ''
        for (const name of tabs) {
          await userEvent.click(screen.getByRole('tab', { name }))
          await waitFor(() =>
            expect(screen.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true')
          )
          const trigger = await screen.findByRole('button', { name: menu })
          const { left, top } = trigger.getBoundingClientRect()
          const line = screen.getAllByRole('tablist')[0]!.getBoundingClientRect()
          expect(top).toBeGreaterThanOrEqual(line.top - 1)
          expect(top).toBeLessThan(line.bottom)
          places.add(`${Math.round(left)},${Math.round(top)}`)
          await open(trigger)
          const items = screen.getAllByRole('menuitem').map((entry) => entry.textContent?.trim())
          words ||= items.join()
          expect(items.join()).toBe(words)
          expect(items.filter((label) => tabs.includes(label ?? ''))).toEqual([])
          await userEvent.keyboard('{Escape}')
          await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
        }
        expect([...places]).toHaveLength(1)
      }
    )
  })

  it('leaves the menu out of the card of a service, whose page has it on the tabs line', () => {
    render(ServiceCard)
    expect(screen.queryByRole('button', { name: 'Service actions' })).toBeNull()
  })

  it('stays a button beside the period of the metrics, which are not one resource', () => {
    render(DashboardAnalytics, { props: { logsHref } })
    expect(screen.getByRole('link', { name: 'View logs' })).toHaveAttribute('href', logsHref)
  })
})
