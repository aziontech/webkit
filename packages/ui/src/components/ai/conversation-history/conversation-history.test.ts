import userEvent from '@testing-library/user-event'
import {
  cleanup,
  fireEvent,
  render,
  type RenderResult,
  waitFor,
  within
} from '@testing-library/vue'
import axe from 'axe-core'
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { page, userEvent as pointer } from 'vitest/browser'
import { h, nextTick } from 'vue'

import Default from '../../../../examples/conversation-history/default.vue'
import EmptyExample from '../../../../examples/conversation-history/empty.vue'
import ErrorExample from '../../../../examples/conversation-history/error.vue'
import LoadingExample from '../../../../examples/conversation-history/loading.vue'
import Projects from '../../../../examples/conversation-history/projects.vue'
import RichRows from '../../../../examples/conversation-history/rich-rows.vue'
import StatusGroups from '../../../../examples/conversation-history/status-groups.vue'
import { announced, clearAnnouncer } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import ConversationHistory from './conversation-history.vue'

afterEach(() => {
  cleanup()
  clearAnnouncer()
})

const now = '2026-11-11T15:00:00'
const items = [
  { id: 'a', title: 'Older one', updatedAt: '2026-01-01T10:00:00' },
  { id: 'b', title: 'Earlier today', updatedAt: '2026-11-11T08:00:00' },
  { id: 'c', title: 'Later today', updatedAt: '2026-11-11T12:00:00' },
  { id: 'd', title: 'Late yesterday', updatedAt: '2026-11-10T23:30:00' },
  { id: 'e', title: 'Last week', updatedAt: '2026-11-06T10:00:00' },
  { id: 'f', title: 'Last month', updatedAt: '2026-10-20T10:00:00' }
]

