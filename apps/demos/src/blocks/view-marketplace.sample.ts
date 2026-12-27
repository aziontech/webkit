import type { MarketplaceContext, MarketplaceIntegration } from './view-marketplace.vue'
import type { WaitingRoomSettings } from './view-marketplace-configure-page.vue'
import type { SolutionIntegration, SolutionRelease } from './view-marketplace-parts-solution-page.vue'

export const sampleApplications: string[] = ['storefront', 'checkout', 'docs', 'api']

const integration = (
  id: string,
  name: string,
  vendor: string,
  logo: string,
  category: string,
  context: MarketplaceContext,
  description: string,
  extra: Partial<MarketplaceIntegration> = {}
): MarketplaceIntegration => ({
  id,
  name,
  vendor,
  logo,
  category,
  context,
  description,
  version: '1.4.0',
  updated: 'Oct 30, 2026',
  featured: false,
  installedOn: [],
  ...extra
})

export const sampleIntegrations: MarketplaceIntegration[] = [
  integration(
    'request-signer',
    'Request Signer',
    'Acme',
    'az az-key',
    'Access Control',
    'firewall',
    'Sign every request with a rotating key, so the origin only answers traffic that passed through.',
    { featured: true }
  ),
  integration(
    'waiting-room',
    'Waiting Room',
    'Acme',
    'az az-hourglass',
    'Traffic Management',
    'application',
    'Queue visitors during a traffic surge and let them in as capacity frees up.',
    { featured: true, installedOn: ['storefront'] }
  ),
  integration(
    'bot-score',
    'Bot Score',
    'Acme',
    'az az-shield',
    'Bot Management',
    'firewall',
    'Score each request on known bot behaviour and block the ones above your threshold.',
    { featured: true }
  ),
  integration(
    'split-traffic',
    'Split Traffic',
    'Azion',
    'az az-sitemap',
    'Testing',
    'application',
    'Send a share of visitors to a second version of a page and keep each one on theirs.'
  ),
  integration(
    'geo-content',
    'Geo Content',
    'Azion',
    'az az-globe',
    'Personalization',
    'application',
    'Serve a regional version of a page from the visitor’s country, with a fallback.'
  ),
  integration(
    'signed-urls',
    'Signed URLs',
    'Azion',
    'az az-link',
    'Access Control',
    'firewall',
    'Issue links that expire, so protected files can only be fetched for a limited time.',
    { installedOn: ['docs', 'api'] }
  ),
  integration(
    'rate-guard',
    'Rate Guard',
    'Acme',
    'az az-sliders-horizontal',
    'Access Control',
    'firewall',
    'Limit how many requests one client can make in a window, per path or per key.'
  ),
  integration(
    'payload-limit',
    'Payload Limit',
    'Azion',
    'az az-box',
    'Traffic Management',
    'firewall',
    'Refuse request bodies above a size you set, before they reach the origin.'
  ),
  integration(
    'request-id',
    'Request ID',
    'Azion',
    'az az-hash',
    'Observability',
    'application',
    'Add a unique identifier header to every request, to trace it across services.'
  ),
  integration(
    'phone-check',
    'Phone Check',
    'Acme',
    'az az-phone',
    'Fraud Prevention',
    'firewall',
    'Validate phone numbers on sign-up forms and flag numbers linked to fraud.'
  ),
  integration(
    'queue-writer',
    'Queue Writer',
    'Azion',
    'az az-inbox',
    'Messaging',
    'application',
    'Write each request to a queue for processing later, and answer the client right away.'
  ),
  integration(
    'schedule-block',
    'Scheduled Block',
    'Azion',
    'az az-calendar-x',
    'Access Control',
    'firewall',
    'Close an application to traffic on a schedule, such as outside business hours.'
  )
]

export const sampleSolution: SolutionIntegration = {
  id: 'waiting-room',
  name: 'Waiting Room',
  vendor: 'Acme',
  category: 'Traffic Management',
  context: 'Application',
  version: '1.4.0',
  updated: 'Oct 30, 2026',
  description: 'Queue visitors during a traffic surge and let them in as capacity frees up.',
  overview:
    'When the requests per second pass the capacity you set, new visitors see a queue page with their place and the estimated wait. Visitors already inside are never queued.',
  needs: ["Read the visitor's session cookie.", 'Answer requests with the queue page.']
}

export const sampleSolutionChangelog: SolutionRelease[] = [
  {
    version: '1.4.0',
    date: 'Oct 30, 2026',
    notes: [
      'Visitors keep their place when they reload the queue page.',
      'New setting: the queue page title.'
    ]
  },
  {
    version: '1.3.0',
    date: 'Aug 12, 2026',
    notes: ['Capacity can change without restarting the queue.']
  },
  {
    version: '1.2.1',
    date: 'Jun 3, 2026',
    notes: ['Fixed the estimated wait for queues above 10,000 visitors.']
  }
]

export const sampleSolutionInstalls = [
  { application: 'storefront', version: '1.3.0' },
  { application: 'checkout', version: '1.4.0' }
]

export const sampleSolutionApplications = ['storefront', 'checkout', 'docs', 'api']

export const sampleWaitingRoomSettings: WaitingRoomSettings = {
  enabled: true,
  capacity: '400',
  title: 'You are in line',
  session: '15'
}
