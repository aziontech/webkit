import { cleanup, fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import StateCreateUnavailable from '../../../../blocks/state/state-create-unavailable/state-create-unavailable.vue'
import NoEndpoint from '../../../../blocks/state/state-create-unavailable/variants/no-endpoint.vue'
import { expectNoA11yViolations } from '../../axe'

afterEach(() => cleanup())
describe('state/state-create-unavailable', () => {
  it('keeps the route heading, says what is missing and offers the CLI way in', async () => {
    const view = render(StateCreateUnavailable)
    expect(view.getByRole('heading', { level: 1, name: 'Create resource' })).toBeTruthy()
    expect(view.getByRole('heading', { name: "Resources can't be created here yet" })).toBeTruthy()
    const back = view.getByRole('link', { name: /Back to Resources/ })
    expect(back.getAttribute('href')).toBe('/resources')
    const docs = view.getByRole('link', { name: 'Documentation (opens in a new tab)' })
    expect(docs.getAttribute('target')).toBe('_blank')
    expect((view.getByLabelText('Via CLI command') as HTMLInputElement).value).toBe('azion deploy')
    expect(view.queryByRole('button', { name: /Save|Create/ })).toBeNull()
    expect(view.queryByRole('form')).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('fills the page so the explanation sits in the middle and the CLI row at the foot', () => {
    const view = render(StateCreateUnavailable)
    const root = view.container.querySelector<HTMLElement>(
      '[data-block="state/state-create-unavailable"]'
    )!
    expect(root.classList.contains('flex-1')).toBe(true)
    const card = view.getByRole('heading', { name: "Resources can't be created here yet" })
    expect(card.closest('[data-testid="empty-state"]')?.classList.contains('flex-1')).toBe(true)
  })

  it('renders the copy it is given and emits back', async () => {
    const view = render(StateCreateUnavailable, {
      props: {
        title: 'Create network list',
        emptyTitle: "Network lists can't be created here yet",
        backHref: '/network-lists',
        backLabel: 'Back to Network lists',
        command: 'azion link'
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'Create network list' })).toBeTruthy()
    expect((view.getByLabelText('Via CLI command') as HTMLInputElement).value).toBe('azion link')
    const back = view.getByRole('link', { name: /Back to Network lists/ })
    back.addEventListener('click', (event) => event.preventDefault())
    await fireEvent.click(back)
    expect(view.emitted<unknown[]>('back')?.[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('rewords its documentation link and CLI row through labels', () => {
    const view = render(StateCreateUnavailable, {
      props: {
        labels: {
          documentationNewTab: 'Read the guide (opens in a new tab)',
          cliTitle: 'From a terminal',
          cliCommand: 'Terminal command'
        }
      }
    })
    expect(view.getByRole('link', { name: 'Read the guide (opens in a new tab)' })).toBeTruthy()
    expect(view.container.textContent).toContain('From a terminal')
    expect((view.getByLabelText('Terminal command') as HTMLInputElement).value).toBe('azion deploy')
  })

  it('reads its heading, empty state and way back from the catalog, which labels replace', () => {
    const view = render(StateCreateUnavailable, {
      props: {
        labels: {
          title: 'New network list',
          emptyTitle: "Network lists can't be made here",
          emptyDescription: 'Use the CLI instead.',
          backLabel: 'Back to Network lists'
        }
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'New network list' })).toBeTruthy()
    expect(view.getByRole('heading', { name: "Network lists can't be made here" })).toBeTruthy()
    expect(view.container.textContent).toContain('Use the CLI instead.')
    expect(view.getByRole('link', { name: /Back to Network lists/ })).toBeTruthy()
  })

  it('NoEndpoint says no surface can create it and draws no CLI row', async () => {
    const view = render(NoEndpoint)
    expect(view.getByRole('heading', { name: "Resources can't be created yet" })).toBeTruthy()
    expect(view.container.textContent).toContain('neither this console nor the CLI')
    expect(view.queryByLabelText('Via CLI command')).toBeNull()
    expect(view.getByRole('link', { name: /Back to Resources/ })).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })
})
