import { cleanup, fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import StateFirstUse from '../../../../blocks/state/state-first-use/state-first-use.vue'
import SingleMethod from '../../../../blocks/state/state-first-use/variants/single-method.vue'
import { expectNoA11yViolations } from '../../axe'

afterEach(() => cleanup())
describe('state/state-first-use', () => {
  it('makes both promos links and copies the real CLI command', () => {
    const view = render(StateFirstUse)
    const catalog = view.getByRole('link', { name: /Start from a Catalog template/ })
    expect(catalog.getAttribute('target')).toBe('_blank')
    expect(view.getByRole('link', { name: /Set up your coding agent/ }).getAttribute('href')).toBe(
      '/'
    )
    const command = view.getByLabelText('Via CLI command') as HTMLInputElement
    expect(command.value).toBe('azion deploy')
    const group = command.closest('[data-testid="input-group"]')
    expect(group?.querySelector('button[aria-label="Copy the Via CLI command"]')).toBeTruthy()
  })

  it('renders the copy it is given and emits the create methods', async () => {
    const view = render(StateFirstUse, {
      props: { title: 'Create your first domain', command: 'azion link' }
    })
    expect(view.getByText('Create your first domain')).toBeTruthy()
    expect((view.getByLabelText('Via CLI command') as HTMLInputElement).value).toBe('azion link')
    await fireEvent.click(view.getByRole('button', { name: 'Import' }))
    await fireEvent.click(view.getByRole('button', { name: 'Create' }))
    expect(view.emitted<unknown[]>('import')?.[0][0]).toBeInstanceOf(MouseEvent)
    expect(view.emitted<unknown[]>('create')?.[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('loading replaces the methods with a busy placeholder', () => {
    const view = render(StateFirstUse, { props: { loading: true } })
    expect(view.getByRole('status', { name: 'Loading resources' }).getAttribute('aria-busy')).toBe(
      'true'
    )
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
      props: { loading: true, methods: ['github'], promos: [] }
    })
    const status = view.getByRole('status', { name: 'Loading resources' })
    expect(status.querySelectorAll('[data-testid="item"]').length).toBe(1)
    expect(status.querySelectorAll('[data-testid="card"]').length).toBe(1)
  })

  it('rewords its methods and promos through labels', () => {
    const view = render(StateFirstUse, {
      props: {
        labels: { githubTitle: 'Do GitHub', import: 'Importar', agentTitle: 'Configure seu agente' }
      }
    })
    expect(view.container.textContent).toContain('Do GitHub')
    expect(view.getByRole('button', { name: 'Importar' })).toBeTruthy()
    expect(view.container.textContent).toContain('Configure seu agente')
    expect(view.container.textContent).toContain('Create your first resource')
  })
})
