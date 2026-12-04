import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import CapabilityGridSectionActions from '../capability-grid-section/parts/capability-grid-section-actions.vue'
import SectionActions from './section-actions.vue'

const ACTIONS = [
  { label: 'Docs', href: 'https://www.azion.com/en/documentation/', target: '_blank' as const },
  { label: 'Pricing', href: '/pricing', variant: 'outline' as const }
]

describe('section action buttons', () => {
  it.each([
    ['SectionActions', SectionActions],
    ['CapabilityGridSectionActions', CapabilityGridSectionActions]
  ])('%s names a new-tab button and leaves the others to their label', (_, component) => {
    const { getByRole } = render(component, {
      props: { actions: ACTIONS.map((action) => ({ variant: 'secondary' as const, ...action })) }
    })

    expect(getByRole('link', { name: 'Docs (opens in a new tab)' })).toHaveAttribute(
      'target',
      '_blank'
    )
    expect(getByRole('link', { name: 'Pricing' })).not.toHaveAttribute('aria-label')
  })
})
