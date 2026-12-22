import '../../../test/reflow.css'

import { render, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import Default from '../../../../examples/page-header/default.vue'
import DetailPage from '../../../../examples/page-header/detail-page.vue'
import RichDescription from '../../../../examples/page-header/rich-description.vue'
import SettingsPage from '../../../../examples/page-header/settings-page.vue'
import Sizes from '../../../../examples/page-header/sizes.vue'
import WithInfo from '../../../../examples/page-header/with-info.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import PageHeader from './page-header.vue'

describe('PageHeader', () => {
  it('renders a header landmark with the title as the h1 and the default testid', () => {
    const { getByTestId, getByRole } = within(
      render(PageHeader, { props: { title: 'Resources' } }).container as HTMLElement
    )

    expect(getByTestId('page-header').tagName).toBe('HEADER')
    expect(getByRole('heading', { level: 1 }).textContent?.trim()).toBe('Resources')
  })

  it('draws an h2 with no tabindex under a page that owns its h1', () => {
    const { getByRole, queryByRole } = within(
      render(PageHeader, { props: { title: 'Settings', headingLevel: 2 } }).container as HTMLElement
    )
    const heading = getByRole('heading', { level: 2 })
    expect(heading.textContent?.trim()).toBe('Settings')
    expect(heading.hasAttribute('tabindex')).toBe(false)
    expect(heading.getAttribute('data-heading-level')).toBe('2')
    expect(queryByRole('heading', { level: 1 })).toBeNull()
  })

  it('honours a consumer data-testid across the subtree', () => {
    const { getByTestId } = within(
      render(PageHeader, {
        props: { title: 'Resources', description: 'All of them.' },
        attrs: { 'data-testid': 'resources-header' }
      }).container as HTMLElement
    )

    expect(getByTestId('resources-header__title').textContent?.trim()).toBe('Resources')
    expect(getByTestId('resources-header__description').textContent?.trim()).toBe('All of them.')
  })

  it.each(['small', 'medium', 'large'] as const)('mirrors size=%s onto data-size', (size) => {
    const { getByTestId } = within(
      render(PageHeader, { props: { title: 'Resources', size } }).container as HTMLElement
    )

    expect(getByTestId('page-header').getAttribute('data-size')).toBe(size)
    expect(getByTestId('page-header__title').getAttribute('data-size')).toBe(size)
  })

  it.each([
    [390, 16],
    [1280, 18]
  ])('draws the large title at least as big as the medium one at %spx', async (width, large) => {
    const before = [window.innerWidth, window.innerHeight] as const
    try {
      await page.viewport(width, 844)
      const sizes = within(render(Sizes).container as HTMLElement)
        .getAllByTestId('page-header__title')
        .map((title) => [title.dataset['size'], parseFloat(getComputedStyle(title).fontSize)])
      expect(Object.fromEntries(sizes)).toEqual({ large, medium: 16, small: 14 })
    } finally {
      await page.viewport(...before)
    }
  })

  it('titles a top-level page at 16px medium and a deeper page at 14px semibold (CT-1)', () => {
    const top = within(render(Default).container as HTMLElement).getByTestId('page-header__title')
    const nested = within(render(DetailPage).container as HTMLElement).getByTestId(
      'page-header__title'
    )

    expect(top.hasAttribute('data-nested')).toBe(false)
    expect(getComputedStyle(top).fontSize).toBe('16px')
    expect(getComputedStyle(top).fontWeight).toBe('500')
    expect(nested.hasAttribute('data-nested')).toBe(true)
    expect(getComputedStyle(nested).fontSize).toBe('14px')
    expect(getComputedStyle(nested).fontWeight).toBe('600')
  })

  it('defaults to the medium size', () => {
    const { getByTestId } = within(
      render(PageHeader, { props: { title: 'Resources' } }).container as HTMLElement
    )

    expect(getByTestId('page-header').getAttribute('data-size')).toBe('medium')
  })

  it('renders the description and actions regions only when given', () => {
    const bare = within(
      render(PageHeader, { props: { title: 'Resources' } }).container as HTMLElement
    )
    expect(bare.queryByTestId('page-header__description')).toBeNull()
    expect(bare.queryByTestId('page-header__actions')).toBeNull()

    const full = within(
      render(PageHeader, {
        props: { title: 'Resources' },
        slots: {
          description: 'Read the <a href="#docs">docs</a>.',
          actions: '<button type="button">Create Resource</button>'
        }
      }).container as HTMLElement
    )
    expect(full.getByTestId('page-header__description').querySelector('a')).toBeTruthy()
    expect(full.getByRole('button', { name: 'Create Resource' })).toBeTruthy()
  })

  it('sets titleId on the h1 so a landmark can reference it', () => {
    const { getByRole } = within(
      render(PageHeader, { props: { title: 'Profile', titleId: 'profile-title' } })
        .container as HTMLElement
    )

    expect(getByRole('heading', { level: 1 }).id).toBe('profile-title')
  })

  it('renders the title as an h2 with headingLevel 2, for a tab under the page h1', () => {
    const { getByTestId, queryByRole } = within(render(SettingsPage).container as HTMLElement)

    expect(getByTestId('page-header__title').tagName).toBe('H2')
    expect(queryByRole('heading', { level: 1 })).toBeNull()
    expect(getByTestId('page-header__title').getAttribute('data-size')).toBe('small')
  })

  it('takes programmatic focus on the h1 without a tab stop or a ring', () => {
    const { getByRole } = within(
      render(PageHeader, { props: { title: 'Resources' } }).container as HTMLElement
    )
    const heading = getByRole('heading', { level: 1 })
    expect(heading.tabIndex).toBe(-1)
    heading.focus()
    expect(document.activeElement).toBe(heading)
    expect(getComputedStyle(heading).outlineStyle).toBe('none')
  })

  it('renders the examples', () => {
    const def = within(render(Default).container as HTMLElement)
    expect(def.getAllByRole('link').length + def.getAllByRole('button').length).toBe(2)

    const sizes = within(render(Sizes).container as HTMLElement)
    expect(sizes.getAllByTestId('page-header').map((el) => el.dataset['size'])).toEqual([
      'large',
      'medium',
      'small'
    ])

    const rich = within(render(RichDescription).container as HTMLElement)
    expect(rich.getAllByRole('button')).toHaveLength(2)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(Default)
    await expectNoA11yViolations(container)
  })

  const boxOf = (width: number) => {
    const host = document.createElement('div')
    host.style.width = `${width}px`
    document.body.appendChild(host)
    return host
  }

  describe('in a narrow box', () => {
    const mountIn = (width: number) =>
      render(PageHeader, {
        props: { title: 'Resources' },
        slots: { actions: '<button type="button">Create</button>' },
        container: boxOf(width)
      })

    it('stretches each action to the full width of a narrow box', () => {
      const view = mountIn(320)
      const action = view.getByRole('button', { name: 'Create' })
      const header = view.getByTestId('page-header')

      expect(Math.round(action.getBoundingClientRect().width)).toBe(
        Math.round(header.getBoundingClientRect().width)
      )
    })

    it('keeps the actions at their own width beside the title in a wide box', () => {
      const view = mountIn(1024)
      const action = view.getByRole('button', { name: 'Create' })

      expect(action.getBoundingClientRect().width).toBeLessThan(200)
    })
  })

  describe('regions', () => {
    it('renders no region wrapper when no region slot is filled', () => {
      const { queryByTestId } = within(
        render(PageHeader, { props: { title: 'Resources' } }).container as HTMLElement
      )

      for (const part of ['breadcrumbs', 'icon', 'meta', 'tabs']) {
        expect(queryByTestId(`page-header__${part}`)).toBeNull()
      }
    })

    it('renders each filled region in reading order around the title', () => {
      const { getByTestId } = within(
        render(PageHeader, {
          props: { title: 'acme-store' },
          slots: {
            breadcrumbs: '<nav aria-label="Breadcrumb"><a href="/resources">Resources</a></nav>',
            icon: '<i class="az az-box"></i>',
            meta: '<span>Active</span>',
            actions: '<button type="button">Deploy</button>',
            tabs: '<div role="tablist"><button role="tab" aria-selected="true">Overview</button></div>'
          }
        }).container as HTMLElement
      )

      const order = ['breadcrumbs', 'icon', 'title', 'meta', 'actions', 'tabs'].map((part) =>
        getByTestId(`page-header__${part}`)
      )
      for (let index = 1; index < order.length; index += 1) {
        expect(
          order[index - 1].compareDocumentPosition(order[index]) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy()
      }
      expect(getByTestId('page-header__meta').textContent).toBe('Active')
    })

    it('renders the WithInfo example with the Info link right after the title, on its line', async () => {
      const { container } = render(WithInfo)
      const view = within(container as HTMLElement)
      const title = view.getByRole('heading', { level: 1 })
      const info = view.getByRole('button', { name: 'Info about workloads' })

      expect(view.getByTestId('page-header__meta')).toContainElement(info)
      expect(info.textContent?.trim()).toBe('Info')
      const titleBox = title.getBoundingClientRect()
      const infoBox = info.getBoundingClientRect()
      expect(infoBox.left).toBeGreaterThanOrEqual(titleBox.right)
      expect(infoBox.left - titleBox.right).toBeLessThanOrEqual(16)
      expect(infoBox.top).toBeLessThan(titleBox.bottom)
      expect(infoBox.bottom).toBeGreaterThan(titleBox.top)
      await expectNoA11yViolations(container)
    })

    it('hides the decorative icon from assistive technology', () => {
      const { getByTestId } = within(
        render(PageHeader, {
          props: { title: 'acme-store' },
          slots: { icon: '<i class="az az-box"></i>' }
        }).container as HTMLElement
      )

      expect(getByTestId('page-header__icon')).toHaveAttribute('aria-hidden', 'true')
    })

    it('renders the DetailPage example with its trail, tags and tabs and no a11y violations', async () => {
      const { container } = render(DetailPage)
      const view = within(container as HTMLElement)

      expect(view.getByRole('heading', { level: 1 }).textContent?.trim()).toBe('acme-store')
      expect(view.getByRole('link', { name: 'Resources' })).toHaveAttribute('href', '/resources')
      expect(view.getByTestId('page-header__meta').textContent).toContain('Active')
      expect(view.getAllByRole('tab')).toHaveLength(3)
      await expectNoA11yViolations(container)
    })
  })
})