describe('ConversationHistory', () => {
  it('groups by calendar day, newest first, inside a named nav', async () => {
    const view = render(ConversationHistory, { props: { items, now } })
    await nextTick()
    const nav = view.getByRole('navigation', { name: 'Conversation history' })
    const lists = within(nav).getAllByRole('list')
    expect(
      lists.map(
        (list) =>
          list.getAttribute('aria-labelledby') &&
          document.getElementById(list.getAttribute('aria-labelledby')!)!.textContent!.trim()
      )
    ).toEqual(['Today', 'Yesterday', 'Previous 7 days', 'Previous 30 days', 'Older'])
    expect(
      within(lists[0]!)
        .getAllByRole('button')
        .map((b) => b.textContent!.trim())
    ).toEqual(['Later today', 'Earlier today'])
    expect(within(lists[1]!).getByRole('button')).toMatchTextContent('Late yesterday')
  })

  it('marks the open conversation current and selects another', async () => {
    const view = render(ConversationHistory, { props: { items, now, modelValue: 'b' } })
    expect(view.getByRole('button', { name: 'Earlier today' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    await fireEvent.click(view.getByRole('button', { name: 'Last week' }))
    expect(view.emitted('update:modelValue')![0]).toEqual(['e'])
  })

  it('emits remove with the event and the id from a named Delete button', async () => {
    const view = render(ConversationHistory, { props: { items, now, removable: true } })
    await userEvent.click(view.getByRole('button', { name: 'Delete Last month' }))
    const [pointer, id] = view.emitted('remove')![0] as [Event, string]
    expect(pointer).toBeInstanceOf(MouseEvent)
    expect(id).toBe('f')
    view.getByRole('button', { name: 'Delete Last week' }).focus()
    await userEvent.keyboard('{Enter}')
    const [keyboard, next] = view.emitted('remove')![1] as [Event, string]
    expect(keyboard).toBeInstanceOf(Event)
    expect(next).toBe('e')
  })

  it('is busy in the Loading example', () => {
    const navigations = render(LoadingExample).getAllByRole('navigation')
    expect(navigations).toHaveLength(1)
    expect(navigations[0]).toHaveAttribute('aria-busy', 'true')
  })

  it('shows the empty note in the Empty example', async () => {
    const navigations = render(EmptyExample).getAllByRole('navigation')
    expect(navigations).toHaveLength(1)
    const empty = navigations[0]!
    expect(empty).not.toHaveAttribute('aria-busy')
    expect(empty).toHaveAccessibleName('Conversation history, empty')
    expect(await within(empty).findByText('No conversations yet')).toBeTruthy()
    expect(
      within(empty).getByText(
        'Your chats with the assistant appear here after you ask it something.'
      )
    ).toBeTruthy()
  })

  it('reads its strings from the locale catalog', async () => {
    const view = render(ConfigProvider, {
      props: { locale: 'pt-BR', catalogs: LOCALES },
      slots: { default: () => h(ConversationHistory, { items, now, removable: true }) }
    })
    await nextTick()
    expect(view.getByRole('navigation', { name: 'Histórico de conversas' })).toBeTruthy()
    expect(view.getByText('Ontem')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Excluir Older one' })).toBeTruthy()
  })

  it('isolates titles under rtl', () => {
    const host = document.createElement('div')
    host.dir = 'rtl'
    document.body.appendChild(host)
    const view = render(ConversationHistory, { props: { items, now }, container: host })
    expect(view.getByText('Older one').tagName).toBe('BDI')
    host.remove()
  })

  it('shows the full title in a tooltip only when the title is cut off', async () => {
    const style = document.createElement('style')
    style.textContent =
      'nav ul { padding: 0; } nav button { display: block; width: 100%; } bdi { display: block; overflow: hidden; white-space: nowrap; }'
    document.head.appendChild(style)
    const host = document.createElement('div')
    host.style.width = '160px'
    document.body.appendChild(host)
    const long = 'A conversation title far too long to fit the narrow panel'
    const view = render(ConversationHistory, {
      props: {
        items: [
          { id: 'a', title: 'Short', updatedAt: '2026-11-11T10:00:00', projectId: 'p1' },
          { id: 'b', title: long, updatedAt: '2026-11-11T09:00:00' }
        ],
        projects: [{ id: 'p1', title: 'Hi' }],
        openKeys: ['p1'],
        now
      },
      container: host
    })
    await nextTick()
    const tooltip = () => document.querySelector('[role="tooltip"]')
    const short = view.getByRole('button', { name: 'Short' })
    const cut = view.getByRole('button', { name: long })
    const folder = view.getByRole('button', { name: 'Hi' })
    for (const row of [short, folder]) {
      await pointer.hover(row)
      await new Promise((resolve) => setTimeout(resolve, 400))
      expect(tooltip()).toBeNull()
      await pointer.unhover(row)
    }
    await pointer.hover(cut)
    await waitFor(() => expect(tooltip()?.textContent?.trim()).toBe(long))
    for (const row of [short, cut, folder]) expect(row).not.toHaveAttribute('title')
    host.remove()
    style.remove()
  })

  it('names every icon-only control in a tooltip', async () => {
    const view = render(ConversationHistory, {
      props: { items, now, itemActions: ['pin', 'rename'] }
    })
    await page.getByRole('button', { name: 'Later today', exact: true }).hover()
    await waitFor(() =>
      expect(view.getByRole('button', { name: 'More actions for Later today' })).toBeEnabled()
    )
    await page.getByRole('button', { name: 'More actions for Later today' }).hover()
    await waitFor(() =>
      expect(document.querySelector('[role="tooltip"]')?.textContent?.trim()).toBe('More actions')
    )
    await page.getByRole('button', { name: 'Pin Later today' }).hover()
    await waitFor(() =>
      expect(document.querySelector('[role="tooltip"]')?.textContent?.trim()).toBe('Pin')
    )
  })

  it('lists the pull requests of a chat in a dialog from the count', async () => {
    const view = render(ConversationHistory, {
      props: {
        now,
        items: [
          {
            id: 'a',
            title: 'Fix checkout',
            updatedAt: '2026-11-11T10:00:00',
            branch: 'fix/checkout',
            pullRequests: [
              {
                title: 'Raise the timeout',
                repository: 'acme/site',
                number: 1184,
                state: 'merged',
                additions: 1800,
                deletions: 2
              },
              { title: 'Retry once', repository: 'acme/site', number: 1187 }
            ]
          }
        ]
      }
    })
    expect(view.getByTestId('conversation-history__item__branch')).toBeTruthy()
    expect(view.getByText('fix/checkout').tagName).toBe('BDI')
    const user = userEvent.setup()
    const trigger = await view.findByRole('button', { name: '2 pull requests in Fix checkout' })
    await user.click(trigger)
    const list = await waitFor(() => {
      const dialog = document.querySelector('[role="dialog"]')
      expect(dialog).not.toBeNull()
      return dialog as HTMLElement
    })
    expect(list.getAttribute('aria-label')).toBe('Pull requests of Fix checkout')
    const rows = within(list).getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(within(rows[0]!).getByText('Merged')).toBeTruthy()
    expect(within(rows[0]!).getByText('acme/site #1184')).toBeTruthy()
    expect(within(rows[0]!).getByText('1,800 lines added, 2 lines removed')).toBeTruthy()
    expect(rows[0]!.querySelector('[data-testid$="__diff"]')?.getAttribute('dir')).toBe('ltr')
    expect(within(rows[0]!).getByText('+1,800')).toBeTruthy()
    expect(rows[0]!.querySelector('[data-pr-state]')).toHaveAttribute('data-pr-state', 'merged')
    expect(rows[1]!.querySelector('[data-pr-state]')).toHaveAttribute('data-pr-state', 'open')
    expect(within(rows[1]!).getByText('Open')).toBeTruthy()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull())
    expect(document.activeElement).toBe(trigger)
  })

  it('asks before it removes a row in the example and has no axe violations', async () => {
    await page.viewport(1280, 800)
    const view = render(Default)
    await expectNoA11yViolations(view.container)
    await userEvent.click(view.getByRole('button', { name: 'Delete Object Storage pricing' }))
    const dialog = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
      expect(found).toBeTruthy()
      return found!
    })
    expect(view.queryByText('Object Storage pricing')).not.toBeNull()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete conversation' }))
    await waitFor(() => expect(view.queryByText('Object Storage pricing')).toBeNull())
    await waitFor(() =>
      expect(document.activeElement?.textContent?.trim()).toBe(
        'Migrate DNS records from another provider'
      )
    )
    for (const example of [LoadingExample, EmptyExample]) {
      const state = render(example)
      await expectNoA11yViolations(state.container)
      state.unmount()
    }
    await page.viewport(414, 896)
  })

  it('opens from a drawer on a phone and closes it once a conversation is chosen', async () => {
    await page.viewport(390, 844)
    const view = render(Default)
    const menu = await view.findByRole('button', { name: 'Open conversation history' })
    expect(view.queryByRole('navigation', { name: 'Conversation history' })).toBeNull()
    await userEvent.click(menu)
    const drawer = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="dialog"]')
      expect(found).toBeTruthy()
      return found!
    })
    const nav = within(drawer).getByRole('navigation', { name: 'Conversation history' })
    await userEvent.click(within(nav).getByRole('button', { name: 'Object Storage pricing' }))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull())
    expect(view.getByText('Object Storage pricing')).toBeInTheDocument()
    await page.viewport(414, 896)
  })

  it('offers New chat first and emits create with the click', async () => {
    const calls: MouseEvent[] = []
    const view = render(ConversationHistory, {
      props: { items, now, creatable: true, onCreate: (event: MouseEvent) => calls.push(event) }
    })
    const buttons = within(view.getByRole('navigation')).getAllByRole('button')
    expect(buttons[0]).toHaveAccessibleName('New chat')
    await userEvent.click(buttons[0]!)
    expect(calls).toHaveLength(1)
    expect(calls[0]).toBeInstanceOf(MouseEvent)
  })

  it('renders neither New chat nor search unless asked', () => {
    const view = render(ConversationHistory, { props: { items, now } })
    expect(view.queryByRole('button', { name: 'New chat' })).toBeNull()
    expect(view.queryByRole('searchbox', { name: 'Search conversations' })).toBeNull()
  })

  it('filters titles case-insensitively and says when nothing matches', async () => {
    const view = render(ConversationHistory, { props: { items, now, searchable: true } })
    const search = view.getByRole('searchbox', { name: 'Search conversations' })
    await userEvent.type(search, 'TODAY')
    const rows = view.getAllByTestId('conversation-history__item')
    expect(rows.map((row) => row.textContent?.trim())).toEqual(['Later today', 'Earlier today'])
    expect(announced()).toBe('2 results')
    expect(view.queryByText('Older one')).toBeNull()
    await userEvent.clear(search)
    await userEvent.type(search, 'zzz')
    const noMatch = await view.findByTestId('conversation-history__state__no-match')
    await waitFor(() => expect(noMatch).toMatchTextContent('No conversations match “zzz”.'))
    expect(announced()).toMatch(/^No conversations match “z+”\.$/)
    expect(noMatch).not.toHaveAttribute('role')
    expect(noMatch.querySelector('[data-testid="empty-state__icon"]')).toBeNull()
    expect(view.queryByRole('alert')).toBeNull()
    expect(view.queryAllByTestId('conversation-history__item')).toHaveLength(0)
    await userEvent.clear(search)
    expect(view.getAllByTestId('conversation-history__item')).toHaveLength(items.length)
  })

  it('speaks loading through the page announcer, then the count when the rows arrive', async () => {
    const view = render(ConversationHistory, { props: { items: [], now, loading: true } })
    expect(announced()).toBe('Loading')
    await view.rerender({ items, now, loading: false })
    expect(announced()).toBe('6 results')
    await view.rerender({ items, now, loading: true })
    expect(announced()).toBe('Loading')
    await view.rerender({ items: [], now, loading: false })
    expect(announced()).toBe('No conversations yet')
  })

  it('shows a failed load as a danger state with Try again, apart from the empty and no-match states', async () => {
    const view = render(ConversationHistory, {
      props: { items, now, loading: true }
    })
    await view.rerender({ items, now, loading: false, error: 'The service did not answer.' })
    expect(announced()).toBe('The service did not answer.')
    expect(view.queryByRole('alert')).toBeNull()
    const alert = await view.findByTestId('conversation-history__state__error')
    await waitFor(() => expect(alert).toMatchTextContent('Could not load the conversations'))
    expect(alert).toMatchTextContent('The service did not answer.')
    expect(view.queryAllByTestId('conversation-history__item')).toHaveLength(0)
    expect(view.queryByTestId('conversation-history__state__empty')).toBeNull()
    expect(view.getByRole('button', { name: 'Try again' })).toBeTruthy()
    view.unmount()
    const calls: unknown[] = []
    const listened = render(ConversationHistory, {
      props: { error: 'Timeout', onRetry: (event: MouseEvent) => calls.push(event) }
    })
    await userEvent.click(await listened.findByRole('button', { name: 'Try again' }))
    expect(calls).toHaveLength(1)
    expect(calls[0]).toBeInstanceOf(MouseEvent)
  })

  it('renders the error example and retries into the loading state', async () => {
    const view = render(ErrorExample)
    const retry = await view.findByRole('button', { name: 'Try again' })
    await expectNoA11yViolations(view.container)
    await userEvent.click(retry)
    expect(view.queryByTestId('conversation-history__state__error')).toBeNull()
    expect(view.getByTestId('conversation-history__state__loading')).toBeTruthy()
    expect(announced()).toBe('Loading')
  })

  it('moves focus to the next row after a delete', async () => {
    const view: RenderResult = render(ConversationHistory, {
      props: {
        items,
        now,
        removable: true,
        onRemove: (_event: MouseEvent | KeyboardEvent, id: string): Promise<void> =>
          view.rerender({ items: items.filter((item) => item.id !== id), now, removable: true })
      }
    })
    await nextTick()
    const remove = view.getByRole('button', { name: 'Delete Later today' })
    remove.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(document.activeElement?.textContent?.trim()).toBe('Earlier today'))
  })

  describe('reference time from ConfigProvider', () => {
    const groupNames = (view: ReturnType<typeof render>) =>
      within(view.getByRole('navigation', { name: 'Conversation history' }))
        .getAllByRole('list')
        .map((list) =>
          document.getElementById(list.getAttribute('aria-labelledby')!)!.textContent!.trim()
        )

    it('groups against the provider now when the now prop is unset', async () => {
      const view = render(ConfigProvider, {
        props: { catalogs: LOCALES, now },
        slots: { default: () => h(ConversationHistory, { items }) }
      })
      await nextTick()
      expect(groupNames(view)).toEqual([
        'Today',
        'Yesterday',
        'Previous 7 days',
        'Previous 30 days',
        'Older'
      ])
    })

    it('lets the now prop override the provider', async () => {
      const view = render(ConfigProvider, {
        props: { catalogs: LOCALES, now: '2027-06-01T12:00:00' },
        slots: { default: () => h(ConversationHistory, { items, now }) }
      })
      await nextTick()
      expect(groupNames(view)[0]).toBe('Today')
    })
  })

  it('keeps ages and date groups current without a fixed now', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    onTestFinished(() => void vi.useRealTimers())
    vi.setSystemTime(new Date('2026-11-11T22:30:00'))
    const view = render(ConversationHistory, {
      props: {
        items: [{ id: 'a', title: 'Purge one URL', updatedAt: '2026-11-11T22:30:00' }],
        showTime: true
      }
    })
    await nextTick()
    const row = () => view.getByTestId('conversation-history__item')
    expect(row()).toMatchTextContent('now')
    expect(view.getByText('Today')).toBeInTheDocument()
    vi.advanceTimersByTime(10 * 60_000)
    await nextTick()
    expect(row()).toMatchTextContent('10m')
    expect(view.getByText('Today')).toBeInTheDocument()
    vi.advanceTimersByTime(110 * 60_000)
    await nextTick()
    expect(row()).toMatchTextContent('2h')
    expect(view.getByText('Yesterday')).toBeInTheDocument()
    expect(view.queryByText('Today')).toBeNull()
  })

  describe('naming and test ids', () => {
    it('takes its accessible name from ariaLabel, not from the removed label', () => {
      const named = render(ConversationHistory, { props: { items, now, ariaLabel: 'Chats' } })
      expect(named.getByRole('navigation', { name: 'Chats' })).toBeInTheDocument()
      named.unmount()
      const legacy = render(ConversationHistory, {
        props: { items, now, label: 'Old chats' } as never
      })
      expect(legacy.queryByRole('navigation', { name: 'Old chats' })).toBeNull()
    })

    it('lets a consumer data-testid win over the fallback', () => {
      const { getByTestId, queryByTestId } = render(ConversationHistory, {
        props: { items, now },
        attrs: { 'data-testid': 'chats' }
      })
      expect(getByTestId('chats')).toBeInTheDocument()
      expect(queryByTestId('conversation-history')).toBeNull()
    })

    it('keeps every conversation of a large history, newest first in each group', () => {
      const many = Array.from({ length: 300 }, (_, i) => ({
        id: `c${i}`,
        title: `Chat ${i}`,
        updatedAt: new Date(Date.parse('2026-11-11T14:00:00') - i * 60_000).toISOString()
      }))
      const { getAllByTestId } = render(ConversationHistory, { props: { items: many, now } })
      const rows = getAllByTestId('conversation-history__item')
      expect(rows).toHaveLength(300)
      expect(rows[0]!.textContent).toContain('Chat 0')
      expect(rows[299]!.textContent).toContain('Chat 299')
    })

    it('mounts a long group in chunks instead of every row at once', async () => {
      const base = Date.parse('2026-11-11T14:00:00')
      const items = Array.from({ length: 1000 }, (_, i) => ({
        id: `c${i}`,
        title: `Conversation ${i}`,
        updatedAt: base - 40 * 86_400_000 - i * 60_000
      }))
      const { getAllByTestId, container } = render(ConversationHistory, {
        props: { items, now: '2026-11-11T15:00:00' }
      })
      expect(getAllByTestId('conversation-history__item').length).toBeLessThan(1000)
      expect(getAllByTestId('conversation-history__item')[0]).toMatchTextContent('Conversation 0')
      expect(container.querySelector('[data-chunk][aria-hidden="true"]')).not.toBeNull()
      const placeholder = container.querySelector<HTMLElement>('[data-chunk][aria-hidden="true"]')!
      expect(placeholder.style.height).toBe(`${100 * 44}px`)
    })
  })
  describe('projects', () => {
    const projects = [
      { id: 'p1', title: 'storefront' },
      { id: 'p2', title: 'Acme docs' },
      { id: 'p3', title: 'Billing' }
    ]
    const filed = [
      ...items,
      {
        id: 'g',
        title: 'Storefront 502 errors',
        updatedAt: '2026-11-11T13:00:00',
        projectId: 'p1'
      },
      { id: 'h', title: 'Storefront cache', updatedAt: '2026-11-08T10:00:00', projectId: 'p1' },
      { id: 'i', title: 'Docs redirects', updatedAt: '2026-11-11T14:00:00', projectId: 'p2' },
      { id: 'j', title: 'Orphan chat', updatedAt: '2026-11-11T11:00:00', projectId: 'gone' }
    ]
    const projectNames = (view: ReturnType<typeof render>) =>
      view.getAllByTestId('conversation-history__project').map((b) => b.textContent!.trim())

    it('lists projects above Recents and keeps project chats out of the date groups', async () => {
      const view = render(ConversationHistory, {
        props: { items: filed, projects, now, openKeys: ['p1', 'p3'] }
      })
      await nextTick()
      const header = view.getByRole('button', { name: 'Projects' })
      expect(header).toHaveAttribute('aria-expanded', 'true')
      const list = view.getByRole('list', { name: 'Projects' })
      expect(document.getElementById(header.getAttribute('aria-controls')!)).toContainElement(list)
      const storefront = view.getByRole('button', { name: 'storefront' })
      expect(storefront).toHaveAttribute('aria-expanded', 'true')
      const chats = view.getByRole('list', { name: 'storefront' })
      expect(
        within(chats)
          .getAllByRole('button')
          .map((b) => b.textContent!.trim())
      ).toEqual(['Storefront 502 errors', 'Storefront cache'])
      expect(view.getByRole('button', { name: 'Acme docs' })).toHaveAttribute(
        'aria-expanded',
        'false'
      )
      expect(view.queryByText('Docs redirects')).toBeNull()
      expect(view.getByTestId('conversation-history__recents')).toMatchTextContent('Recents')
      const today = view.getByRole('list', { name: 'Today' })
      const titles = within(today)
        .getAllByRole('button')
        .map((b) => b.textContent!.trim())
      expect(titles).toEqual(['Later today', 'Orphan chat', 'Earlier today'])
      expect(
        within(view.getByRole('list', { name: 'Billing' })).getByRole('listitem')
      ).toMatchTextContent('No chats in this project yet.')
    })

    it('expands and collapses projects and the section through their models', async () => {
      const view = render(ConversationHistory, { props: { items: filed, projects, now } })
      await userEvent.click(view.getByRole('button', { name: 'Acme docs' }))
      expect(view.emitted('update:openKeys')![0]).toEqual([['p2']])
      expect(view.getByText('Docs redirects')).toBeTruthy()
      await userEvent.click(view.getByRole('button', { name: 'Docs redirects' }))
      expect(view.emitted('update:modelValue')![0]).toEqual(['i'])
      await userEvent.click(view.getByRole('button', { name: 'Acme docs' }))
      expect(view.emitted('update:openKeys')![1]).toEqual([[]])
      expect(view.queryByText('Docs redirects')).toBeNull()
      await userEvent.click(view.getByRole('button', { name: 'Projects' }))
      expect(view.emitted('update:projectsOpen')![0]).toEqual([false])
      expect(view.getByRole('button', { name: 'Projects' })).toHaveAttribute(
        'aria-expanded',
        'false'
      )
      expect(view.queryByRole('button', { name: 'storefront' })).toBeNull()
    })

    it('sorts projects by recent activity or by name from the Organize menu', async () => {
      const view = render(ConversationHistory, { props: { items: filed, projects, now } })
      expect(projectNames(view)).toEqual(['Acme docs', 'storefront', 'Billing'])
      const organize = await waitFor(() => {
        const found = view.getByRole('button', { name: 'Organize projects' })
        expect(found).toHaveAttribute('aria-haspopup', 'menu')
        return found
      })
      await userEvent.click(organize)
      const name = await waitFor(() => {
        const found = document.querySelector<HTMLElement>(
          '[role="menuitemradio"][aria-checked="false"]'
        )
        expect(found).toBeTruthy()
        return found!
      })
      expect(
        document.querySelector('[role="menuitemradio"][aria-checked="true"]')
      ).toMatchTextContent('Recent activity')
      expect(name).toMatchTextContent('Name')
      await userEvent.click(name)
      expect(view.emitted('update:projectSort')![0]).toEqual(['name'])
      await view.rerender({ items: filed, projects, now, projectSort: 'name' })
      expect(projectNames(view)).toEqual(['Acme docs', 'Billing', 'storefront'])
    })

    it('emits project-create with the click and shows the section with no projects yet', async () => {
      const calls: MouseEvent[] = []
      const view = render(ConversationHistory, {
        props: {
          items,
          now,
          projectCreatable: true,
          'onProject-create': (event: MouseEvent) => calls.push(event)
        }
      })
      expect(view.getByRole('button', { name: 'Projects' })).toBeTruthy()
      expect(view.queryByRole('button', { name: 'Organize projects' })).toBeNull()
      await userEvent.click(view.getByRole('button', { name: 'New project' }))
      expect(calls).toHaveLength(1)
      expect(calls[0]).toBeInstanceOf(MouseEvent)
    })

    it('searches across projects and Recents without changing the models', async () => {
      const view = render(ConversationHistory, {
        props: { items: filed, projects, now, searchable: true, projectsOpen: false }
      })
      await userEvent.type(view.getByRole('searchbox'), 'storefront')
      expect(projectNames(view)).toEqual(['storefront'])
      expect(view.getByRole('button', { name: 'storefront' })).toHaveAttribute(
        'aria-expanded',
        'true'
      )
      expect(
        view.getAllByTestId('conversation-history__item').map((row) => row.textContent?.trim())
      ).toEqual(['Storefront 502 errors', 'Storefront cache'])
      expect(view.queryByTestId('conversation-history__recents')).toBeNull()
      await userEvent.clear(view.getByRole('searchbox'))
      await userEvent.type(view.getByRole('searchbox'), 'today')
      expect(view.queryByRole('button', { name: 'Projects' })).toBeNull()
      expect(view.getAllByTestId('conversation-history__item')).toHaveLength(2)
      expect(view.emitted('update:openKeys')).toBeUndefined()
      expect(view.emitted('update:projectsOpen')).toBeUndefined()
    })

    it('keeps the models when a header is pressed during a search', async () => {
      const view = render(ConversationHistory, {
        props: { items: filed, projects, now, searchable: true, openKeys: [] }
      })
      await userEvent.type(view.getByRole('searchbox'), 'o')
      for (const name of ['storefront', 'Projects', 'Recents'])
        await userEvent.click(view.getByRole('button', { name }))
      for (const model of ['openKeys', 'projectsOpen', 'openSectionKeys'])
        expect(view.emitted(`update:${model}`)).toBeUndefined()
      await userEvent.clear(view.getByRole('searchbox'))
      expect(view.getByRole('button', { name: 'storefront' })).toHaveAttribute(
        'aria-expanded',
        'false'
      )
      for (const name of ['Projects', 'Recents'])
        expect(view.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'true')
    })

    it('renders no project parts without projects', () => {
      const view = render(ConversationHistory, { props: { items: filed, now } })
      expect(view.queryByRole('button', { name: 'Projects' })).toBeNull()
      expect(view.queryByTestId('conversation-history__recents')).toBeNull()
      expect(view.getAllByTestId('conversation-history__item')).toHaveLength(filed.length)
    })

    it('reads the project strings from the locale catalog', () => {
      const view = render(ConfigProvider, {
        props: { locale: 'pt-BR', catalogs: LOCALES },
        slots: {
          default: () =>
            h(ConversationHistory, { items: filed, projects, now, projectCreatable: true })
        }
      })
      expect(view.getByRole('button', { name: 'Projetos' })).toBeTruthy()
      expect(view.getByRole('button', { name: 'Novo projeto' })).toBeTruthy()
      expect(view.getByRole('button', { name: 'Organizar projetos' })).toBeTruthy()
      expect(view.getByText('Recentes')).toBeTruthy()
    })

    it('renders the Projects example with no axe violations', async () => {
      const view = render(Projects)
      expect(view.getByRole('button', { name: 'storefront' })).toHaveAttribute(
        'aria-expanded',
        'true'
      )
      await expectNoA11yViolations(view.container)
    })
  })

  describe('row actions, sections and rich rows', () => {
    const projects = [
      { id: 'p1', title: 'storefront' },
      { id: 'p2', title: 'Acme docs' }
    ]
    const chats = [
      { id: 'a', title: 'Alpha', updatedAt: '2026-11-11T14:00:00', projectId: 'p1' },
      { id: 'b', title: 'Bravo', updatedAt: '2026-11-11T13:00:00', pinned: true },
      { id: 'c', title: 'Charlie', updatedAt: '2026-11-11T12:00:00' },
      { id: 'd', title: 'Delta', updatedAt: '2026-11-10T12:00:00', archived: true }
    ]
    const actions = ['pin', 'rename', 'share', 'lock', 'move', 'archive'] as const

    const openMenu = async (view: ReturnType<typeof render>, name: string) => {
      const more = await waitFor(() => {
        const found = view.getByRole('button', { name })
        expect(found).toHaveAttribute('aria-haspopup', 'menu')
        return found
      })
      await userEvent.click(more)
      return waitFor(() => {
        const menu = document.querySelector<HTMLElement>('[role="menu"]')
        expect(menu?.querySelectorAll('[role="menuitem"]').length).toBeGreaterThan(0)
        return menu!
      })
    }

    it('keeps today’s rows when no new field or prop is given', () => {
      const view = render(ConversationHistory, { props: { items, now, removable: true } })
      expect(view.queryByRole('button', { name: /^More actions/ })).toBeNull()
      expect(view.queryByRole('button', { name: /^Pin / })).toBeNull()
      expect(view.queryByText('Pinned')).toBeNull()
      expect(view.getAllByRole('button', { name: /^Delete / })).toHaveLength(items.length)
      expect(view.getByRole('button', { name: 'Later today' })).not.toHaveAttribute(
        'aria-describedby'
      )
    })

    it('puts pinned chats in a Pinned group on top and hides archived ones by date', async () => {
      const view = render(ConversationHistory, { props: { items: chats, now } })
      await nextTick()
      const pinned = view.getByRole('list', { name: 'Pinned' })
      expect(within(pinned).getByRole('button')).toMatchTextContent('Bravo')
      expect(within(view.getByRole('list', { name: 'Today' })).getAllByRole('button')).toHaveLength(
        2
      )
      expect(view.queryByText('Delta')).toBeNull()
    })

    it('shows the empty state by date, and Settled by status, when every chat is archived', async () => {
      const archived = chats.map((chat) => ({ ...chat, archived: true }))
      const view = render(ConversationHistory, { props: { items: archived, now } })
      expect(await view.findByText('No conversations yet')).toBeInTheDocument()
      await view.rerender({ items: archived, now, groupBy: 'status', openSectionKeys: ['settled'] })
      expect(view.queryByText('No conversations yet')).toBeNull()
      expect(view.getByRole('button', { name: /^Delta/ })).toBeInTheDocument()
    })

    it('emits every chat action from the More menu with the event and the item', async () => {
      const calls: [string, unknown[]][] = []
      const record =
        (name: string) =>
        (...args: unknown[]) =>
          calls.push([name, args])
      const view = render(ConversationHistory, {
        props: {
          items: chats,
          projects,
          now,
          removable: true,
          itemActions: [...actions],
          'onItem-pin': record('pin'),
          'onItem-share': record('share'),
          'onItem-lock': record('lock'),
          'onItem-archive': record('archive'),
          onRemove: record('remove')
        }
      })
      for (const [label, name] of [
        ['Pin', 'pin'],
        ['Share', 'share'],
        ['Lock', 'lock'],
        ['Archive', 'archive'],
        ['Delete', 'remove']
      ] as const) {
        const menu = await openMenu(view, 'More actions for Charlie')
        await userEvent.click(within(menu).getByRole('menuitem', { name: new RegExp(`^${label}`) }))
        const [event, subject] = calls.at(-1)![1] as [Event, unknown]
        expect(calls.at(-1)![0]).toBe(name)
        expect(event).toBeInstanceOf(Event)
        expect(name === 'remove' ? subject : (subject as { id: string }).id).toBe('c')
      }
      const menu = await openMenu(view, 'More actions for Bravo')
      expect(within(menu).getByRole('menuitem', { name: /^Unpin/ })).toBeTruthy()
      expect(within(menu).getByRole('menuitem', { name: /^Unpin/ })).toMatchTextContent('P')
      await userEvent.keyboard('{Escape}')
    })

    it('runs a shortcut hint only while its menu is open', async () => {
      const pins: string[] = []
      const view = render(ConversationHistory, {
        props: {
          items: chats,
          now,
          itemActions: ['pin', 'archive'],
          'onItem-pin': (_event: Event, item: { id: string }) => pins.push(item.id)
        }
      })
      await userEvent.keyboard('p')
      expect(pins).toEqual([])
      await openMenu(view, 'More actions for Charlie')
      await userEvent.keyboard('p')
      expect(pins).toEqual(['c'])
    })

    it('pins from the hover button', async () => {
      const view = render(ConversationHistory, {
        props: { items: chats, now, itemActions: ['pin'] }
      })
      await userEvent.click(view.getByRole('button', { name: 'Unpin Bravo' }))
      await userEvent.click(view.getByRole('button', { name: 'Pin Charlie' }))
      const emitted = view.emitted('item-pin') as [Event, { id: string }][]
      expect(emitted.map(([, item]) => item.id)).toEqual(['b', 'c'])
    })

    it('keeps focus on a chat that a menu action moves to another group', async () => {
      const view = render(ConversationHistory, {
        props: { items: chats, now, itemActions: ['pin'] }
      })
      const menu = await openMenu(view, 'More actions for Charlie')
      await userEvent.click(within(menu).getByRole('menuitem', { name: /^Pin/ }))
      await view.rerender({
        items: chats.map((chat) => (chat.id === 'c' ? { ...chat, pinned: true } : chat))
      })
      await waitFor(() => {
        const active = document.activeElement as HTMLElement | null
        expect(active?.getAttribute('data-slot')).toBe('conversation-history-item')
        expect(active?.dataset['key']).toBe('c')
      })
    })

    it('moves a chat to another project from the sub-menu', async () => {
      const view = render(ConversationHistory, {
        props: { items: chats, projects, now, openKeys: ['p1'], itemActions: ['move'] }
      })
      const menu = await openMenu(view, 'More actions for Alpha')
      await userEvent.click(within(menu).getByRole('menuitem', { name: 'Move to project' }))
      const sub = await waitFor(() => {
        const panels = document.querySelectorAll<HTMLElement>('[role="menu"]')
        expect(panels.length).toBe(2)
        return panels[1]!
      })
      const options = within(sub).getAllByRole('menuitem')
      expect(options.map((option) => option.textContent?.trim())).toEqual(['Acme docs'])
      await userEvent.click(options[0]!)
      const [[event, payload]] = view.emitted('item-move') as [
        Event,
        { item: { id: string }; project: { id: string } }
      ][]
      expect(event).toBeInstanceOf(Event)
      expect(payload.item.id).toBe('a')
      expect(payload.project.id).toBe('p2')
    })

    it('renames inline: Enter saves, Escape cancels, focus returns to the row', async () => {
      const view = render(ConversationHistory, {
        props: { items: chats, now, itemActions: ['rename'] }
      })
      let menu = await openMenu(view, 'More actions for Charlie')
      await userEvent.click(within(menu).getByRole('menuitem', { name: /^Rename/ }))
      const field = await waitFor(() => {
        const found = view.getByRole('textbox', { name: 'Rename Charlie' })
        expect(document.activeElement).toBe(found)
        return found
      })
      await userEvent.clear(field)
      await userEvent.type(field, '  Charlie two {Enter}')
      const [[event, payload]] = view.emitted('item-rename') as [
        Event,
        { item: { id: string }; title: string }
      ][]
      expect(event).toBeInstanceOf(KeyboardEvent)
      expect(payload).toEqual({ item: expect.objectContaining({ id: 'c' }), title: 'Charlie two' })
      await waitFor(() => expect(document.activeElement).toHaveAccessibleName('Charlie'))
      menu = await openMenu(view, 'More actions for Charlie')
      await userEvent.click(within(menu).getByRole('menuitem', { name: /^Rename/ }))
      await waitFor(() =>
        expect(document.activeElement).toBe(view.getByRole('textbox', { name: 'Rename Charlie' }))
      )
      await userEvent.keyboard('X{Escape}')
      expect(view.emitted('item-rename')).toHaveLength(1)
      await waitFor(() => expect(document.activeElement).toHaveAccessibleName('Charlie'))
    })

    it('leaves the rename open while an input method composes', async () => {
      const view = render(ConversationHistory, {
        props: { items: chats, now, itemActions: ['rename'] }
      })
      const menu = await openMenu(view, 'More actions for Charlie')
      await userEvent.click(within(menu).getByRole('menuitem', { name: /^Rename/ }))
      const field = await waitFor(() => {
        const found = view.getByRole('textbox', { name: 'Rename Charlie' })
        expect(document.activeElement).toBe(found)
        return found
      })
      await userEvent.clear(field)
      await userEvent.type(field, 'かんじ')
      await fireEvent.keyDown(field, { key: 'Enter', isComposing: true })
      await fireEvent.keyDown(field, { key: 'Escape', isComposing: true })
      await fireEvent.keyDown(field, { key: 'Enter', keyCode: 229 })
      expect(field).toBeInTheDocument()
      expect(view.emitted('item-rename')).toBeUndefined()
      await userEvent.keyboard('{Enter}')
      expect(view.emitted('item-rename')).toHaveLength(1)
    })

    it('emits the project actions', async () => {
      const view = render(ConversationHistory, {
        props: {
          items: chats,
          projects,
          now,
          projectActions: ['pin', 'settings', 'remove', 'chat-create']
        }
      })
      await userEvent.click(view.getByRole('button', { name: 'New chat in storefront' }))
      expect((view.emitted('project-chat-create') as [Event, { id: string }][])[0]![1].id).toBe(
        'p1'
      )
      for (const [label, name] of [
        ['Pin project', 'project-pin'],
        ['Project settings', 'project-settings-open'],
        ['Delete project', 'project-remove']
      ] as const) {
        const menu = await openMenu(view, 'More actions for Acme docs')
        await userEvent.click(within(menu).getByRole('menuitem', { name: label }))
        const [[event, project]] = view.emitted(name) as [Event, { id: string }][]
        expect(event).toBeInstanceOf(Event)
        expect(project.id).toBe('p2')
      }
    })

    it('lists pinned projects first', () => {
      const view = render(ConversationHistory, {
        props: {
          items: chats,
          projects: [projects[0]!, { ...projects[1]!, pinned: true }],
          now
        }
      })
      expect(
        view.getAllByTestId('conversation-history__project').map((b) => b.textContent!.trim())
      ).toEqual(['Acme docs', 'storefront'])
    })

    it('collapses Recents through v-model:openSectionKeys', async () => {
      const view = render(ConversationHistory, { props: { items: chats, projects, now } })
      const recents = view.getByRole('button', { name: 'Recents' })
      expect(recents).toHaveAttribute('aria-expanded', 'true')
      expect(view.getByText('Charlie')).toBeTruthy()
      await userEvent.click(recents)
      expect(view.emitted('update:openSectionKeys')![0]).toEqual([['working']])
      expect(recents).toHaveAttribute('aria-expanded', 'false')
      expect(view.queryByText('Charlie')).toBeNull()
    })

    it('renders a rich row: tag, title, description, lock, status and age name the button in reading order', () => {
      const view = render(ConversationHistory, {
        props: {
          now,
          showTime: true,
          items: [
            {
              id: 'r',
              title: 'Rich',
              updatedAt: '2026-11-11T14:50:00',
              tag: 'Bug',
              description: 'fix/branch',
              status: 'running',
              locked: true
            },
            { id: 'e', title: 'Failed one', updatedAt: '2026-11-11T00:00:00', status: 'error' }
          ]
        }
      })
      const rich = view.getByRole('button', { name: 'Bug Rich fix/branch Locked Working 10m' })
      expect(rich).toHaveAttribute('data-description')
      expect(rich).not.toHaveAttribute('aria-labelledby')
      expect(view.getByRole('button', { name: 'Failed one Failed 15h' })).toBeTruthy()
      expect(rich.querySelector('time')).toHaveAttribute(
        'datetime',
        new Date('2026-11-11T14:50:00').toISOString()
      )
    })

    it('composes a row through the item and item-meta slots', () => {
      const view = render(ConversationHistory, {
        props: { items: chats.slice(2, 3), now },
        slots: {
          item: ({ item }: { item: { title: string } }) => h('strong', `Custom ${item.title}`),
          'item-meta': () => h('span', 'meta')
        }
      })
      const row = view.getByRole('button', { name: 'Custom Charlie meta' })
      expect(row.querySelector('strong')).toMatchTextContent('Custom Charlie')
    })

    it('renders the item-actions slot beside the row button, never inside it', async () => {
      const snoozed: string[] = []
      const view = render(ConversationHistory, {
        props: { items: chats.slice(2, 3), now, itemActions: ['pin'] },
        slots: {
          'item-actions': ({ item }: { item: { id: string; title: string } }) =>
            h('button', { type: 'button', onClick: () => snoozed.push(item.id) }, 'Snooze')
        }
      })
      const row = view.getByRole('button', { name: /Charlie/ })
      const snooze = view.getByRole('button', { name: 'Snooze' })
      expect(row.contains(snooze)).toBe(false)
      expect(row.closest('li')).toHaveAttribute('data-actions', 'custom')
      expect(view.queryByTestId('conversation-history-row__pin')).toBeNull()
      await userEvent.click(snooze)
      expect(snoozed).toEqual([chats[2]!.id])
      await expectNoA11yViolations(view.container)
    })

    it('groups by status: Working first with its count, Settled collapsed with archived chats', async () => {
      const view = render(StatusGroups)
      const working = view.getByRole('button', { name: 'Working 2' })
      const settled = view.getByRole('button', { name: 'Settled 3' })
      expect(working).toHaveAttribute('aria-expanded', 'true')
      expect(settled).toHaveAttribute('aria-expanded', 'false')
      expect(
        within(view.getByRole('list', { name: 'Working 2' }))
          .getAllByRole('button')
          .map((b) => b.getAttribute('aria-current') ?? '')
      ).toEqual(['page', ''])
      expect(view.queryByText('Draft the docs-site navigation')).toBeNull()
      await userEvent.click(settled)
      expect(view.getByText('Draft the docs-site navigation')).toBeTruthy()
      expect(
        within(view.getByRole('list', { name: 'Settled 3' })).getAllByRole('button')
      ).toHaveLength(3)
      await expectNoA11yViolations(view.container)
    })

    it('emits search-open from the toolbar and moves New chat and New project into it', async () => {
      const opened: Event[] = []
      const view = render(ConversationHistory, {
        props: {
          items,
          now,
          projects,
          showToolbar: true,
          creatable: true,
          projectCreatable: true,
          'onSearch-open': (event: Event) => opened.push(event)
        }
      })
      const toolbar = await view.findByTestId('conversation-history__toolbar')
      await userEvent.click(within(toolbar).getByRole('button', { name: /Search chats/ }))
      expect(opened[0]).toBeInstanceOf(MouseEvent)
      expect(view.getAllByRole('button', { name: 'New chat' })).toHaveLength(1)
      expect(view.getAllByRole('button', { name: 'New project' })).toHaveLength(1)
      await userEvent.click(within(toolbar).getByRole('button', { name: 'New project' }))
      expect(view.emitted('project-create')).toHaveLength(1)
    })

    it('reads the new strings from the locale catalog', async () => {
      const view = render(ConfigProvider, {
        props: { locale: 'es', catalogs: LOCALES },
        slots: {
          default: () =>
            h(ConversationHistory, {
              items: chats,
              now,
              itemActions: ['pin'],
              groupBy: 'status'
            })
        }
      })
      expect(view.getByText('Fijados')).toBeTruthy()
      expect(view.getByRole('button', { name: /^Finalizados/ })).toBeTruthy()
      expect(view.getByRole('button', { name: 'Dejar de fijar Bravo' })).toBeTruthy()
    })

    it('renders the RichRows example with no axe violations', async () => {
      const view = render(RichRows)
      await waitFor(() =>
        expect(
          view.getByRole('button', { name: 'More actions for Purge the cache after a deploy' })
        ).toHaveAttribute('aria-haspopup', 'menu')
      )
      await expectNoA11yViolations(view.container)
      const menu = await openMenu(view, 'More actions for Purge the cache after a deploy')
      await userEvent.click(within(menu).getByRole('menuitem', { name: 'Delete' }))
      await waitFor(() => expect(view.queryByText('Purge the cache after a deploy')).toBeNull())
      await userEvent.click(view.getByRole('button', { name: 'Undo' }))
      expect(view.getByText('Purge the cache after a deploy')).toBeTruthy()
    })
  })

  describe('visible label inside the name', () => {
    it('reads the group headers as their visible words, with a space before the count', async () => {
      const view = render(StatusGroups)
      const { container } = view
      const buttons = [...container.querySelectorAll<HTMLElement>('[data-testid$="__header"]')]
      expect(buttons.length).toBeGreaterThan(0)
      for (const button of buttons) {
        const results = await axe.run(button, {
          runOnly: { type: 'rule', values: ['label-content-name-mismatch'] }
        })
        expect(results.violations, button.outerHTML).toEqual([])
      }
      for (const button of buttons) expect(button.textContent).toMatch(/\S\s+\d+\s*$/)
      expect(view.getByRole('button', { name: 'Working 2' })).toBeTruthy()
      expect(view.getByRole('button', { name: 'Settled 3' })).toBeTruthy()
    })
  })
})
