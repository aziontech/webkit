import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import AccountSwitchPage from '../../../../blocks/shell/shell-console/parts/account-switch-page.vue'
import AgentHistoryPart from '../../../../blocks/shell/shell-console/parts/agent-history.vue'
import {
  sampleAgentChats,
  sampleAgentHistoryNow,
  sampleAgentOpenKeys,
  sampleAgentProjects,
  sampleNavigation,
  sampleShellConsole
} from '../../../../blocks/shell/shell-console/sample'
import ConsoleShell from '../../../../blocks/shell/shell-console/shell-console.vue'
import AccountSwitch from '../../../../blocks/shell/shell-console/variants/account-switch.vue'
import AccountSwitchError from '../../../../blocks/shell/shell-console/variants/account-switch-error.vue'
import AgentHistory from '../../../../blocks/shell/shell-console/variants/agent-history.vue'
import DetailPage from '../../../../blocks/shell/shell-console/variants/detail-page.vue'
import NoAgent from '../../../../blocks/shell/shell-console/variants/no-agent.vue'
import Notifications from '../../../../blocks/shell/shell-console/variants/notifications.vue'
import PageHelp from '../../../../blocks/shell/shell-console/variants/page-help.vue'
import PlanUsageRail from '../../../../blocks/shell/shell-console/variants/plan-usage-rail.vue'
import type { ConversationHistoryItem } from '../../../components/ai/conversation-history/conversation-history.vue'
import { toast } from '../../../components/feedback/toast'
import DockedPanel from '../../../components/layout/docked-panel/docked-panel.vue'
import { COLOR_MODE_STORAGE_KEY, setColorMode } from '../../../composables/use-color-mode'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

useToastRegion()

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  setColorMode('system')
  localStorage.removeItem(COLOR_MODE_STORAGE_KEY)
  document.documentElement.removeAttribute('data-theme')
})

const dialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const at = (component: object, width: number, props: Record<string, unknown> = {}) =>
  render(
    defineComponent({
      render: () => h('div', { style: { width: `${width}px` } }, [h(component, props)])
    })
  )

const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === text
  ) as HTMLButtonElement
describe('shell/shell-console account placement (SHELL-AC-1)', () => {
  it('keeps the signed-in account at the foot of the icon bar and out of the header', async () => {
    const view = at(ConsoleShell, 1280, sampleShellConsole)
    const header = within(view.getByTestId('console-layout__header'))
    expect(header.queryByRole('button', { name: /account menu/i })).toBeNull()
    expect(header.queryByText('Daniel Park')).toBeNull()
    expect(header.queryByText('DP')).toBeNull()
    const account = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(account.getByRole('button', { name: /account menu/i }))
    await waitFor(() => expect(within(document.body).getByText('Your profile')).toBeTruthy())
  })
})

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
  it('replaces the account table with a danger alert and loads the list on Try again', async () => {
    at(AccountSwitchError, 1280)
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Switch account')
      return dialog() as HTMLElement
    })

    expect(panel.textContent).toContain('The account list could not be loaded.')
    expect(within(panel).queryByRole('table')).toBeNull()
    expect(within(panel).getByLabelText('Search accounts')).toBeTruthy()
    await expectNoA11yViolations(panel)

    await fireEvent.click(within(panel).getByRole('button', { name: 'Try again' }))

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
  it('renders no sample data when the app leaves the data props out', () => {
    const view = at(ConsoleShell, 1280)
    expect(view.queryByRole('link', { name: 'Applications' })).toBeNull()
    expect(view.queryByTestId('console-layout__account')).toBeNull()
    expect(view.queryByText('Daniel Park')).toBeNull()
    expect(view.queryByTestId('sidebar-limits')).toBeNull()
    expect(view.queryByTestId('sidebar-agent-setup')).toBeNull()
    expect(view.getByRole('link', { name: 'Create' })).toHaveAttribute('href', '/create')
  })

  it('leaves the list controls row to view-table', () => {
    const view = render(ConsoleShell, { props: sampleShellConsole })
    expect(view.queryByRole('button', { name: 'Download CSV' })).toBeNull()
    expect(buttonByText('Filter', view.container as HTMLElement)).toBeUndefined()
  })

  it('renders the console bar: the search trigger opens the Command palette', async () => {
    const view = render(ConsoleShell, { props: sampleShellConsole })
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
    const view = render(ConsoleShell, {
      props: { ...sampleShellConsole, createHref: '/applications/new' }
    })
    expect(view.getByRole('link', { name: 'Create application' })).toHaveAttribute(
      'href',
      '/applications/new'
    )
  })

  it('the header Agent goes to the assistant page as a link, not a button', () => {
    const view = render(ConsoleShell, { props: sampleShellConsole })
    expect(view.getByRole('link', { name: 'Agent' })).toHaveAttribute('href', '/assistant')
    expect(view.queryByRole('button', { name: 'Agent' })).toBeNull()
  })

  it('mounts no toast region of its own: the app plugin region is the only one', async () => {
    render(ConsoleShell, { props: sampleShellConsole })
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
    const trigger = view.getByRole('button', { name: /^Account:/ })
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
    const view = render(ConsoleShell, { container: host, props: sampleShellConsole })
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
      ...sampleShellConsole,
      systemStatus: { severity: 'warning', label: 'Degraded performance' }
    })
    expect(menu.textContent).toContain('Degraded performance')
    expect(menu.textContent).not.toContain('All systems operational')
    expect(
      menu.querySelector('[data-testid="status-indicator"]')?.getAttribute('data-severity')
    ).toBe('warning')
  })
})

