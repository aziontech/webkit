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

const Part = defineComponent({
  setup() {
    const hasListener = useHasListener({ parent: true })
    return () => h('span', { 'data-testid': 'part' }, String(hasListener('retry')))
  }
})

const Root = defineComponent({
  emits: ['retry'],
  setup: () => () => h(Part)
})

describe('useHasListener', () => {
  it('reads the parent component listeners when asked', () => {
    const listened = render(Root, { attrs: { onRetry: () => undefined } })
    expect(listened.getByTestId('part').textContent).toBe('true')
    listened.unmount()
    expect(render(Root).getByTestId('part').textContent).toBe('false')
  })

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
