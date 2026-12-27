import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import TopBarCreation from '../../../../blocks/top-bar/top-bar-creation/top-bar-creation.vue'

const account = { name: 'Jane Doe', email: 'jane.doe@example.com' }

afterEach(() => cleanup())
describe('top-bar/top-bar-creation', () => {
  it('makes the back control a link to the list it came from', () => {
    const view = render(TopBarCreation)
    const back = view.getByRole('link', { name: 'Back to resources' })
    expect(back.getAttribute('href')).toBe('/resources')
  })

  it('renders the account and the way out it is given', () => {
    const view = render(TopBarCreation, {
      props: {
        account: { name: 'Jane Doe', email: 'jane.doe@example.com' },
        backHref: '/domains',
        backLabel: 'Back to domains',
        breadcrumb: [{ label: 'Domains', href: '/domains' }, { label: 'Create Domain' }]
      }
    })
    expect(view.getByRole('link', { name: 'Back to domains' }).getAttribute('href')).toBe(
      '/domains'
    )
    expect(view.getAllByText('Create Domain').length).toBeGreaterThan(0)
    expect(view.container.textContent).not.toContain('Create resource')
  })

  it('emits back with the href so the app can route it', async () => {
    const view = render(TopBarCreation, {
      attrs: { onBack: (event: MouseEvent) => event.preventDefault() }
    })
    await fireEvent.click(view.getByRole('link', { name: 'Back to resources' }))
    const [[event, href]] = view.emitted('back') as [[MouseEvent, string]]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(href).toBe('/resources')
  })

  it('shows no account when none is passed', () => {
    const view = render(TopBarCreation)
    expect(view.queryByRole('button', { name: /Account menu$/ })).toBeNull()
    expect(view.container.textContent).not.toContain('Amy Chen')
  })

  it('shows the account photo when the user has one', () => {
    const photo = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
    const view = render(TopBarCreation, {
      props: { account: { name: 'Jane Doe', email: 'jane.doe@example.com', src: photo } }
    })
    expect(view.container.querySelector('img')?.getAttribute('src')).toBe(photo)
  })

  it('drops the back control and the crumb on a terminal screen', () => {
    const view = render(TopBarCreation, { props: { backHref: '', breadcrumb: [] } })
    expect(view.queryByRole('link', { name: 'Back to resources' })).toBeNull()
    expect(view.queryByRole('navigation')).toBeNull()
    expect(view.getByRole('link', { name: 'Azion home' })).toBeTruthy()
  })

  it('emits account-select with the chosen menu item', async () => {
    const view = render(TopBarCreation, { props: { account } })
    await fireEvent.click(view.getByRole('button', { name: /Account menu$/ }))
    const logout = await waitFor(() => {
      const item = Array.from(document.body.querySelectorAll('[role="menuitem"]')).find((el) =>
        el.textContent?.includes('Log out')
      )
      expect(item).toBeTruthy()
      return item as HTMLElement
    })
    await fireEvent.click(logout)
    const selected = view.emitted('account-select') as [Event, unknown][]
    expect(selected?.[0][1]).toBe('logout')
  })

  it('rewords its back control and trail through labels', () => {
    const view = render(TopBarCreation, {
      props: {
        labels: { backToResources: 'Voltar para recursos', createResource: 'Criar recurso' }
      }
    })
    expect(view.getByRole('link', { name: 'Voltar para recursos' })).toBeTruthy()
    expect(view.getAllByText('Criar recurso').length).toBeGreaterThan(0)
    expect(view.getAllByText('Resources').length).toBeGreaterThan(0)
  })
})
