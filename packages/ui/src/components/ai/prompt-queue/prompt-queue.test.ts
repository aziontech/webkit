import userEvent from '@testing-library/user-event'
import { render, waitFor, within } from '@testing-library/vue'
import { beforeEach, describe, expect, it } from 'vitest'

import DefaultExample from '../../../../examples/prompt-queue/default.vue'
import LongMessageExample from '../../../../examples/prompt-queue/long-message.vue'
import { announced, clearAnnouncer } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import PromptQueue from './prompt-queue.vue'

const items = [
  { id: 'q1', text: 'Also purge the cache for app.example.com' },
  { id: 'q2', text: 'Then show me the error rate for the last hour', attachmentCount: 2 }
]

describe('PromptQueue', () => {
  beforeEach(clearAnnouncer)

  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(PromptQueue, { props: { items } }).getByTestId('prompt-queue')).toBeTruthy()
    expect(
      render(PromptQueue, { props: { items }, attrs: { 'data-testid': 'mine' } }).getByTestId(
        'mine'
      )
    ).toBeTruthy()
  })

  it('lists the waiting messages in order in a named ordered list', () => {
    const { getByRole, getByTestId } = render(PromptQueue, { props: { items } })
    const list = getByRole('list', { name: 'Queued messages' })
    expect(list.tagName).toBe('OL')
    const rows = within(list).getAllByRole('listitem')
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining(items[0]!.text),
      expect.stringContaining(items[1]!.text)
    ])
    expect(getByTestId('prompt-queue__title')).toMatchTextContent('2 messages queued')
  })

  it('takes the list name from ariaLabel', () => {
    const { getByRole } = render(PromptQueue, {
      props: { items },
      attrs: { 'aria-label': 'Waiting prompts' }
    })
    expect(getByRole('list', { name: 'Waiting prompts' })).toBeTruthy()
  })

  it('shows the attachment count only when above zero', () => {
    const { getAllByTestId } = render(PromptQueue, { props: { items } })
    const counts = getAllByTestId('prompt-queue__attachments')
    expect(counts).toHaveLength(1)
    expect(counts[0]).toMatchTextContent('2 attachments')
  })

  it('names each remove button and describes it with its message', () => {
    const { getAllByRole } = render(PromptQueue, { props: { items } })
    const buttons = getAllByRole('button', { name: 'Remove from queue' })
    expect(buttons).toHaveLength(2)
    expect(buttons[1]).toHaveAccessibleDescription(items[1]!.text)
    expect(buttons[0]).toHaveAttribute('data-variant', 'outline')
    expect(buttons[0]).toHaveAttribute('data-size', 'small')
  })

  it('emits remove with the event and the item on click and on Enter', async () => {
    const { getAllByRole, emitted } = render(PromptQueue, { props: { items } })
    await userEvent.click(getAllByRole('button')[0] as HTMLElement)
    const [pointer, first] = emitted('remove')![0] as [Event, unknown]
    expect(pointer).toBeInstanceOf(MouseEvent)
    expect(first).toEqual(items[0])
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const [keyboard, second] = emitted('remove')![1] as [Event, unknown]
    expect(keyboard).toBeInstanceOf(Event)
    expect(second).toEqual(items[1])
  })

  it('draws no box when empty and holds no live region of its own', () => {
    const { getByTestId, queryByRole, container } = render(PromptQueue)
    expect(getByTestId('prompt-queue')).toHaveAttribute('data-empty')
    expect(queryByRole('list')).toBeNull()
    expect(container.querySelector('[role="status"]')).toBeNull()
    expect(announced()).toBe('')
  })

  it('announces nothing on mount and every count change after it', async () => {
    const { rerender } = render(PromptQueue, { props: { items } })
    expect(announced()).toBe('')
    await rerender({ items: [items[0]!] })
    expect(announced()).toBe('1 message queued')
    await rerender({ items: [] })
    expect(announced()).toBe('No messages queued')
    await rerender({ items })
    expect(announced()).toBe('2 messages queued')
  })

  it('moves focus to the button now at that position after a removal', async () => {
    const { getByTestId, getAllByRole } = render(DefaultExample)
    const queue = getByTestId('prompt-queue')
    const first = within(queue).getAllByRole('button', { name: 'Remove from queue' })[0]!
    first.focus()
    await userEvent.keyboard('{Enter}')
    const remaining = within(queue).getAllByRole('button', { name: 'Remove from queue' })
    expect(remaining).toHaveLength(1)
    await waitFor(() => expect(document.activeElement).toBe(remaining[0]))
    expect(getAllByRole('listitem')).toHaveLength(1)
  })

  it('moves focus to the last button when the owner sends the focused last row', async () => {
    const { getAllByTestId, rerender } = render(PromptQueue, { props: { items } })
    const last = getAllByTestId('prompt-queue__remove')[1]!
    last.focus()
    await rerender({ items: [items[0]!] })
    await waitFor(() =>
      expect(document.activeElement).toBe(getAllByTestId('prompt-queue__remove')[0])
    )
  })

  it('moves focus to a remove button when the row whose toggle holds focus is sent', async () => {
    const { getAllByTestId, findByRole, rerender } = render(PromptQueue, {
      props: {
        items: [
          { id: 'long', text: 'Check the asset path of every image. '.repeat(40) },
          { id: 'next', text: 'Purge the cache' }
        ]
      }
    })
    const [text] = getAllByTestId('prompt-queue__text')
    text!.style.cssText = 'display:block;max-height:2em;overflow:hidden'
    const toggle = await findByRole('button', { name: 'Show more' })
    toggle.focus()
    await rerender({ items: [{ id: 'next', text: 'Purge the cache' }] })
    await waitFor(() =>
      expect(document.activeElement).toBe(getAllByTestId('prompt-queue__remove')[0])
    )
  })

  it('lets the reader expand a clamped message and fold it back, and only a clamped one', async () => {
    const style = document.createElement('style')
    style.textContent =
      '[data-testid="prompt-queue__text"][data-clamp]{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
    document.head.appendChild(style)
    const host = document.createElement('div')
    host.style.width = '320px'
    document.body.appendChild(host)
    const view = render(PromptQueue, {
      container: host,
      props: {
        items: [
          { id: 'short', text: 'Purge the cache' },
          { id: 'long', text: 'Check the asset path and the cache key of every image. '.repeat(8) }
        ]
      }
    })
    const toggle = await waitFor(() => view.getByRole('button', { name: 'Show more' }))
    expect(view.getAllByTestId('prompt-queue__toggle')).toHaveLength(1)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const [, long] = view.getAllByTestId('prompt-queue__text')
    expect(toggle).toHaveAttribute('aria-controls', long?.id)
    await userEvent.click(toggle)
    expect(long).toHaveAttribute('data-state', 'open')
    const fold = view.getByRole('button', { name: 'Show less' })
    expect(fold).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(fold)
    expect(long).toHaveAttribute('data-state', 'closed')
    expect(long).toHaveAttribute('data-clamp')
    expect(view.getByRole('button', { name: 'Show more' })).toHaveAttribute(
      'aria-expanded',
      'false'
    )
    host.remove()
    style.remove()
  })

  it('follows the document direction and isolates message text', () => {
    const { getByTestId, getByText } = render(PromptQueue, {
      props: { items },
      attrs: { dir: 'rtl' }
    })
    expect(getByTestId('prompt-queue')).toHaveAttribute('dir', 'rtl')
    const text = getByText(items[0]!.text)
    expect(text).toHaveAttribute('dir', 'auto')
    expect(text.classList.contains('[text-align:match-parent]')).toBe(true)
  })

  it('has no axe violations, populated and empty', async () => {
    await expectNoA11yViolations(render(PromptQueue, { props: { items } }).container)
    await expectNoA11yViolations(render(PromptQueue).container)
    await expectNoA11yViolations(render(LongMessageExample).container)
  })
})
