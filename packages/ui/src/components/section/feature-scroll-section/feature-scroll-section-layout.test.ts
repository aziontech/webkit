import '../../../test/reflow.css'

import { render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import FeatureScrollSection, { type FeatureScrollSectionItem } from './feature-scroll-section.vue'

const items: FeatureScrollSectionItem[] = [
  {
    title: 'Every workload on one list',
    description: 'See each workload with its domain, status and last deployment.',
    illustration: 'traffic-and-cost-bar-chart',
    action: { label: 'List docs', href: '/docs/list', trailing: true }
  },
  {
    title: 'Read the deployment topology',
    description: 'The domains, the application and the firewall a workload serves.',
    illustration: 'global-network',
    action: { label: 'Topology docs', href: '/docs/topology', trailing: true }
  },
  {
    title: 'Domains and TLS, handled',
    description: 'Add a domain and get its certificate issued and renewed.',
    illustration: 'dns-protection'
  }
]

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('FeatureScrollSection (styled)', () => {
  it('draws every step action inside its own cell in the small layout', async () => {
    await page.viewport(390, 844)
    const { getByTestId } = render(FeatureScrollSection, {
      props: { title: 'Everything a workload does', items }
    })
    const root = getByTestId('feature-scroll-section')

    await waitFor(() => expect(root.querySelector('[data-testid="media-scroll"]')).toBeNull())
    for (const item of items.filter((entry) => entry.action)) {
      const link = within(root).getByRole('link', { name: item.action?.label })
      const cell = link.closest('[data-testid="card-grid-cell"]')
      expect(cell).not.toBeNull()
      const box = link.getBoundingClientRect()
      const frame = cell?.getBoundingClientRect()
      expect(box.top).toBeGreaterThanOrEqual(frame?.top ?? Number.POSITIVE_INFINITY)
      expect(box.bottom).toBeLessThanOrEqual(frame?.bottom ?? Number.NEGATIVE_INFINITY)
    }
  })
})
