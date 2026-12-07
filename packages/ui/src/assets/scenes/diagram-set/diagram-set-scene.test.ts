import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import DiagramSetScene from './diagram-set-scene.vue'

const diagrams = [
  { value: 'failover', name: 'ai-gateway-provider-failover' as const, ariaLabel: 'Failover' },
  { value: 'latency', name: 'ai-gateway-latency-routing' as const, ariaLabel: 'Latency routing' }
]

describe('DiagramSetScene', () => {
  it('draws the diagram whose value matches the open tab', async () => {
    const { findByRole, rerender } = render(DiagramSetScene, {
      props: { diagrams, tab: 'latency' }
    })

    expect(await findByRole('img', { name: 'Latency routing' })).toBeInTheDocument()
    await rerender({ diagrams, tab: 'failover' })
    expect(await findByRole('img', { name: 'Failover' })).toBeInTheDocument()
  })

  it('falls back to the first diagram when no tab matches', async () => {
    const { findByRole } = render(DiagramSetScene, { props: { diagrams, tab: 'unknown' } })

    expect(await findByRole('img', { name: 'Failover' })).toBeInTheDocument()
  })

  it('renders nothing without diagrams', () => {
    const { container } = render(DiagramSetScene)

    expect(container.querySelector('[data-slot="diagram-set-scene"]')).toBeNull()
  })

  it('carries the diagram-set-scene testid, and a consumer testid wins', async () => {
    const { findByTestId, unmount } = render(DiagramSetScene, { props: { diagrams } })

    expect(await findByTestId('diagram-set-scene')).toBeInTheDocument()
    unmount()
    const custom = render(DiagramSetScene, {
      props: { diagrams },
      attrs: { 'data-testid': 'routing-diagrams' }
    })
    expect(await custom.findByTestId('routing-diagrams')).toBeInTheDocument()
  })

  it('has no a11y violations', async () => {
    const { container, findByRole } = render(DiagramSetScene, { props: { diagrams } })

    await findByRole('img', { name: 'Failover' })
    await expectNoA11yViolations(container)
  })
})
