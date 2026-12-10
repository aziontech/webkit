import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import ConsoleShell from '../../../../blocks/shell/shell-console/shell-console.vue'
import AccountSwitch from '../../../../blocks/shell/shell-console/variants/account-switch.vue'
import AccountSwitchError from '../../../../blocks/shell/shell-console/variants/account-switch-error.vue'
import DetailPage from '../../../../blocks/shell/shell-console/variants/detail-page.vue'
import Notifications from '../../../../blocks/shell/shell-console/variants/notifications.vue'
import PageHelp from '../../../../blocks/shell/shell-console/variants/page-help.vue'
import { toast } from '../../../components/feedback/toast'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()

afterEach(() => cleanup())

const dialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const at = (component: object, width: number) =>
  render(
    defineComponent({
      render: () => h('div', { style: { width: `${width}px` } }, [h(component)])
    })
  )

const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === text
  ) as HTMLButtonElement
describe('shell/shell-console#AccountSwitch placement', () => {
  it('puts the switcher in the rail under the wordmark on a wide layout', () => {
    const view = at(AccountSwitch, 1280)
    const rail = view.getByTestId('console-layout__sidebar-header')

    expect(within(rail).getByRole('button', { name: /Account: Storefront EU/ })).toBeTruthy()
    expect(
      within(view.getByTestId('console-layout__header')).queryByRole('button', {
        name: /Switch account/
      })
    ).toBeNull()
  })

  it('moves the switcher to the header start on a compact layout', async () => {
    const view = at(AccountSwitch, 480)
    const header = view.getByTestId('console-layout__header')

    await waitFor(() =>
      expect(within(header).getByRole('button', { name: /Account: Storefront EU/ })).toBeTruthy()
    )
  })
})

describe('shell/shell-console#account-switch-error', () => {
  it('replaces the account table with a danger alert and loads the list on Retry', async () => {
    at(AccountSwitchError, 1280)
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Switch account')
      return dialog() as HTMLElement
    })

    expect(panel.textContent).toContain('The account list could not be loaded.')
    expect(within(panel).queryByRole('table')).toBeNull()
    expect(within(panel).getByLabelText('Search accounts')).toBeTruthy()
    await expectNoA11yViolations(panel)

    await fireEvent.click(within(panel).getByRole('button', { name: 'Retry' }))

    await waitFor(() => expect(within(panel).getByRole('table')).toBeTruthy())
    expect(panel.textContent).not.toContain('The account list could not be loaded.')
    expect(panel.textContent).toContain('Acme Inc.')
  })
})

describe('shell/shell-console#AccountSwitch', () => {
  it('opens with Ctrl+O, searches the tree and switches', async () => {
    const view = render(AccountSwitch)
    const trigger = view.getByRole('button', { name: /Account: Storefront EU/ })
    expect(trigger).toHaveAttribute('aria-keyshortcuts', 'Control+O Meta+O')
    await fireEvent.keyDown(document, { key: 'o', ctrlKey: true, metaKey: true })
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Switch account')
      return dialog() as HTMLElement
    })
    expect(panel.querySelector('[aria-busy="true"]')).not.toBeNull()
    await waitFor(() => expect(panel.textContent).toContain('Acme Inc.'))
    expect(buttonByText('Storefront EU', panel)).toHaveAttribute('aria-current', 'true')
    await expectNoA11yViolations(panel)
    await fireEvent.update(view.getByLabelText('Search accounts'), 'research')
    await waitFor(() => expect(panel.textContent).not.toContain('Storefront US'))
    expect(panel.textContent).toContain('Acme Labs')
    await fireEvent.click(buttonByText('Research', panel))
    await waitFor(() =>
      expect(view.getByRole('button', { name: /Account: Research/ })).toBeTruthy()
    )
  })

  it('collapses a branch of the tree', async () => {
    const view = render(AccountSwitch)
    await fireEvent.click(view.getByRole('button', { name: /Account: Storefront EU/ }))
    const panel = await waitFor(() => dialog() as HTMLElement)
    const collapse = await waitFor(() => view.getByRole('button', { name: 'Collapse Retail' }))
    expect(collapse).toHaveAttribute('aria-expanded', 'true')
    await fireEvent.click(collapse)
    await waitFor(() => expect(panel.textContent).not.toContain('Storefront US'))
    expect(view.getByRole('button', { name: 'Expand Retail' })).toHaveAttribute(
      'aria-expanded',
      'false'
    )
  })
})

