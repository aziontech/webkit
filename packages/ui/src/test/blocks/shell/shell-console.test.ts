import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import AccountSwitchPage from '../../../../blocks/shell/shell-console/parts/account-switch-page.vue'
import AgentHistoryPart from '../../../../blocks/shell/shell-console/parts/agent-history.vue'
import { sampleAgentChats } from '../../../../blocks/shell/shell-console/sample'
import ConsoleShell from '../../../../blocks/shell/shell-console/shell-console.vue'
import AccountSwitch from '../../../../blocks/shell/shell-console/variants/account-switch.vue'
import AccountSwitchError from '../../../../blocks/shell/shell-console/variants/account-switch-error.vue'
import AgentHistory from '../../../../blocks/shell/shell-console/variants/agent-history.vue'
import DetailPage from '../../../../blocks/shell/shell-console/variants/detail-page.vue'
import NoAgent from '../../../../blocks/shell/shell-console/variants/no-agent.vue'
import Notifications from '../../../../blocks/shell/shell-console/variants/notifications.vue'
import PageHelp from '../../../../blocks/shell/shell-console/variants/page-help.vue'
import type { ConversationHistoryItem } from '../../../components/ai/conversation-history/conversation-history.vue'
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

  it('lists the accounts it is given, shows loading rows and reports the choice without claiming a switch', async () => {
    const accounts = [
      {
        id: '10',
        clientId: 'c10',
        name: 'Acme Inc.',
        type: 'organization' as const,
        parentId: null
      },
      { id: '11', clientId: 'c11', name: 'Docs site', type: 'workspace' as const, parentId: '10' }
    ]
    const view = render(AccountSwitchPage, {
      props: { accounts, activeKey: '10', open: true, loading: true }
    })
    const panel = await waitFor(() => dialog() as HTMLElement)
    expect(panel.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(panel.textContent).not.toContain('Docs site')
    await new Promise((resolve) => setTimeout(resolve, 800))
    expect(panel.querySelector('[aria-busy="true"]')).not.toBeNull()
    await view.rerender({ loading: false })
    await waitFor(() => expect(panel.textContent).toContain('Docs site'))
    expect(panel.textContent).not.toContain('Storefront EU')
    await fireEvent.click(buttonByText('Docs site', panel))
    const [event, chosen] = view.emitted<[MouseEvent, { id: string }]>('choose')[0]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(chosen).toEqual(accounts[1])
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(document.body.textContent).not.toContain('Switched to')
    expect(view.getAllByRole('button', { name: /Account: Acme Inc\./ }).length).toBeGreaterThan(0)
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

  it('the stand-in Create application action leads to createHref', () => {
    const view = render(ConsoleShell, { props: { createHref: '/applications/new' } })
    expect(view.getByRole('link', { name: 'Create application' })).toHaveAttribute(
      'href',
      '/applications/new'
    )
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

describe('shell/shell-console#NoAgent', () => {
  const openAccountMenu = async (component: object, props: Record<string, unknown> = {}) => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '1280px'
    const view = render(component, { container: host, props })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const menu = await waitFor(() => within(document.body).getByRole('menu'))
    return { view, menu }
  }

  it('leaves Agent and the system status out, and keeps Create and the account menu', async () => {
    const { view, menu } = await openAccountMenu(NoAgent)
    expect(view.queryByRole('link', { name: 'Agent' })).toBeNull()
    expect(view.queryByRole('button', { name: 'Agent' })).toBeNull()
    expect(view.getByRole('link', { name: 'Create' })).toHaveAttribute('href', '/create')
    expect(within(menu).getByRole('menuitem', { name: 'Upgrade to Pro' })).toBeTruthy()
    expect(menu.textContent).not.toContain('All systems operational')
    expect(document.querySelector('[data-testid="status-indicator"]')).toBeNull()
  })

  it('shows the status page summary it is given at the menu foot', async () => {
    const { menu } = await openAccountMenu(ConsoleShell, {
      systemStatus: { severity: 'warning', label: 'Degraded performance' }
    })
    expect(menu.textContent).toContain('Degraded performance')
    expect(menu.textContent).not.toContain('All systems operational')
    expect(
      menu.querySelector('[data-testid="status-indicator"]')?.getAttribute('data-severity')
    ).toBe('warning')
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

const wide = () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.width = '1280px'
  return host
}

const openAccountMenu = async (view: ReturnType<typeof render>) => {
  const footer = within(view.getByTestId('console-layout__account'))
  await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
  return waitFor(() => within(document.body).getByRole('menu'))
}

const navigation = [
  {
    items: [
      { id: 'home', label: 'Home', icon: 'az az-home', href: '/' },
      { id: 'reports', label: 'Reports', icon: 'az az-chart-line', href: '/reports' }
    ]
  }
]

describe('shell/shell-console app wiring', () => {
  it('shows the breadcrumbs in the header', () => {
    const view = render(ConsoleShell, {
      container: wide(),
      props: { breadcrumbs: [{ label: 'Workloads', href: '/workloads' }, { label: 'storefront' }] }
    })
    const header = view.getByTestId('console-layout__header')
    expect(within(header).getByRole('link', { name: 'Workloads' })).toHaveAttribute(
      'href',
      '/workloads'
    )
    expect(header.textContent).toContain('storefront')
  })

  it('marks Applications in the sample tree and follows the route with its own navigation', () => {
    const sample = render(ConsoleShell, { container: wide() })
    const rail = sample.getByRole('navigation', { name: 'Main navigation' })
    expect(within(rail).getByRole('link', { name: 'Applications' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    sample.unmount()

    const own = render(ConsoleShell, { container: wide(), props: { navigation } })
    const ownRail = own.getByRole('navigation', { name: 'Main navigation' })
    expect(within(ownRail).getByRole('link', { name: 'Reports' })).not.toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(ownRail.querySelector('[aria-current]')).toBeNull()
    own.unmount()

    const picked = render(ConsoleShell, {
      container: wide(),
      props: { navigation, activeKey: 'reports' }
    })
    expect(
      within(picked.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', {
        name: 'Reports'
      })
    ).toHaveAttribute('aria-current', 'page')
  })

  it('points Create and Agent at createHref and agentHref', () => {
    const view = render(ConsoleShell, {
      container: wide(),
      props: { createHref: '/app/new', agentHref: '/app/assistant' }
    })
    expect(view.getByRole('link', { name: 'Create' })).toHaveAttribute('href', '/app/new')
    expect(view.getByRole('link', { name: 'Agent' })).toHaveAttribute('href', '/app/assistant')
  })

  it('turns Create into a menu with createItems and emits create-select', async () => {
    const view = render(ConsoleShell, {
      container: wide(),
      props: {
        createItems: [
          { value: 'resource', label: 'Resource', icon: 'az az-box' },
          { value: 'ticket', label: 'Ticket' }
        ]
      }
    })
    expect(view.queryByRole('link', { name: 'Create' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Create' }))
    const item = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: 'Ticket' })
    )
    await expectNoA11yViolations(within(document.body).getByRole('menu'))
    await fireEvent.click(item)
    const calls = view.emitted('create-select') as [Event, string][]
    expect(calls).toHaveLength(1)
    expect(calls[0][0]).toBeInstanceOf(MouseEvent)
    expect(calls[0][1]).toBe('ticket')
  })

  it('emits account-select for its own items and sign-out alone for Log out', async () => {
    const view = render(ConsoleShell, {
      container: wide(),
      props: {
        accountItems: [
          { value: 'profile', label: 'Your profile', icon: 'az az-user' },
          { value: 'keys', label: 'Integration keys', href: '/app/keys' },
          { value: 'shortcuts', label: 'Keyboard shortcuts', type: 'checkbox', selected: true }
        ],
        docsHref: 'https://example.com/docs'
      }
    })
    const menu = await openAccountMenu(view)
    expect(within(menu).queryByRole('menuitem', { name: 'Account settings' })).toBeNull()
    expect(within(menu).getByRole('menuitem', { name: /Docs/ })).toHaveAttribute(
      'href',
      'https://example.com/docs'
    )
    await fireEvent.click(within(menu).getByRole('menuitem', { name: 'Your profile' }))
    const selected = view.emitted('account-select') as [Event, string][]
    expect(selected).toHaveLength(1)
    expect(selected[0][1]).toBe('profile')

    const links = await openAccountMenu(view)
    expect(within(links).getByRole('menuitem', { name: 'Integration keys' })).toHaveAttribute(
      'href',
      '/app/keys'
    )
    const shortcuts = within(links).getByRole('menuitemcheckbox', { name: 'Keyboard shortcuts' })
    expect(shortcuts).toHaveAttribute('aria-checked', 'true')
    await fireEvent.click(shortcuts)
    expect(view.emitted('account-select')).toHaveLength(2)
    expect((view.emitted('account-select') as [Event, string][])[1][1]).toBe('shortcuts')
    await fireEvent.click(within(links).getByRole('menuitemradio', { name: 'Dark' }))
    expect(view.emitted('account-select')).toHaveLength(2)
    const open = within(document.body).queryByRole('menu')
    if (open) await fireEvent.keyDown(open, { key: 'Escape' })
    await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull())

    const again = await openAccountMenu(view)
    await fireEvent.click(within(again).getByRole('menuitem', { name: 'Log out' }))
    expect(view.emitted('sign-out')).toHaveLength(1)
    expect(view.emitted('account-select')).toHaveLength(2)
  })

  it('renders the search slot first in the palette and emits search-select for a recent', async () => {
    const view = render(ConsoleShell, {
      container: wide(),
      slots: {
        search: ({ query }: { query: string }) =>
          h('p', { 'data-testid': 'app-search' }, `App groups ${query}`)
      }
    })
    await fireEvent.click(view.getByRole('button', { name: /Search/ }))
    const palette = await waitFor(() => document.querySelector('[role="dialog"]') as HTMLElement)
    const own = await waitFor(() => within(palette).getByTestId('app-search'))
    const recent = within(palette).getByRole('option', { name: /azion-site/ })
    expect(own.compareDocumentPosition(recent) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await fireEvent.click(recent)
    const calls = view.emitted('search-select') as [Event, string][]
    expect(calls).toHaveLength(1)
    expect(calls[0][1]).toBe('recent:azion-site')
  })
})

describe('shell/shell-console#AgentHistory', () => {
  it('lists the agent chats in the rail in place of the navigation', async () => {
    const view = at(AgentHistory, 1280)
    const rail = view.getByTestId('console-layout__sidebar-header')
    const history = within(rail).getByLabelText('Agent chats')
    await waitFor(() => expect(history.textContent).toContain('Purge the cache after a deploy'))
    expect(view.queryByRole('link', { name: 'Applications' })).toBeNull()
    await expectNoA11yViolations(rail)
  })

  it('unpins a chat by updating its items model', async () => {
    const items = ref<ConversationHistoryItem[]>(sampleAgentChats.map((item) => ({ ...item })))
    const view = render(
      defineComponent({
        render: () =>
          h(AgentHistoryPart, {
            items: items.value,
            'onUpdate:items': (next: ConversationHistoryItem[]) => {
              items.value = next
            }
          })
      })
    )
    const pin = await waitFor(() =>
      view.getByRole('button', { name: 'Unpin Purge the cache after a deploy' })
    )
    await fireEvent.click(pin)
    await waitFor(() => expect(items.value.find((item) => item.id === 'h2')?.pinned).toBe(false))
  })

  it('emits create for New chat and project-create for New project', async () => {
    const view = render(AgentHistoryPart)
    const toolbar = await view.findByTestId('conversation-history__toolbar')
    await fireEvent.click(within(toolbar).getByRole('button', { name: 'New chat' }))
    await fireEvent.click(within(toolbar).getByRole('button', { name: 'New project' }))
    expect((view.emitted('create') as [Event][])[0][0]).toBeInstanceOf(MouseEvent)
    expect((view.emitted('project-create') as [Event][])[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('opens the console palette from the history search', async () => {
    const view = at(AgentHistory, 1280)
    const toolbar = await view.findByTestId('conversation-history__toolbar')
    await fireEvent.click(within(toolbar).getByRole('button', { name: /Search chats/ }))
    await waitFor(() => expect(dialog()).not.toBeNull())
  })
})
