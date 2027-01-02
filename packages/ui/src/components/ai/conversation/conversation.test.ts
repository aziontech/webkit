import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/vue'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { commands } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import { announced, clearAnnouncer } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import ChatMessage from '../chat-message/chat-message.vue'
import Conversation from './conversation.vue'

type Turn = {
  id: number
  from: 'user' | 'assistant'
  text: string
  status: 'pending' | 'streaming' | 'success'
}

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 30)))

function thread(initial: Turn[], props: Record<string, unknown> = {}) {
  const turns = ref<Turn[]>(initial)
  const Host = defineComponent({
    setup: () => () =>
      h('div', { style: 'height: 240px; display: flex; flex-direction: column' }, [
        h(Conversation, props, {
          default: () =>
            turns.value.map((turn) =>
              h(
                ChatMessage,
                { key: turn.id, from: turn.from, status: turn.status },
                () => turn.text
              )
            )
        })
      ])
  })
  return { ...render(Host), turns }
}

const many = (n: number): Turn[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i,
    from: i % 2 ? 'assistant' : 'user',
    text: `Message ${i} `.repeat(12),
    status: 'success'
  }))

function older(initial: Turn[], options: { moreMessages?: boolean; loadingMore?: boolean } = {}) {
  const turns = ref<Turn[]>(initial)
  const state = ref({ moreMessages: true, loadingMore: false, ...options })
  const onLoadMore = vi.fn()
  const Host = defineComponent({
    setup: () => () =>
      h('div', { style: 'height: 240px; display: flex; flex-direction: column' }, [
        h(
          Conversation,
          { ...state.value, onLoadMore },
          {
            default: () =>
              turns.value.map((turn) =>
                h(
                  ChatMessage,
                  { key: turn.id, from: turn.from, status: turn.status },
                  () => turn.text
                )
              )
          }
        )
      ])
  })
  return { ...render(Host), turns, state, onLoadMore }
}

const earlier = (n: number, from = 1000): Turn[] =>
  many(n).map((turn) => ({ ...turn, id: turn.id + from, text: `Older ${turn.id} `.repeat(12) }))

function readerScrollsTo(log: HTMLElement, top: number): void {
  log.dispatchEvent(new WheelEvent('wheel', { deltaY: -400 }))
  log.scrollTop = top
  log.dispatchEvent(new Event('scroll'))
}

afterEach(() => clearAnnouncer())

