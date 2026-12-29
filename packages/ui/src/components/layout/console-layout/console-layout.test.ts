import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import axe from 'axe-core'
import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { createSSRApp, defineComponent, h, KeepAlive, nextTick, onMounted, ref } from 'vue'
import { renderToString, type SSRContext } from 'vue/server-renderer'
import type { Router } from 'vue-router'

import ActivityBarExample from '../../../../examples/console-layout/activity-bar.vue'
import FillPageExample from '../../../../examples/console-layout/fill-page.vue'
import HelpInfoExample from '../../../../examples/console-layout/help-info.vue'
import NavigationOpenExample from '../../../../examples/console-layout/navigation-open.vue'
import PageBreadcrumbsExample from '../../../../examples/console-layout/page-breadcrumbs.vue'
import SidebarHeaderExample from '../../../../examples/console-layout/sidebar-header.vue'
import SidebarSecondaryExample from '../../../../examples/console-layout/sidebar-secondary.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { testRouter, withRouter } from '../../../test/test-router'
import DropdownMenuGroup from '../../navigation/dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
import DropdownMenuItem from '../../navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'
import SidebarMenu from '../../navigation/sidebar-menu/sidebar-menu.vue'
import CommandGroup from '../../overlay/command/command-group/command-group.vue'
import CommandItem from '../../overlay/command/command-item/command-item.vue'
import { useConsoleLayout } from './composables/use-console-layout'
import ConsoleLayout, { type ConsoleLayoutNavGroup } from './console-layout.vue'
import ConsoleLayoutBreadcrumb from './console-layout-breadcrumb/console-layout-breadcrumb.vue'
import ConsoleLayoutToolsTrigger from './console-layout-tools-trigger/console-layout-tools-trigger.vue'
import ConsoleLayoutCompound from './index'

const navigation: ConsoleLayoutNavGroup[] = [
  {
    items: [
      { id: 'home', label: 'Home', icon: 'az az-home', href: '/' },
      { id: 'workloads', label: 'Workloads', icon: 'az az-box', href: '/workloads' }
    ]
  },
  {
    label: 'Security',
    items: [{ id: 'firewall', label: 'Firewall', href: '/firewall', tagValue: 'Preview' }]
  },
  {
    label: 'More',
    items: [
      {
        id: 'settings',
        label: 'Settings',
        type: 'drill',
        groups: [
          {
            label: 'Settings',
            items: [
              { id: 'settings-general', label: 'General', href: '/account' },
              { id: 'settings-users', label: 'Users management', href: '/account/account-users' }
            ]
          }
        ]
      }
    ]
  }
]

const mount = (
  props: Record<string, unknown> = {},
  options: { router?: Router; width?: number; dir?: string } = {},
  slots: Record<string, unknown> = {}
) => {
  const { router, width = 1200, dir = 'ltr' } = options
  return render(
    defineComponent({
      render: () =>
        h('div', { style: { width: `${width}px` }, dir }, [
          h(
            ConsoleLayout,
            { navigation, ...props },
            { default: () => h('h1', 'Workloads page'), ...slots }
          )
        ])
    }),
    router ? withRouter(router) : {}
  )
}