describe('shell/shell-console profile', () => {
  it('opens the account menu on Your profile and forwards it as account-select', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '1280px'
    const view = render(ConsoleShell, { container: host, props: sampleShellConsole })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const profile = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: 'Your profile' })
    )
    const items = within(document.body).getAllByRole('menuitem')
    expect(items[0]).toBe(profile)
    expect(profile.querySelector('.az-user')).toBeTruthy()
    await fireEvent.click(profile)
    const calls = view.emitted('account-select') as [Event, string][]
    expect(calls.at(-1)?.[1]).toBe('profile')
    expect(calls.at(-1)?.[0]).toBeInstanceOf(MouseEvent)
  })
})

describe('shell/shell-console account menu keyboard', () => {
  it('reaches every action with the arrow keys: Upgrade and Log out are menu items', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '1280px'
    const view = render(ConsoleShell, { container: host, props: sampleShellConsole })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const names: string[] = []
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('menuitem'))
    for (let step = 0; step < 12; step += 1) {
      const name = document.activeElement?.textContent?.trim() ?? ''
      if (names.includes(name)) break
      names.push(name)
      await fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowDown' })
    }
    expect(names).toEqual(expect.arrayContaining(['Upgrade to Pro', 'Log out']))
    expect(names).not.toContain('Theme')
  })

  it('switches the theme from the ThemeSwitcher only and keeps the menu open', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '1280px'
    const view = render(ConsoleShell, { container: host, props: sampleShellConsole })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const menu = await waitFor(() => within(document.body).getByRole('menu'))
    expect(within(menu).queryByRole('menuitem', { name: /Theme/ })).toBeNull()
    const switcher = within(menu).getByRole('radiogroup', { name: 'Theme' })
    const dark = within(switcher).getByRole('radio', { name: 'Dark' })
    await fireEvent.click(dark)
    await waitFor(() => expect(dark.getAttribute('aria-checked')).toBe('true'))
    expect(within(document.body).queryByRole('menu')).not.toBeNull()
    expect(view.emitted('account-select')).toBeUndefined()
    await fireEvent.click(within(switcher).getByRole('radio', { name: 'System' }))
  })
})

