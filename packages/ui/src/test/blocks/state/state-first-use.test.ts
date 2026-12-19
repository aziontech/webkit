import { cleanup, fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import { sampleMethods, samplePromos } from '../../../../blocks/state/state-first-use/sample'
import StateFirstUse from '../../../../blocks/state/state-first-use/state-first-use.vue'
import SingleMethod from '../../../../blocks/state/state-first-use/variants/single-method.vue'
import { expectNoA11yViolations } from '../../axe'

afterEach(() => cleanup())
describe('state/state-first-use', () => {
  it('makes both promos links and copies the real CLI command', () => {
    const view = render(StateFirstUse, {
      props: { methods: sampleMethods, promos: samplePromos }
    })
    const catalog = view.getByRole('link', { name: /Start from a Catalog template/ })
    expect(catalog.getAttribute('target')).toBe('_blank')
    const agent = view.getByRole('link', { name: /Set up your coding agent/ })
    expect(agent.getAttribute('href')).toBe('/')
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

  it('one way in and no promos: the lone method is the primary and no promo is drawn', async () => {
    const view = render(SingleMethod)
    expect(view.container.textContent).toContain("can't be imported from GitHub")
    expect(view.queryByRole('button', { name: 'Import' })).toBeNull()
    expect(view.queryByLabelText('Via CLI command')).toBeNull()
    expect(view.queryByRole('link', { name: /Catalog template/ })).toBeNull()
    expect(view.queryByRole('link', { name: /coding agent/ })).toBeNull()
    const create = view.getByRole('button', { name: 'Create' })
    expect(create.getAttribute('data-variant')).toBe('primary')
    expect(view.getByRole('link', { name: /Documentation/ })).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('loading draws one placeholder row per method and no promo cards when none apply', () => {
    const view = render(StateFirstUse, {
      props: { loading: true, methods: [sampleMethods[0]], promos: [] }
    })
    const status = view.getByRole('status', { name: 'Loading resources' })
    expect(status.querySelectorAll('[data-testid="item"]').length).toBe(1)
    expect(status.querySelectorAll('[data-testid="card"]').length).toBe(1)
  })

  it('rewords its own copy through labels', () => {
    const view = render(StateFirstUse, {
      props: {
        methods: sampleMethods,
        promos: samplePromos,
        labels: {
          title: 'Crie seu primeiro recurso',
          documentation: 'Documentação',
          methodCommand: (method: string) => `Comando ${method}`,
          opensInNewTab: '(abre em nova aba)'
        }
      }
    })
    expect(view.getByText('Crie seu primeiro recurso')).toBeTruthy()
    expect(view.getByRole('link', { name: /Documentação/ })).toBeTruthy()
    expect(view.getByLabelText('Comando Via CLI')).toBeTruthy()
    expect(view.container.textContent).toContain('(abre em nova aba)')
  })

  it('marks its root for the block id and passes axe with every section', async () => {
    const view = render(StateFirstUse, {
      props: { methods: sampleMethods, promos: samplePromos }
    })
    expect(view.container.querySelector('[data-block="state/state-first-use"]')).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })
})
