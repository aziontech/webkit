import userEvent from '@testing-library/user-event'
import { render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { nextTick } from 'vue'

import { expectNoA11yViolations } from '../../../test/axe'
import SiteHeaderSection from './site-header-section.vue'

const TESTID = 'site-header-section'
const OPEN_TIMEOUT = 3000

const menus = [
  {
    value: 'solutions',
    label: 'Solutions',
    columns: [
      [
        {
          label: 'By Need',
          items: [
            {
              label: 'Application Development',
              description: 'Build and run applications',
              href: '/solutions/app-dev'
            },
            { label: 'Application Security', description: 'Secure applications and networks' }
          ]
        }
      ],
      [
        {
          label: 'By Industry',
          items: [{ label: 'Retail', description: 'Build high-performance shopping experiences' }]
        }
      ]
    ]
  },
  {
    value: 'developer',
    label: 'Developer',
    columns: [
      [
        {
          label: 'Docs',
          items: [{ label: 'Azion Docs', description: 'Documentation', href: '/docs' }]
        }
      ]
    ]
  }
]

const links = [{ label: 'Pricing', href: '/pricing' }]
const contact = { label: 'Contact', href: '/contact' }
const primaryAction = { label: 'Start for free', href: '/signup' }
const secondaryAction = { label: 'Login', href: '/login' }

const body = () => within(document.body)

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  await nextTick()
}

const nav = (props: Record<string, unknown> = {}) =>
  render(SiteHeaderSection, {
    props: { home: '/', menus, links, contact, primaryAction, secondaryAction, ...props }
  })

afterEach(async () => {
  await settle()
})