describe('shell/shell-console organization row', () => {
  const openAccountMenu = async (props: Record<string, unknown> = {}) => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '1280px'
    const view = render(ConsoleShell, {
      container: host,
      props: { ...sampleShellConsole, ...props }
    })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    await waitFor(() => within(document.body).getByRole('menuitem', { name: 'Your profile' }))
    return view
  }

  it('adds the organization after the account group and keeps the profile items in order', async () => {
    await openAccountMenu()
    const names = within(document.body)
      .getAllByRole('menuitem')
      .map((item) => item.textContent?.replace(/\s+/g, ' ').trim())
    expect(names.slice(0, 4)).toEqual([
      'Your profile',
      'Account settings',
      'Personal Tokens',
      expect.stringContaining('Acme Inc. · Storefront EU')
    ])
    const trigger = within(document.body).getByRole('menuitem', { name: /Acme Inc\./ })
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
    expect(trigger.closest('[role="group"]')?.textContent).toContain('Organization')
    await waitFor(() => expect(trigger.querySelector('[data-pattern="marble"]')).toBeTruthy())
  })

  it('opens the organizations sub-menu and forwards the chosen value', async () => {
    const view = await openAccountMenu()
    const trigger = within(document.body).getByRole('menuitem', { name: /Acme Inc\./ })
    await fireEvent.keyDown(trigger, { key: 'ArrowRight' })
    await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'))
    const sub = document.getElementById(trigger.getAttribute('aria-controls') ?? '') as HTMLElement
    const current = within(sub).getByRole('menuitemradio', { name: /Acme Inc\./ })
    expect(current.getAttribute('aria-checked')).toBe('true')
    for (const name of ['Switch account', 'Manage resources', 'Create organization']) {
      expect(within(sub).getByRole('menuitem', { name })).toBeTruthy()
    }
    await fireEvent.click(within(sub).getByRole('menuitem', { name: /Acme Labs/ }))
    const calls = view.emitted('account-select') as [Event, string][]
    expect(calls.at(-1)?.[1]).toBe('organization:3001')
  })

  it('hides the row when the hierarchy is empty', async () => {
    await openAccountMenu({ hierarchy: [] })
    expect(within(document.body).queryByRole('menuitem', { name: /Acme Inc\./ })).toBeNull()
    expect(document.body.textContent).not.toContain('Organization')
  })

  it('AccountSwitch: Switch account in the sub-menu opens the account dialog', async () => {
    const view = at(AccountSwitch, 1280)
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const trigger = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: /Acme Inc\./ })
    )
    await fireEvent.keyDown(trigger, { key: 'ArrowRight' })
    const switchItem = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: 'Switch account' })
    )
    await fireEvent.click(switchItem)
    await waitFor(() => expect(dialog()?.textContent).toContain('Switch account'))
  })
})

describe('shell/shell-console#AccountSwitch organization row', () => {
  it('lists the organizations of the accounts it is given and emits choose for one', async () => {
    const accounts = [
      { id: '9001', clientId: 'c1', name: 'Acme Retail', type: 'organization' as const },
      { id: '9002', clientId: 'c2', name: 'Acme Media', type: 'organization' as const }
    ].map((account) => ({ ...account, parentId: null }))
    const chosen: string[] = []
    const view = at(AccountSwitchPage, 1280, {
      accounts,
      shell: sampleShellConsole,
      activeKey: '9001',
      onChoose: (_event: MouseEvent, account: { id: string }) => chosen.push(account.id)
    })
    const footer = within(view.getByTestId('console-layout__account'))
    await fireEvent.click(footer.getByRole('button', { name: 'Account menu' }))
    const trigger = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: /Acme Retail/ })
    )
    await fireEvent.keyDown(trigger, { key: 'ArrowRight' })
    const other = await waitFor(() =>
      within(document.body).getByRole('menuitem', { name: /Acme Media/ })
    )
    await fireEvent.click(other)
    expect(chosen).toEqual(['9002'])
  })
})

describe('shell/shell-console palette theme', () => {
  it('Switch theme changes what is on screen when the mode is system on a dark OS', async () => {
    const real = window.matchMedia.bind(window)
    vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
      query === '(prefers-color-scheme: dark)'
        ? Object.assign(new EventTarget(), {
            matches: true,
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {}
          })
        : real(query)
    )
    const view = at(ConsoleShell, 1280, sampleShellConsole)
    await fireEvent.click(view.getAllByRole('button', { name: /search/i })[0]!)
    const item = await waitFor(() => within(document.body).getByText('Switch theme'))
    await fireEvent.click(item)
    await waitFor(() => expect(document.documentElement.getAttribute('data-theme')).toBe('light'))
  })
})