describe('Conversation', () => {
  beforeAll(() => {
    const style = document.createElement('style')
    style.textContent =
      '[data-testid="conversation"]{display:flex;flex-direction:column;min-height:0;flex:1}[data-testid="conversation__viewport"]{overflow-y:auto;min-height:0;flex:1}'
    document.head.append(style)
  })

  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(Conversation).getByTestId('conversation')).toBeTruthy()
    expect(
      render(Conversation, { attrs: { 'data-testid': 'mine' } }).getByTestId('mine')
    ).toBeTruthy()
  })

  it('is a named, focusable log whose own live behavior is off', () => {
    const { getByRole } = render(Conversation)
    const log = getByRole('log', { name: 'Conversation' })
    expect(log).toHaveAttribute('aria-live', 'off')
    expect(log).toHaveAttribute('tabindex', '0')
  })

  it('hands its layout to its messages', () => {
    const { getAllByTestId } = thread(many(2), { layout: 'start' })
    for (const message of getAllByTestId('chat-message')) {
      expect(message).toHaveAttribute('data-alignment', 'start')
    }
  })

  it('does not announce the history it mounts with', async () => {
    thread(many(2))
    await nextTick()
    expect(announced()).toBe('')
  })

  it('announces an assistant message once it finishes, never while streaming', async () => {
    const { turns } = thread([{ id: 0, from: 'user', text: 'Hi', status: 'success' }])
    turns.value = [...turns.value, { id: 1, from: 'assistant', text: 'Hel', status: 'streaming' }]
    await frame()
    expect(announced()).toBe('')
    turns.value = turns.value.map((t) =>
      t.id === 1 ? { ...t, text: 'Hello there.', status: 'success' } : t
    )
    await frame()
    expect(announced()).toBe('AI assistant: Hello there.')
  })

  it('does not announce the user’s own new message', async () => {
    const { turns } = thread([])
    turns.value = [{ id: 0, from: 'user', text: 'Purge one URL', status: 'success' }]
    await frame()
    expect(announced()).toBe('')
  })

  it('follows the newest message, stops when the reader scrolls up, and returns on demand', async () => {
    const { getByRole, getByTestId, queryByTestId, turns } = thread(many(12))
    await frame()
    const log = getByRole('log')
    const atEnd = () => log.scrollHeight - log.scrollTop - log.clientHeight <= 32
    expect(log.scrollHeight).toBeGreaterThan(log.clientHeight)
    expect(atEnd()).toBe(true)
    expect(queryByTestId('conversation__scroll-to-latest')).toBeNull()

    log.dispatchEvent(new WheelEvent('wheel', { deltaY: -400 }))
    log.scrollTop = 0
    log.dispatchEvent(new Event('scroll'))
    await frame()
    expect(getByTestId('conversation')).not.toHaveAttribute('data-pinned')
    turns.value = [
      ...turns.value,
      ...many(14)
        .slice(12)
        .map((t) => ({ ...t, id: t.id + 100 }))
    ]
    await frame()
    expect(log.scrollTop).toBe(0)
    expect(getByTestId('conversation__scroll-to-latest')).toBeTruthy()

    await userEvent.click(getByTestId('conversation__scroll-to-latest'))
    await vi.waitFor(() => expect(atEnd()).toBe(true), { timeout: 2000 })
    expect(getByTestId('conversation')).toHaveAttribute('data-pinned')
    await vi.waitFor(() => expect(queryByTestId('conversation__scroll-to-latest')).toBeNull())
  })

  describe('after a send', () => {
    const prompt = (id: number): Turn => ({
      id,
      from: 'user',
      text: 'How do I purge the cache of one URL?',
      status: 'success'
    })
    const reply = (id: number, text: string, status: Turn['status'] = 'streaming'): Turn => ({
      id,
      from: 'assistant',
      text,
      status
    })
    const still = async (log: HTMLElement) => {
      await vi.waitFor(
        async () => {
          const now = log.scrollTop
          await frame()
          await frame()
          expect(Math.abs(log.scrollTop - now)).toBeLessThan(1)
        },
        { timeout: 3000 }
      )
    }
    const promptOffset = (log: HTMLElement) => {
      const articles = log.querySelectorAll<HTMLElement>('article[data-from="user"]')
      const last = articles[articles.length - 1] as HTMLElement
      expect(last.textContent).toContain('purge')
      return last.getBoundingClientRect().top - log.getBoundingClientRect().top
    }

    it('moves the new prompt to the top of the log and lets the answer grow below it', async () => {
      const { getByRole, getByTestId, queryByTestId, turns } = thread(many(12))
      await frame()
      const log = getByRole('log')
      turns.value = [...turns.value, prompt(100), reply(101, 'Open')]
      await vi.waitFor(() => expect(Math.abs(promptOffset(log) - 16)).toBeLessThan(2), {
        timeout: 2000
      })
      await still(log)
      expect(getByTestId('conversation')).not.toHaveAttribute('data-pinned')
      expect(queryByTestId('conversation__scroll-to-latest')).toBeNull()

      const before = log.scrollTop
      turns.value = turns.value.map((t) =>
        t.id === 101 ? { ...t, text: 'Open Real-Time Purge and paste the address.' } : t
      )
      await frame()
      expect(Math.abs(log.scrollTop - before)).toBeLessThan(1)
      expect(Math.abs(promptOffset(log) - 16)).toBeLessThan(2)
    })

    it('does not follow the answer past the end; Scroll to latest appears and pins again', async () => {
      const { getByRole, getByTestId, turns } = thread(many(12))
      await frame()
      const log = getByRole('log')
      turns.value = [...turns.value, prompt(100), reply(101, 'Open')]
      await vi.waitFor(() => expect(Math.abs(promptOffset(log) - 16)).toBeLessThan(2), {
        timeout: 2000
      })
      await still(log)
      const before = log.scrollTop
      turns.value = turns.value.map((t) =>
        t.id === 101 ? { ...t, text: 'Open Real-Time Purge and paste the address. '.repeat(30) } : t
      )
      await frame()
      expect(Math.abs(log.scrollTop - before)).toBeLessThan(1)
      await vi.waitFor(() => expect(getByTestId('conversation__scroll-to-latest')).toBeTruthy())

      await userEvent.click(getByTestId('conversation__scroll-to-latest'))
      await vi.waitFor(
        () => expect(log.scrollHeight - log.scrollTop - log.clientHeight).toBeLessThanOrEqual(32),
        { timeout: 2000 }
      )
      expect(getByTestId('conversation')).toHaveAttribute('data-pinned')
      turns.value = turns.value.map((t) =>
        t.id === 101 ? { ...t, text: `${t.text} More text. `.repeat(2) } : t
      )
      await frame()
      expect(log.scrollHeight - log.scrollTop - log.clientHeight).toBeLessThanOrEqual(32)
    })

    it('follows again once the reader scrolls to the end of a grown answer', async () => {
      const { getByRole, getByTestId, turns } = thread(many(12))
      await frame()
      const log = getByRole('log')
      turns.value = [...turns.value, prompt(100), reply(101, 'Long answer. '.repeat(80))]
      await vi.waitFor(() => expect(Math.abs(promptOffset(log) - 16)).toBeLessThan(2), {
        timeout: 2000
      })
      await still(log)
      readerScrollsTo(log, log.scrollHeight)
      await frame()
      expect(getByTestId('conversation')).toHaveAttribute('data-pinned')
      turns.value = turns.value.map((t) => (t.id === 101 ? { ...t, text: `${t.text} Done.` } : t))
      await frame()
      expect(log.scrollHeight - log.scrollTop - log.clientHeight).toBeLessThanOrEqual(32)
    })

    it('keeps a prompt clear of a floating header through --conversation-scroll-top', async () => {
      const { getByRole, turns } = thread(many(12))
      await frame()
      const log = getByRole('log')
      log
        .closest<HTMLElement>('[data-testid="conversation"]')
        ?.style.setProperty('--conversation-scroll-top', '56px')
      turns.value = [...turns.value, prompt(100), reply(101, 'Open')]
      await vi.waitFor(() => expect(Math.abs(promptOffset(log) - 56)).toBeLessThan(2), {
        timeout: 2000
      })
    })

    it('opens a loaded thread at its end instead of moving to its last prompt', async () => {
      const { getByRole, getByTestId, turns } = thread(many(4))
      await frame()
      const log = getByRole('log')
      turns.value = [
        ...many(12).map((t) => ({ ...t, id: t.id + 500 })),
        prompt(600),
        reply(601, 'Answer. '.repeat(20), 'success')
      ]
      await frame()
      await frame()
      expect(getByTestId('conversation')).toHaveAttribute('data-pinned')
      expect(log.scrollHeight - log.scrollTop - log.clientHeight).toBeLessThanOrEqual(32)
    })
  })

  it('names the scroll button and has no axe violations', async () => {
    const { container, getByRole, getByTestId } = thread(many(12))
    await frame()
    const log = getByRole('log')
    log.dispatchEvent(new WheelEvent('wheel', { deltaY: -400 }))
    log.scrollTop = 0
    log.dispatchEvent(new Event('scroll'))
    await frame()
    expect(getByTestId('conversation__scroll-to-latest')).toHaveAccessibleName('Jump to latest')
    await expectNoA11yViolations(container)
  })

  it('keeps the paragraph at the top edge in place when the thread changes width', async () => {
    const width = ref('360px')
    const Host = defineComponent({
      setup: () => () =>
        h(
          'div',
          {
            'data-testid': 'box',
            style: `height: 240px; width: ${width.value}; display: flex; flex-direction: column`
          },
          [
            h(Conversation, null, {
              default: () =>
                h(ChatMessage, { from: 'assistant', status: 'success' }, () =>
                  Array.from({ length: 20 }, (_, i) => h('p', { key: i }, `Line ${i} `.repeat(30)))
                )
            })
          ]
        )
    })
    const { getByTestId, getAllByText } = render(Host)
    await frame()
    const log = getByTestId('conversation__viewport')
    const lines = getAllByText(/^Line/)
    const topOf = (el: Element) => el.getBoundingClientRect().top - log.getBoundingClientRect().top
    log.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }))
    log.scrollTop += topOf(lines[10]) + 20
    await frame()
    expect(topOf(lines[10])).toBeCloseTo(-20, 0)
    for (const next of ['900px', '360px']) {
      width.value = next
      await frame()
      await frame()
      expect(Math.abs(topOf(lines[10]) + 20)).toBeLessThan(2)
    }
  })

  it('shows no load control unless older messages exist', () => {
    const { queryByTestId } = thread(many(2))
    expect(queryByTestId('conversation__older')).toBeNull()
  })

  it('loads older messages from the button with the click as the payload', async () => {
    const { getByRole, onLoadMore } = older(many(2))
    await frame()
    onLoadMore.mockClear()
    await userEvent.click(getByRole('button', { name: 'Load earlier messages' }))
    expect(onLoadMore).toHaveBeenCalledTimes(1)
    expect(onLoadMore.mock.calls[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('marks the loading state and holds further requests while loading', async () => {
    const { getByRole, getByTestId, onLoadMore, state } = older(many(2))
    await frame()
    onLoadMore.mockClear()
    state.value = { ...state.value, loadingMore: true }
    await frame()
    const button = getByRole('button', { name: 'Loading earlier messages' })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(getByRole('log')).toHaveAttribute('aria-busy', 'true')
    expect(getByTestId('conversation')).toHaveAttribute('data-loading-more')
    expect(announced()).toBe('Loading earlier messages')
    await userEvent.click(button)
    expect(onLoadMore).not.toHaveBeenCalled()
  })

  it('asks for older messages when the reader scrolls near the top, once per load', async () => {
    const { getByRole, onLoadMore, state } = older(many(12))
    await frame()
    expect(onLoadMore).not.toHaveBeenCalled()
    readerScrollsTo(getByRole('log'), 0)
    await vi.waitFor(() => expect(onLoadMore).toHaveBeenCalledTimes(1))
    expect(onLoadMore.mock.calls[0][0]).toBeInstanceOf(Event)
    expect(onLoadMore.mock.calls[0][0].type).toBe('load-more')
    state.value = { ...state.value, loadingMore: true }
    await frame()
    state.value = { ...state.value, loadingMore: false }
    await frame()
    await frame()
    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })

  it('keeps the message in view where it was when older messages are prepended', async () => {
    const { getByRole, getAllByTestId, turns, state } = older(many(12))
    await frame()
    const log = getByRole('log')
    readerScrollsTo(log, Math.round(log.scrollHeight / 2))
    await frame()
    const top = log.getBoundingClientRect().top
    const inView = getAllByTestId('chat-message').find(
      (message) => message.getBoundingClientRect().bottom > top
    ) as HTMLElement
    const before = inView.getBoundingClientRect().top
    state.value = { ...state.value, loadingMore: true }
    await frame()
    turns.value = [...earlier(6), ...turns.value]
    state.value = { ...state.value, loadingMore: false }
    await frame()
    expect(Math.abs(inView.getBoundingClientRect().top - before)).toBeLessThan(2)
    expect(log.scrollTop).toBeGreaterThan(0)
  })

  it('announces the load without reading the prepended messages as new', async () => {
    const { turns, state } = older(many(2))
    await frame()
    state.value = { ...state.value, loadingMore: true }
    await frame()
    turns.value = [...earlier(4), ...turns.value]
    state.value = { ...state.value, loadingMore: false }
    await frame()
    await frame()
    expect(announced()).toBe('Earlier messages loaded')
  })

  it('keeps the button as the retry path when a load adds nothing', async () => {
    const { getByRole, onLoadMore, state } = older(many(2))
    await frame()
    onLoadMore.mockClear()
    state.value = { ...state.value, loadingMore: true }
    await frame()
    state.value = { ...state.value, loadingMore: false }
    await frame()
    await frame()
    expect(onLoadMore).not.toHaveBeenCalled()
    expect(announced()).not.toBe('Earlier messages loaded')
    await userEvent.click(getByRole('button', { name: 'Load earlier messages' }))
    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['a failed load', true],
    ['an empty last page', false]
  ])('moves a sent prompt to the top after %s', async (_name, moreMessages) => {
    const { getByRole, turns, state } = older(many(12))
    await frame()
    const log = getByRole('log')
    readerScrollsTo(log, 0)
    await frame()
    state.value = { ...state.value, loadingMore: true }
    await frame()
    state.value = { moreMessages, loadingMore: false }
    await frame()
    await frame()
    turns.value = [
      ...turns.value,
      { id: 100, from: 'user', text: 'How do I purge one URL?', status: 'success' },
      { id: 101, from: 'assistant', text: 'Open', status: 'streaming' }
    ]
    await vi.waitFor(
      () => {
        const prompt = [...log.querySelectorAll('article[data-from="user"]')].at(-1)!
        expect(prompt).toMatchTextContent('purge')
        const offset = prompt.getBoundingClientRect().top - log.getBoundingClientRect().top
        expect(Math.abs(offset - 16)).toBeLessThan(2)
      },
      { timeout: 3000 }
    )
  })

  it('never starts a turn for a prompt that arrives with older messages', async () => {
    const answer = many(12).map((turn) => ({
      ...turn,
      from: 'assistant' as const,
      status: 'streaming' as const
    }))
    const { getByRole, turns, state } = older(answer)
    await frame()
    const log = getByRole('log')
    readerScrollsTo(log, 200)
    await frame()
    state.value = { ...state.value, loadingMore: true }
    await frame()
    const before = log.scrollHeight - log.scrollTop
    turns.value = [
      { id: 900, from: 'user', text: 'How do I purge one URL?', status: 'success' },
      ...turns.value
    ]
    state.value = { ...state.value, loadingMore: false }
    await frame()
    await frame()
    expect(Math.abs(log.scrollHeight - log.scrollTop - before)).toBeLessThan(2)
  })

  it('moves focus to the log when Jump to latest leaves with the focus', async () => {
    const { getByRole, getByTestId, queryByTestId } = thread(many(12))
    await frame()
    const log = getByRole('log')
    readerScrollsTo(log, 0)
    await frame()
    getByTestId('conversation__scroll-to-latest').focus()
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => expect(queryByTestId('conversation__scroll-to-latest')).toBeNull())
    expect(document.activeElement).toBe(log)
    await vi.waitFor(
      () => expect(log.scrollHeight - log.scrollTop - log.clientHeight).toBeLessThanOrEqual(32),
      { timeout: 2000 }
    )
  })

  it('moves focus to the log when the focused button leaves at the start of the thread', async () => {
    const { getByRole, state } = older(many(2))
    await frame()
    getByRole('button', { name: 'Load earlier messages' }).focus()
    state.value = { moreMessages: false, loadingMore: false }
    await frame()
    expect(document.activeElement).toBe(getByRole('log'))
  })

  it('has no axe violations with the load control', async () => {
    const { container } = older(many(2))
    await frame()
    await expectNoA11yViolations(container)
  })

  describe('composer', () => {
    function withComposer() {
      const Host = defineComponent({
        setup: () => () =>
          h('div', { style: 'height: 240px; display: flex; flex-direction: column' }, [
            h(Conversation, null, {
              default: () =>
                many(12).map((turn) =>
                  h(ChatMessage, { key: turn.id, from: turn.from }, () => turn.text)
                ),
              composer: () => h('textarea', { 'aria-label': 'Prompt', style: 'height: 56px' })
            })
          ])
      })
      return render(Host)
    }

    it('renders the composer outside the log and pads the thread by its height', async () => {
      const { getByRole, getByTestId } = withComposer()
      await frame()
      const composer = getByTestId('conversation__composer')
      expect(getByRole('log').contains(composer)).toBe(false)
      expect(composer).toContainElement(getByRole('textbox', { name: 'Prompt' }))
      const height = Number.parseFloat(
        getByTestId('conversation').style.getPropertyValue('--conversation-composer-height')
      )
      expect(height).toBeGreaterThanOrEqual(56)
    })

    it('opens on the last message with reduced motion', async () => {
      await commands.emulateMedia({ reducedMotion: 'reduce' })
      try {
        const { getByRole, getByTestId, container } = withComposer()
        const log = getByRole('log')
        await vi.waitFor(() => expect(log.scrollTop).toBeGreaterThan(0))
        await frame()
        await frame()
        expect(log.scrollHeight - log.scrollTop - log.clientHeight).toBeLessThanOrEqual(1)
        const last = [...container.querySelectorAll('article')].at(-1)!
        expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(
          getByTestId('conversation__composer').getBoundingClientRect().top + 1
        )
      } finally {
        await commands.emulateMedia({ reducedMotion: null })
      }
    })

    it('reserves the composer height before the first paint', async () => {
      const { getByRole, getByTestId } = withComposer()
      await nextTick()
      const content = getByRole('log').firstElementChild as HTMLElement
      const composer = getByTestId('conversation__composer')
      expect(composer.offsetHeight).toBeGreaterThan(0)
      expect(Number.parseFloat(getComputedStyle(content).paddingBottom)).toBe(composer.offsetHeight)
    })

    it('renders no composer area without the slot', () => {
      const { queryByTestId, getByTestId } = thread(many(2))
      expect(queryByTestId('conversation__composer')).toBeNull()
      expect(
        getByTestId('conversation').style.getPropertyValue('--conversation-composer-height')
      ).toBe('')
    })

    it('has no axe violations with a composer', async () => {
      const { container } = withComposer()
      await frame()
      await expectNoA11yViolations(container)
    })
  })

  describe('in a host with no height', () => {
    it('stops at the screen height and scrolls inside itself', async () => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h('div', { style: 'display: flex; flex-direction: column' }, [
              h(Conversation, null, {
                default: () =>
                  many(60).map((turn) =>
                    h(
                      ChatMessage,
                      { key: turn.id, from: turn.from, status: turn.status },
                      () => turn.text
                    )
                  )
              })
            ])
        })
      )
      await frame()
      const root = view.getByTestId('conversation')
      const viewport = view.getByTestId('conversation__viewport')
      expect(root.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight + 1)
      expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight)
    })

    it('keeps its own height when the thread is short', async () => {
      const view = render(Conversation, { slots: { default: () => 'One message' } })
      await frame()
      expect(view.getByTestId('conversation').getBoundingClientRect().height).toBeLessThan(200)
    })
  })
})