describe('ConsoleLayout', () => {
  describe('basics', () => {
    it('opens with the skip link, whose target holds the main landmark', async () => {
      const { getByTestId, getByRole, container } = mount()
      const skip = getByTestId('app-layout__skip-link')
      expect(container.querySelector('a[href], button')).toBe(skip)
      const target = document.getElementById(skip.getAttribute('href')!.slice(1))!
      expect(target.contains(getByRole('main'))).toBe(true)
      await fireEvent.click(skip)
      expect(document.activeElement).toBe(target)
    })

    it('renders the chrome around one main landmark holding the page body', () => {
      const { getByTestId, getAllByRole, getByText } = mount()
      expect(getByTestId('console-layout').getAttribute('data-slot')).toBe('console-layout')
      const mains = getAllByRole('main')
      expect(mains).toHaveLength(1)
      expect(within(mains[0]!).getByText('Workloads page')).toBeTruthy()
      expect(getByText('Workloads')).toBeTruthy()
      expect(getByText('Preview')).toBeTruthy()
    })

    it('puts the middle region between the header start and end so the actions sit at the end', () => {
      const { getByTestId } = mount()
      const header = getByTestId('console-layout__header')
      const regions = [
        ...header.querySelectorAll(
          '[data-testid="app-header-start"], [data-testid="app-header-center"], [data-testid="app-header-end"]'
        )
      ]
        .filter(
          (el) => el.parentElement?.closest('[data-testid="console-layout__header"]') === header
        )
        .map((el) => el.getAttribute('data-testid')?.replace('app-header-', ''))
      expect(regions).toEqual(['start', 'center', 'end'])
    })

    it('lets a consumer override data-testid', () => {
      const { getByTestId } = mount({ 'data-testid': 'console' })
      expect(getByTestId('console')).toBeTruthy()
    })

    it('marks the row matching the current route as the current page', async () => {
      const router = await testRouter('/workloads/42')
      const { getByRole } = mount({}, { router })
      expect(getByRole('link', { name: 'Workloads' }).getAttribute('aria-current')).toBe('page')
      expect(getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBeNull()
    })

    it('prefers an explicit activeKey over the route', async () => {
      const router = await testRouter('/workloads')
      const { getByRole } = mount({ activeKey: 'firewall' }, { router })
      expect(getByRole('link', { name: /Firewall/ }).getAttribute('aria-current')).toBe('page')
    })

    it('opens the drill level that holds the current row', async () => {
      const router = await testRouter('/account/account-users')
      const { findByRole } = mount({}, { router })
      const row = await findByRole('link', { name: 'Users management' })
      expect(row.getAttribute('aria-current')).toBe('page')
    })

    it('follows an in-app row with the router and emits navigate with the row', async () => {
      const router = await testRouter('/')
      const onNavigate = vi.fn()
      const { getByRole } = mount({ onNavigate }, { router })
      await userEvent.click(getByRole('link', { name: 'Workloads' }))
      expect(onNavigate).toHaveBeenCalledTimes(1)
      const [event, item] = onNavigate.mock.calls[0]!
      expect(event).toBeInstanceOf(MouseEvent)
      expect(item.id).toBe('workloads')
      expect(router.push).toHaveBeenCalledWith('/workloads')
    })

    it('leaves a modified click on a route row to the browser', async () => {
      const router = await testRouter('/')
      const { getByRole } = mount({}, { router })
      await fireEvent.click(getByRole('link', { name: 'Workloads' }), { ctrlKey: true })
      expect(router.push).not.toHaveBeenCalled()
    })

    it('leaves a row with no destination to the navigate handler', async () => {
      const router = await testRouter('/')
      const onNavigate = vi.fn()
      const { getByRole } = mount(
        { onNavigate, navigation: [{ items: [{ id: 'agent', label: 'Agent' }] }] },
        { router }
      )
      await userEvent.click(getByRole('button', { name: 'Agent' }))
      expect(onNavigate.mock.calls[0]![1].id).toBe('agent')
      expect(router.push).not.toHaveBeenCalled()
    })

    it('renders rows as anchors to their href', () => {
      const { getByRole } = mount()
      expect(getByRole('link', { name: 'Workloads' }).getAttribute('href')).toBe('/workloads')
      expect(getByRole('link', { name: /Firewall/ }).getAttribute('href')).toBe('/firewall')
    })

    it('follows an external row the browser way, not with the router', async () => {
      const router = await testRouter('/')
      const { getByRole } = mount(
        {
          navigation: [
            {
              items: [
                { id: 'docs', label: 'Docs', href: 'https://www.azion.com/en/documentation/' }
              ]
            }
          ]
        },
        { router }
      )
      await fireEvent.click(getByRole('link', { name: 'Docs' }))
      expect(router.push).not.toHaveBeenCalled()
    })

    it('does not run a javascript: row chosen by keyboard in the rail or the palette', async () => {
      const probe = globalThis as typeof globalThis & { __consoleLayoutProbe?: number }
      const href = 'javascript:globalThis.__consoleLayoutProbe=1'
      const onNavigate = vi.fn()
      const { getByRole } = mount({
        onNavigate,
        searchOpen: true,
        navigation: [{ items: [{ id: 'bad', label: 'Bad page', href }] }]
      })
      const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
      await userEvent.type(within(dialog).getByRole('combobox'), 'Bad')
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(onNavigate).toHaveBeenCalledTimes(1))
      expect(onNavigate.mock.calls[0]![0]).toBeInstanceOf(KeyboardEvent)
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull())
      const control = getByRole('button', { name: 'Bad page' })
      expect(control.hasAttribute('href')).toBe(false)
      control.focus()
      await userEvent.keyboard('{Enter}')
      await new Promise((resolve) => setTimeout(resolve, 100))
      expect(onNavigate).toHaveBeenCalledTimes(2)
      expect(probe.__consoleLayoutProbe).toBeUndefined()
    })

    it('shows the breadcrumbs and follows a crumb route with the router', async () => {
      const router = await testRouter('/workloads/42')
      const { getByRole } = mount(
        { breadcrumbs: [{ label: 'Workloads', href: '/workloads' }, { label: 'edge-app' }] },
        { router }
      )
      const header = within(getByRole('banner'))
      expect(header.getByText('edge-app')).toBeTruthy()
      await fireEvent.click(header.getByRole('link', { name: 'Workloads' }))
      expect(router.push).toHaveBeenCalledWith('/workloads')
    })

    it('opens the palette from the header search with every navigation page', async () => {
      const onOpen = vi.fn()
      const { getByRole } = mount({ 'onUpdate:searchOpen': onOpen })
      await userEvent.click(within(getByRole('banner')).getByRole('button', { name: /search/i }))
      expect(onOpen).toHaveBeenCalledWith(true)
      const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
      const palette = within(dialog)
      expect(palette.getByText('Workloads')).toBeTruthy()
      expect(palette.getByText('Users management')).toBeTruthy()
      expect(palette.getByRole('combobox').getAttribute('placeholder')).toBe(
        'Search pages and commands'
      )
    })

    it('navigates to a palette page and reports other palette items as search-select', async () => {
      const router = await testRouter('/')
      const onNavigate = vi.fn()
      const onSearchSelect = vi.fn()
      const { getByRole } = mount(
        { onNavigate, 'onSearch-select': onSearchSelect, searchOpen: true },
        { router },
        {
          search: ({ query }: { query: string }) =>
            query
              ? null
              : h(CommandGroup, { heading: 'Recents' }, () =>
                  h(CommandItem, { value: 'recent:edge-app' }, () => 'edge-app')
                )
        }
      )
      expect(getByRole('main')).toBeTruthy()
      const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
      await userEvent.click(within(dialog).getByText('edge-app'))
      expect(onSearchSelect).toHaveBeenCalledTimes(1)
      expect(onSearchSelect.mock.calls[0]![1]).toBe('recent:edge-app')
      expect(onNavigate).not.toHaveBeenCalled()
    })

    it('follows a palette page with the router', async () => {
      const router = await testRouter('/')
      const onNavigate = vi.fn()
      mount({ onNavigate, searchOpen: true }, { router })
      const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
      await userEvent.click(within(dialog).getByText('Users management'))
      expect(onNavigate.mock.calls[0]![1].id).toBe('settings-users')
      expect(router.push).toHaveBeenCalledWith('/account/account-users')
    })

    it('lets a page open the palette through useConsoleLayout', async () => {
      const Page = defineComponent({
        setup() {
          const { openSearch } = useConsoleLayout()
          return () => h('button', { type: 'button', onClick: openSearch }, 'Find a workload')
        }
      })
      const { getByRole } = mount({}, {}, { default: () => h(Page) })
      await userEvent.click(getByRole('button', { name: 'Find a workload' }))
      expect(await waitFor(() => within(document.body).getByRole('dialog'))).toBeTruthy()
    })

    it('throws when useConsoleLayout is used outside the layout', () => {
      const Loose = defineComponent({
        setup() {
          useConsoleLayout()
          return () => null
        }
      })
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      expect(() => render(Loose)).toThrow(/within <ConsoleLayout>/)
      spy.mockRestore()
    })

    it('returns null outside the layout with the optional form', () => {
      let seen: unknown = 'unset'
      const Loose = defineComponent({
        setup() {
          seen = useConsoleLayout({ optional: true })
          return () => h('p', 'Standalone body')
        }
      })
      const { getByText } = render(Loose)
      expect(getByText('Standalone body')).toBeTruthy()
      expect(seen).toBeNull()
    })

    it('opens the palette through the optional form inside the layout', async () => {
      const Page = defineComponent({
        setup() {
          const layout = useConsoleLayout({ optional: true })
          return () =>
            h('button', { type: 'button', onClick: () => layout?.openSearch() }, 'Find a workload')
        }
      })
      const { getByRole } = mount({}, {}, { default: () => h(Page) })
      await userEvent.click(getByRole('button', { name: 'Find a workload' }))
      expect(await waitFor(() => within(document.body).getByRole('dialog'))).toBeTruthy()
    })

    it('keeps the account out of the header and opens its menu from the rail (SHELL-AC-1)', async () => {
      const { getByRole, getByTestId } = mount(
        { account: { name: 'Ana Souza', email: 'ana@example.com' } },
        {},
        { 'account-menu': () => h('p', 'Account settings') }
      )
      const header = within(getByRole('banner'))
      expect(header.queryByText('Ana Souza')).toBeNull()
      expect(header.queryByRole('button', { name: /account menu/i })).toBeNull()
      expect(header.queryByText('AS')).toBeNull()
      const footer = within(getByTestId('console-layout__account'))
      expect(footer.getByText('Ana Souza')).toBeTruthy()
      const trigger = footer.getByRole('button', { name: 'Account menu' })
      await userEvent.click(trigger)
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'))
      expect(within(document.body).getAllByText('Account settings').length).toBeGreaterThan(0)
    })

    const accountMenu = () =>
      h(DropdownMenuGroup, null, () => [
        h(DropdownMenuItem, { value: 'settings', label: 'Account settings' }),
        h(DropdownMenuItem, { value: 'logout', label: 'Log out' })
      ])

    it('emits account-select when an account option is chosen with the keyboard', async () => {
      const onAccountSelect = vi.fn()
      const { getByTestId } = mount(
        { account: { name: 'Jane Doe' }, onAccountSelect },
        {},
        { 'account-menu': accountMenu }
      )
      const trigger = within(getByTestId('console-layout__account')).getByRole('button', {
        name: 'Account menu'
      })
      await userEvent.click(trigger)
      const option = await waitFor(() =>
        within(document.body).getByRole('menuitem', { name: 'Log out' })
      )
      option.focus()
      await userEvent.keyboard('{Enter}')
      expect(onAccountSelect).toHaveBeenCalledTimes(1)
      const [event, value] = onAccountSelect.mock.calls[0]
      expect(event).toBeInstanceOf(KeyboardEvent)
      expect(value).toBe('logout')
    })

    it('names the rail account once: the avatar beside the name is decorative (A7-R3-14)', () => {
      const { getByTestId } = mount({ account: { name: 'Jane Doe' } })
      const footer = getByTestId('console-layout__account')
      expect(within(footer).queryByRole('img')).toBeNull()
      expect(footer.querySelector('[data-testid="avatar"]')?.getAttribute('aria-hidden')).toBe(
        'true'
      )
      expect(within(footer).getByText('Jane Doe')).toBeTruthy()
    })

    it('emits account-select when an option of the rail account menu is clicked', async () => {
      const onAccountSelect = vi.fn()
      const { getByTestId } = mount(
        { account: { name: 'Jane Doe' }, onAccountSelect },
        {},
        { 'account-menu': accountMenu }
      )
      const footer = within(getByTestId('console-layout__account'))
      await userEvent.click(footer.getByRole('button', { name: 'Account menu' }))
      const option = await waitFor(() =>
        within(document.body).getByRole('menuitem', { name: 'Account settings' })
      )
      await userEvent.click(option)
      expect(onAccountSelect).toHaveBeenCalledTimes(1)
      const [event, value] = onAccountSelect.mock.calls[0]
      expect(event).toBeInstanceOf(MouseEvent)
      expect(value).toBe('settings')
    })

    it('starts the icon rail avatar trigger name with the visible initials, then the full name', async () => {
      const { container, getByTestId } = mount(
        { account: { name: 'Jane Doe' }, navigationOpen: false, navigationCollapsible: 'icon' },
        {},
        { 'account-menu': accountMenu }
      )
      const trigger = within(getByTestId('console-layout__account')).getByRole('button', {
        name: 'JD, Jane Doe, Account menu'
      })
      expect(trigger.textContent?.trim()).toBe('JD')
      const results = await axe.run(container, {
        runOnly: { type: 'rule', values: ['label-content-name-mismatch'] }
      })
      expect(results.violations).toEqual([])
      expect(results.passes.map((rule) => rule.id)).toContain('label-content-name-mismatch')
      await expectNoA11yViolations(container)
    })

    it('names the icon rail avatar trigger Account menu when the account has an image', () => {
      const { getByTestId } = mount(
        {
          account: { name: 'Jane Doe', src: 'https://example.com/jane.png' },
          navigationOpen: false,
          navigationCollapsible: 'icon'
        },
        {},
        { 'account-menu': accountMenu }
      )
      expect(
        within(getByTestId('console-layout__account')).getByRole('button', { name: 'Account menu' })
      ).toBeTruthy()
    })

    it('renders the actions slot with the compact flag', () => {
      const { getByRole } = mount(
        {},
        {},
        {
          actions: ({ compact }: { compact: boolean }) =>
            h('button', { type: 'button' }, compact ? 'New' : 'Create')
        }
      )
      expect(within(getByRole('banner')).getByRole('button', { name: 'Create' })).toBeTruthy()
    })

    it('adds the hamburger and the brand on a narrow layout, the trail marked compact', async () => {
      const { getByRole } = mount(
        { breadcrumbs: [{ label: 'Workloads' }] },
        { width: 480 },
        {
          actions: ({ compact }: { compact: boolean }) =>
            h('button', { type: 'button' }, compact ? 'New' : 'Create')
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() =>
        expect(header.getByRole('button', { name: 'Open navigation' })).toBeTruthy()
      )
      expect(header.getByRole('link', { name: 'Azion home' })).toBeTruthy()
      expect(
        header.getByText('Workloads').closest('[data-compact]')?.hasAttribute('data-compact')
      ).toBe(true)
      expect(header.getByRole('button', { name: 'New' })).toBeTruthy()
    })

    it('opens the drawer with the navigation under its close button, the brand left in the header (A6-077)', async () => {
      const { getByRole } = mount({ breadcrumbs: [{ label: 'Workloads' }] }, { width: 480 })
      const header = within(getByRole('banner'))
      await waitFor(() =>
        expect(header.getByRole('button', { name: 'Open navigation' })).toBeTruthy()
      )
      await fireEvent.click(header.getByRole('button', { name: 'Open navigation' }))
      const drawer = await waitFor(() => {
        const panel = document.body.querySelector<HTMLElement>(
          '[data-testid="app-layout__navigation-drawer__panel"]'
        )
        expect(panel).not.toBeNull()
        return panel!
      })
      expect(header.getByRole('link', { name: 'Azion home' })).toBeTruthy()
      expect(within(drawer).queryByRole('link', { name: 'Azion home' })).toBeNull()
    })

    it.each([768, 1023])(
      'puts the navigation in a drawer at %ipx, the tablet widths',
      async (width) => {
        const { getByRole, container } = mount({}, { width })
        await waitFor(() =>
          expect(
            within(getByRole('banner')).getByRole('button', { name: 'Open navigation' })
          ).toBeTruthy()
        )
        expect(container.querySelector('[data-compact]')).not.toBeNull()
      }
    )

    it('keeps the rail at 1024px', async () => {
      const { getByRole, container } = mount({}, { width: 1024 })
      await waitFor(() => expect(container.querySelector('[data-compact-below]')).not.toBeNull())
      expect(container.querySelector('[data-compact]')).toBeNull()
      expect(
        within(getByRole('banner')).queryByRole('button', { name: 'Open navigation' })
      ).toBeNull()
    })

    it('renders a header-leading switcher and a composed breadcrumb trail', () => {
      const { getByRole } = mount(
        { breadcrumbs: [{ label: 'Ignored' }] },
        {},
        {
          'header-leading': () => h('button', { type: 'button' }, 'Switch account'),
          breadcrumbs: () => h('span', 'Composed trail')
        }
      )
      const header = within(getByRole('banner'))
      expect(header.getByRole('button', { name: 'Switch account' })).toBeTruthy()
      expect(header.getByText('Composed trail')).toBeTruthy()
      expect(header.queryByText('Ignored')).toBeNull()
    })

    it('renders the sidebar-header slot in the rail under the wordmark, not compact', () => {
      const { getByTestId } = mount(
        {},
        {},
        {
          'sidebar-header': ({ compact }: { compact: boolean }) =>
            h('button', { type: 'button' }, compact ? 'Compact switcher' : 'Rail switcher')
        }
      )
      const region = getByTestId('console-layout__sidebar-header')
      const rail = within(getByTestId('console-layout__navigation'))

      expect(rail.getByRole('button', { name: 'Rail switcher' })).toBeTruthy()
      expect(region.contains(rail.getByRole('button', { name: 'Rail switcher' }))).toBe(true)
      expect(
        rail.getByRole('link', { name: 'Azion home' }).compareDocumentPosition(region) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    })

    it('renders the sidebar-secondary slot between the navigation and the account row', () => {
      const { getByTestId } = mount(
        { account: { name: 'Jane Doe' } },
        {},
        {
          'sidebar-secondary': ({ rail, compact }: { rail: boolean; compact: boolean }) =>
            h(
              'p',
              { 'data-testid': 'extra' },
              `${rail ? 'rail' : 'full'} ${compact ? 'compact' : 'wide'}`
            )
        }
      )
      const region = getByTestId('console-layout__navigation__secondary')

      expect(region.contains(getByTestId('extra'))).toBe(true)
      expect(getByTestId('extra').textContent).toBe('full wide')
      expect(
        region.compareDocumentPosition(getByTestId('console-layout__account')) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    })

    it('renders no sidebar-secondary region without the slot', () => {
      const { queryByTestId } = mount()

      expect(queryByTestId('console-layout__navigation__secondary')).toBeNull()
    })

    it('collapses off-canvas by default and to an icon rail with navigationCollapsible="icon"', async () => {
      const offcanvas = mount({ navigationOpen: false })
      const out = offcanvas.getByTestId('console-layout__navigation')
      expect(out.hasAttribute('inert')).toBe(true)
      expect(out.hasAttribute('data-rail')).toBe(false)
      offcanvas.unmount()

      const view = mount(
        { navigationOpen: false, navigationCollapsible: 'icon', account: { name: 'Jane Doe' } },
        {},
        {
          'sidebar-header': () => h('button', { type: 'button' }, 'Rail switcher'),
          'sidebar-secondary': ({ rail }: { rail: boolean }) =>
            h('p', { 'data-testid': 'extra' }, rail ? 'rail' : 'full'),
          'account-menu': () =>
            h(DropdownMenuGroup, null, {
              default: () => h(DropdownMenuItem, { value: 'sign-out', label: 'Sign out' })
            })
        }
      )
      const railEl = view.getByTestId('console-layout__navigation')

      expect(railEl.hasAttribute('data-rail')).toBe(true)
      expect(railEl.hasAttribute('inert')).toBe(false)
      expect(view.getByTestId('extra').textContent).toBe('rail')
      expect(view.queryByTestId('console-layout__sidebar-header')).toBeNull()
      expect(view.queryByRole('button', { name: 'Rail switcher' })).toBeNull()
      expect(within(railEl).getByRole('link', { name: 'Azion home' })).toBeTruthy()

      const account = within(view.getByTestId('console-layout__account'))
      expect(account.queryByText('Jane Doe')).toBeNull()
      await userEvent.click(account.getByRole('button', { name: 'JD, Jane Doe, Account menu' }))
      await waitFor(() =>
        expect(within(document.body).getByRole('menuitem', { name: 'Sign out' })).toBeTruthy()
      )
    })

    it('renders the SidebarSecondary example without axe violations', async () => {
      const { container, getByTestId } = render(SidebarSecondaryExample)
      expect(getByTestId('console-layout__navigation__secondary')).toBeTruthy()
      await expectNoA11yViolations(container)
    })

    it('renders no sidebar-header region without the slot', () => {
      const { queryByTestId } = mount()

      expect(queryByTestId('console-layout__sidebar-header')).toBeNull()
    })

    it('passes compact to the sidebar-header slot in the compact drawer', async () => {
      const user = userEvent.setup()
      const { getByRole, findByRole } = mount(
        {},
        { width: 480 },
        {
          'sidebar-header': ({ compact }: { compact: boolean }) =>
            h('button', { type: 'button' }, compact ? 'Compact switcher' : 'Rail switcher')
        }
      )
      await waitFor(() =>
        expect(
          within(getByRole('banner')).getByRole('button', { name: 'Open navigation' })
        ).toBeTruthy()
      )
      await user.click(within(getByRole('banner')).getByRole('button', { name: 'Open navigation' }))

      expect(await findByRole('button', { name: 'Compact switcher' })).toBeTruthy()
    })

    it('closes the compact drawer when content in it changes the route', async () => {
      const user = userEvent.setup()
      const start = globalThis.location.pathname
      const { getByRole, findByRole, queryByRole } = mount(
        {},
        { width: 480 },
        {
          'sidebar-header': () =>
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  globalThis.history.pushState({}, '', '/chats/c-2')
                  globalThis.dispatchEvent(new PopStateEvent('popstate'))
                }
              },
              'Open chat'
            )
        }
      )
      await waitFor(() =>
        expect(
          within(getByRole('banner')).getByRole('button', { name: 'Open navigation' })
        ).toBeTruthy()
      )
      await user.click(within(getByRole('banner')).getByRole('button', { name: 'Open navigation' }))
      await user.click(await findByRole('button', { name: 'Open chat' }))

      await waitFor(() => expect(queryByRole('button', { name: 'Open chat' })).toBeNull())
      globalThis.history.replaceState({}, '', start)
    })

    it('shows flash notifications and toggles the tools region from an action', async () => {
      const onTools = vi.fn()
      const { getByRole, getByText } = mount(
        { toolsLabel: 'Notifications', 'onUpdate:toolsOpen': onTools },
        {},
        {
          notifications: () => h('div', { role: 'status' }, 'Deploy failed'),
          actions: ({ toggleTools }: { toggleTools: () => void }) =>
            h('button', { type: 'button', onClick: toggleTools }, 'Bell'),
          tools: () => h('p', 'You are all caught up')
        }
      )
      expect(getByRole('status').textContent).toContain('Deploy failed')
      await userEvent.click(within(getByRole('banner')).getByRole('button', { name: 'Bell' }))
      expect(onTools).toHaveBeenCalledWith(true)
      await waitFor(() => expect(getByText('You are all caught up')).toBeTruthy())
      expect(getByRole('region', { name: 'Notifications' })).toBeTruthy()
    })

    it('has no axe violations', async () => {
      const { container } = mount({
        breadcrumbs: [{ label: 'Workloads', href: '/workloads' }, { label: 'edge-app' }],
        account: { name: 'Ana Souza' }
      })
      await expectNoA11yViolations(container)
    })

    it('renders right-to-left without violations', async () => {
      const { container, getByRole } = mount({}, { dir: 'rtl' })
      expect(getByRole('main')).toBeTruthy()
      await expectNoA11yViolations(container)
    })
  })

  describe('shortcuts list', () => {
    it('opens one shortcuts list on ? that lists the search shortcut', async () => {
      const { unmount } = mount()
      await nextTick()
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { key: '?', shiftKey: true, bubbles: true, cancelable: true })
      )
      await waitFor(() => {
        const dialogs = Array.from(document.body.querySelectorAll('[role="dialog"]'))
        expect(dialogs).toHaveLength(1)
        expect(dialogs[0]!.textContent).toContain('Keyboard shortcuts')
        expect(dialogs[0]!.textContent).toContain('Search pages and commands')
      })
      unmount()
    })
  })

  describe('active row in view', () => {
    const longNavigation: ConsoleLayoutNavGroup[] = [
      {
        items: Array.from({ length: 40 }, (_, index) => ({
          id: `row-${index}`,
          label: `Resource ${index}`,
          href: `/resources/${index}`
        }))
      }
    ]

    const scrollerOf = (getByTestId: (id: string) => HTMLElement) => {
      const scroller = getByTestId('console-layout__navigation__scroll')
      scroller.style.height = '120px'
      scroller.style.overflowY = 'auto'
      return scroller
    }

    const withShortRail = async (run: () => Promise<void>) => {
      const sheet = document.createElement('style')
      sheet.textContent =
        '[data-testid="console-layout__navigation__scroll"]{height:120px;overflow-y:auto}'
      document.head.append(sheet)
      try {
        await run()
      } finally {
        sheet.remove()
      }
    }

    const wideContainer = () => {
      const host = document.createElement('div')
      host.style.width = '1200px'
      return document.body.appendChild(host)
    }

    const currentRow = (scroller: HTMLElement) =>
      scroller.querySelector<HTMLElement>('[aria-current="page"]') as HTMLElement

    const inView = (scroller: HTMLElement, row: HTMLElement) => {
      const box = scroller.getBoundingClientRect()
      const rect = row.getBoundingClientRect()
      return rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1
    }

    it('scrolls the rail, not the page, to a current row below the fold', async () => {
      const pageScroll = document.scrollingElement?.scrollTop ?? 0
      const { getByTestId, rerender } = render(ConsoleLayout, {
        container: wideContainer(),
        props: { navigation: longNavigation, activeKey: 'row-0' }
      })
      const scroller = scrollerOf(getByTestId)
      expect(scroller.scrollTop).toBe(0)
      await rerender({ navigation: longNavigation, activeKey: 'row-38' })
      await nextTick()
      expect(scroller.scrollTop).toBeGreaterThan(0)
      expect(currentRow(scroller).textContent).toContain('Resource 38')
      expect(inView(scroller, currentRow(scroller))).toBe(true)
      expect(document.scrollingElement?.scrollTop ?? 0).toBe(pageScroll)
    })

    it('reveals a low current row clear of the scroll fade, near the middle of the rail', async () => {
      for (const dir of ['ltr', 'rtl']) {
        const host = wideContainer()
        host.dir = dir
        const { getByTestId, rerender, unmount } = render(ConsoleLayout, {
          container: host,
          props: { navigation: longNavigation, activeKey: 'row-0' }
        })
        const scroller = scrollerOf(getByTestId)
        await rerender({ navigation: longNavigation, activeKey: 'row-20' })
        await nextTick()
        const fade = Math.min(64, Math.round(scroller.clientHeight / 6))
        const box = scroller.getBoundingClientRect()
        const rect = currentRow(scroller).getBoundingClientRect()
        expect(rect.top).toBeGreaterThanOrEqual(box.top + fade - 1)
        expect(rect.bottom).toBeLessThanOrEqual(box.bottom - fade + 1)
        unmount()
        host.remove()
      }
    })

    it('scrolls back up to a current row above the visible part', async () => {
      const { getByTestId, rerender } = render(ConsoleLayout, {
        container: wideContainer(),
        props: { navigation: longNavigation, activeKey: 'row-0' }
      })
      const scroller = scrollerOf(getByTestId)
      await rerender({ navigation: longNavigation, activeKey: 'row-38' })
      await nextTick()
      const low = scroller.scrollTop
      await rerender({ navigation: longNavigation, activeKey: 'row-2' })
      await nextTick()
      expect(scroller.scrollTop).toBeLessThan(low)
      expect(inView(scroller, currentRow(scroller))).toBe(true)
    })

    it('scrolls the rail to the current row on mount', async () => {
      await withShortRail(async () => {
        const { getByTestId } = render(ConsoleLayout, {
          container: wideContainer(),
          props: { navigation: longNavigation, activeKey: 'row-36' }
        })
        const scroller = getByTestId('console-layout__navigation__scroll')
        await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0))
        expect(inView(scroller, currentRow(scroller))).toBe(true)
      })
    })

    it('leaves the rail where it is when the current row is already visible', async () => {
      const { getByTestId, rerender } = render(ConsoleLayout, {
        container: wideContainer(),
        props: { navigation: longNavigation, activeKey: 'row-0' }
      })
      const scroller = scrollerOf(getByTestId)
      await rerender({ navigation: longNavigation, activeKey: 'row-1' })
      await nextTick()
      expect(scroller.scrollTop).toBe(0)
    })
  })

  describe('page entrance on route change', () => {
    const countingPage = () => {
      const mounts = { count: 0 }
      const Page = defineComponent({
        setup() {
          onMounted(() => {
            mounts.count += 1
          })
          return () => h('h1', 'Page body')
        }
      })
      return { mounts, Page }
    }

    it('remounts the main landmark and the page body when the route path changes', async () => {
      const router = await testRouter('/workloads')
      const { mounts, Page } = countingPage()
      const { getByRole } = mount({}, { router }, { default: () => h(Page) })
      const first = getByRole('main')
      expect(mounts.count).toBe(1)
      await router.replace('/firewall')
      await nextTick()
      await nextTick()
      const second = getByRole('main')
      expect(second).not.toBe(first)
      expect(first.isConnected).toBe(false)
      expect(mounts.count).toBe(2)
      expect(within(second).getByText('Page body')).toBeTruthy()
    })

    it('keeps the page body while the route path stays the same', async () => {
      const router = await testRouter('/workloads')
      const { mounts, Page } = countingPage()
      const { getByRole } = mount({}, { router }, { default: () => h(Page) })
      const first = getByRole('main')
      await router.replace('/workloads')
      await nextTick()
      await nextTick()
      expect(getByRole('main')).toBe(first)
      expect(mounts.count).toBe(1)
    })

    it('mounts the page body once without a router, then remounts it on popstate', async () => {
      const original = `${location.pathname}${location.search}${location.hash}`
      const { mounts, Page } = countingPage()
      try {
        const { getByRole } = mount({}, {}, { default: () => h(Page) })
        await nextTick()
        await nextTick()
        const first = getByRole('main')
        expect(mounts.count).toBe(1)
        history.replaceState(history.state, '', '/console-layout-route-change')
        dispatchEvent(new PopStateEvent('popstate'))
        await waitFor(() => expect(mounts.count).toBe(2))
        expect(getByRole('main')).not.toBe(first)
      } finally {
        history.replaceState(history.state, '', original)
      }
    })
  })

  describe('focus on route change', () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

    const Page = defineComponent({
      props: { title: { type: String, required: true } },
      setup: (props) => () => h('h1', props.title)
    })

    it('leaves focus alone on the first render and moves it to the new page h1 on a path change', async () => {
      const router = await testRouter('/workloads')
      const title = ref('Workloads')
      const { getByRole } = mount(
        {},
        { router },
        { default: () => h(Page, { title: title.value }) }
      )
      await frame()
      expect(document.activeElement).toBe(document.body)
      title.value = 'Firewall'
      await router.replace('/firewall')
      await waitFor(() =>
        expect(document.activeElement).toBe(getByRole('heading', { level: 1, name: 'Firewall' }))
      )
      expect(document.activeElement?.getAttribute('tabindex')).toBe('-1')
    })

    it('keeps focus the page body took itself and ignores a query change', async () => {
      const router = await testRouter('/workloads')
      const FieldPage = defineComponent({
        setup() {
          const fieldEl = ref<HTMLInputElement | null>(null)
          onMounted(() => fieldEl.value?.focus())
          return () => [
            h('h1', 'Create workload'),
            h('input', { ref: fieldEl, 'aria-label': 'Name' })
          ]
        }
      })
      const { getByRole } = mount({}, { router }, { default: () => h(FieldPage) })
      await router.replace('/workloads/new')
      await nextTick()
      await frame()
      await frame()
      expect(document.activeElement).toBe(getByRole('textbox', { name: 'Name' }))
    })

    it('waits for a heading that renders after the route change', async () => {
      const router = await testRouter('/workloads')
      const loaded = ref(true)
      const { getByRole } = mount(
        {},
        { router },
        { default: () => (loaded.value ? h('h1', 'Workloads') : h('p', 'Loading')) }
      )
      loaded.value = false
      await router.replace('/firewall')
      await nextTick()
      await frame()
      await frame()
      expect(document.activeElement).toBe(document.body)
      loaded.value = true
      await waitFor(() =>
        expect(document.activeElement).toBe(getByRole('heading', { level: 1, name: 'Workloads' }))
      )
    })
  })

  describe('focus on route change from an overlay', () => {
    const titles: Record<string, string> = { '/': 'Home', '/workloads': 'Workloads' }
    const lateRouter = async (delay: number) => {
      const router = await testRouter('/')
      vi.spyOn(router, 'push').mockImplementation((to) => {
        setTimeout(() => void router.replace(to), delay)
        return Promise.resolve(undefined)
      })
      return router
    }
    const mountRouted = (router: Router, width: number) =>
      render(
        defineComponent({
          render: () =>
            h('div', { style: { width: `${width}px` } }, [
              h(
                ConsoleLayout,
                { navigation },
                {
                  default: () => h('h1', titles[router.currentRoute.value.path])
                }
              )
            ])
        }),
        withRouter(router)
      )
    const workloadsHeading = () =>
      within(document.body).getByRole('heading', { level: 1, name: 'Workloads' })

    it.each([0, 120])(
      'ends on the new page h1 after a palette pick, the route committing %i ms later',
      async (delay) => {
        const user = userEvent.setup()
        const router = await lateRouter(delay)
        mountRouted(router, 1200)
        await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
        await user.keyboard('{Control>}k{/Control}')
        await waitFor(() => within(document.body).getByRole('dialog'))
        await user.keyboard('Workl')
        await user.keyboard('{Enter}')
        await waitFor(() => expect(document.activeElement).toBe(workloadsHeading()))
        await new Promise((resolve) => setTimeout(resolve, 400))
        expect(document.activeElement).toBe(workloadsHeading())
      }
    )

    it.each([0, 120])(
      'ends on the new page h1 after a compact drawer row, the route committing %i ms later',
      async (delay) => {
        const user = userEvent.setup()
        const router = await lateRouter(delay)
        const { getByRole } = mountRouted(router, 480)
        const open = await waitFor(() =>
          within(getByRole('banner')).getByRole('button', { name: 'Open navigation' })
        )
        await user.click(open)
        const row = await waitFor(() =>
          within(document.body).getAllByRole('link', { name: 'Workloads' }).at(-1)!
        )
        row.focus()
        await user.keyboard('{Enter}')
        await waitFor(() => expect(document.activeElement).toBe(workloadsHeading()))
        await new Promise((resolve) => setTimeout(resolve, 400))
        expect(document.activeElement).toBe(workloadsHeading())
      }
    )
  })

  describe('navigation rail state', () => {
    const rail = (view: ReturnType<typeof render>) => view.getByTestId('console-layout__navigation')

    it('renders the rail expanded by default', () => {
      const view = mount()
      expect(rail(view).getAttribute('data-state')).toBe('open')
    })

    it('collapses the rail when navigationOpen is false', () => {
      const view = mount({ navigationOpen: false })
      expect(rail(view).getAttribute('data-state')).toBe('closed')
    })

    it('emits update:navigationOpen when the rail collapses itself', async () => {
      const onOpen = vi.fn()
      const view = mount({ 'onUpdate:navigationOpen': onOpen })
      await userEvent.click(view.getByRole('button', { name: 'Collapse sidebar' }))
      expect(onOpen).toHaveBeenCalledWith(false)
      await waitFor(() => expect(rail(view).getAttribute('data-state')).toBe('closed'))
    })

    it('ignores the removed navigationExpanded model', () => {
      const view = mount({ navigationExpanded: false })
      expect(rail(view).getAttribute('data-state')).toBe('open')
    })

    it('toggles navigationOpen with the platform shortcut (Cmd+B on Apple, Ctrl+B elsewhere) on wide layouts', async () => {
      const onExpanded = vi.fn()
      const view = mount({ 'onUpdate:navigationOpen': onExpanded })
      const apple = /mac/i.test(globalThis.navigator.platform || globalThis.navigator.userAgent)
      const modifier = apple ? { metaKey: true } : { ctrlKey: true }
      const other = apple ? { ctrlKey: true } : { metaKey: true }
      await fireEvent.keyDown(document.body, { key: 'b', ...modifier })
      expect(onExpanded).toHaveBeenLastCalledWith(false)
      await waitFor(() => expect(rail(view).getAttribute('data-state')).toBe('closed'))
      const calls = onExpanded.mock.calls.length
      await fireEvent.keyDown(document.body, { key: 'b', ...other })
      expect(onExpanded).toHaveBeenCalledTimes(calls)
      await fireEvent.keyDown(document.body, { key: 'b', ...modifier })
      expect(onExpanded).toHaveBeenLastCalledWith(true)
      await waitFor(() => expect(rail(view).getAttribute('data-state')).toBe('open'))
    })

    it('does not handle Ctrl+B while the navigation is the compact drawer', async () => {
      const onExpanded = vi.fn()
      const view = mount({ 'onUpdate:navigationOpen': onExpanded }, { width: 480 })
      await waitFor(() =>
        expect(
          within(view.getByRole('banner')).getByRole('button', { name: 'Open navigation' })
        ).toBeTruthy()
      )
      await fireEvent.keyDown(document.body, { key: 'b', ctrlKey: true })
      await nextTick()
      expect(onExpanded).not.toHaveBeenCalled()
    })

    it('folds and restores the rail from the palette in the NavigationExpanded example', async () => {
      const view = render(
        defineComponent({
          render: () => h('div', { style: { width: '1200px' } }, [h(NavigationOpenExample)])
        })
      )
      await waitFor(() => rail(view))
      expect(rail(view).getAttribute('data-state')).toBe('open')

      await userEvent.click(
        within(view.getByTestId('console-layout__header')).getByRole('button', {
          name: /search/i
        })
      )
      const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
      await userEvent.click(within(dialog).getByText('Collapse sidebar'))
      await waitFor(() => expect(rail(view).getAttribute('data-state')).toBe('closed'))

      await userEvent.click(
        within(view.getByTestId('console-layout__header')).getByRole('button', {
          name: /search/i
        })
      )
      const reopened = await waitFor(() => within(document.body).getByRole('dialog'))
      await userEvent.click(within(reopened).getByText('Expand sidebar'))
      await waitFor(() => expect(rail(view).getAttribute('data-state')).toBe('open'))
    })
  })

  describe('page trail', () => {
    const pageTrail = (control?: () => unknown) =>
      h(
        ConsoleLayoutBreadcrumb,
        {
          items: [
            { label: 'Applications', href: '/applications' },
            { label: 'azion-site', href: '/applications/azion-site' }
          ]
        },
        control ? { default: control } : undefined
      )

    it('attaches Breadcrumb to the compound root', () => {
      expect(ConsoleLayoutCompound.Breadcrumb).toBe(ConsoleLayoutBreadcrumb)
    })

    it('replaces the layout trail with the page trail and ends on its control crumb', async () => {
      const { getByRole, getByTestId } = mount(
        { breadcrumbs: [{ label: 'Layout crumb' }] },
        {},
        {
          default: () => [
            pageTrail(() =>
              h('button', { type: 'button', 'aria-label': 'Switch environment' }, 'Production')
            ),
            h('h1', 'Application page')
          ]
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() => expect(header.getByRole('link', { name: 'azion-site' })).toBeTruthy())
      expect(header.queryByText('Layout crumb')).toBeNull()
      const trail = header.getByRole('navigation', { name: 'Breadcrumb' })
      const crumbs = within(trail).getAllByRole('listitem')
      expect(crumbs).toHaveLength(3)
      expect(within(crumbs[2]!).getByRole('button', { name: 'Switch environment' })).toBeTruthy()
      expect(within(getByTestId('console-layout__main')).queryByText('Production')).toBeNull()
      expect(trail.classList.contains('ms-0')).toBe(true)
    })

    it('renders a page crumb without a usable href as text, not a dead link (A7-R3-13)', async () => {
      const { getByRole } = mount(
        {},
        {},
        {
          default: () =>
            h(
              ConsoleLayoutBreadcrumb,
              {
                items: [
                  { label: 'Applications', href: '/applications' },
                  { label: 'Settings' },
                  { label: 'Unsafe', href: 'javascript:alert(1)' }
                ]
              },
              { default: () => h('button', { type: 'button' }, 'Production') }
            )
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() => expect(header.getByRole('link', { name: 'Applications' })).toBeTruthy())
      expect(header.queryByRole('link', { name: 'Settings' })).toBeNull()
      expect(header.queryByRole('link', { name: 'Unsafe' })).toBeNull()
      expect(header.getByText('Settings')).toBeTruthy()
    })

    it('lets only the wrapper pull a wide trail to the start, so no crumb is cut short', () => {
      const { getByRole } = mount({ breadcrumbs: [{ label: 'Workloads' }, { label: 'edge-shop' }] })
      const trail = within(getByRole('banner')).getByRole('navigation', { name: 'Breadcrumb' })
      expect(trail.classList.contains('ms-0')).toBe(true)
      expect(trail.parentElement?.classList.contains('-ms-(--spacing-xs)')).toBe(true)
    })

    it('resets the start margin of a composed breadcrumbs trail', () => {
      const { getByRole } = mount(
        {},
        {},
        { breadcrumbs: () => h('nav', { 'aria-label': 'Composed' }, 'Composed trail') }
      )
      const wrapper = within(getByRole('banner')).getByRole('navigation', {
        name: 'Composed'
      }).parentElement
      expect(wrapper?.classList.contains('*:ms-0')).toBe(true)
    })

    it('keeps only the control crumbs of the page trail while compact', async () => {
      const { getByRole, getByTestId } = mount(
        { breadcrumbs: [{ label: 'Layout crumb' }] },
        { width: 480 },
        {
          default: () =>
            pageTrail(() =>
              h('button', { type: 'button', 'aria-label': 'Switch environment' }, 'Production')
            )
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() =>
        expect(header.getByRole('button', { name: 'Open navigation' })).toBeTruthy()
      )
      await waitFor(() =>
        expect(header.getByRole('button', { name: 'Switch environment' })).toBeTruthy()
      )
      expect(header.queryByRole('link', { name: 'azion-site' })).toBeNull()
      expect(header.queryByRole('link', { name: 'Azion home' })).toBeNull()
      expect(header.queryByText('Layout crumb')).toBeNull()
      const trail = within(getByTestId('console-layout__page-control')).getByRole('navigation', {
        name: 'Breadcrumb'
      })
      expect(within(trail).getAllByRole('listitem')).toHaveLength(1)
    })

    it('keeps a trail without a control crumb while compact, marked to hide in a narrow header', async () => {
      const { getByRole, getByTestId } = mount(
        {},
        { width: 480 },
        { default: () => h(ConsoleLayoutBreadcrumb, { items: [{ label: 'Page crumb' }] }) }
      )
      const header = within(getByRole('banner'))
      await waitFor(() =>
        expect(header.getByRole('button', { name: 'Open navigation' })).toBeTruthy()
      )
      const trail = getByTestId('console-layout__breadcrumbs')
      expect(trail.hasAttribute('data-compact')).toBe(true)
      expect(within(trail).getByText('Page crumb')).toBeTruthy()
    })

    it('gives each top-level control its own crumb', async () => {
      const { getByRole } = mount(
        {},
        {},
        {
          default: () =>
            pageTrail(() => [
              h('button', { type: 'button' }, 'Production'),
              h('button', { type: 'button' }, 'Version 3')
            ])
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() => expect(header.getByRole('button', { name: 'Version 3' })).toBeTruthy())
      const crumbs = within(header.getByRole('navigation', { name: 'Breadcrumb' })).getAllByRole(
        'listitem'
      )
      expect(crumbs.map((crumb) => crumb.textContent?.trim())).toEqual([
        'Applications',
        'azion-site',
        'Production',
        'Version 3'
      ])
    })

    it('renders data-only page crumbs with the last one as the current page', async () => {
      const { getByRole } = mount(
        { breadcrumbs: [{ label: 'Layout crumb' }] },
        {},
        {
          default: () => pageTrail()
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() => expect(header.getByText('azion-site')).toBeTruthy())
      expect(header.queryByText('Layout crumb')).toBeNull()
      expect(header.getByText('azion-site').closest('[aria-current="page"]')).toBeTruthy()
    })

    it('keeps the page reactivity in the control crumb', async () => {
      const count = ref(0)
      const { getByRole } = mount(
        {},
        {},
        {
          default: () =>
            pageTrail(() =>
              h(
                'button',
                { type: 'button', onClick: () => count.value++ },
                `Version ${count.value}`
              )
            )
        }
      )
      const header = within(getByRole('banner'))
      const control = await waitFor(() => header.getByRole('button', { name: 'Version 0' }))
      await userEvent.click(control)
      await waitFor(() => expect(header.getByRole('button', { name: 'Version 1' })).toBeTruthy())
    })

    it('follows a page crumb with the router', async () => {
      const router = await testRouter('/applications/azion-site')
      const { getByRole } = mount(
        {},
        { router },
        {
          default: () => pageTrail(() => h('span', 'Production'))
        }
      )
      const header = within(getByRole('banner'))
      await fireEvent.click(await waitFor(() => header.getByRole('link', { name: 'Applications' })))
      expect(router.push).toHaveBeenCalledWith('/applications')
    })

    it('restores the layout trail when the page unmounts', async () => {
      const shown = ref(true)
      const { getByRole } = mount(
        { breadcrumbs: [{ label: 'Layout crumb' }] },
        {},
        {
          default: () => (shown.value ? pageTrail(() => h('span', 'Production')) : null)
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() => expect(header.getByText('Production')).toBeTruthy())
      shown.value = false
      await waitFor(() => expect(header.getByText('Layout crumb')).toBeTruthy())
      expect(header.queryByText('Production')).toBeNull()
      expect(header.queryByText('azion-site')).toBeNull()
    })

    it('shows the most recent page trail and falls back to the earlier one', async () => {
      const second = ref(true)
      const { getByRole } = mount(
        {},
        {},
        {
          default: () => [
            h(ConsoleLayoutBreadcrumb, { items: [{ label: 'First page' }] }),
            second.value ? h(ConsoleLayoutBreadcrumb, { items: [{ label: 'Second page' }] }) : null
          ]
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() => expect(header.getByText('Second page')).toBeTruthy())
      expect(header.queryByText('First page')).toBeNull()
      second.value = false
      await waitFor(() => expect(header.getByText('First page')).toBeTruthy())
    })

    it('clears a kept-alive page trail while the page is deactivated', async () => {
      const PageA = defineComponent({
        name: 'PageA',
        render: () => h(ConsoleLayoutBreadcrumb, { items: [{ label: 'Page A' }] })
      })
      const PageB = defineComponent({ name: 'PageB', render: () => h('p', 'Page B body') })
      const current = ref<'a' | 'b'>('a')
      const { getByRole } = mount(
        { breadcrumbs: [{ label: 'Layout crumb' }] },
        {},
        {
          default: () => h(KeepAlive, null, [current.value === 'a' ? h(PageA) : h(PageB)])
        }
      )
      const header = within(getByRole('banner'))
      await waitFor(() => expect(header.getByText('Page A')).toBeTruthy())
      current.value = 'b'
      await waitFor(() => expect(header.getByText('Layout crumb')).toBeTruthy())
      current.value = 'a'
      await waitFor(() => expect(header.getByText('Page A')).toBeTruthy())
    })

    it('renders nothing and does not throw outside a ConsoleLayout', () => {
      const { container } = render(
        defineComponent({
          render: () => h('div', [pageTrail(() => h('span', 'Production')), h('p', 'Body')])
        })
      )
      expect(container.textContent).toBe('Body')
    })

    it('server-renders the layout trail and hydrates without mismatches, then shows the page trail', async () => {
      const App = defineComponent({
        render: () => h('div', { style: { width: '1200px' } }, [h(PageBreadcrumbsExample)])
      })
      const context: SSRContext = {}
      const html = await renderToString(createSSRApp(App), context)
      const host = document.createElement('div')
      host.innerHTML = html
      document.body.appendChild(host)
      const teleported: Node[] = []
      for (const [to, markup] of Object.entries(context.teleports ?? {})) {
        const target = document.querySelector(to) as (Element & { _lpa?: Node | null }) | null
        if (!target) continue
        const parsed = document.createElement('template')
        parsed.innerHTML = markup
        teleported.push(...Array.from(parsed.content.childNodes))
        target._lpa = null
        target.prepend(parsed.content)
      }
      const serverHeader = host.querySelector('[data-testid="console-layout__header"]')
      expect(serverHeader?.textContent).toContain('Applications')
      expect(serverHeader?.textContent).not.toContain('azion-site')
      const messages: string[] = []
      const collect = (...args: unknown[]) => messages.push(args.map(String).join(' '))
      const warn = vi.spyOn(console, 'warn').mockImplementation(collect)
      const error = vi.spyOn(console, 'error').mockImplementation(collect)
      try {
        const app = createSSRApp(App)
        app.mount(host)
        await nextTick()
        expect(messages.filter((m) => /hydration/i.test(m))).toEqual([])
        const header = within(host.querySelector('header') as HTMLElement)
        await waitFor(() => expect(header.getByText('azion-site')).toBeTruthy())
        expect(header.getByRole('combobox', { name: 'Switch environment' })).toBeTruthy()
        app.unmount()
      } finally {
        warn.mockRestore()
        error.mockRestore()
        host.remove()
        for (const node of teleported) node.parentNode?.removeChild(node)
      }
    })

    it('has no axe violations with a page trail ending on a select', async () => {
      const { container, getByRole } = render(
        defineComponent({
          render: () => h('div', { style: { width: '1200px' } }, [h(PageBreadcrumbsExample)])
        })
      )
      await waitFor(() => expect(within(getByRole('banner')).getByText('azion-site')).toBeTruthy())
      await expectNoA11yViolations(container)
    })
  })

  describe('fill page', () => {
    it('keeps the fill root a direct child of the main landmark', () => {
      const { getByRole } = render(FillPageExample)
      const main = getByRole('main')
      const root = main.querySelector(':scope > [data-layout-fill]')
      expect(root).toBeTruthy()
      expect(within(root as HTMLElement).getByRole('group', { name: 'Source lines' })).toBeTruthy()
      expect(getByRole('main').querySelectorAll('[data-layout-fill]')).toHaveLength(1)
    })

    it('has no axe violations', async () => {
      const { container } = render(FillPageExample)
      await expectNoA11yViolations(container)
    })
  })

  describe('sidebar header example', () => {
    const wide = () =>
      render(
        defineComponent({
          render: () => h('div', { style: { width: '1200px' } }, [h(SidebarHeaderExample)])
        })
      )

    it('puts the switcher in the rail and leaves the header start empty on a wide layout', () => {
      const { getByTestId } = wide()

      expect(
        within(getByTestId('console-layout__sidebar-header')).getByRole('button', {
          name: 'Account: Acme Inc.. Switch account'
        })
      ).toBeTruthy()
      expect(
        within(getByTestId('console-layout__header')).queryByRole('button', {
          name: /Switch account/
        })
      ).toBeNull()
    })

    it('has no axe violations', async () => {
      const { container } = wide()
      await expectNoA11yViolations(container)
    })
  })

  describe('one-crumb trail in development', () => {
    const loneCrumbWarnings = (spy: ReturnType<typeof vi.spyOn>) =>
      spy.mock.calls
        .map((call: unknown[]) => String(call[0]))
        .filter((message: string) => message.includes('<ConsoleLayout.Breadcrumb>'))

    it('warns once when a page trail holds a single crumb', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const items = ref([{ label: 'Workloads' }])
        mount({}, {}, { default: () => h(ConsoleLayoutBreadcrumb, { items: items.value }) })
        await nextTick()
        expect(loneCrumbWarnings(warn)).toHaveLength(1)
        expect(loneCrumbWarnings(warn)[0]).toContain('"Workloads"')
        items.value = [{ label: 'Firewall' }]
        await nextTick()
        expect(loneCrumbWarnings(warn)).toHaveLength(1)
      } finally {
        warn.mockRestore()
      }
    })

    it('stays silent for a trail of two crumbs or one crumb ending on a control', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        mount(
          {},
          {},
          {
            default: () => [
              h(ConsoleLayoutBreadcrumb, {
                items: [{ label: 'Workloads', href: '/workloads' }, { label: 'workload_01' }]
              }),
              h(
                ConsoleLayoutBreadcrumb,
                { items: [{ label: 'workload_01', href: '/workloads/1' }] },
                { default: () => h('button', 'Production') }
              )
            ]
          }
        )
        await nextTick()
        expect(loneCrumbWarnings(warn)).toEqual([])
      } finally {
        warn.mockRestore()
      }
    })
  })

  describe('duplicate destinations in development', () => {
    const pageMenu = (href: string) =>
      h(SidebarMenu, {
        'aria-label': 'Account pages',
        groups: [
          {
            items: [
              { id: 'page-profile', label: 'Profile', href: '/profile' },
              { id: 'page-team', label: 'Team members', href }
            ]
          }
        ]
      })

    const duplicateWarnings = (spy: ReturnType<typeof vi.spyOn>) =>
      spy.mock.calls
        .map((call: unknown[]) => String(call[0]))
        .filter((message: string) => message.includes('azion-ui-navigation-levels'))

    it('warns once per route when a page SidebarMenu repeats a navigation row', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const router = await testRouter('/account/account-users')
        const { getByRole } = mount(
          {},
          { router },
          { default: () => pageMenu('/account/account-users?tab=2#list') }
        )
        await waitFor(() => expect(duplicateWarnings(warn)).toHaveLength(1))
        const [message] = duplicateWarnings(warn)
        expect(message).toContain('"Team members" (page SidebarMenu)')
        expect(message).toContain('"Users management" (navigation)')
        expect(message).toContain('/account/account-users')
        expect(message).not.toContain('Profile')
        getByRole('main').append(document.createElement('span'))
        await nextTick()
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(duplicateWarnings(warn)).toHaveLength(1)
      } finally {
        warn.mockRestore()
      }
    })

    it('stays silent when the page SidebarMenu shares no route with the navigation', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const router = await testRouter('/account/account-users')
        const { getByRole } = mount({}, { router }, { default: () => pageMenu('/team') })
        await waitFor(() => expect(getByRole('main').querySelector('a[href="/team"]')).toBeTruthy())
        await nextTick()
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(duplicateWarnings(warn)).toEqual([])
      } finally {
        warn.mockRestore()
      }
    })
    it('ignores the rows of a closed drill level', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const router = await testRouter('/workloads')
        const { getByRole } = mount(
          {},
          { router },
          { default: () => pageMenu('/account/account-users') }
        )
        await waitFor(() =>
          expect(getByRole('main').querySelector('a[href="/account/account-users"]')).toBeTruthy()
        )
        await nextTick()
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(duplicateWarnings(warn)).toEqual([])
      } finally {
        warn.mockRestore()
      }
    })
  })

  describe('tools trigger', () => {
    const mountWithTrigger = (
      props: Record<string, unknown> = {},
      triggerProps: Record<string, unknown> = {}
    ) =>
      mount(
        props,
        {},
        {
          default: () =>
            h('div', [h('h1', 'Workloads'), h(ConsoleLayoutToolsTrigger, triggerProps)]),
          tools: () => h('p', 'What is a workload?')
        }
      )

    it('is attached to the compound and renders the Info link with its own test id', () => {
      expect(ConsoleLayoutCompound.ToolsTrigger).toBe(ConsoleLayoutToolsTrigger)
      const { getByRole } = mountWithTrigger()
      const trigger = getByRole('button', { name: 'Info' })
      expect(trigger.getAttribute('data-testid')).toBe('console-layout-tools-trigger')
      expect(trigger.getAttribute('data-variant')).toBe('link')
    })

    it('lets a consumer data-testid, label and aria-label win', () => {
      const { getByRole } = mountWithTrigger(
        {},
        { 'data-testid': 'page-info', label: 'Help', ariaLabel: 'Help about workloads' }
      )
      const trigger = getByRole('button', { name: 'Help about workloads' })
      expect(trigger.textContent?.trim()).toBe('Help')
      expect(trigger.getAttribute('data-testid')).toBe('page-info')
    })

    it('opens and closes the tools region, with aria-expanded and aria-controls', async () => {
      const onTools = vi.fn()
      const onClick = vi.fn()
      const { getByRole, getByText, queryByText } = mountWithTrigger(
        { 'onUpdate:toolsOpen': onTools },
        { onClick }
      )
      const trigger = getByRole('button', { name: 'Info' })
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(trigger.getAttribute('data-state')).toBe('closed')
      expect(trigger.hasAttribute('aria-controls')).toBe(false)

      await userEvent.click(trigger)
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onClick.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
      expect(onTools).toHaveBeenLastCalledWith(true)
      await waitFor(() => expect(getByText('What is a workload?')).toBeTruthy())
      expect(trigger.getAttribute('aria-expanded')).toBe('true')
      expect(trigger.getAttribute('data-state')).toBe('open')
      const controls = trigger.getAttribute('aria-controls')
      expect(controls).toBeTruthy()
      expect(document.getElementById(controls ?? '')?.textContent).toContain('What is a workload?')

      await userEvent.click(trigger)
      expect(onTools).toHaveBeenLastCalledWith(false)
      await waitFor(() => expect(queryByText('What is a workload?')).toBeNull())
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
    })

    it('toggles from the keyboard with Enter and Space', async () => {
      const onTools = vi.fn()
      const { getByRole } = mountWithTrigger({ 'onUpdate:toolsOpen': onTools })
      const trigger = getByRole('button', { name: 'Info' })
      trigger.focus()
      await userEvent.keyboard('{Enter}')
      expect(onTools).toHaveBeenLastCalledWith(true)
      await userEvent.keyboard(' ')
      expect(onTools).toHaveBeenLastCalledWith(false)
      expect(document.activeElement).toBe(trigger)
    })

    it('keeps the region as it is when the click handler prevents the default', async () => {
      const onTools = vi.fn()
      const { getByRole } = mountWithTrigger(
        { 'onUpdate:toolsOpen': onTools },
        { onClick: (event: MouseEvent) => event.preventDefault() }
      )
      await userEvent.click(getByRole('button', { name: 'Info' }))
      expect(onTools).not.toHaveBeenCalled()
    })

    it('exposes the tools state and actions on the page context', async () => {
      let layout: ReturnType<typeof useConsoleLayout> | null = null
      const Page = defineComponent({
        setup() {
          layout = useConsoleLayout()
          return () => h('p', 'Page')
        }
      })
      const { getByText } = mount({}, {}, { default: () => h(Page), tools: () => h('p', 'Topic') })
      expect(layout!.toolsOpen.value).toBe(false)
      expect(layout!.toolsId).toMatch(/-tools$/)
      layout!.openTools()
      await waitFor(() => expect(getByText('Topic')).toBeTruthy())
      expect(layout!.toolsOpen.value).toBe(true)
      layout!.toggleTools()
      await nextTick()
      expect(layout!.toolsOpen.value).toBe(false)
      layout!.openTools()
      await nextTick()
      layout!.closeTools()
      await nextTick()
      expect(layout!.toolsOpen.value).toBe(false)
    })

    it('renders and emits click outside a ConsoleLayout, with no disclosure state', async () => {
      const onClick = vi.fn()
      const { getByRole } = render(ConsoleLayoutToolsTrigger, { attrs: { onClick } })
      const trigger = getByRole('button', { name: 'Info' })
      expect(trigger.hasAttribute('aria-expanded')).toBe(false)
      expect(trigger.hasAttribute('aria-controls')).toBe(false)
      expect(trigger.hasAttribute('data-state')).toBe(false)
      await userEvent.click(trigger)
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('opens the help info example from its Info link, closes from the region and has no axe violations', async () => {
      const { container, getByRole, findByRole } = render(
        defineComponent({
          render: () => h('div', { style: { width: '1200px' } }, [h(HelpInfoExample)])
        })
      )
      const trigger = getByRole('button', { name: 'Info about workloads' })
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      await expectNoA11yViolations(container)
      await userEvent.click(trigger)
      const panel = await findByRole('complementary', { name: 'Help: Workloads' })
      expect(trigger.getAttribute('aria-expanded')).toBe('true')
      expect(
        panel.closest(`#${CSS.escape(trigger.getAttribute('aria-controls') ?? '')}`)
      ).toBeTruthy()
      await expectNoA11yViolations(container)
      await userEvent.click(getByRole('button', { name: 'Close help' }))
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))
      await expectNoA11yViolations(container)
    })
  })

  describe('landmarks', () => {
    const outsideLandmarks = async () => {
      const results = await axe.run(document, { runOnly: { type: 'rule', values: ['region'] } })
      return results.violations.flatMap((rule) => rule.nodes.map((node) => node.target.join(' ')))
    }

    it('keeps the rail header, the account footer and the resize handle inside the navigation', async () => {
      await page.viewport(1280, 900)
      try {
        const { getByTestId, getByRole } = render(SidebarHeaderExample)
        await waitFor(() => expect(getByTestId('console-layout__navigation')).toBeTruthy())
        const nav = getByRole('navigation', { name: 'Main navigation' })
        expect(nav).toBe(getByTestId('console-layout__navigation'))
        expect(nav.contains(getByTestId('console-layout__navigation__header'))).toBe(true)
        expect(nav.contains(getByTestId('console-layout__navigation__handle'))).toBe(true)
        expect(await outsideLandmarks()).toEqual([])
        await fireEvent.click(getByTestId('console-layout__navigation__collapse'))
        await waitFor(async () => expect(await outsideLandmarks()).toEqual([]))
      } finally {
        await page.viewport(414, 896)
      }
    })
  })

  describe('activity bar', () => {
    const sections: ConsoleLayoutNavGroup[] = [
      {
        id: 'home',
        label: 'Home',
        icon: 'az az-home',
        items: [{ id: 'home', label: 'Home', icon: 'az az-home', href: '/' }]
      },
      {
        id: 'secure',
        label: 'Secure',
        icon: 'az az-shield',
        items: [
          { id: 'firewall', label: 'Firewall', icon: 'az az-firewall', href: '/firewall' },
          { id: 'edge-dns', label: 'Edge DNS', icon: 'az az-edge-dns', href: '/edge-dns' }
        ]
      },
      { id: 'ai', label: 'AI', icon: 'az az-ask-azion', items: [] }
    ]

    const panel = (view: ReturnType<typeof mount>) =>
      within(view.getByTestId('console-layout__activity-panel'))

    it('opens the panel on the group of the current row, one button per group', () => {
      const view = mount({ navigation: sections, activityBar: true, activeKey: 'firewall' })

      expect(view.getByTestId('console-layout__activity__home')).toBeTruthy()
      expect(view.getByTestId('console-layout__activity__ai')).toBeTruthy()
      expect(
        view.getByTestId('console-layout__activity__secure').getAttribute('aria-pressed')
      ).toBe('true')
      const secure = view.getByTestId('console-layout__activity__secure')
      const home = view.getByTestId('console-layout__activity__home')
      expect(secure.hasAttribute('data-selected')).toBe(true)
      expect(home.hasAttribute('data-selected')).toBe(false)
      expect(panel(view).getByRole('link', { name: 'Edge DNS' })).toBeTruthy()
      expect(panel(view).queryByRole('link', { name: 'Home' })).toBeNull()
      expect(panel(view).getByText('Secure')).toBeTruthy()
      expect(view.queryByTestId('console-layout__activity__title')).toBeNull()
    })

    it('lists the labelled groups of a section under one button', () => {
      const settings: ConsoleLayoutNavGroup[] = [
        ...sections,
        {
          id: 'settings',
          label: 'Settings',
          icon: 'az az-settings',
          items: [],
          groups: [
            {
              label: 'Account',
              items: [{ id: 'profile', label: 'Profile', href: '/profile' }]
            },
            {
              label: 'Organization',
              items: [{ id: 'billing', label: 'Billing', href: '/billing' }]
            }
          ]
        }
      ]
      const view = mount({ navigation: settings, activityBar: true, activeKey: 'billing' })

      expect(view.queryByTestId('console-layout__activity__account')).toBeNull()
      expect(
        view.getByTestId('console-layout__activity__settings').getAttribute('aria-pressed')
      ).toBe('true')
      expect(panel(view).getByText('Account')).toBeTruthy()
      expect(panel(view).getByText('Organization')).toBeTruthy()
      expect(panel(view).getByRole('link', { name: 'Profile' })).toBeTruthy()
      expect(panel(view).getByRole('link', { name: 'Billing' })).toBeTruthy()
      expect(panel(view).queryByText('Settings')).toBeNull()
    })

    it('renders sidebar-secondary in the icon bar while the sidebar is open, and drops an empty sidebar region', () => {
      const view = mount(
        { navigation: sections, activityBar: true },
        {},
        {
          'sidebar-secondary': ({ rail }: { rail: boolean }) =>
            rail ? h('a', { href: '/usage' }, 'Usage') : null
        }
      )

      expect(
        within(view.getByTestId('console-layout__activity')).getByRole('link', { name: 'Usage' })
      ).toBeTruthy()
      expect(view.queryByTestId('console-layout__navigation__secondary')).toBeNull()
    })

    it('pins a pinned group to the foot of the bar, apart from the product groups', async () => {
      const pinned: ConsoleLayoutNavGroup[] = [
        ...sections,
        {
          id: 'settings',
          label: 'Settings',
          icon: 'az az-settings',
          pinned: true,
          items: [{ id: 'billing', label: 'Billing', href: '/billing' }]
        }
      ]
      const view = mount({ navigation: pinned, activityBar: true, activeKey: 'firewall' })
      const settings = view.getByTestId('console-layout__activity__settings')
      const bar = view.getByRole('navigation', { name: 'Sections' })
      const [products] = within(bar).getAllByRole('list')
      if (!products) throw new Error('the bar has no product list')
      expect(bar.contains(settings)).toBe(true)

      expect(within(products).queryByTestId('console-layout__activity__settings')).toBeNull()
      expect(products.contains(view.getByTestId('console-layout__activity__secure'))).toBe(true)
      expect(
        products.compareDocumentPosition(settings) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
      await fireEvent.click(settings)
      expect(settings.getAttribute('aria-pressed')).toBe('true')
      expect(panel(view).getByRole('link', { name: 'Billing' })).toBeTruthy()
    })

    it('switches the panel and writes v-model:activity-key, the app drawing a group with no rows', async () => {
      const onKey = vi.fn()
      const view = mount(
        {
          navigation: sections,
          activityBar: true,
          activeKey: 'firewall',
          'onUpdate:activityKey': onKey
        },
        {},
        { 'activity-panel': ({ id }: { id: string }) => h('p', `Panel of ${id}`) }
      )

      await fireEvent.click(view.getByTestId('console-layout__activity__ai'))

      expect(onKey).toHaveBeenLastCalledWith('ai')
      await waitFor(() => expect(panel(view).getByText('Panel of ai')).toBeTruthy())
    })

    it('returns to the group of the current row on a page change inside that group (A9-C15-8)', async () => {
      const active = ref('firewall')
      const view = render(
        defineComponent({
          render: () =>
            h('div', { style: { width: '1200px' } }, [
              h(
                ConsoleLayout,
                { navigation: sections, activityBar: true, activeKey: active.value },
                { default: () => h('h1', 'Page') }
              )
            ])
        })
      )
      const secure = view.getByTestId('console-layout__activity__secure')
      await fireEvent.click(view.getByTestId('console-layout__activity__home'))
      expect(secure.getAttribute('aria-pressed')).toBe('false')

      active.value = 'edge-dns'
      await nextTick()
      await nextTick()
      expect(secure.getAttribute('aria-pressed')).toBe('true')
    })

    it('opens the compact drawer at the level of the current page, with a way back to every group, the saved sidebar state kept (A9-C15-11)', async () => {
      const onOpen = vi.fn()
      const view = mount(
        {
          navigation: sections,
          activityBar: true,
          activeKey: 'firewall',
          navigationOpen: false,
          'onUpdate:navigationOpen': onOpen
        },
        { width: 480 },
        { 'activity-panel': ({ id }: { id: string }) => h('p', `panel ${id}`) }
      )
      await fireEvent.click(await view.findByRole('button', { name: 'Open navigation' }))
      const drawer = within(await view.findByRole('dialog'))
      expect(await drawer.findByRole('link', { name: 'Edge DNS' })).toBeTruthy()
      await fireEvent.click(await drawer.findByRole('button', { name: 'Menu' }))
      expect(
        (await drawer.findByRole('button', { name: 'Secure' })).getAttribute('aria-current')
      ).toBe('true')
      await fireEvent.click(await drawer.findByRole('button', { name: 'AI' }))
      expect(await drawer.findByText('panel ai')).toBeTruthy()
      expect(onOpen).not.toHaveBeenCalled()
    })

    it('collapses the sidebar beside the bar from a drag on its edge, the bar staying', async () => {
      const onOpen = vi.fn()
      const view = mount({
        navigation: sections,
        activityBar: true,
        activeKey: 'firewall',
        'onUpdate:navigationOpen': onOpen
      })
      const sidebar = view.getByTestId('console-layout__navigation')
      const handle = view.getByTestId('console-layout__navigation__handle')

      await fireEvent.pointerDown(handle, { clientX: 400 })
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: 20 }))
      await nextTick()
      expect(onOpen).toHaveBeenLastCalledWith(false)
      expect(sidebar.hasAttribute('data-resizing')).toBe(true)
      window.dispatchEvent(new PointerEvent('pointerup'))
      await nextTick()
      expect(sidebar.hasAttribute('data-resizing')).toBe(false)
      expect(view.getByTestId('console-layout__activity')).toBeTruthy()
    })

    it('keeps the bar when the sidebar beside it collapses, and reopens it from a button', async () => {
      const onOpen = vi.fn()
      const view = mount({
        navigation: sections,
        activityBar: true,
        activeKey: 'firewall',
        'onUpdate:navigationOpen': onOpen
      })
      const sidebar = view.getByTestId('console-layout__navigation')

      expect(sidebar.dataset.state).toBe('open')
      expect(view.getByTestId('app-layout__navigation').contains(sidebar)).toBe(true)
      expect(view.queryByTestId('app-layout__navigation-panel')).toBeNull()
      expect(
        view.getByTestId('console-layout__header').closest('[data-testid="app-layout__navigation"]')
      ).toBeNull()
      expect(view.queryByTestId('console-layout__navigation__collapse')).toBeNull()
      expect(view.queryByTestId('console-layout__navigation__expand')).toBeNull()
      expect(view.queryByTestId('console-layout__navigation__expand-handle')).toBeNull()
      await fireEvent.click(view.getByTestId('console-layout__activity__secure'))
      expect(onOpen).toHaveBeenLastCalledWith(false)
      view.unmount()

      const onReopen = vi.fn()
      const onKey = vi.fn()
      const closed = mount(
        {
          navigation: sections,
          activityBar: true,
          activeKey: 'firewall',
          navigationOpen: false,
          'onUpdate:navigationOpen': onReopen,
          'onUpdate:activityKey': onKey
        },
        {},
        {
          'sidebar-secondary': ({ rail }: { rail: boolean }) =>
            h('p', rail ? 'Usage gauge' : 'Usage card')
        }
      )
      const bar = within(closed.getByTestId('console-layout__activity'))
      const secure = bar.getByRole('button', { name: 'Secure' })
      const closedSidebar = closed.getByTestId('console-layout__navigation')
      expect(closedSidebar.dataset.state).toBe('closed')
      expect(closedSidebar.hasAttribute('inert')).toBe(true)
      expect(closedSidebar.hasAttribute('data-rail')).toBe(false)
      expect(secure.getAttribute('aria-pressed')).toBe('false')
      expect(secure.hasAttribute('data-selected')).toBe(true)
      expect(bar.getByText('Usage gauge')).toBeTruthy()
      expect(closed.queryByTestId('console-layout__navigation__expand')).toBeNull()

      const edge = closed.getByTestId('console-layout__navigation__expand-handle')
      expect(edge.getAttribute('role')).toBe('separator')
      await fireEvent.keyDown(edge, { key: 'ArrowRight' })
      expect(onReopen).toHaveBeenLastCalledWith(true)

      await fireEvent.click(bar.getByRole('button', { name: 'Home' }))
      expect(onKey).toHaveBeenLastCalledWith('home')
      expect(onReopen).toHaveBeenLastCalledWith(true)
    })

    it('shows and hides the sidebar from the start of the header, and holds the brand and the account menu in the bar', async () => {
      const onOpen = vi.fn()
      const onSelect = vi.fn()
      const view = mount(
        {
          navigation: sections,
          activityBar: true,
          activeKey: 'firewall',
          breadcrumbs: [{ label: 'Firewall' }],
          account: { name: 'Jane Doe' },
          'onUpdate:navigationOpen': onOpen,
          onAccountSelect: onSelect
        },
        {},
        {
          'account-menu': () =>
            h(DropdownMenuGroup, null, () =>
              h(DropdownMenuItem, { value: 'profile', label: 'Profile' })
            )
        }
      )
      const bar = within(view.getByTestId('console-layout__activity'))
      const header = within(view.getByTestId('console-layout__header'))
      const toggle = header.getByRole('button', { name: 'Collapse sidebar' })
      const trail = view.getByTestId('console-layout__breadcrumbs')

      expect(bar.queryByRole('button', { name: 'Collapse sidebar' })).toBeNull()
      expect(
        toggle.compareDocumentPosition(trail) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
      expect(document.getElementById(toggle.getAttribute('aria-controls') ?? '')).toBe(
        view.getByTestId('console-layout__activity-panel')
      )

      expect(
        within(bar.getByRole('link', { name: 'Azion home' })).getByTestId(
          'console-layout__brand-tile'
        )
      ).toBeTruthy()
      expect(toggle.getAttribute('aria-expanded')).toBe('true')
      expect(
        within(view.getByTestId('console-layout__navigation')).queryByTestId(
          'console-layout__account'
        )
      ).toBeNull()
      await fireEvent.click(toggle)
      expect(onOpen).toHaveBeenLastCalledWith(false)

      await fireEvent.click(within(bar.getByTestId('console-layout__account')).getByRole('button'))
      await fireEvent.click(await within(document.body).findByRole('menuitem', { name: 'Profile' }))
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(onSelect.mock.calls[0]?.[1]).toBe('profile')
    })

    it('hides and shows the sidebar from the header button while the icon bar stays (NAV-AB-5)', async () => {
      const view = mount({ navigation: sections, activityBar: true, activeKey: 'firewall' })
      const sidebar = view.getByTestId('console-layout__navigation')
      const toggle = view.getByTestId('console-layout__sidebar-toggle')

      toggle.focus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(sidebar.dataset.state).toBe('closed'))
      expect(toggle.getAttribute('aria-expanded')).toBe('false')
      expect(toggle.getAttribute('aria-label')).toBe('Expand sidebar')
      expect(document.activeElement).toBe(toggle)
      expect(view.getByTestId('console-layout__activity__secure')).toBeTruthy()

      await userEvent.click(toggle)
      await waitFor(() => expect(sidebar.dataset.state).toBe('open'))
      expect(toggle.getAttribute('aria-expanded')).toBe('true')

      toggle.blur()
      await userEvent.keyboard('{Control>}b{/Control}')
      await waitFor(() => expect(sidebar.dataset.state).toBe('closed'))
    })

    it('draws no sidebar button in the header without the bar or while compact', async () => {
      const plain = mount({ navigation: sections })
      expect(plain.queryByTestId('console-layout__sidebar-toggle')).toBeNull()
      plain.unmount()

      const narrow = mount({ navigation: sections, activityBar: true }, { width: 480 })
      await narrow.findByRole('button', { name: 'Open navigation' })
      expect(narrow.queryByTestId('console-layout__sidebar-toggle')).toBeNull()
    })

    it('renders the ActivityBar example without axe violations', async () => {
      const { container, getByTestId } = render(ActivityBarExample)

      expect(getByTestId('console-layout__activity')).toBeTruthy()
      await expectNoA11yViolations(container)
    })
  })

  it('keeps docked-panels outside the main landmark', () => {
    const { getByRole, getByTestId } = render(ConsoleLayout, {
      slots: { 'docked-panels': () => h('p', { 'data-testid': 'dock' }) }
    })
    expect(getByRole('main').contains(getByTestId('dock'))).toBe(false)
    expect(getByTestId('app-layout').contains(getByTestId('dock'))).toBe(true)
  })
})