describe('shell/shell-console states render the shell', () => {
  it('Notifications: the list and the caught-up message never show together', async () => {
    render(Notifications)
    const list = () => document.querySelector('[data-slot="item-list"]')
    await waitFor(() => expect(list()?.textContent).toContain('azion-site failed to deploy'))
    expect(document.querySelector('[data-slot="list-state-empty"]')).toBeNull()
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

  it('marks the active row it is given and follows the route with its own navigation', () => {
    const sample = render(ConsoleShell, { container: wide(), props: sampleShellConsole })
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
        ...sampleShellConsole,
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
    const switcher = within(links).getByRole('radiogroup', { name: 'Theme' })
    await fireEvent.click(within(switcher).getByRole('radio', { name: 'Dark' }))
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
      props: sampleShellConsole,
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

const agentData = () => ({
  items: sampleAgentChats,
  projects: sampleAgentProjects,
  openKeys: sampleAgentOpenKeys,
  now: sampleAgentHistoryNow
})

describe('shell/shell-console#AgentHistory', () => {
  it('starts empty, never on the sample', () => {
    const view = render(AgentHistoryPart)
    for (const chat of sampleAgentChats)
      expect(view.container.textContent).not.toContain(chat.title)
  })

  it('lists the agent chats in the rail in place of the navigation', async () => {
    const view = at(AgentHistory, 1280)
    const rail = view.getByTestId('console-layout__activity-panel')
    const history = within(rail).getByLabelText('Agent chats')
    await waitFor(() => expect(history.textContent).toContain('Purge the cache on deploy'))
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
      view.getByRole('button', { name: 'Unpin Purge the cache on deploy' })
    )
    await fireEvent.click(pin)
    await waitFor(() => expect(items.value.find((item) => item.id === 'h2')?.pinned).toBe(false))
  })

  it('emits create for New chat and project-create for New project', async () => {
    const view = render(AgentHistoryPart, { props: agentData() })
    const toolbar = await view.findByTestId('conversation-history__toolbar')
    await fireEvent.click(within(toolbar).getByRole('button', { name: 'New chat' }))
    await fireEvent.click(within(toolbar).getByRole('button', { name: 'New project' }))
    expect((view.emitted('create') as [Event][])[0][0]).toBeInstanceOf(MouseEvent)
    expect((view.emitted('project-create') as [Event][])[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('asks before it deletes a chat, and keeps it on Cancel', async () => {
    const view = render(AgentHistoryPart, { props: agentData() })
    const askDelete = async () => {
      const more = await waitFor(() => {
        const button = view.getByRole('button', {
          name: 'More actions for Purge the cache on deploy'
        })
        expect(button).toHaveAttribute('aria-haspopup', 'menu')
        return button
      })
      await userEvent.click(more)
      await userEvent.click(await within(document.body).findByRole('menuitem', { name: /^Delete/ }))
    }
    await askDelete()
    const cancel = await waitFor(() => within(dialog() as HTMLElement).getByText('Cancel'))
    await fireEvent.click(cancel)
    await waitFor(() => expect(dialog()).toBeNull())
    expect(view.emitted('remove')).toBeUndefined()

    await askDelete()
    const confirm = await waitFor(() =>
      within(dialog() as HTMLElement).getByRole('button', { name: 'Delete' })
    )
    await fireEvent.click(confirm)
    const [[event, item]] = view.emitted('remove') as [[Event, ConversationHistoryItem]]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(item.id).toBe('h2')
    expect(view.emitted('update:items')).toBeUndefined()
  })

  it('keeps the chat until the server confirms the delete, and shows why it was refused', async () => {
    const view = render(AgentHistoryPart, { props: agentData() })
    const name = 'More actions for Purge the cache on deploy'
    await expectDeleteWaits({
      view,
      event: 'remove',
      ask: async () => {
        await waitFor(() =>
          expect(view.getByRole('button', { name })).toHaveAttribute('aria-haspopup', 'menu')
        )
        await userEvent.click(view.getByRole('button', { name }))
        await userEvent.click(
          await within(document.body).findByRole('menuitem', { name: /^Delete/ })
        )
      },
      confirm: 'Delete',
      listed: () => view.queryByRole('button', { name }) !== null,
      removed: { items: sampleAgentChats.filter((chat) => chat.id !== 'h2') }
    })
  })

  it('emits create with the project for a new chat inside it', async () => {
    const view = render(AgentHistoryPart, { props: agentData() })
    const create = await view.findByRole('button', { name: 'New chat in storefront' })
    await fireEvent.click(create)
    const [event, project] = (view.emitted('create') as [Event, { id: string }][])[0]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(project.id).toBe('storefront')
  })

  it('opens the console palette from the history search', async () => {
    const view = at(AgentHistory, 1280)
    const toolbar = await view.findByTestId('conversation-history__toolbar')
    await fireEvent.click(within(toolbar).getByRole('button', { name: /Search chats/ }))
    await waitFor(() => expect(dialog()).not.toBeNull())
  })
})

describe('shell/shell-console plan usage', () => {
  it('puts Plan usage in the icon bar while the sidebar is open, never in the sidebar', () => {
    const view = at(ConsoleShell, 1280, sampleShellConsole)
    const bar = within(view.getByTestId('console-layout__activity'))
    const item = bar.getByRole('link', { name: 'Plan usage: 2 products near the limit' })

    expect(item.getAttribute('href')).toBe('/settings/usage')
    expect(bar.getByTestId('sidebar-limits__dot')).toBeTruthy()
    expect(view.getByTestId('console-layout__navigation').dataset.state).toBe('open')
    expect(view.getByTestId('console-layout__navigation__secondary').contains(item)).toBe(false)
    expect(view.queryByTestId('sidebar-limits__list')).toBeNull()
  })

  it('opens every limit in a popover on hover, the most used first', async () => {
    const view = at(ConsoleShell, 1280, sampleShellConsole)

    view
      .getByTestId('sidebar-limits')
      .closest('[data-testid="hover-card-trigger"]')
      ?.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
    const popover = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[data-testid="sidebar-limits__list"]')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })
    const items = within(popover).getAllByRole('listitem')

    expect(items).toHaveLength(6)
    expect(items[0]?.textContent).toContain('Object Storage')
    expect(items[0]?.textContent).toContain('88% used, near the limit')
  })

  it('emits upgrade from Upgrade plan in the popover', async () => {
    const onUpgrade = vi.fn()
    const view = render(
      defineComponent({
        render: () =>
          h('div', { style: { width: '1280px' } }, [
            h(ConsoleShell, { ...sampleShellConsole, onUpgrade })
          ])
      })
    )

    view
      .getByTestId('sidebar-limits')
      .closest('[data-testid="hover-card-trigger"]')
      ?.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
    const upgrade = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[data-testid="sidebar-limits__upgrade"]')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })
    await fireEvent.click(upgrade)
    expect(onUpgrade.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('takes the limits and the usage route as data, and drops the item when there are none', () => {
    const one = render(ConsoleShell, {
      props: {
        ...sampleShellConsole,
        limits: [{ id: 'requests', label: 'Requests', used: 2, included: 10, unit: 'M' }],
        usageHref: '/billing/usage'
      }
    })
    expect(one.getByTestId('sidebar-limits').getAttribute('href')).toBe('/billing/usage')
    expect(one.queryByTestId('sidebar-limits__near-count')).toBeNull()
    cleanup()

    const none = render(ConsoleShell, {
      props: { ...sampleShellConsole, limits: [], agentPrompt: '' }
    })
    expect(none.queryByTestId('sidebar-limits')).toBeNull()
    expect(none.queryByTestId('console-layout__navigation__secondary')).toBeNull()
  })

  it('renders nothing in the compact drawer', async () => {
    const view = at(ConsoleShell, 480, sampleShellConsole)

    await waitFor(() => expect(view.queryByTestId('sidebar-limits')).toBeNull())
  })
})

describe('shell/shell-console agent setup', () => {
  const wide = (props: Record<string, unknown> = {}) =>
    render(
      defineComponent({
        render: () =>
          h('div', { style: { width: '1280px' } }, [
            h(ConsoleShell, { ...sampleShellConsole, ...props })
          ])
      })
    )
  const pillOf = (view: ReturnType<typeof wide>) => view.getByTestId('sidebar-agent-setup')

  it('puts the outline pill in the sidebar, Plan usage in the icon bar, and copies the prompt', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    const onAgentPromptCopy = vi.fn()
    const view = wide({ agentPrompt: 'Set up the Azion CLI.', onAgentPromptCopy })
    const pill = view.getByRole('button', { name: 'Set up your coding agent' })
    const bar = view.getByTestId('console-layout__activity')

    expect(pill.dataset.variant).toBe('outline')
    expect(bar.contains(view.getByTestId('sidebar-limits'))).toBe(true)
    expect(bar.contains(pill)).toBe(false)
    expect(view.getByTestId('console-layout__navigation__secondary').contains(pill)).toBe(true)

    await fireEvent.click(pill)
    await waitFor(() => expect(pillOf(view).dataset.state).toBe('copied'))

    expect(writeText).toHaveBeenCalledWith('Set up the Azion CLI.')
    expect(onAgentPromptCopy).toHaveBeenCalledTimes(1)
    expect(onAgentPromptCopy.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(onAgentPromptCopy.mock.calls[0]?.[1]).toBe('Set up the Azion CLI.')
    expect(view.getByRole('button', { name: 'Prompt copied' })).toBe(pillOf(view))
  })

  it('says the copy failed when the browser refuses it, and emits nothing', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('denied'))
    vi.spyOn(document, 'execCommand').mockReturnValue(false)
    const onAgentPromptCopy = vi.fn()
    const view = wide({ onAgentPromptCopy })

    await fireEvent.click(view.getByRole('button', { name: 'Set up your coding agent' }))
    await waitFor(() => expect(pillOf(view).dataset.state).toBe('failed'))

    expect(view.getByRole('button', { name: 'Could not copy' })).toBe(pillOf(view))
    expect(onAgentPromptCopy).not.toHaveBeenCalled()
  })

  it('drops the pill without a prompt and keeps Plan usage', () => {
    const view = render(ConsoleShell, { props: { ...sampleShellConsole, agentPrompt: '' } })

    expect(view.queryByTestId('sidebar-agent-setup')).toBeNull()
    expect(view.getByTestId('sidebar-limits')).toBeTruthy()
  })

  it('keeps the pill when there are no limits', () => {
    const view = render(ConsoleShell, { props: { ...sampleShellConsole, limits: [] } })

    expect(view.getByTestId('sidebar-agent-setup')).toBeTruthy()
    expect(view.queryByTestId('sidebar-limits')).toBeNull()
  })

  it('dismisses the pill from the X, emits update:agentSetup and moves focus to Plan usage', async () => {
    const onUpdateAgentSetup = vi.fn()
    const view = wide({ 'onUpdate:agentSetup': onUpdateAgentSetup })
    const dismiss = view.getByRole('button', { name: 'Dismiss agent setup' })

    expect(dismiss.closest('[data-testid="sidebar-agent-setup"]')).toBeNull()

    await fireEvent.click(dismiss)

    await waitFor(() => expect(view.queryByTestId('sidebar-agent-setup')).toBeNull())
    expect(onUpdateAgentSetup).toHaveBeenCalledWith(false)
    expect(view.getByTestId('sidebar-limits').contains(document.activeElement)).toBe(true)
  })

  it('hides the pill while agentSetup is false', () => {
    const view = wide({ agentSetup: false })

    expect(view.queryByTestId('sidebar-agent-setup')).toBeNull()
    expect(view.getByTestId('sidebar-limits')).toBeTruthy()
  })

  it('renders nothing in the compact drawer', async () => {
    const view = at(ConsoleShell, 480, sampleShellConsole)

    await waitFor(() => expect(view.queryByTestId('sidebar-agent-setup')).toBeNull())
  })

  it('PlanUsageRail: becomes one copy button above the Plan usage item', () => {
    const view = at(PlanUsageRail, 1280)
    const bar = within(view.getByTestId('console-layout__activity'))
    const copy = bar.getByRole('button', { name: 'Copy the coding agent setup prompt' })
    const gauge = bar.getByRole('link', { name: 'Plan usage: 2 products near the limit' })

    expect(bar.queryByTestId('sidebar-agent-setup')).toBeNull()
    expect(copy.compareDocumentPosition(gauge) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('has no accessibility violations', async () => {
    const view = at(ConsoleShell, 1280, sampleShellConsole)

    await expectNoA11yViolations(view.getByTestId('console-layout__navigation__secondary'))
  })
})

describe('shell/shell-console#PlanUsageRail', () => {
  it('collapses to the activity bar: one Plan usage item with the summary', () => {
    const view = at(PlanUsageRail, 1280)
    const bar = within(view.getByTestId('console-layout__activity'))

    expect(view.getByTestId('console-layout__navigation').hasAttribute('inert')).toBe(true)
    expect(view.getByTestId('console-layout__navigation').dataset.state).toBe('closed')
    expect(bar.getByRole('link', { name: 'Plan usage: 2 products near the limit' })).toBeTruthy()
    expect(bar.getByTestId('sidebar-limits__dot')).toBeTruthy()
  })

  it('shows every limit in a hover card on the Plan usage item', async () => {
    const view = at(PlanUsageRail, 1280)
    const trigger = within(view.getByTestId('console-layout__activity'))
      .getByRole('link', { name: /^Plan usage/ })
      .closest('[data-testid="hover-card-trigger"]')

    trigger?.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))

    const card = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[data-testid="sidebar-limits__popover"]')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })
    expect(within(card).getAllByTestId('sidebar-limits__item').length).toBeGreaterThan(3)
    expect(within(card).getByRole('button', { name: 'Upgrade plan' })).toBeTruthy()
  })

  it('leads to the usage page from the Plan usage item, keeping the sidebar closed', () => {
    const view = at(PlanUsageRail, 1280)

    const bar = within(view.getByTestId('console-layout__activity'))

    expect(bar.getByRole('link', { name: /^Plan usage/ }).getAttribute('href')).toBe(
      '/settings/usage'
    )
    expect(view.getByTestId('console-layout__navigation').dataset.state).toBe('closed')
  })

  it('has no axe violations', async () => {
    const { container } = at(PlanUsageRail, 1280)

    await expectNoA11yViolations(container)
  })
})

describe('shell/shell-console#navigation', () => {
  it('gives every row of the tree an icon, so the icon rail keeps them all', () => {
    const rows = sampleNavigation.flatMap((group) =>
      group.items.flatMap((item) => [item, ...(item.groups ?? []).flatMap((level) => level.items)])
    )

    expect(rows.filter((row) => !row.icon).map((row) => row.id)).toEqual([])
    expect(sampleNavigation.filter((group) => !group.id || !group.icon)).toEqual([])
  })

  it('gives every group a button in the activity bar and opens the chats from AI', async () => {
    const view = at(ConsoleShell, 1280, sampleShellConsole)
    const panel = () => within(view.getByTestId('console-layout__activity-panel'))

    for (const group of sampleNavigation)
      expect(view.getByTestId(`console-layout__activity__${group.id}`)).toBeTruthy()
    expect(panel().getByRole('link', { name: 'Applications' })).toBeTruthy()

    await fireEvent.click(view.getByTestId('console-layout__activity__ai'))

    await waitFor(() => expect(panel().getByText('Purge the cache after a deploy')).toBeTruthy())
    expect(panel().queryByRole('link', { name: 'Applications' })).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('opens the assistant beside the page from Agent, and links to its page while compact', async () => {
    const open = ref(false)
    const console = () =>
      h(
        ConsoleShell,
        {
          ...sampleShellConsole,
          agentHref: '/assistant',
          agentPanel: true,
          agentOpen: open.value,
          'onUpdate:agentOpen': (value: boolean) => (open.value = value)
        },
        {
          'docked-panels': () =>
            h(DockedPanel, {
              title: 'AI assistant',
              open: open.value,
              'onUpdate:open': (value: boolean) => (open.value = value)
            })
        }
      )
    const wide = at(console, 1280)
    const agent = await wide.findByRole('button', { name: 'Agent' })
    expect(agent).toHaveAttribute('aria-expanded', 'false')
    agent.focus()
    await userEvent.click(agent)
    expect(await wide.findByRole('region', { name: 'AI assistant' })).toHaveAttribute(
      'data-state',
      'open'
    )
    expect(agent).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(wide.getByRole('button', { name: 'Close AI assistant' }))
    await waitFor(() => expect(agent).toHaveFocus())
    expect(agent).toHaveAttribute('aria-expanded', 'false')
    wide.unmount()

    const narrow = at(console, 800)
    await waitFor(() =>
      expect(narrow.getByRole('link', { name: 'Agent' })).toHaveAttribute('href', '/assistant')
    )
    expect(narrow.queryByRole('button', { name: 'Agent' })).toBeNull()
  })
})