describe('shell/shell-console', () => {
  it('leaves the list controls row to view-table', () => {
    const view = render(ConsoleShell)
    expect(view.queryByRole('button', { name: 'Download CSV' })).toBeNull()
    expect(buttonByText('Filter', view.container as HTMLElement)).toBeUndefined()
  })

  it('renders the console bar: the search trigger opens the Command palette', async () => {
    const view = render(ConsoleShell)
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: /Search/ }))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
  })

  it('rewords its header actions and stand-in page through labels', () => {
    const view = render(ConsoleShell, {
      props: { labels: { agent: 'Agente', pageTitle: 'Aplicações', documentation: 'Documentação' } }
    })
    expect(view.getByRole('link', { name: 'Agente' })).toHaveAttribute('href', '/assistant')
    expect(view.getByRole('heading', { name: 'Aplicações' })).toBeTruthy()
    expect(view.container.textContent).toContain('Documentação')
    expect(view.container.textContent).toContain('Create application')
  })

  it('the header Agent goes to the assistant page as a link, not a button', () => {
    const view = render(ConsoleShell)
    expect(view.getByRole('link', { name: 'Agent' })).toHaveAttribute('href', '/assistant')
    expect(view.queryByRole('button', { name: 'Agent' })).toBeNull()
  })

  it('mounts no toast region of its own: the app plugin region is the only one', async () => {
    render(ConsoleShell)
    toast.info('Shell toast')
    await waitFor(() => expect(document.body.textContent).toContain('Shell toast'))
    expect(document.body.querySelectorAll('[data-testid="toast__live-polite"]')).toHaveLength(1)
    expect(document.body.querySelectorAll('[data-toast-region][role="region"]')).toHaveLength(1)
  })

  it('Notifications: Clear all can be undone from the toast', async () => {
    const view = render(Notifications)
    const list = () => document.querySelector('[data-slot="item-list"]')
    await waitFor(() => expect(list()?.textContent).toContain('azion-site failed to deploy'))
    await fireEvent.click(buttonByText('Clear all') as HTMLButtonElement)
    await waitFor(() => expect(document.body.textContent).toContain('You are all caught up'))
    const undo = await waitFor(() => {
      const button = buttonByText('Undo')
      expect(button).toBeTruthy()
      return button as HTMLButtonElement
    })
    await fireEvent.click(undo)
    await waitFor(() => expect(list()?.textContent).toContain('azion-site failed to deploy'))
    view.unmount()
  })

  it('AccountSwitch: names are link buttons and the search gets a generated id', async () => {
    const view = render(AccountSwitch)
    const trigger = view
      .getAllByRole('button')
      .find((b) => b.getAttribute('aria-label')?.startsWith('Account:')) as HTMLElement
    await fireEvent.click(trigger)
    const search = (await waitFor(() =>
      document.querySelector('input[aria-label="Search accounts"]')
    )) as HTMLInputElement
    expect(search.id).not.toBe('account-switch-search')
    expect(search.id.length).toBeGreaterThan(0)
    await waitFor(() =>
      expect(
        Array.from(document.querySelectorAll('[role="dialog"] button')).some(
          (b) => b.textContent?.trim() === 'Acme Labs'
        )
      ).toBe(true)
    )
  })
})

describe('shell/shell-console sign-out', () => {
  it('emits sign-out with the event when Log out is chosen, and nothing for other items', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '1280px'
    const view = render(ConsoleShell, { container: host })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const settings = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: 'Account settings' })
    )
    await fireEvent.click(settings)
    expect(view.emitted('sign-out')).toBeUndefined()
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const logout = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: 'Log out' })
    )
    await fireEvent.click(logout)
    const calls = view.emitted('sign-out') as [Event][]
    expect(calls).toHaveLength(1)
    expect(calls[0][0]).toBeInstanceOf(MouseEvent)
  })
})

