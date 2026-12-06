import { cleanup, fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import { sampleMethods, samplePromos } from '../../../../blocks/state/state-first-use/sample'
import StateFirstUse from '../../../../blocks/state/state-first-use/state-first-use.vue'

afterEach(() => cleanup())
describe('state/state-first-use', () => {
  it('makes both promos links and copies the real CLI command', () => {
    const view = render(StateFirstUse, {
      props: { methods: sampleMethods, promos: samplePromos }
    })
    const catalog = view.getByRole('link', { name: /Start from a Catalog template/ })
    expect(catalog.getAttribute('target')).toBe('_blank')
    const agent = view.getByRole('link', { name: /Set up your coding agent/ })
    expect(agent.getAttribute('href')).toBe('/agent-setup')
    expect(agent.getAttribute('target')).toBeNull()
    const command = view.getByLabelText('Via CLI command') as HTMLInputElement
    expect(command.value).toBe('azion deploy')
    const group = command.closest('[data-testid="input-group"]')
    expect(group?.querySelector('button[aria-label="Copy the Via CLI command"]')).toBeTruthy()
  })

  it('renders the copy it is given and emits the method on select', async () => {
    const view = render(StateFirstUse, {
      props: { title: 'Create your first domain', methods: sampleMethods }
    })
    expect(view.getByText('Create your first domain')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Import' }))
    await fireEvent.click(view.getByRole('button', { name: 'Create' }))
    const emitted = view.emitted<[MouseEvent, { id: string }]>('select') ?? []
    expect(emitted[0][0]).toBeInstanceOf(MouseEvent)
    expect(emitted.map(([, method]) => method.id)).toEqual(['import', 'create'])
  })

  it('empty methods and promos hide their sections', () => {
    const view = render(StateFirstUse)
    expect(view.getByText('Create your first resource')).toBeTruthy()
    expect(view.getByRole('link', { name: /Documentation/ })).toBeTruthy()
    expect(view.queryByRole('button')).toBeNull()
    expect(view.queryByRole('link', { name: /Set up your coding agent/ })).toBeNull()
    expect(view.queryByLabelText('Via CLI command')).toBeNull()
  })

  it('loading holds one row per method and replaces the buttons with a busy placeholder', () => {
    const view = render(StateFirstUse, {
      props: { loading: true, methods: sampleMethods, promos: samplePromos }
    })
    const status = view.getByRole('status', { name: 'Loading resources' })
    expect(status.getAttribute('aria-busy')).toBe('true')
    expect(view.queryByRole('button', { name: 'Import' })).toBeNull()
  })
})
