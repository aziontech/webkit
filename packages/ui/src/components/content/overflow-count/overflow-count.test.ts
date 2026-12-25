import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h } from 'vue'

import Default from '../../../../examples/overflow-count/default.vue'
import LongList from '../../../../examples/overflow-count/long-list.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import OverflowCount from './overflow-count.vue'

const byTestId = (id: string): HTMLElement | null =>
  document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`)
const allByTestId = (id: string): HTMLElement[] =>
  Array.from(document.body.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`))
const trigger = (): HTMLElement =>
  document.body.querySelector<HTMLElement>('[data-testid="overflow-count__trigger"]')!

const tags = Array.from({ length: 33 }, (_, index) => `tag-${index + 1}`)

afterEach(() => cleanup())

describe('OverflowCount', () => {
  it('renders nothing for an empty list', () => {
    render(OverflowCount, { props: { items: [] } })
    expect(byTestId('overflow-count')).toBeNull()
  })

  it('shows +N and names the trigger with the count and noun', () => {
    const view = render(Default)
    expect(view.getByText('+3')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Show all 3 domains' })).toBeTruthy()
  })

  it('opens a list of links that open in a new tab', async () => {
    const view = render(Default)
    await fireEvent.click(view.getByRole('button', { name: 'Show all 3 domains' }))
    await waitFor(() => expect(byTestId('overflow-count__summary')).not.toBeNull())
    expect(byTestId('overflow-count__summary')!.textContent).toContain('3 domains')
    const links = allByTestId('overflow-count__item').map((item) => item.querySelector('a')!)
    expect(links).toHaveLength(3)
    expect(links[0].getAttribute('target')).toBe('_blank')
    expect(links[0].getAttribute('rel')).toBe('noopener noreferrer')
    expect(links[0].textContent).toContain('(opens in a new tab)')
    expect(byTestId('overflow-count__search')).toBeNull()
  })

  it('does not bubble the trigger click to a clickable row', async () => {
    let rowClicks = 0
    const Host = defineComponent({
      render: () =>
        h('div', { onClick: () => (rowClicks += 1) }, [h(OverflowCount, { items: ['a', 'b'] })])
    })
    render(Host)
    await fireEvent.click(trigger().querySelector('button') ?? trigger())
    expect(rowClicks).toBe(0)
  })

  it('stops only the trigger click, not a click on the wrapper', async () => {
    let rowClicks = 0
    const Host = defineComponent({
      render: () =>
        h('div', { onClick: () => (rowClicks += 1) }, [h(OverflowCount, { items: ['a', 'b'] })])
    })
    render(Host)
    await fireEvent.click(byTestId('overflow-count')!)
    expect(rowClicks).toBe(1)
  })

  it('searches past 7 items, pages by 10 and quotes a query with no match', async () => {
    render(OverflowCount, { props: { items: tags, noun: { one: 'tag', other: 'tags' } } })
    await fireEvent.click(trigger().querySelector('button') ?? trigger())
    await waitFor(() => expect(byTestId('overflow-count__summary')).not.toBeNull())
    expect(byTestId('overflow-count__summary')!.textContent).toContain('10 of 33 tags')
    expect(allByTestId('overflow-count__item')).toHaveLength(10)

    const loadMore = byTestId('overflow-count__load-more')!
    expect(loadMore.textContent).toContain('Load 10 more')
    await fireEvent.click(loadMore)
    expect(allByTestId('overflow-count__item')).toHaveLength(20)
    await waitFor(() =>
      expect(document.querySelector('[data-azion-announcer]')?.textContent).toBe('20 of 33 tags')
    )

    const search = byTestId('overflow-count__search') as HTMLInputElement
    await userEvent.fill(search, 'tag-3')
    await waitFor(() => expect(allByTestId('overflow-count__item')).toHaveLength(5))
    expect(byTestId('overflow-count__summary')!.textContent).toContain('5 of 33 tags')
    expect(byTestId('overflow-count__load-more')).toBeNull()
    expect(document.querySelector('[data-azion-announcer]')?.textContent).toBe('5 of 33 tags')
    expect(
      document.body.querySelector('[data-testid="overflow-count__popover__panel"] [role="status"]')
    ).toBeNull()

    await userEvent.fill(search, 'nothing')
    await waitFor(() => expect(byTestId('overflow-count__no-match')).not.toBeNull())
    expect(byTestId('overflow-count__no-match')!.textContent).toContain('“nothing”')
  })

  it('renders an item whose href is not a safe web link as plain text', async () => {
    const items = [
      { label: 'shop.example.com:8443', href: 'shop.example.com:8443' },
      { label: 'script', href: 'javascript:alert(1)' }
    ]
    render(OverflowCount, { props: { items } })
    await fireEvent.click(trigger().querySelector('button') ?? trigger())
    await waitFor(() => expect(allByTestId('overflow-count__item')).toHaveLength(2))
    for (const item of allByTestId('overflow-count__item')) {
      expect(item.querySelector('a')).toBeNull()
      expect(item.textContent).not.toContain('opens in a new tab')
    }
  })

  it('gives the +N trigger a 44px hit area on a coarse pointer', () => {
    render(OverflowCount, { props: { items: tags } })
    const hit = byTestId('overflow-count__touch-target')!
    expect(trigger().contains(hit)).toBe(true)
    expect(hit.getAttribute('aria-hidden')).toBe('true')
    expect(hit.classList.contains('pointer-coarse:block')).toBe(true)
  })

  it('focuses the panel, not the search, when a touch opens it', async () => {
    render(OverflowCount, { props: { items: tags } })
    const control = trigger().querySelector('button') ?? trigger()
    control.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
    await fireEvent.click(control)
    await waitFor(() => expect(byTestId('overflow-count__search')).not.toBeNull())
    await waitFor(() =>
      expect(document.activeElement).toBe(byTestId('overflow-count__popover__panel'))
    )
  })

  it('keeps focus on the search when a mouse opens it', async () => {
    render(OverflowCount, { props: { items: tags } })
    const control = trigger().querySelector('button') ?? trigger()
    control.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }))
    await fireEvent.click(control)
    await waitFor(() =>
      expect(byTestId('overflow-count__search')?.contains(document.activeElement)).toBe(true)
    )
  })

  it('resets the query and paging when it closes', async () => {
    render(OverflowCount, { props: { items: tags } })
    const control = trigger().querySelector('button') ?? trigger()
    await fireEvent.click(control)
    await waitFor(() => expect(byTestId('overflow-count__load-more')).not.toBeNull())
    await fireEvent.click(byTestId('overflow-count__load-more')!)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(byTestId('overflow-count__summary')).toBeNull())
    await fireEvent.click(control)
    await waitFor(() => expect(allByTestId('overflow-count__item')).toHaveLength(10))
  })

  it.each<[string, (label: string) => string | { label: string; href: string }]>([
    ['the first new link', (label: string) => ({ label, href: `https://example.com/${label}` })],
    ['the panel for plain text', (label: string) => label]
  ])('moves focus to %s when the last Load more goes away', async (_, toItem) => {
    render(OverflowCount, { props: { items: tags.slice(0, 12).map(toItem) } })
    await fireEvent.click(trigger().querySelector('button') ?? trigger())
    await waitFor(() => expect(byTestId('overflow-count__load-more')).not.toBeNull())
    byTestId('overflow-count__load-more')!.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(byTestId('overflow-count__load-more')).toBeNull())
    const link = allByTestId('overflow-count__item')[10]!.querySelector('a')
    await waitFor(() =>
      expect(document.activeElement).toBe(link ?? byTestId('overflow-count__popover__panel'))
    )
  })

  it('keeps focus on Load more while more items remain', async () => {
    render(OverflowCount, { props: { items: tags } })
    await fireEvent.click(trigger().querySelector('button') ?? trigger())
    await waitFor(() => expect(byTestId('overflow-count__load-more')).not.toBeNull())
    byTestId('overflow-count__load-more')!.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(allByTestId('overflow-count__item')).toHaveLength(20))
    expect(document.activeElement).toBe(byTestId('overflow-count__load-more'))
  })

  it.each([
    ['en-US', '+1,234'],
    ['pt-BR', '+1.234']
  ])('groups the digits of the chip in %s', (locale, text) => {
    const items = Array.from({ length: 1234 }, (_, index) => `item-${index}`)
    const Host = defineComponent({
      render: () =>
        h(
          ConfigProvider,
          { locale, catalogs: LOCALES },
          { default: () => h(OverflowCount, { items }) }
        )
    })
    expect(render(Host).getByText(text)).toBeTruthy()
  })

  it('renders the item slot', async () => {
    const Host = defineComponent({
      render: () =>
        h(
          OverflowCount,
          { items: [{ label: 'Edge app' }] },
          { item: ({ item }: { item: { label: string } }) => h('strong', `#${item.label}`) }
        )
    })
    render(Host)
    await fireEvent.click(trigger().querySelector('button') ?? trigger())
    await waitFor(() => expect(document.body.textContent).toContain('#Edge app'))
  })

  it('reads the active locale', () => {
    const Host = defineComponent({
      render: () =>
        h(
          ConfigProvider,
          { locale: 'pt-BR', catalogs: LOCALES },
          { default: () => h(OverflowCount, { items: ['a', 'b'] }) }
        )
    })
    const view = render(Host)
    expect(view.getByRole('button', { name: 'Ver lista completa: 2 itens' })).toBeTruthy()
  })

  it('names the trigger without "all" when one item is hidden', () => {
    const view = render(OverflowCount, {
      props: { items: ['api.example.com'], noun: { one: 'address', other: 'addresses' } }
    })
    expect(view.getByRole('button', { name: 'Show 1 address' })).toBeTruthy()
    expect(view.queryByRole('button', { name: /Show all/ })).toBeNull()
  })

  it.each([
    ['pt-BR', 'Ver 1 item'],
    ['es', 'Ver 1 elemento']
  ])('names one hidden item in %s', (locale, name) => {
    const Host = defineComponent({
      render: () =>
        h(
          ConfigProvider,
          { locale, catalogs: LOCALES },
          { default: () => h(OverflowCount, { items: ['a'] }) }
        )
    })
    const view = render(Host)
    expect(view.getByRole('button', { name })).toBeTruthy()
  })

  it('keeps the chip under rtl', () => {
    const Host = defineComponent({
      render: () => h('div', { dir: 'rtl' }, [h(OverflowCount, { items: ['a', 'b'] })])
    })
    const view = render(Host)
    expect(view.getByText('+2')).toBeTruthy()
  })

  it('opens the LongList example with a search box and the first 10 of 33 tags', async () => {
    const view = render(LongList)
    expect(view.getByText('+33')).toBeTruthy()
    await fireEvent.click(trigger().querySelector('button') ?? trigger())
    await waitFor(() => expect(byTestId('overflow-count__summary')).not.toBeNull())
    expect(byTestId('overflow-count__search')).not.toBeNull()
    expect(byTestId('overflow-count__summary')!.textContent).toContain('10 of 33 tags')
    expect(allByTestId('overflow-count__item')).toHaveLength(10)
  })

  it('has no axe violations, closed and open', async () => {
    for (const example of [Default, LongList]) {
      const view = render(example)
      await expectNoA11yViolations(view.container)
      await fireEvent.click(trigger().querySelector('button') ?? trigger())
      await waitFor(() => expect(byTestId('overflow-count__summary')).not.toBeNull())
      await expectNoA11yViolations(
        byTestId('overflow-count__summary')!.closest<HTMLElement>('[role="dialog"]')!
      )
      view.unmount()
      cleanup()
    }
  })
})
