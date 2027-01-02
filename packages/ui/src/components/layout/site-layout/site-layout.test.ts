import userEvent from '@testing-library/user-event'
import { render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Router } from 'vue-router'

import { expectNoA11yViolations } from '../../../test/axe'
import { testRouter, withRouter } from '../../../test/test-router'
import CommandGroup from '../../overlay/command/command-group/command-group.vue'
import CommandItem from '../../overlay/command/command-item/command-item.vue'
import SiteLayout, { type SiteLayoutFooter, type SiteLayoutNavigation } from './site-layout.vue'

const navigation: SiteLayoutNavigation = {
  home: '/',
  menus: [
    {
      value: 'products',
      label: 'Products',
      columns: [
        [
          {
            label: 'Build',
            items: [
              {
                label: 'Functions',
                description: 'Run code at the edge',
                href: '/products/functions'
              },
              { label: 'Applications', description: 'Deliver your apps' }
            ]
          }
        ]
      ]
    }
  ],
  links: [{ label: 'Pricing', href: '/pricing' }],
  primaryAction: { label: 'Start for free', href: 'https://console.azion.com/signup' }
}

const footer: SiteLayoutFooter = {
  home: '/',
  columns: [{ title: 'Company', links: [{ label: 'About us', href: '/about' }] }],
  statusLabel: 'All systems operational'
}

const mount = (
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {},
  router?: Router
) =>
  render(
    defineComponent({
      render: () =>
        h(
          SiteLayout,
          { navigation, footer, ...props },
          { default: () => h('h1', 'Build at the edge'), ...slots }
        )
    }),
    router ? withRouter(router) : {}
  )

