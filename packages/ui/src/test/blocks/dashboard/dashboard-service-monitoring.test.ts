import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import ServiceMonitoring, {
  type ServiceMonitoringService
} from '../../../../blocks/dashboard/dashboard-service-monitoring/dashboard-service-monitoring.vue'
import { sampleServices } from '../../../../blocks/dashboard/dashboard-service-monitoring/sample'
import { useToastRegion } from '../../toast-region'
import { monitoringSample } from './sample-props'

useToastRegion()

afterEach(() => cleanup())
describe('dashboard/dashboard-service-monitoring', () => {
  it('titles the page and drives every tile from the one window in the header', async () => {
    const view = render(ServiceMonitoring, { props: monitoringSample })
    expect(view.getByRole('heading', { level: 1, name: 'Service monitoring' })).toBeTruthy()
    expect(view.getAllByRole('radiogroup').length).toBe(1)
    expect(view.container.textContent).toContain('p95 vs previous 24 hours')
    await fireEvent.click(view.getByRole('radio', { name: '6h' }))
    await waitFor(() => expect(view.container.textContent).toContain('p95 vs previous 6 hours'))
  })

  it('prints the latency unit apart from the figure and hides the delta of a service that is down', () => {
    const view = render(ServiceMonitoring, { props: monitoringSample })
    const tiles = [...view.container.querySelectorAll('li')]
    const tileOf = (name: string) => tiles.find((li) => li.textContent?.includes(name))!
    const prod = tileOf('web-app-prod')
    expect(prod.querySelector('[data-testid="stat-tile__unit"]')?.textContent?.trim()).toBe('ms')
    expect(prod.querySelector('[data-testid="stat-tile__value"]')?.textContent).not.toContain('ms')
    expect(prod.querySelector('[data-testid="stat-tile__delta"]')).not.toBeNull()
    const staging = tileOf('web-app-staging')
    expect(staging.textContent).toContain('Down')
    expect(staging.querySelector('[data-testid="stat-tile__delta"]')).toBeNull()
  })

  it('names the open alerts rail once and keeps no tab stop on a list that does not scroll', () => {
    const view = render(ServiceMonitoring, { props: monitoringSample })
    expect(view.getAllByRole('complementary', { name: 'Open alerts' })).toHaveLength(1)
    expect(view.queryByRole('region', { name: 'Open alerts' })).toBeNull()
    expect(view.getByTestId('open-alerts__list').hasAttribute('tabindex')).toBe(false)
  })

  it('links every open alert to its page', () => {
    const view = render(ServiceMonitoring, { props: monitoringSample })
    const link = view.getByRole('link', { name: /Status 5xx above 5%/ })
    expect(link.getAttribute('href')).toBe('/alerts/stage-5xx')
  })

  it('links to the open alerts from under the header, where a phone sees it first', () => {
    const view = render(ServiceMonitoring, { props: monitoringSample })
    const jump = view.getByRole('link', { name: /^\d+ open alerts?$/ })
    const target = jump.getAttribute('href')!.slice(1)
    expect(document.getElementById(target)?.tagName).toBe('ASIDE')
    const header = view.getByRole('heading', { level: 1, name: 'Service monitoring' })
    expect(header.compareDocumentPosition(jump) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('renders the services and alerts it is given and nothing else', async () => {
    const services: ServiceMonitoringService[] = [
      {
        id: 'checkout',
        name: 'acme-checkout',
        status: { label: 'Operational', severity: 'success' },
        latency: 210,
        delta: 1.5,
        trend: [200, 210]
      }
    ]
    const view = render(ServiceMonitoring, { props: { services, alerts: [] } })
    expect(view.container.textContent).toContain('acme-checkout')
    expect(view.container.textContent).not.toContain('web-app-prod')
    await waitFor(() => expect(view.container.textContent).toContain('No open alerts'))
  })

  it('shows the error in every region and emits retry', async () => {
    const view = render(ServiceMonitoring, {
      props: { error: 'Check your connection and retry.' }
    })
    expect(view.container.textContent).toContain(
      'Could not load service monitoring. Check your connection and retry.'
    )
    expect(view.container.textContent).not.toContain('web-app-prod')
    await fireEvent.click(view.getAllByRole('button', { name: 'Try again' })[0])
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('counts the sample alerts from the sample clock', () => {
    const view = render(ServiceMonitoring, { props: monitoringSample })
    expect(view.getByTestId('open-alerts__list').textContent).toContain('Opened 12 minutes ago')
  })

  it('writes an ISO time as relative and keeps text that is not a date', () => {
    const alert = {
      severity: 'danger' as const,
      level: 'Critical',
      title: 'Status 5xx above 5%',
      service: 'acme-checkout'
    }
    const hourAgo = new Date(Date.now() - 3_600_000).toISOString()
    const view = render(ServiceMonitoring, {
      props: {
        services: monitoringSample.services,
        alerts: [
          { ...alert, id: 'a', openedAt: hourAgo },
          { ...alert, id: 'b', openedAt: '12 minutes ago' }
        ]
      }
    })
    const text = view.getByTestId('open-alerts__list').textContent
    expect(text).toContain('Opened 1 hour ago')
    expect(text).toContain('Opened 12 minutes ago')
  })

  it('holds the tile row with placeholders while loading and one band on failure when no service is known', async () => {
    const view = render(ServiceMonitoring, { props: { services: [], loading: true } })
    const tiles = () => view.container.querySelectorAll('[data-testid="stat-tile"]')
    expect(tiles()).toHaveLength(6)
    const bands = () => view.container.querySelectorAll('[data-slot="unavailable-band"]').length
    await view.rerender({ loading: false, error: 'Check your connection and retry.' })
    expect(tiles()).toHaveLength(0)
    const withoutServices = bands()
    await view.rerender({ services: sampleServices })
    expect(tiles()).toHaveLength(sampleServices.length)
    expect(bands()).toBe(withoutServices - 1)
  })

  it('emits the window it switches to', async () => {
    const view = render(ServiceMonitoring, { props: monitoringSample })
    await fireEvent.click(view.getByRole('radio', { name: '1h' }))
    expect(view.emitted('update:window')?.at(-1)).toEqual(['1h'])
  })

  it('rewords its title, charts and rail through labels', () => {
    const view = render(ServiceMonitoring, {
      props: {
        ...monitoringSample,
        labels: {
          title: 'Monitoramento de serviços',
          latencyTitle: 'Latência',
          openAlerts: 'Alertas abertos'
        }
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'Monitoramento de serviços' })).toBeTruthy()
    expect(view.container.textContent).toContain('Latência')
    expect(view.container.textContent).toContain('Alertas abertos')
    expect(view.container.textContent).toContain('Error rate')
  })
})