describe('SiteHeaderSection', () => {
  it('renders the navigation under the default testid', () => {
    const { getByTestId } = nav()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(SiteHeaderSection, {
      props: { menus },
      attrs: { 'data-testid': 'marketing-header' }
    })

    expect(getByTestId('marketing-header')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders the bar as the banner landmark named Azion', () => {
    const { getByRole } = nav()

    expect(getByRole('banner', { name: 'Azion' })).toBeInTheDocument()
  })

  it('links the Azion mark to home', () => {
    const { getByRole } = nav({ home: '/en' })

    expect(getByRole('link', { name: 'Azion home' }).getAttribute('href')).toBe('/en')
  })

  it('renders one trigger per menu, in order, then the plain links', () => {
    const { getAllByRole, getByRole } = nav()

    const triggers = getAllByRole('button').filter((button) =>
      menus.some((menu) => button.textContent?.includes(menu.label))
    )
    expect(triggers.map((trigger) => trigger.textContent?.trim())).toEqual(
      menus.map((menu) => menu.label)
    )
    expect(getByRole('link', { name: 'Pricing' }).getAttribute('href')).toBe('/pricing')
  })

  it('renders the contact, login and sign-up actions with their links', () => {
    const { getByRole } = nav()

    expect(getByRole('link', { name: 'Contact' }).getAttribute('href')).toBe('/contact')
    expect(getByRole('link', { name: 'Login' }).getAttribute('href')).toBe('/login')
    expect(getByRole('link', { name: 'Start for free' }).getAttribute('href')).toBe('/signup')
  })

  it('omits absent actions', () => {
    const { queryByRole } = nav({
      contact: undefined,
      primaryAction: undefined,
      secondaryAction: undefined
    })

    expect(queryByRole('link', { name: 'Contact' })).toBeNull()
    expect(queryByRole('link', { name: 'Login' })).toBeNull()
    expect(queryByRole('link', { name: 'Start for free' })).toBeNull()
  })

  it('opens a mega-menu panel with its entries, linking to # when an entry has no href', async () => {
    const { getByRole } = nav()

    const trigger = getByRole('button', { name: /Solutions/ })
    await userEvent.click(trigger)

    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'), {
      timeout: OPEN_TIMEOUT
    })
    const entry = await waitFor(
      () => body().getByRole('link', { name: /Application Development/ }),
      { timeout: OPEN_TIMEOUT }
    )
    expect(entry.getAttribute('href')).toBe('/solutions/app-dev')
    expect(body().queryByRole('link', { name: /Retail/ })).toBeNull()
    expect(body().getByText(/Retail/)).toBeInTheDocument()
  })

  it('opens the mega-menu on the default popover surface, which follows the page theme', async () => {
    const { getByRole } = nav()

    await userEvent.click(getByRole('button', { name: /Solutions/ }))

    await waitFor(
      () =>
        expect(
          document.body.querySelector('[data-variant="default"][data-state="open"]')
        ).not.toBeNull(),
      { timeout: OPEN_TIMEOUT }
    )
    expect(document.body.querySelector('[data-variant="contrast"]')).toBeNull()
  })

  it('mirrors the column count of a panel on data-columns', async () => {
    const { getByRole } = nav()

    await userEvent.click(getByRole('button', { name: /Solutions/ }))

    await waitFor(() => expect(document.body.querySelector('[data-columns="2"]')).not.toBeNull(), {
      timeout: OPEN_TIMEOUT
    })
  })

  it('opens the sheet from the menu button with the tree projected from the menus', async () => {
    const { getByRole } = nav()

    await userEvent.click(getByRole('button', { name: 'Open navigation' }))

    const sheet = await waitFor(() => body().getByRole('dialog', { name: 'Menu' }), {
      timeout: OPEN_TIMEOUT
    })
    const tree = within(sheet)
    expect(tree.getByText('Solutions')).toBeInTheDocument()
    expect(tree.getByText('Developer')).toBeInTheDocument()
    expect(tree.getByRole('link', { name: 'Pricing' }).getAttribute('href')).toBe('/pricing')
    expect(tree.getByRole('link', { name: 'Contact' }).getAttribute('href')).toBe('/contact')
    expect(tree.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(tree.getByRole('link', { name: 'Start for free' })).toBeInTheDocument()
  })

  it('carries the link of a group header into the sheet as the first row of the group', async () => {
    const { getByRole } = nav({
      menus: [
        {
          value: 'products',
          label: 'Products',
          columns: [
            [{ label: 'All products', href: '/products', items: [{ label: 'CDN', href: '/cdn' }] }],
            [{ label: 'Tools', items: [{ label: 'CLI', href: '/cli' }] }]
          ]
        }
      ]
    })

    await userEvent.click(getByRole('button', { name: 'Open navigation' }))
    const sheet = await waitFor(() => body().getByRole('dialog', { name: 'Menu' }), {
      timeout: OPEN_TIMEOUT
    })
    const tree = within(sheet)
    await userEvent.click(tree.getByText('Products'))

    const all = await waitFor(() => tree.getByRole('link', { name: 'All products' }), {
      timeout: OPEN_TIMEOUT
    })
    expect(all.getAttribute('href')).toBe('/products')
    expect(tree.getAllByText('All products')).toHaveLength(1)
    const cdn = tree.getByRole('link', { name: 'CDN' })
    expect(all.compareDocumentPosition(cdn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(tree.getByText('Tools')).toBeInTheDocument()
    expect(tree.queryByRole('link', { name: 'Tools' })).toBeNull()
  })

  it('marks a label in another language in the bar and in the sheet', async () => {
    const { getByRole } = nav({
      menus: [{ ...menus[1]!, lang: 'en' }],
      links: [{ label: 'Brand', href: '/brand', lang: 'en' }],
      contact: { ...contact, lang: 'en' }
    })
    expect(getByRole('button', { name: 'Developer' }).getAttribute('lang')).toBe('en')
    expect(getByRole('link', { name: 'Brand' }).getAttribute('lang')).toBe('en')
    expect(getByRole('link', { name: 'Contact' }).getAttribute('lang')).toBe('en')
    expect(getByRole('link', { name: 'Login' }).hasAttribute('lang')).toBe(false)

    await userEvent.click(getByRole('button', { name: 'Open navigation' }))
    const sheet = await waitFor(() => body().getByRole('dialog', { name: 'Menu' }), {
      timeout: OPEN_TIMEOUT
    })
    const tree = within(sheet)
    expect(tree.getByText('Developer').getAttribute('lang')).toBe('en')
    expect(tree.getByText('Brand').getAttribute('lang')).toBe('en')
    expect(tree.getByText('Contact').getAttribute('lang')).toBe('en')
  })

  it('mirrors the sheet on the menu button and names each navigation apart from the banner', async () => {
    const { getByRole, getByTestId } = nav()

    const opener = getByRole('button', { name: 'Open navigation' })
    expect(opener.getAttribute('aria-haspopup')).toBe('dialog')
    expect(opener.getAttribute('aria-expanded')).toBe('false')
    expect(getByTestId(TESTID).querySelector('nav')?.getAttribute('aria-label')).toBe('Main')

    await userEvent.click(opener)
    const sheet = await waitFor(() => body().getByRole('dialog', { name: 'Menu' }), {
      timeout: OPEN_TIMEOUT
    })

    await waitFor(() => expect(opener.getAttribute('aria-expanded')).toBe('true'))
    expect(sheet.querySelector('[aria-label="Main menu"]')).not.toBeNull()
    expect(sheet.querySelector('[aria-label="Azion"]')).toBeNull()
  })

  it('closes the sheet on Escape and restores focus to the menu button', async () => {
    const { getByRole } = nav()

    const opener = getByRole('button', { name: 'Open navigation' })
    await userEvent.click(opener)
    await waitFor(() => body().getByRole('dialog', { name: 'Menu' }), { timeout: OPEN_TIMEOUT })

    await userEvent.keyboard('{Escape}')

    await waitFor(() => expect(body().queryByRole('dialog', { name: 'Menu' })).toBeNull(), {
      timeout: OPEN_TIMEOUT
    })
    await waitFor(() => expect(document.activeElement).toBe(opener), { timeout: OPEN_TIMEOUT })
  })

  it('moves focus into the sheet and closes it from its close button', async () => {
    const { getByRole } = nav()

    const opener = getByRole('button', { name: 'Open navigation' })
    await userEvent.click(opener)
    const sheet = await waitFor(() => body().getByRole('dialog', { name: 'Menu' }), {
      timeout: OPEN_TIMEOUT
    })
    await waitFor(() => expect(sheet.contains(document.activeElement)).toBe(true), {
      timeout: OPEN_TIMEOUT
    })

    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }))

    await waitFor(() => expect(body().queryByRole('dialog', { name: 'Menu' })).toBeNull(), {
      timeout: OPEN_TIMEOUT
    })
    await waitFor(() => expect(document.activeElement).toBe(opener), { timeout: OPEN_TIMEOUT })
  })

  it('closes the sheet when the viewport reaches xl', async () => {
    await page.viewport(414, 896)
    const { getByRole } = nav()

    await userEvent.click(getByRole('button', { name: 'Open navigation' }))
    await waitFor(() => body().getByRole('dialog', { name: 'Menu' }), { timeout: OPEN_TIMEOUT })

    try {
      await page.viewport(1440, 900)
      await waitFor(() => expect(body().queryByRole('dialog', { name: 'Menu' })).toBeNull(), {
        timeout: OPEN_TIMEOUT
      })
    } finally {
      await page.viewport(414, 896)
    }
  })

  it('emits search from the search trigger, which carries the ⌘K / Ctrl K shortcut', async () => {
    const { getByRole, emitted } = nav()

    const trigger = getByRole('button', { name: 'Search' })
    expect(trigger).toHaveAttribute('aria-keyshortcuts', 'Meta+K Control+K')
    await userEvent.click(trigger)

    const events = emitted<[Event]>('search')
    expect(events).toHaveLength(1)
    expect(events[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('emits search on Ctrl K', async () => {
    const { emitted } = nav()

    await userEvent.keyboard('{Control>}k{/Control}')

    const events = emitted<[Event]>('search')
    expect(events).toHaveLength(1)
    expect(events[0]?.[0]).toBeInstanceOf(KeyboardEvent)
  })

  it('draws the login as an outline button, so sign-up is the one filled action in the bar', () => {
    const { getByTestId } = nav()

    const login = getByTestId(`${TESTID}__secondary-action`).querySelector('[data-testid="button"]')
    expect(login).toHaveAttribute('data-variant', 'outline')
  })

  it('lets the login button step out of the phone bar unless secondaryActionOnPhones is set', async () => {
    const { getByTestId, rerender } = nav()

    const slot = getByTestId(`${TESTID}__secondary-action`)
    expect(slot).not.toHaveAttribute('data-on-phones')
    expect(within(slot).getByRole('link', { name: 'Login' })).toBeInTheDocument()

    await rerender({ secondaryActionOnPhones: true })

    expect(getByTestId(`${TESTID}__secondary-action`)).toHaveAttribute('data-on-phones')
  })

  it('has no a11y violations in the bar without menu entries', async () => {
    const { container } = nav({ menus: [], links: [] })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with menu entries', async () => {
    const { container } = nav()

    await expectNoA11yViolations(container)
  })
})