describe('SiteLayout', () => {
  it('opens with a skip link that moves focus to the main landmark', async () => {
    const { getByTestId, getByRole, container } = mount()
    const skip = getByTestId('site-layout__skip-link')
    expect(container.querySelector('a[href], button')).toBe(skip)
    const main = getByRole('main')
    expect(skip.getAttribute('href')).toBe(`#${main.id}`)
    skip.click()
    expect(document.activeElement).toBe(main)
  })

  it('renders the bar, one main landmark with the sections, and the footer', () => {
    const { getByTestId, getAllByRole, getByRole } = mount()
    expect(getByTestId('site-layout')).toBeTruthy()
    expect(getByRole('banner', { name: 'Azion' })).toBeTruthy()
    const mains = getAllByRole('main')
    expect(mains).toHaveLength(1)
    expect(within(mains[0]!).getByText('Build at the edge')).toBeTruthy()
    expect(getByRole('contentinfo')).toBeTruthy()
    expect(within(getByRole('contentinfo')).getByText('About us')).toBeTruthy()
  })

  it('lets a consumer override data-testid', () => {
    const { getByTestId } = mount({ 'data-testid': 'site' })
    expect(getByTestId('site')).toBeTruthy()
  })

  it('passes the footer status severity through to the status dot', () => {
    const { getByRole } = mount({ footer: { ...footer, statusSeverity: 'success' } })
    const status = within(getByRole('contentinfo')).getByTestId('status-indicator')
    expect(status.getAttribute('data-severity')).toBe('success')
    expect(within(status).getByText('All systems operational')).toBeTruthy()
  })

  it('renders no footer when none is given', () => {
    const { queryByRole } = mount({ footer: undefined })
    expect(queryByRole('contentinfo')).toBeNull()
  })

  it('floats the bar over the first band only with navOverlay, keeping one bar, main and footer', async () => {
    const stacked = mount()
    expect(stacked.getByTestId('site-layout')).not.toHaveAttribute('data-nav-overlay')
    stacked.unmount()

    const { getByTestId, getAllByRole, getByRole, container } = mount({ navOverlay: true })
    expect(getByTestId('site-layout')).toHaveAttribute('data-nav-overlay')
    expect(getByRole('banner', { name: 'Azion' })).toBeTruthy()
    expect(getAllByRole('main')).toHaveLength(1)
    expect(getByRole('contentinfo')).toBeTruthy()
    await expectNoA11yViolations(container)
  })

  it('opens the palette from the bar search with every navigation destination', async () => {
    const onOpen = vi.fn()
    const { getByRole } = mount({ 'onUpdate:searchOpen': onOpen })
    await userEvent.click(within(getByRole('banner')).getByRole('button', { name: 'Search' }))
    expect(onOpen).toHaveBeenCalledWith(true)
    const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
    const palette = within(dialog)
    expect(palette.getByText('Functions')).toBeTruthy()
    expect(palette.getByText('Pricing')).toBeTruthy()
    expect(palette.queryByText('Applications')).toBeNull()
    expect(palette.getByRole('combobox').getAttribute('placeholder')).toBe('Search the site')
  })

  it('follows an in-site destination with the router and emits navigate', async () => {
    const router = await testRouter()
    const onNavigate = vi.fn()
    mount({ onNavigate, searchOpen: true }, {}, router)
    const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
    await userEvent.click(within(dialog).getByText('Functions'))
    expect(onNavigate.mock.calls[0]![1]).toEqual({
      label: 'Functions',
      href: '/products/functions'
    })
    expect(router.push).toHaveBeenCalledWith('/products/functions')
  })

  it('does not run a javascript: destination chosen from search by keyboard', async () => {
    const probe = globalThis as typeof globalThis & { __siteLayoutProbe?: number }
    const onNavigate = vi.fn()
    mount({
      onNavigate,
      searchOpen: true,
      navigation: {
        ...navigation,
        links: [{ label: 'Bad page', href: 'javascript:globalThis.__siteLayoutProbe=1' }]
      }
    })
    const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
    await userEvent.type(within(dialog).getByRole('combobox'), 'Bad')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(onNavigate).toHaveBeenCalledTimes(1))
    expect(onNavigate.mock.calls[0]![0]).toBeInstanceOf(KeyboardEvent)
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(probe.__siteLayoutProbe).toBeUndefined()
  })

  describe('focus on route change', () => {
    const titles: Record<string, string> = { '/': 'Home', '/products/functions': 'Functions page' }
    const mountRouted = async () => {
      const router = await testRouter('/')
      vi.spyOn(router, 'push').mockImplementation((to) => router.replace(to))
      const view = mount(
        {},
        {
          default: () => [
            h('h1', titles[router.currentRoute.value.path]),
            h('a', { href: '/products/functions' }, 'See Functions')
          ]
        },
        router
      )
      return { router, view }
    }
    const heading = () =>
      within(document.body).getByRole('heading', { level: 1, name: 'Functions page' })

    it('moves focus from a link in the page to the h1 of the new page', async () => {
      const { router, view } = await mountRouted()
      view.getByRole('link', { name: 'See Functions' }).focus()
      await router.replace('/products/functions')
      await waitFor(() => expect(document.activeElement).toBe(heading()))
      expect(heading().getAttribute('tabindex')).toBe('-1')
    })

    it('ends on the h1 after a palette pick, not on the search button', async () => {
      const { view } = await mountRouted()
      await userEvent.click(
        within(view.getByRole('banner')).getByRole('button', { name: 'Search' })
      )
      const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
      await userEvent.type(within(dialog).getByRole('combobox'), 'Funct')
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(document.activeElement).toBe(heading()))
      await new Promise((resolve) => setTimeout(resolve, 400))
      expect(document.activeElement).toBe(heading())
    })
  })

  it('reports items of the search slot as search-select', async () => {
    const onSearchSelect = vi.fn()
    mount(
      { 'onSearch-select': onSearchSelect, searchOpen: true },
      {
        search: () =>
          h(CommandGroup, { heading: 'Articles' }, () =>
            h(CommandItem, { value: 'article:cache' }, () => 'Caching at the edge')
          )
      }
    )
    const dialog = await waitFor(() => within(document.body).getByRole('dialog'))
    await userEvent.click(within(dialog).getByText('Caching at the edge'))
    expect(onSearchSelect.mock.calls[0]![1]).toBe('article:cache')
  })

  it('has no axe violations', async () => {
    const { container } = mount()
    await expectNoA11yViolations(container)
  })

  it('renders right-to-left without violations', async () => {
    const { container } = render(
      defineComponent({
        render: () => h('div', { dir: 'rtl' }, [h(SiteLayout, { navigation, footer })])
      })
    )
    await expectNoA11yViolations(container)
  })
})