describe('shell/shell-console account menu keyboard', () => {
  it('reaches every entry with the arrow keys: the theme radios and Upgrade are menu items', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '1280px'
    const view = render(ConsoleShell, { container: host })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const menu = await waitFor(() => within(document.body).getByRole('menu'))
    expect(menu.querySelectorAll('button:not([role^="menuitem"])')).toHaveLength(0)
    const names: string[] = []
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('menuitem'))
    for (let step = 0; step < 12; step += 1) {
      const name = document.activeElement?.textContent?.trim() ?? ''
      if (names.includes(name)) break
      names.push(name)
      await fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowDown' })
    }
    expect(names).toEqual(
      expect.arrayContaining(['System', 'Dark', 'Light', 'Upgrade to Pro', 'Log out'])
    )
    const dark = within(menu).getByRole('menuitemradio', { name: 'Dark' })
    await fireEvent.click(dark)
    await waitFor(() => expect(dark.getAttribute('aria-checked')).toBe('true'))
    await fireEvent.click(within(menu).getByRole('menuitemradio', { name: 'System' }))
  })
})

describe('shell/shell-console states render the shell', () => {
  it('Notifications: the list and the caught-up message never show together', async () => {
    render(Notifications)
    const list = () => document.querySelector('[data-slot="item-list"]')
    await waitFor(() => expect(list()?.textContent).toContain('azion-site failed to deploy'))
    expect(document.body.textContent).not.toContain('You are all caught up')
  })

  it('Notifications: the flash Edit and Redeploy settle the failed deploy', async () => {
    const view = render(Notifications)
    const bell = () => view.getByRole('button', { name: /^Notifications/ })
    await waitFor(() => expect(bell().getAttribute('aria-label')).toBe('Notifications, 2 unread'))
    const flash = () =>
      view
        .queryAllByRole('alert')
        .find((alert) => alert.textContent?.includes('keeps serving traffic'))
    await fireEvent.click(within(flash() as HTMLElement).getByRole('button', { name: 'Redeploy' }))
    await waitFor(() => expect(flash()).toBeUndefined())
    expect(bell().getAttribute('aria-label')).toBe('Notifications, 1 unread')
  })

  it('Notifications: Log out still emits sign-out through the shell', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '1280px'
    const view = render(Notifications, { container: host })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    await fireEvent.click(
      await waitFor(() => within(document.body).getByRole('menuitem', { name: 'Log out' }))
    )
    expect(view.emitted('sign-out')).toHaveLength(1)
  })

  it('DetailPage: the page body replaces the stand-in list page', () => {
    const view = at(DetailPage, 1280)
    expect(view.getByRole('tab', { name: 'Overview' })).toBeTruthy()
    expect(view.container.textContent).toContain('The page body: detail/detail-resource')
    expect(view.container.textContent).not.toContain('The page body: view/view-table')
    expect(view.getAllByRole('main')).toHaveLength(1)
  })

  it('DetailPage: names the resource in an h1 above the tabs at every width', () => {
    const view = at(DetailPage, 1280)
    const title = view.getByRole('heading', { level: 1, name: 'azion-site' })
    expect(title.parentElement?.classList.contains('md:hidden')).toBe(false)
    expect(
      title.compareDocumentPosition(view.getByRole('tab', { name: 'Overview' })) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('AccountSwitch: the stand-in body and the actions come from the shell', () => {
    const view = at(AccountSwitch, 1280)
    expect(view.getByRole('heading', { level: 1, name: 'Applications' })).toBeTruthy()
    expect(view.getByRole('link', { name: 'Create' }).getAttribute('href')).toBe('/create')
  })
})

describe('shell/shell-console#PageHelp', () => {
  it('opens the page help from the Info link after the title and closes it again', async () => {
    const view = at(PageHelp, 1280)
    const header = view.getByRole('heading', { level: 1, name: 'Applications' }).closest('header')
    const info = within(header as HTMLElement).getByRole('button', {
      name: 'Info about applications'
    })

    expect(view.getByTestId('page-header__meta')).toContainElement(info)
    expect(info.getAttribute('aria-expanded')).toBe('true')
    const panel = await view.findByRole('complementary', { name: 'Help: Applications' })
    expect(panel.closest(`#${CSS.escape(info.getAttribute('aria-controls') ?? '')}`)).toBeTruthy()
    await expectNoA11yViolations(view.container)

    await fireEvent.click(info)
    await waitFor(() =>
      expect(view.queryByRole('complementary', { name: 'Help: Applications' })).toBeNull()
    )
    expect(info.getAttribute('aria-expanded')).toBe('false')
    expect(info.hasAttribute('aria-controls')).toBe(false)

    await fireEvent.click(info)
    expect(await view.findByRole('complementary', { name: 'Help: Applications' })).toBeTruthy()
  })
})
