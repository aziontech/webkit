import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Danger from '../../../../examples/status-indicator/danger.vue'
import Default from '../../../../examples/status-indicator/default.vue'
import Info from '../../../../examples/status-indicator/info.vue'
import Live from '../../../../examples/status-indicator/live.vue'
import Loading from '../../../../examples/status-indicator/loading.vue'
import Neutral from '../../../../examples/status-indicator/neutral.vue'
import Warning from '../../../../examples/status-indicator/warning.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import StatusIndicator from './status-indicator.vue'

const STATUSES = ['success', 'info', 'neutral', 'warning', 'danger'] as const

describe('StatusIndicator', () => {
  it('renders with the default testid, default severity and default label', () => {
    const { getByTestId } = render(StatusIndicator)

    const root = getByTestId('status-indicator')
    expect(root).toBeTruthy()
    expect(root.getAttribute('data-severity')).toBe('success')
    expect(root.hasAttribute('role')).toBe(false)
    // loading defaults to false → aria-busy is undefined (omitted) and data-loading null.
    expect(root.hasAttribute('aria-busy')).toBe(false)
    expect(root.getAttribute('data-loading')).toBeNull()
    expect(getByTestId('status-indicator__label').textContent?.trim()).toBe('Status')
  })

  it('honors a consumer-supplied data-testid on the root and its parts', () => {
    const { getByTestId } = render(StatusIndicator, {
      attrs: { 'data-testid': 'my-status' }
    })

    expect(getByTestId('my-status')).toBeTruthy()
    // Child testids are derived from the root testid.
    expect(getByTestId('my-status__dot')).toBeTruthy()
    expect(getByTestId('my-status__label')).toBeTruthy()
  })

  it('reflects the severity prop on data-severity for every option', () => {
    for (const status of STATUSES) {
      const { getByTestId, unmount } = render(StatusIndicator, { props: { severity: status } })
      expect(getByTestId('status-indicator').getAttribute('data-severity')).toBe(status)
      // The dot mirrors the status too.
      expect(getByTestId('status-indicator__dot').getAttribute('data-severity')).toBe(status)
      unmount()
    }
  })

  it.each([true, false])('sits mid-line whatever its glyph, loading %s (A9-V36-2)', (loading) => {
    const { getByTestId } = render(StatusIndicator, { props: { loading } })
    expect(getByTestId('status-indicator').classList.contains('align-middle')).toBe(true)
  })

  it('falls back to success when severity is undefined', () => {
    const { getByTestId } = render(StatusIndicator, { props: { severity: undefined } })

    expect(getByTestId('status-indicator').getAttribute('data-severity')).toBe('success')
  })

  it.each([
    ['Deploying', 'Deploying…'],
    ['Building...', 'Building…'],
    ['Building…', 'Building…'],
    ['Propagating ...', 'Propagating…']
  ])('appends one ellipsis to %s while loading', (label, shown) => {
    const { getByTestId } = render(StatusIndicator, { props: { label, loading: true } })

    expect(getByTestId('status-indicator__label').textContent?.trim()).toBe(shown)
  })

  it('leaves a trailing ellipsis alone when not loading', () => {
    const { getByTestId } = render(StatusIndicator, { props: { label: 'Queued...' } })

    expect(getByTestId('status-indicator__label').textContent?.trim()).toBe('Queued...')
  })

  it('renders the label prop inside the label span', () => {
    const { getByTestId } = render(StatusIndicator, { props: { label: 'Online' } })

    expect(getByTestId('status-indicator__label').textContent?.trim()).toBe('Online')
  })

  it('renders the dot (hidden from a11y) and no spinner when not loading', () => {
    const { getByTestId, queryByTestId } = render(StatusIndicator, { props: { loading: false } })

    const dot = getByTestId('status-indicator__dot')
    expect(dot).toBeTruthy()
    expect(dot.getAttribute('aria-hidden')).toBe('true')
    expect(queryByTestId('status-indicator__loading')).toBeNull()
  })

  it('swaps the dot for a spinner, sets aria-busy and appends an ellipsis to the label when loading', () => {
    const { getByTestId, queryByTestId } = render(StatusIndicator, {
      props: { loading: true, label: 'Deploying' }
    })

    const root = getByTestId('status-indicator')
    // aria-busy is true and data-loading is present when loading.
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(root.hasAttribute('data-loading')).toBe(true)
    // Spinner replaces the dot.
    expect(getByTestId('status-indicator__loading')).toBeTruthy()
    expect(queryByTestId('status-indicator__dot')).toBeNull()
    // Label appends the ellipsis in loading state.
    expect(getByTestId('status-indicator__label').textContent?.trim()).toBe('Deploying…')
  })

  it('merges a consumer-supplied class onto the root', () => {
    const { getByTestId } = render(StatusIndicator, {
      attrs: { class: 'consumer-class' }
    })

    expect(getByTestId('status-indicator').classList.contains('consumer-class')).toBe(true)
  })

  it.each([...STATUSES])('has no a11y violations for severity "%s"', async (severity) => {
    const { container } = render(StatusIndicator, { props: { severity, label: 'Status' } })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations in the loading state', async () => {
    const { container } = render(StatusIndicator, {
      props: { loading: true, label: 'Loading' }
    })

    await expectNoA11yViolations(container)
  })

  it('renders the Default story fixture cleanly', async () => {
    const { getByTestId, container } = render(Default)

    expect(getByTestId('status-indicator')).toBeTruthy()
    await expectNoA11yViolations(container)
  })

  it.each([
    ['Default', Default, 'success', 'Healthy'],
    ['Neutral', Neutral, 'neutral', 'Stopped'],
    ['Info', Info, 'info', 'Updating'],
    ['Warning', Warning, 'warning', 'Degraded'],
    ['Danger', Danger, 'danger', 'Failed']
  ] as const)(
    'renders exactly the severity its name says in the %s example',
    (_, example, severity, label) => {
      const indicators = render(example).getAllByTestId('status-indicator')

      expect(indicators).toHaveLength(1)
      expect(indicators[0]?.getAttribute('data-severity')).toBe(severity)
      expect(indicators[0]?.hasAttribute('data-loading')).toBe(false)
      expect(
        indicators[0]?.querySelector('[data-testid="status-indicator__label"]')?.textContent?.trim()
      ).toBe(label)
    }
  )

  it('covers the whole shared severity scale across the severity examples', () => {
    const severities = [Default, Neutral, Info, Warning, Danger].map((example) => {
      const view = render(example)
      const severity = view.getByTestId('status-indicator').getAttribute('data-severity')
      view.unmount()
      return severity
    })
    expect([...severities].sort()).toEqual([...STATUSES].sort())
  })

  it('renders the Loading story fixture with a spinner and busy state', async () => {
    const { getByTestId, container } = render(Loading)

    expect(getByTestId('status-indicator').getAttribute('aria-busy')).toBe('true')
    expect(getByTestId('status-indicator__loading')).toBeTruthy()
    await expectNoA11yViolations(container)
  })

  it('pulses the dot while live, with no ellipsis, and stays still otherwise', () => {
    const { getByTestId, rerender } = render(StatusIndicator, {
      props: { label: 'Streaming', live: true }
    })
    const dot = getByTestId('status-indicator__dot')
    expect(dot.hasAttribute('data-live')).toBe(true)
    expect(dot.className).toContain('data-[live]:animate-status-pulse')
    expect(dot.className).toContain('motion-reduce:animate-none')
    expect(getByTestId('status-indicator__label').textContent?.trim()).toBe('Streaming')
    return rerender({ live: false }).then(() => {
      expect(getByTestId('status-indicator__dot').hasAttribute('data-live')).toBe(false)
    })
  })

  it('renders the Live example with a pulsing dot and no busy state', () => {
    const { getByTestId } = render(Live)

    expect(getByTestId('status-indicator__dot').hasAttribute('data-live')).toBe(true)
    expect(getByTestId('status-indicator').hasAttribute('aria-busy')).toBe(false)
    expect(getByTestId('status-indicator__label').textContent?.trim()).toBe('Streaming')
  })

  it('shows the spinner, not a pulsing dot, when loading and live are both set', () => {
    const { getByTestId, queryByTestId } = render(StatusIndicator, {
      props: { label: 'Deploying', live: true, loading: true }
    })
    expect(getByTestId('status-indicator__loading')).toBeTruthy()
    expect(queryByTestId('status-indicator__dot')).toBeNull()
  })
})
