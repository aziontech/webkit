import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { useHasListener } from './index'

const Probe = defineComponent({
  emits: ['retry'],
  setup() {
    const hasListener = useHasListener()
    return () => h('span', { 'data-testid': 'probe' }, String(hasListener('retry')))
  }
})

describe('useHasListener', () => {
  it('is true when the parent listens to the event', () => {
    const { getByTestId } = render(Probe, { attrs: { onRetry: () => undefined } })
    expect(getByTestId('probe').textContent).toBe('true')
  })

  it('is false when nobody listens', () => {
    const { getByTestId } = render(Probe)
    expect(getByTestId('probe').textContent).toBe('false')
  })

  it('is false outside a component', () => {
    expect(useHasListener()('retry')).toBe(false)
  })
})
