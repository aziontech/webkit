import userEvent from '@testing-library/user-event'
import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'

import PatternSourcesDefault from '../../../../examples/sources/default.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describePopoverPattern } from '../../../test/patterns'
import { UNSAFE_URLS } from '../../../test/unsafe-urls'
import SourcesMark from './parts/sources-mark.vue'
import Sources from './sources.vue'
import { sourceHue } from './types'

const items = [
  {
    title: 'Real-Time Purge',
    href: 'https://www.azion.com/en/documentation/',
    description: 'Removes cached objects from every data center.',
    site: 'Azion',
    publisher: 'Acme Inc.',
    publishedAt: '2026-03-02'
  },
  { title: 'Cache settings', href: '/cache' }
]

const list = (testId = 'sources') =>
  document.body.querySelector<HTMLElement>(`[data-testid="${testId}__list"]`)
const links = () =>
  Array.from(list()?.querySelectorAll<HTMLElement>('[data-testid="sources__item"]') ?? [])

describe('Sources', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(Sources, { props: { items } }).getByTestId('sources')).toBeTruthy()
    expect(
      render(Sources, { props: { items }, attrs: { 'data-testid': 'mine' } }).getByTestId('mine')
    ).toBeTruthy()
  })

  it('renders nothing without items', () => {
    expect(render(Sources).queryByTestId('sources')).toBeNull()
  })

  it('names the pill with the count and starts closed', () => {
    const { getByRole } = render(Sources, { props: { items } })
    const trigger = getByRole('button', { name: /2 sources/ })
    expect(trigger).toMatchTextContent('Sources')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(list()).toBeNull()
  })

  it('names the pill by its title when one is given', () => {
    const { getByRole } = render(Sources, { props: { items, title: 'References' } })
    expect(getByRole('button', { name: 'References' })).toBeTruthy()
  })

  it('stacks up to three marks of the cited sources and counts the rest', async () => {
    const { container, getAllByTestId, getByTestId, getByRole } = render(Sources, {
      props: {
        items: [
          { title: 'Searched only', href: 'https://www.npmjs.com/', cited: false },
          ...items,
          { title: 'CLI', href: 'https://github.com/aziontech/azion', icon: 'az az-github' },
          { title: 'Fourth', href: 'https://www.w3.org/' }
        ]
      }
    })
    const marks = getAllByTestId('sources__mark')
    expect(marks).toHaveLength(3)
    expect(marks[0]).toHaveAttribute('data-letter', 'A')
    expect(marks[1]).toHaveAttribute('data-letter', 'C')
    expect(marks[2]?.querySelector('i')).toHaveClass('az-github')
    expect(marks[0]?.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(getByTestId('sources__extra')).toHaveAttribute('data-extra', '+2')
    expect(getByTestId('sources__extra').textContent).toBe('')
    expect(getByTestId('sources__extra')).toHaveAttribute('dir', 'ltr')
    expect(getByRole('button', { name: '5 sources' })).toMatchTextContent('Sources')
    await expectNoA11yViolations(container)
  })

  it('shows no extra count for three sources or fewer', () => {
    const { queryByTestId } = render(Sources, { props: { items } })
    expect(queryByTestId('sources__extra')).toBeNull()
  })

  it('opens the list over the page without moving it, and Escape returns focus', async () => {
    const { getByTestId, emitted } = render(Sources, { props: { items } })
    const trigger = getByTestId('sources__trigger')
    const root = getByTestId('sources')
    const height = root.getBoundingClientRect().height
    await userEvent.click(trigger)
    expect(emitted('update:open')?.[0]).toEqual([true])
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await waitFor(() => expect(list()).toBeVisible())
    expect(root.getBoundingClientRect().height).toBe(height)
    expect(document.body.querySelector('[aria-modal="true"]')).toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() => expect(list()).toBeNull())
    expect(trigger).toHaveFocus()
  })

  it.each(['{Enter}', '{ }'])(
    'opens from the keyboard with %s and tabs through the links',
    async (key) => {
      const { getByTestId } = render(Sources, { props: { items } })
      getByTestId('sources__trigger').focus()
      await userEvent.keyboard(key)
      await waitFor(() => expect(links()).toHaveLength(2))
      await waitFor(() => expect(links()[0]).toHaveFocus())
      await userEvent.keyboard('{Tab}')
      expect(links()[1]).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      expect(getByTestId('sources__trigger')).toHaveFocus()
    }
  )

  it('lists each source as a link with its mark, title and one line under it', async () => {
    render(Sources, { props: { items, defaultOpen: true } })
    await waitFor(() => expect(links()).toHaveLength(2))
    const [first, second] = links() as [HTMLElement, HTMLElement]
    expect(first.tagName).toBe('A')
    expect(first.querySelector('[data-testid="sources-mark"]')).not.toBeNull()
    expect(first).toHaveAccessibleName(
      'Real-Time Purge (opens in a new tab) Removes cached objects from every data center.'
    )
    expect(first.querySelector('[data-testid="sources__item__line"]')).toHaveTextContent(
      'Removes cached objects from every data center.'
    )
    expect(first).toHaveAttribute('target', '_blank')
    expect(first).toHaveAttribute('rel', 'noopener noreferrer')
    expect(second).not.toHaveAttribute('target')
    expect(second.querySelector('[data-testid="sources__item__line"]')).toBeNull()
  })

  it('falls back to the site, publisher and date without a snippet', async () => {
    render(Sources, {
      props: { items: [{ ...items[0]!, description: '' }], defaultOpen: true }
    })
    await waitFor(() => expect(links()).toHaveLength(1))
    expect(links()[0]!.querySelector('[data-testid="sources__item__line"]')).toHaveTextContent(
      'Azion · Acme Inc. · Mar 2, 2026'
    )
  })

  it('fills the row on hover and never underlines the title', async () => {
    render(Sources, { props: { items, defaultOpen: true } })
    await waitFor(() => expect(links()).toHaveLength(2))
    const row = links()[0]!
    expect(row.className).toContain('data-[link]:hover:bg-(--bg-hover)')
    expect(row.className).toContain('bg-clip-padding')
    expect(list()!.innerHTML).not.toContain('hover:underline')
  })

  it('groups cited sources under Citations and the rest under More', async () => {
    render(Sources, {
      props: {
        items: [...items, { title: 'Searched', href: 'https://www.w3.org/', cited: false }],
        defaultOpen: true
      }
    })
    await waitFor(() => expect(list()).toBeVisible())
    const groups = list()!.querySelectorAll('[data-testid="sources__group"]')
    expect(groups).toHaveLength(2)
    expect(groups[0]).toHaveAccessibleName('Citations')
    expect(groups[0]!.querySelectorAll('a')).toHaveLength(2)
    expect(groups[1]).toHaveAccessibleName('More')
    expect(groups[1]).toMatchTextContent('Searched')
  })

  it('shows no group headings when every source is cited', async () => {
    render(Sources, { props: { items, defaultOpen: true } })
    await waitFor(() => expect(list()).toBeVisible())
    const group = list()!.querySelector('[data-testid="sources__group"]')
    expect(group).not.toHaveAttribute('aria-labelledby')
    expect(list()!.querySelector('[data-testid="sources__group-label"]')).toBeNull()
  })

  it.each(UNSAFE_URLS)('renders the title as plain text for the unsafe href %j', async (href) => {
    render(Sources, { props: { items: [{ title: 'Poisoned', href }], defaultOpen: true } })
    await waitFor(() => expect(list()).toBeVisible())
    expect(list()!.querySelector('a')).toBeNull()
    expect(list()).toHaveTextContent('Poisoned')
  })

  it('follows a bound v-model:open and does not open itself while controlled', async () => {
    const { getByTestId, emitted, rerender } = render(Sources, {
      props: { items, open: false, 'onUpdate:open': () => undefined }
    })
    const trigger = getByTestId('sources__trigger')
    await userEvent.click(trigger)
    expect(emitted('update:open')?.[0]).toEqual([true])
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await rerender({ items, open: true, 'onUpdate:open': () => undefined })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })

  it('has no axe violations, closed and open', async () => {
    const closed = render(Sources, { props: { items } })
    await expectNoA11yViolations(closed.container)
    closed.unmount()
    const { container } = render(Sources, { props: { items, defaultOpen: true } })
    await waitFor(() => expect(list()).toBeVisible())
    await expectNoA11yViolations(container)
  })

  describe('mark', () => {
    it('draws the favicon and falls back to the letter when it fails to load', async () => {
      const { getByTestId } = render(SourcesMark, {
        props: { item: { title: 'Broken', href: 'https://example.com/', image: '/missing.ico' } }
      })
      const mark = getByTestId('sources-mark')
      expect(mark).toHaveAttribute('data-type', 'image')
      expect(mark.querySelector('img')).toHaveAttribute('alt', '')
      await waitFor(() => expect(mark).toHaveAttribute('data-type', 'letter'))
      expect(mark).toHaveAttribute('data-letter', 'E')
      expect(mark.textContent).toBe('')
      expect(mark).toHaveAttribute('data-hue')
    })

    it('falls back to the letter when the favicon failed before hydration', async () => {
      const item = { title: 'Broken', href: 'https://example.com/', image: '/missing-ssr.ico' }
      const first = render(SourcesMark, { props: { item } })
      const markup = first.container.innerHTML
      first.unmount()
      const host = document.createElement('div')
      host.innerHTML = markup
      document.body.append(host)
      const img = host.querySelector('img')!
      await waitFor(() => expect(img.complete).toBe(true))
      const app = createSSRApp(SourcesMark, { item })
      app.mount(host)
      await waitFor(() =>
        expect(host.querySelector('[data-testid="sources-mark"]')).toHaveAttribute(
          'data-type',
          'letter'
        )
      )
      app.unmount()
      host.remove()
    })

    it('drops an unsafe favicon URL', () => {
      const { getByTestId } = render(SourcesMark, {
        props: { item: { title: 'Poisoned', image: 'javascript:alert(1)' } }
      })
      expect(getByTestId('sources-mark')).toHaveAttribute('data-type', 'letter')
    })

    it('gives sites their own colour, the same on every render', () => {
      const azion = { title: 'A', href: 'https://www.azion.com/' }
      const w3 = { title: 'W', href: 'https://www.w3.org/' }
      const npm = { title: 'N', href: 'https://www.npmjs.com/' }
      expect(sourceHue(azion)).toBe(sourceHue({ title: 'Other page', href: 'https://azion.com/x' }))
      expect(new Set([sourceHue(azion), sourceHue(w3), sourceHue(npm)]).size).toBe(3)
    })
  })
})

describePopoverPattern(PatternSourcesDefault, { trigger: '[data-testid="sources__trigger"]' })
