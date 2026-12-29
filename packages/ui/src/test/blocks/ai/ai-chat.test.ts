import { render, waitFor, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick } from 'vue'

import AiChat from '../../../../blocks/ai/ai-chat/ai-chat.vue'
import { sampleChatProps } from '../../../../blocks/ai/ai-chat/sample'
import Agent from '../../../../blocks/ai/ai-chat/variants/agent.vue'
import Artifact from '../../../../blocks/ai/ai-chat/variants/artifact.vue'
import Generative from '../../../../blocks/ai/ai-chat/variants/generative.vue'
import LongThread from '../../../../blocks/ai/ai-chat/variants/long-thread.vue'
import Media from '../../../../blocks/ai/ai-chat/variants/media.vue'
import ToolViews from '../../../../blocks/ai/ai-chat/variants/tool-views.vue'
import GenerativeView from '../../../components/ai/generative-view/generative-view.vue'
import type { McpAppFrameMessage } from '../../../components/ai/mcp-app-frame/mcp-app-frame.vue'
import type {
  AiChatContent,
  AiChatInterrupt,
  AiChatMessage,
  AiChatQueuedMessage,
  AiChatStructuredOutputPart,
  AiChatSubagentPart,
  AiChatTool,
  AiChatToolCallPart,
  AiChatToolResultPart
} from '../../../utils/ai-chat'
import { clearAnnouncer, recordAnnouncements } from '../../announcer'
import { useToastRegion } from '../../toast-region'

const DICTATION = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window

describe('ai/ai-chat entry', () => {
  it('focuses the composer when the chat opens', async () => {
    const view = render(AiChat)
    await waitFor(() => expect(document.activeElement).toBe(view.getByRole('textbox')))
  })

  it('leaves focus where the reader moved it when an answer finishes', async () => {
    const messages: AiChatMessage[] = [
      { id: 'u1', role: 'user', parts: [{ type: 'text', content: 'Purge the cache' }] },
      { id: 'a1', role: 'assistant', parts: [{ type: 'text', content: 'Run azion purge.' }] },
      { id: 'u2', role: 'user', parts: [{ type: 'text', content: 'And one URL?' }] }
    ]
    const view = render(AiChat, { props: { messages, loading: true } })
    const prompt = view.getByRole('textbox', { name: 'Prompt' })
    await waitFor(() => expect(document.activeElement).toBe(prompt))
    await waitFor(() => expect(view.getAllByRole('button', { name: 'Copy' })[0]).toBeEnabled())
    const copy = view.getAllByRole('button', { name: 'Copy' })
    copy[0]!.focus()
    expect(document.activeElement).toBe(copy[0])
    await view.rerender({ messages, loading: false })
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(copy[0])
  })

  it('returns focus to the composer when an answer finishes and focus was idle', async () => {
    const messages: AiChatMessage[] = [
      { id: 'u1', role: 'user', parts: [{ type: 'text', content: 'Purge the cache' }] }
    ]
    const view = render(AiChat, { props: { messages, loading: true } })
    await nextTick()
    ;(document.activeElement as HTMLElement | null)?.blur()
    await view.rerender({ messages, loading: false })
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByRole('textbox', { name: 'Prompt' }))
    )
  })
})

describe('ai/ai-chat Artifact', () => {
  describe('wide', () => {
    beforeEach(async () => {
      await page.viewport(1280, 900)
    })
    afterEach(async () => {
      await page.viewport(414, 896)
    })

    it('shows the artifact beside the thread with its versions and a named resize handle', async () => {
      const view = render(Artifact)
      const canvas = await view.findByRole('region', { name: 'top-orders.sql' })
      expect(canvas.textContent).toContain('2 of 2')
      expect(view.getByRole('separator', { name: 'Resize the artifact' })).toBeTruthy()
      expect(view.getAllByRole('button', { name: 'Open top-orders.sql' })).toHaveLength(2)
    })

    it('keeps the chat shell of the other states around the canvas', async () => {
      const view = render(Artifact)
      await view.findByRole('region', { name: 'top-orders.sql' })
      expect(view.getByRole('heading', { level: 1, name: 'AI assistant' })).toBeTruthy()
      expect(view.getByRole('button', { name: /Hide conversation history/ })).toBeTruthy()
      expect(
        view.getAllByRole('button', { name: 'More conversation actions' }).length
      ).toBeGreaterThan(0)
      expect(view.queryByText('Preview')).toBeNull()
      expect(view.queryByText(/Check important information before you act on it/)).toBeNull()
      await userEvent.click(view.getByRole('button', { name: 'Show the customer email too' }))
      expect(view.getByRole('region', { name: 'top-orders.sql' }).textContent).toContain('2 of 2')
    })

    it('closes to the Open that showed it and reopens the version of that message', async () => {
      const view = render(Artifact)
      await view.findByRole('region', { name: 'top-orders.sql' })
      const [firstOpen] = view.getAllByRole('button', { name: 'Open top-orders.sql' })
      await userEvent.click(firstOpen!)
      await waitFor(() =>
        expect(document.activeElement).toBe(
          view.getByRole('heading', { level: 2, name: 'top-orders.sql' })
        )
      )
      expect(view.getByRole('region', { name: 'top-orders.sql' }).textContent).toContain('1 of 2')
      await userEvent.click(view.getByRole('button', { name: 'Close top-orders.sql' }))
      expect(view.queryByRole('region', { name: 'top-orders.sql' })).toBeNull()
      await waitFor(() => expect(document.activeElement).toBe(firstOpen))
    })
  })

  it('opens the canvas in a drawer at tablet width, where three columns would not fit', async () => {
    await page.viewport(768, 900)
    try {
      const view = render(Artifact)
      await waitFor(() => expect(view.queryByRole('separator')).toBeNull())
      expect(view.queryByRole('region', { name: 'top-orders.sql' })).toBeNull()
      const [firstOpen] = view.getAllByRole('button', { name: 'Open top-orders.sql' })
      await userEvent.click(firstOpen!)
      await view.findByRole('dialog', { name: 'Artifact' })
    } finally {
      await page.viewport(414, 896)
    }
  })

  it('opens the canvas in a drawer on a narrow screen', async () => {
    await page.viewport(414, 896)
    const view = render(Artifact)
    await waitFor(() => expect(view.queryByRole('separator')).toBeNull())
    const [firstOpen] = view.getAllByRole('button', { name: 'Open top-orders.sql' })
    await userEvent.click(firstOpen!)
    const dialog = await view.findByRole('dialog', { name: 'Artifact' })
    await waitFor(() =>
      expect(dialog.querySelector('section')).toHaveAccessibleName('top-orders.sql')
    )
  })
})

describe('ai/ai-chat', () => {
  it('holds remote media from the model until the reader loads it', async () => {
    const messages: AiChatMessage[] = [
      {
        id: 'u1',
        role: 'user',
        parts: [
          { type: 'text', content: 'Here is my chart' },
          { type: 'image', source: { type: 'url', value: 'https://example.com/mine.png' } }
        ]
      },
      {
        id: 'a1',
        role: 'assistant',
        parts: [{ type: 'image', source: { type: 'url', value: 'https://example.org/b.png' } }]
      }
    ]
    const view = render(AiChat, { props: { messages } })
    await waitFor(() =>
      expect(view.getByTestId('ai-chat-media-segment__held')).toMatchTextContent('example.org')
    )
    const sources = () => Array.from(document.querySelectorAll('img')).map((img) => img.src)
    expect(sources()).not.toContain('https://example.org/b.png')
    expect(document.querySelectorAll('[data-testid="ai-chat-media-segment__held"]')).toHaveLength(1)
    await userEvent.click(view.getByRole('button', { name: 'Load image' }))
    await waitFor(() => expect(sources()).toContain('https://example.org/b.png'))
    expect(view.queryByTestId('ai-chat-media-segment__held')).toBeNull()
  })

  it('loads no third-party image for its sample sources', async () => {
    const view = render(LongThread)
    await waitFor(() =>
      expect(view.container.querySelector('[data-testid="sources-mark"]')).not.toBeNull()
    )
    const remote = Array.from(document.querySelectorAll('img'))
      .map((img) => img.getAttribute('src') ?? '')
      .filter(
        (src) => /^https?:/.test(src) && !/^https:\/\/([\w-]+\.)*example\.(com|org|net)\//.test(src)
      )
    expect(remote).toEqual([])
  })

  const thread: AiChatMessage[] = [
    { id: 'u1', role: 'user', parts: [{ type: 'text', content: 'Which plan am I on?' }] },
    {
      id: 'a1',
      role: 'assistant',
      parts: [
        { type: 'thinking', content: 'Reading the billing settings.' },
        { type: 'text', content: 'Acme Inc. is on the Business plan.' }
      ]
    }
  ]

  const deploy: AiChatToolCallPart = {
    type: 'tool-call',
    id: 'call-1',
    name: 'deploy_workload',
    arguments: '{"workload":"storefront"}',
    input: { workload: 'storefront' },
    state: 'approval-requested',
    approval: { id: 'approval-1', needsApproval: true }
  }

  it('renders the messages it is given instead of the empty state', () => {
    const view = render(AiChat, { props: { messages: thread } })
    expect(view.container.textContent).toContain('Acme Inc. is on the Business plan.')
    expect(view.container.textContent).toContain('Which plan am I on?')
    expect(view.queryByText('What can I help with?')).toBeNull()
  })

  it('skips system and activity messages', () => {
    const view = render(AiChat, {
      props: {
        messages: [
          { id: 's1', role: 'system', parts: [{ type: 'text', content: 'You are terse.' }] },
          ...thread
        ]
      }
    })
    expect(view.container.textContent).not.toContain('You are terse.')
  })

  it('emits send with the text and clears the composer', async () => {
    const view = render(AiChat)
    await userEvent.type(view.getByRole('textbox', { name: 'Prompt' }), 'Purge styles.css')
    await userEvent.click(view.getByRole('button', { name: 'Submit' }))
    const [[event, text]] = view.emitted('send') as [[Event, string]]
    expect(event).toBeInstanceOf(Event)
    expect(text).toBe('Purge styles.css')
    expect(view.getByRole('textbox', { name: 'Prompt' })).toHaveValue('')
  })

  it('emits send from a starter prompt', async () => {
    const view = render(AiChat, { props: sampleChatProps })
    const [chips, list] = view.getAllByRole('button', { name: 'Deploy a Next.js app from GitHub' })
    expect(chips.closest('[data-variant]')).toHaveAttribute('data-variant', 'outline')
    expect(list.closest('[data-variant]')).toHaveAttribute('data-variant', 'ghost')
    await userEvent.click(chips)
    await userEvent.click(list)
    const sent = view.emitted('send') as [[Event, string]]
    expect(sent.map((call) => call[1])).toEqual([
      'Deploy a Next.js app from GitHub',
      'Deploy a Next.js app from GitHub'
    ])
  })

  it('leaves the draft and its files in the composer when a suggestion is sent', async () => {
    const view = render(AiChat, { props: sampleChatProps })
    const input = view.getByTestId('prompt-input-attach-button__input') as HTMLInputElement
    const transfer = new DataTransfer()
    transfer.items.add(new File(['hello'], 'notes.pdf', { type: 'application/pdf' }))
    input.files = transfer.files
    input.dispatchEvent(new Event('change', { bubbles: true }))
    await userEvent.type(view.getByRole('textbox', { name: 'Prompt' }), 'Half a question')
    await userEvent.click(
      view.getAllByRole('button', { name: 'Deploy a Next.js app from GitHub' })[0]!
    )
    await view.rerender({
      messages: thread,
      followUps: [{ id: 'f1', label: 'What changed?' }]
    })
    await userEvent.click(await view.findByRole('button', { name: 'What changed?' }))
    const sent = view.emitted('send') as [Event, unknown][]
    expect(sent.map((call) => call[1])).toEqual([
      'Deploy a Next.js app from GitHub',
      'What changed?'
    ])
    expect(view.getByRole('textbox', { name: 'Prompt' })).toHaveValue('Half a question')
    expect(view.getByTestId('prompt-input__files').textContent).toContain('notes.pdf')
  })

  it('shows Stop while loading, emits stop and marks the stopped response', async () => {
    const view = render(AiChat, { props: { messages: thread, loading: true } })
    await userEvent.click(view.getByRole('button', { name: 'Stop generating' }))
    expect(view.emitted('stop')).toHaveLength(1)
    await view.rerender({ messages: thread, loading: false })
    expect(view.container.textContent).toContain('You stopped this response.')
  })

  it('does not mark an earlier response when Stop ends a pending one', async () => {
    const pending = [
      ...thread,
      { id: 'u2', role: 'user', parts: [{ type: 'text', content: 'And next month?' }] }
    ] satisfies AiChatMessage[]
    const view = render(AiChat, { props: { messages: pending, loading: true } })
    expect(view.container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThan(0)
    await userEvent.click(view.getByRole('button', { name: 'Stop generating' }))
    await view.rerender({ messages: pending, loading: false })
    expect(view.container.textContent).not.toContain('You stopped this response.')
  })

  it('shows the error on the last response and emits retry with it', async () => {
    const view = render(AiChat, {
      props: { messages: thread, error: 'The connection was interrupted.' }
    })
    expect(view.container.textContent).toContain('The connection was interrupted.')
    await userEvent.click(view.getByRole('button', { name: 'Try again' }))
    const [[event, message]] = view.emitted('retry') as [[Event, AiChatMessage]]
    expect(event).toBeInstanceOf(Event)
    expect(message.id).toBe('a1')
  })

  it('shows the standard sentence for an error object', () => {
    const view = render(AiChat, { props: { messages: thread, error: new Error('fetch failed') } })
    expect(view.container.textContent).toContain('The connection was interrupted')
    expect(view.container.textContent).not.toContain('fetch failed')
  })

  it('floats the composer under the log, never inside it', () => {
    const view = render(AiChat, { props: { messages: thread } })
    const log = view.getByRole('log', { name: 'Conversation with the AI assistant' })
    const composer = view.getByRole('textbox', { name: 'Prompt' })
    expect(log.contains(composer)).toBe(false)
    expect(composer.closest('[data-testid="conversation__composer"]')).not.toBeNull()
  })

  it('centers the composer on the welcome page and moves it under the log after the first message', async () => {
    const view = render(AiChat)
    expect(view.queryByRole('log')).toBeNull()
    expect(view.getByRole('heading', { name: 'What can I help with?' })).toBeTruthy()
    await userEvent.type(
      view.getByRole('textbox', { name: 'Prompt' }),
      'Which plan am I on?{Enter}'
    )
    await waitFor(() => expect(view.emitted('send')).toHaveLength(1))
    await view.rerender({ messages: thread })
    const composer = view.getByRole('textbox', { name: 'Prompt' })
    expect(composer.closest('[data-testid="conversation__composer"]')).not.toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(composer))
  })

  it('emits feedback with the value and the rated message', async () => {
    await page.viewport(1280, 900)
    const view = render(AiChat, { props: { messages: thread } })
    await waitFor(() =>
      expect(view.getAllByRole('button', { name: 'Feedback' })[0]).not.toBeDisabled()
    )
    await userEvent.click(view.getAllByRole('button', { name: 'Feedback' })[0]!)
    await userEvent.click(await view.findByRole('menuitemradio', { name: 'Good response' }))
    await page.viewport(414, 896)
    const [[value, message]] = view.emitted('feedback') as [[string, AiChatMessage]]
    expect(value).toBe('up')
    expect(message.id).toBe('a1')
  })

  it('picks the model in the composer only, and the header shows the chat title', async () => {
    await page.viewport(1280, 900)
    const view = render(AiChat, {
      props: { ...sampleChatProps, messages: thread, activeKey: 'h2' }
    })
    const header = view.container.querySelector('header')!
    expect(within(header).queryByRole('button', { name: /Gemini|Claude/ })).toBeNull()
    expect(within(header).getByRole('heading', { level: 1 }).textContent?.trim()).not.toBe('')
    await userEvent.click(view.getByTestId('prompt-input-model-picker'))
    const panel = await waitFor(() => {
      const found = document.querySelector<HTMLElement>(
        '[data-testid="prompt-input-model-picker__panel"]'
      )
      expect(found).not.toBeNull()
      return found!
    })
    await userEvent.click(within(panel).getByRole('button', { name: /^Claude Opus 4\.5/ }))
    await page.viewport(414, 896)
    expect(view.emitted('update:modelKey')).toEqual([['claude-opus-4-5']])
  })

  it('emits the conversation actions of the More menu with the open conversation', async () => {
    const view = render(AiChat, { props: { messages: thread, activeKey: 'h2' } })
    await userEvent.click(view.getAllByRole('button', { name: 'More conversation actions' })[0]!)
    await userEvent.click(await view.findByRole('menuitem', { name: 'Rename' }))
    expect((view.emitted('rename-chat') as unknown[][])[0]?.[1]).toBe('h2')
    await userEvent.click(view.getAllByRole('button', { name: 'Share' })[0]!)
    expect((view.emitted('share-chat') as unknown[][])[0]?.[1]).toBe('h2')
  })

  it('asks before Delete removes the open conversation', async () => {
    const view = render(AiChat, {
      props: { ...sampleChatProps, messages: thread, activeKey: 'h2' }
    })
    await userEvent.click(view.getAllByRole('button', { name: 'More conversation actions' })[0]!)
    await userEvent.click(await view.findByRole('menuitem', { name: 'Delete' }))
    const dialog = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="alertdialog"], [role="dialog"]')
      expect(found).not.toBeNull()
      return found!
    })
    expect(dialog.textContent).toMatch(/^Delete “.+”\?/)
    expect(view.emitted('remove-chat')).toBeUndefined()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect((view.emitted('remove-chat') as unknown[][])[0]?.[1]).toBe('h2'))
  })

  it('turns a tool on from the composer "+" menu and shows it as a chip', async () => {
    const view = render(AiChat, { props: sampleChatProps })
    const plus = await waitFor(() => {
      const button = view.getByRole('button', { name: 'Attach files' })
      expect(button).toHaveAttribute('aria-haspopup')
      return button
    })
    await userEvent.click(plus)
    await userEvent.click(await view.findByRole('menuitemcheckbox', { name: /Web search/ }))
    expect(view.emitted('update:toolKeys')).toEqual([[['web-search']]])
    await userEvent.keyboard('{Escape}')
    expect(view.getByRole('list', { name: 'Enabled tools' })).toMatchTextContent('Web search')
  })

  it('opens the conversation history and starts a new chat from it', async () => {
    const view = render(AiChat, { props: { ...sampleChatProps, messages: thread } })
    await userEvent.click(view.getByRole('button', { name: 'Open conversation history' }))
    const drawer = await waitFor(() => {
      const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
      expect(dialog).not.toBeNull()
      return within(dialog!)
    })
    expect(drawer.getByText('Purge the cache after a deploy')).toBeTruthy()
    await userEvent.type(drawer.getByRole('searchbox', { name: 'Search conversations' }), 'purge')
    await waitFor(() =>
      expect(drawer.queryByText('Why does storefront return 502 errors?')).toBeNull()
    )
    expect(drawer.getByText('Purge the cache after a deploy')).toBeTruthy()
    await userEvent.click(drawer.getByRole('button', { name: 'New chat' }))
    expect(view.emitted('new-chat')).toHaveLength(1)
  })

  describe('phone history', () => {
    const openDrawer = async (view: ReturnType<typeof render>) => {
      await userEvent.click(view.getByRole('button', { name: 'Open conversation history' }))
      return waitFor(() => {
        const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
        expect(dialog).not.toBeNull()
        return within(dialog!)
      })
    }
    const threads = [
      { id: 'h1', title: 'Purge the cache', updatedAt: '2026-11-20T10:00:00Z' },
      { id: 'h2', title: 'Rotate the certificate', updatedAt: '2026-11-19T10:00:00Z' }
    ].map((item) => ({
      ...item,
      projectId: 'p1',
      age: '1 day',
      environment: 'production',
      modelLabel: 'Auto',
      providerIcon: 'az az-bot',
      products: []
    }))

    it('keeps a snoozed and a settled chat within reach', async () => {
      const view = render(AiChat, { props: { messages: thread, threads, projects: [] } })
      const drawer = await openDrawer(view)
      const row = (title: string) => within(drawer.getByText(title).closest('li')!)
      await userEvent.click(row('Purge the cache').getByRole('button', { name: 'Snooze thread' }))
      expect(await drawer.findByText('Snoozed (1)')).toBeTruthy()
      await userEvent.click(
        row('Rotate the certificate').getByRole('button', { name: 'Settle thread' })
      )
      const toggle = await drawer.findByRole('button', { name: 'Settled (1)' })
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      expect(drawer.queryByText('No conversations yet')).toBeNull()
      await userEvent.click(toggle)
      expect(toggle).toHaveAttribute('aria-expanded', 'true')
      await userEvent.click(
        row('Rotate the certificate').getByRole('button', { name: 'Reopen thread' })
      )
      await userEvent.click(row('Purge the cache').getByRole('button', { name: 'Unsnooze thread' }))
      await waitFor(() => expect(drawer.queryByText('Snoozed (1)')).toBeNull())
      expect(drawer.getByText('Purge the cache')).toBeTruthy()
      expect(drawer.getByText('Rotate the certificate')).toBeTruthy()
    })

    it('says a search matched nothing and clears it', async () => {
      const view = render(AiChat, { props: { messages: thread, threads, projects: [] } })
      const drawer = await openDrawer(view)
      const search = drawer.getByRole('searchbox', { name: 'Search conversations' })
      const spoken = recordAnnouncements()
      await userEvent.fill(search, 'zzz')
      await waitFor(() => expect(spoken.messages).toContain('No matching conversations'))
      spoken.stop()
      expect(await drawer.findByText('No matching conversations')).toBeTruthy()
      expect(drawer.queryByText('No conversations yet')).toBeNull()
      await userEvent.click(drawer.getByRole('button', { name: 'Clear filters' }))
      expect(await drawer.findByText('Purge the cache')).toBeTruthy()
      expect(search).toHaveValue('')
      await waitFor(() => expect(document.activeElement).toBe(search))
    })
  })

  describe('history panel', () => {
    beforeEach(async () => {
      await page.viewport(1280, 900)
    })
    afterEach(async () => {
      await page.viewport(414, 896)
    })

    const historyPanel = (view: ReturnType<typeof render>) =>
      waitFor(() => {
        const panel = view.container.querySelector<HTMLElement>('#ai-chat-history')
        expect(panel).not.toBeNull()
        return panel!
      })

    describe('discarding a draft', () => {
      useToastRegion()

      it('offers Undo, which brings the thread back', async () => {
        const view = render(AiChat, { props: { ...sampleChatProps, messages: thread } })
        const panel = within(await historyPanel(view))
        const title = 'Why does storefront return 502 errors?'
        expect(panel.getByText(title)).toBeTruthy()
        await userEvent.click(panel.getByRole('button', { name: 'Discard draft' }))
        await waitFor(() => expect(panel.queryByText(title)).toBeNull())
        const undo = await waitFor(() => {
          const button = Array.from(document.body.querySelectorAll('button')).find(
            (candidate) => candidate.textContent?.trim() === 'Undo'
          )
          expect(button).toBeTruthy()
          return button!
        })
        await userEvent.click(undo)
        await waitFor(() => expect(panel.getByText(title)).toBeTruthy())
      })
    })

    it('reports the conversation picked in the history', async () => {
      const view = render(AiChat, { props: { ...sampleChatProps, messages: thread } })
      const panel = within(await historyPanel(view))
      await userEvent.click(panel.getByText('Purge the cache after a deploy'))
      expect(view.emitted('update:activeKey')).toEqual([['h2']])
    })

    it('keeps the history row actions outside the row button', async () => {
      const view = render(AiChat, { props: { ...sampleChatProps, messages: thread } })
      const history = await historyPanel(view)
      expect(history.querySelectorAll('button button, button [tabindex]')).toHaveLength(0)
      const row = within(history).getByText('Purge the cache after a deploy').closest('li')!
      await userEvent.click(within(row).getByRole('button', { name: 'Settle thread' }))
      expect(within(history).getByRole('button', { name: 'Settled (2)' })).toBeTruthy()
      expect(view.emitted('update:activeKey')).toBeUndefined()
    })

    it('shows the product the thread started on and how many it touches', async () => {
      const view = render(AiChat, { props: { ...sampleChatProps, messages: thread } })
      const history = await historyPanel(view)
      const row = within(history).getByText('Why does storefront return 502 errors?').closest('li')!
      expect(row.querySelector('.az-applications')).not.toBeNull()
      expect(row.querySelector('.az-server')).toBeNull()
      expect(within(row).getByText('3')).toBeTruthy()
      const versioned = within(history).getByText('A WAF rule for login attempts').closest('li')!
      expect(within(versioned).getByText('v42')).toBeTruthy()
    })

    it('slides the panel closed and keeps it out of reach until it opens again', async () => {
      const view = render(AiChat, { props: { messages: thread } })
      const panel = await historyPanel(view)
      expect(panel).toHaveAttribute('data-state', 'open')
      expect(panel.classList.contains('transition-all')).toBe(true)
      await userEvent.click(view.getByRole('button', { name: 'Hide conversation history' }))
      expect(panel).toHaveAttribute('data-state', 'closed')
      expect(panel.inert).toBe(true)
      const toggle = view.getByRole('button', { name: 'Show conversation history' })
      expect(toggle).toHaveAttribute('aria-controls', 'ai-chat-history')
      await userEvent.click(toggle)
      expect(panel).toHaveAttribute('data-state', 'open')
      expect(panel.inert).toBe(false)
    })

    it('keeps Discard draft apart, last and in red in the touch menu of a row', async () => {
      const view = render(AiChat, { props: { ...sampleChatProps, messages: thread } })
      const panel = within(await historyPanel(view))
      const trigger = panel
        .getAllByRole('button', { name: 'Thread actions' })
        .find((button) =>
          button
            .closest('span.hidden')
            ?.parentElement?.querySelector('[aria-label="Discard draft"]')
        )!
      await userEvent.click(trigger)
      const items = await waitFor(() => {
        const found = Array.from(
          document.body.querySelectorAll<HTMLElement>(
            '[data-testid="ai-chat-history-actions__menu__panel"] [role="menuitem"]'
          )
        )
        expect(found.length).toBe(3)
        return found
      })
      const discard = items[items.length - 1]!
      expect(discard.textContent?.trim()).toBe('Discard draft')
      expect(discard.getAttribute('data-severity')).toBe('danger')
      expect(discard.closest('[role="group"]')).not.toBe(items[0]!.closest('[role="group"]'))
      await userEvent.keyboard('{Escape}')
    })
  })

  it('renders the history panel before mount and hides it below md, where the drawer holds the history', async () => {
    const view = render(AiChat, { props: { messages: thread } })
    const panel = view.container.querySelector<HTMLElement>('#ai-chat-history')
    expect(panel).not.toBeNull()
    expect(panel!.classList.contains('max-md:hidden')).toBe(true)
    await waitFor(() =>
      expect(view.getByRole('button', { name: 'Open conversation history' })).toBeTruthy()
    )
  })

  it('folds the history panel away from the header', async () => {
    const view = render(AiChat, { props: { messages: thread } })
    const toggle = view.getByRole('button', { name: 'Hide conversation history' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(toggle)
    const panel = view.container.querySelector<HTMLElement>('#ai-chat-history')
    expect(panel).toHaveAttribute('data-state', 'closed')
    expect(panel!.inert).toBe(true)
    expect(view.getByRole('button', { name: 'Show conversation history' })).toHaveAttribute(
      'aria-expanded',
      'false'
    )
  })

  describe('message actions', () => {
    beforeEach(async () => {
      await page.viewport(1280, 900)
    })
    afterEach(async () => {
      await page.viewport(414, 896)
    })

    const actionRows = (view: ReturnType<typeof render>) =>
      waitFor(() => {
        const rows = view.getAllByRole('group', { name: 'Message actions' })
        expect(rows).toHaveLength(2)
        return rows
      })
    const responseActions = async (view: ReturnType<typeof render>) =>
      (await actionRows(view)).at(-1)!

    it('emits share and branch with the response', async () => {
      const view = render(AiChat, { props: { messages: thread } })
      const row = await responseActions(view)
      await waitFor(() => expect(row).not.toHaveAttribute('data-compact'))
      await userEvent.click(within(row).getByRole('button', { name: 'Share' }))
      const [[shareEvent, shared]] = view.emitted('share') as [[Event, AiChatMessage]]
      expect(shareEvent).toBeInstanceOf(MouseEvent)
      expect(shared.id).toBe('a1')
      await waitFor(() =>
        expect(within(row).getByRole('button', { name: 'More actions' })).not.toBeDisabled()
      )
      await userEvent.click(within(row).getByRole('button', { name: 'More actions' }))
      await userEvent.click(await view.findByRole('menuitem', { name: 'Branch in new chat' }))
      const [[, branched]] = view.emitted('branch') as [[Event, AiChatMessage]]
      expect(branched.id).toBe('a1')
    })

    it('asks why after Bad response and sends the reason in a second feedback', async () => {
      const view = render(AiChat, { props: { messages: thread } })
      const row = await responseActions(view)
      await waitFor(() => expect(row).not.toHaveAttribute('data-compact'))
      await waitFor(() =>
        expect(within(row).getByRole('button', { name: 'Feedback' })).not.toBeDisabled()
      )
      await userEvent.click(within(row).getByRole('button', { name: 'Feedback' }))
      await userEvent.click(await view.findByRole('menuitemradio', { name: 'Bad response' }))
      expect(view.emitted('feedback')![0]).toEqual([
        'down',
        expect.objectContaining({ id: 'a1' }),
        undefined
      ])
      const dialog = await view.findByRole('dialog', { name: 'What went wrong?' })
      expect(within(row).getByTestId('chat-message-actions__feedback')).toHaveAttribute(
        'data-value',
        'down'
      )
      expect(within(row).queryByRole('status')).toBeNull()
      await userEvent.click(within(dialog).getByRole('radio', { name: 'Inaccurate or made up' }))
      await userEvent.click(within(dialog).getByRole('button', { name: 'Send feedback' }))
      expect(view.emitted('feedback')![1]).toEqual([
        'down',
        expect.objectContaining({ id: 'a1' }),
        { reason: 'inaccurate', details: '' }
      ])
    })

    it('edits a prompt, then pages back to the earlier version', async () => {
      const view = render(AiChat, { props: { messages: thread } })
      const [promptRow] = await actionRows(view)
      await userEvent.click(within(promptRow!).getByRole('button', { name: 'Edit message' }))
      const field = await view.findByRole('textbox', { name: 'Edit your message' })
      await userEvent.fill(field, 'Which plan is Acme on?')
      const editor = field.closest<HTMLElement>('[data-slot="prompt-input"]')!
      await userEvent.click(within(editor).getByRole('button', { name: 'Submit' }))
      const [[, edited, text]] = view.emitted('edit') as [[Event, AiChatMessage, string]]
      expect(edited.id).toBe('u1')
      expect(text).toBe('Which plan is Acme on?')
      const next: AiChatMessage[] = [
        { id: 'u2', role: 'user', parts: [{ type: 'text', content: text }] },
        { id: 'a2', role: 'assistant', parts: [{ type: 'text', content: 'Acme is on Business.' }] }
      ]
      await view.rerender({ messages: next })
      const pager = await view.findByRole('group', { name: 'Prompt versions' })
      expect(pager.textContent).toContain('Version 2 of 2')
      await userEvent.click(within(pager).getByRole('button', { name: 'Previous version' }))
      const [[versions]] = view.emitted('version-change') as [[AiChatMessage[]]]
      expect(versions.map((message) => message.id)).toEqual(['u1', 'a1'])
    })

    it('forgets the versions of a chat when another one is opened', async () => {
      const other: AiChatMessage[] = [
        { id: 'b1', role: 'user', parts: [{ type: 'text', content: 'Other question' }] },
        { id: 'b2', role: 'assistant', parts: [{ type: 'text', content: 'Other answer.' }] }
      ]
      for (const byApp of [false, true]) {
        const view = render(AiChat, {
          props: { ...sampleChatProps, messages: thread, activeKey: byApp ? 'h1' : null }
        })
        const [promptRow] = await actionRows(view)
        await userEvent.click(within(promptRow!).getByRole('button', { name: 'Edit message' }))
        const field = await view.findByRole('textbox', { name: 'Edit your message' })
        await userEvent.fill(field, 'Which plan is Acme on?')
        const editor = field.closest<HTMLElement>('[data-slot="prompt-input"]')!
        await userEvent.click(within(editor).getByRole('button', { name: 'Submit' }))
        if (byApp) await view.rerender({ activeKey: 'h2' })
        else {
          const panel = view.container.querySelector<HTMLElement>('#ai-chat-history')!
          await userEvent.click(within(panel).getByText('Purge the cache after a deploy'))
        }
        await view.rerender({ messages: other })
        await view.findByText('Other question')
        await nextTick()
        expect(view.queryByRole('group', { name: 'Prompt versions' })).toBeNull()
        view.unmount()
      }
    })

    it('keeps the versions when the app names the chat it just created', async () => {
      const view = render(AiChat, { props: { messages: thread, activeKey: null } })
      const row = await responseActions(view)
      await waitFor(() => expect(row).not.toHaveAttribute('data-compact'))
      await userEvent.click(within(row).getByRole('button', { name: 'Try again' }))
      await view.rerender({ activeKey: 'h1' })
      await view.rerender({
        messages: [
          thread[0]!,
          { id: 'a2', role: 'assistant', parts: [{ type: 'text', content: 'Business plan.' }] }
        ]
      })
      expect(await view.findByRole('group', { name: 'Response versions' })).toBeTruthy()
    })

    it('keeps a regenerated answer as a version paged from the action row', async () => {
      const view = render(AiChat, { props: { messages: thread } })
      const row = await responseActions(view)
      await waitFor(() => expect(row).not.toHaveAttribute('data-compact'))
      await userEvent.click(within(row).getByRole('button', { name: 'Try again' }))
      expect((view.emitted('retry') as [[Event, AiChatMessage]])[0][1].id).toBe('a1')
      await view.rerender({
        messages: [
          thread[0]!,
          { id: 'a2', role: 'assistant', parts: [{ type: 'text', content: 'Business plan.' }] }
        ]
      })
      const pager = await view.findByRole('group', { name: 'Response versions' })
      expect(await responseActions(view)).toContainElement(pager)
      await userEvent.click(within(pager).getByRole('button', { name: 'Previous version' }))
      const [[versions]] = view.emitted('version-change') as [[AiChatMessage[]]]
      expect(versions.map((message) => message.id)).toEqual(['u1', 'a1'])
    })
  })

  it('reads sources from the message metadata', async () => {
    const view = render(AiChat, {
      props: {
        messages: [
          thread[0],
          {
            ...thread[1],
            metadata: {
              sources: [{ title: 'Billing plans', href: 'https://example.com/docs/plans' }]
            }
          }
        ]
      }
    })
    const toggle = await waitFor(() => view.getByRole('button', { name: '1 source' }))
    const answer = view.getAllByRole('article').at(-1)!
    expect(answer.contains(toggle)).toBe(true)
    expect(toggle.closest('[role="group"]')).toBe(
      within(answer).getByRole('button', { name: 'Copy' }).closest('[role="group"]')
    )
    await userEvent.click(toggle)
    const row = await waitFor(() => view.getByRole('link', { name: /Billing plans/ }))
    expect(answer.contains(row)).toBe(false)
  })

  it('draws a tool call with the title the tools prop gives it', () => {
    const view = render(AiChat, {
      props: {
        messages: [
          thread[0],
          {
            id: 'a1',
            role: 'assistant',
            parts: [{ ...deploy, approval: undefined, state: 'complete' }]
          }
        ],
        tools: { deploy_workload: { title: 'Deploying storefront' } }
      }
    })
    expect(view.container.textContent).toContain('Deploying storefront')
    expect(view.container.textContent).toContain('deploy_workload')
  })

  it('asks for approval, emits approve and resolves the matching interrupt', async () => {
    const resolved: boolean[] = []
    const view = render(AiChat, {
      props: {
        messages: [thread[0], { id: 'a1', role: 'assistant', parts: [deploy] }],
        tools: { deploy_workload: { title: 'Deploying storefront', approveLabel: 'Deploy' } },
        interrupts: [
          {
            kind: 'tool-approval',
            toolCallId: 'other',
            resolveInterrupt: () => resolved.push(false)
          },
          {
            kind: 'tool-approval',
            toolCallId: 'call-1',
            resolveInterrupt: (approved: boolean) => resolved.push(approved)
          }
        ]
      }
    })
    await userEvent.click(view.getByRole('button', { name: 'Deploy' }))
    const [[event, call]] = view.emitted('approve') as [[Event, AiChatToolCallPart]]
    expect(event).toBeInstanceOf(Event)
    expect(call.id).toBe('call-1')
    expect(resolved).toEqual([true])
  })

  it('records an approved call as running under its card', () => {
    const view = render(AiChat, {
      props: {
        messages: [
          thread[0],
          {
            id: 'a1',
            role: 'assistant',
            parts: [
              {
                ...deploy,
                state: 'approval-responded',
                approval: { id: 'approval-1', needsApproval: true, approved: true }
              }
            ]
          }
        ]
      }
    })
    expect(view.container.querySelector('[data-testid="tool-approval"]')).toHaveAttribute(
      'data-status',
      'approved'
    )
    expect(view.container.querySelector('[data-testid="tool-call"]')).toHaveAttribute(
      'data-status',
      'running'
    )
  })

  it('shows a pending response while the reply has not started', () => {
    const view = render(AiChat, { props: { messages: [thread[0]], loading: true } })
    expect(view.container.textContent).toContain('Generating a response')
  })

  const answer = (parts: AiChatMessage['parts']): AiChatMessage[] => [
    thread[0]!,
    { id: 'a1', role: 'assistant', parts }
  ]

  it('draws image, audio, video and document parts with their components', async () => {
    const view = render(AiChat, {
      props: {
        messages: answer([
          { type: 'image', source: { type: 'url', value: 'https://example.com/a.png' } },
          {
            type: 'image',
            source: { type: 'data', value: 'iVBORw0KGgo=', mimeType: 'image/png' },
            metadata: { alt: 'Second chart' }
          },
          { type: 'audio', source: { type: 'url', value: 'https://example.com/a.webm' } },
          {
            type: 'video',
            source: { type: 'data', value: 'AAAA', mimeType: 'video/mp4' }
          },
          {
            type: 'document',
            source: { type: 'data', value: 'aGVsbG8=', mimeType: 'text/plain' },
            metadata: { name: 'notes.txt' }
          },
          { type: 'document', source: { type: 'file', value: 'file-1' } }
        ])
      }
    })
    const root = view.container
    expect(
      root.querySelector('[data-testid="video-player"] video')?.getAttribute('src') ??
        root.querySelector('[data-testid="video-player"] source')?.getAttribute('src')
    ).toBe('data:video/mp4;base64,AAAA')
    expect(root.querySelectorAll('[data-testid="file-preview"]')).toHaveLength(1)
    expect(root.textContent).toContain('notes.txt')
    expect(root.textContent).toContain('hello')
    expect(root.querySelector('[data-testid="audio-player"]')).toBeNull()
    await userEvent.click(view.getByRole('button', { name: 'Load audio' }))
    expect(root.querySelector('[data-testid="audio-player"] audio')).toHaveAttribute(
      'src',
      'https://example.com/a.webm'
    )
    await userEvent.click(view.getByRole('button', { name: 'Load image' }))
    expect(root.querySelectorAll('[data-testid="image-gallery"]')).toHaveLength(1)
    expect(root.querySelectorAll('[data-testid="image-gallery__item"]')).toHaveLength(2)
    expect(
      Array.from(root.querySelectorAll('[data-testid="image-gallery__item"]')).some(
        (item) =>
          item.querySelector('img[alt="Second chart"]') !== null ||
          item.textContent?.includes('Second chart')
      )
    ).toBe(true)
  })

  it('renders the Media variant', () => {
    const view = render(Media)
    expect(view.container.querySelector('[data-testid="image-gallery"]')).toBeTruthy()
    expect(view.container.textContent).toContain('traffic-report.csv')
    expect(view.container.querySelector('[data-testid="audio-player"]')).toBeTruthy()
    expect(
      view.container.querySelector('[data-from="user"] [data-testid="image-gallery"]')
    ).toBeTruthy()
    expect(view.container.textContent).toContain('"cacheHitRatio": 0.92')
    expect(view.getByRole('button', { name: 'Attach files' })).toBeTruthy()
  })

  it('draws activity parts and the activity messages before the turn as one step list', async () => {
    const view = render(AiChat, {
      props: {
        messages: [
          thread[0]!,
          {
            id: 'act',
            role: 'activity',
            parts: [
              {
                type: 'activity',
                activityType: 'search',
                content: { title: 'Reading the docs', status: 'complete' }
              }
            ]
          },
          {
            id: 'a1',
            role: 'assistant',
            parts: [
              {
                type: 'activity',
                activityType: 'compare',
                content: { status: 'cancelled', detail: 'Two builds' }
              },
              { type: 'text', content: 'Done.' }
            ]
          }
        ]
      }
    })
    const activity = view.container.querySelectorAll('[data-testid="agent-activity"]')
    expect(activity).toHaveLength(1)
    await userEvent.click(view.getByTestId('agent-activity__toggle'))
    const steps = activity[0]!.querySelectorAll('[data-testid="agent-activity__step"]')
    expect([...steps].map((step) => step.getAttribute('data-status'))).toEqual([
      'success',
      'canceled'
    ])
    expect(steps[0]!.textContent).toContain('Reading the docs')
    expect(steps[1]!.textContent).toContain('compare')
    expect(steps[1]!.textContent).toContain('Two builds')
  })

  it('draws a subagent with its answer and stops it', async () => {
    let stops = 0
    const view = render(AiChat, {
      props: {
        messages: answer([
          {
            type: 'subagent',
            subagent: {
              id: 'researcher-1',
              name: 'researcher',
              description: 'Comparing builds',
              status: 'running',
              messages: [
                { id: 'r1', role: 'assistant', parts: [{ type: 'text', content: 'Build 1042.' }] }
              ],
              stop: () => stops++
            }
          }
        ])
      }
    })
    const card = view.container.querySelector('[data-testid="subagent-card"]')!
    expect(card).toHaveAttribute('data-status', 'running')
    await userEvent.click(within(card as HTMLElement).getByRole('button', { name: /^Stop/ }))
    expect(stops).toBe(1)
  })

  it('maps a stopped subagent to canceled and a finished one to success', () => {
    const subagent = (status: 'error' | 'finished', message?: string): AiChatSubagentPart => ({
      type: 'subagent',
      subagent: {
        id: `researcher-${status}`,
        name: 'researcher',
        status,
        messages: [],
        error: message ? { message } : undefined
      }
    })
    const view = render(AiChat, {
      props: { messages: answer([subagent('error', 'Stopped'), subagent('finished')]) }
    })
    const cards = view.container.querySelectorAll('[data-testid="subagent-card"]')
    expect([...cards].map((card) => card.getAttribute('data-status'))).toEqual([
      'canceled',
      'success'
    ])
  })

  it('reads streaming and canceled tool calls', () => {
    const view = render(AiChat, {
      props: {
        messages: answer([
          { ...deploy, id: 'c1', approval: undefined, state: 'input-streaming' },
          { ...deploy, id: 'c2', approval: undefined, state: 'input-complete' },
          {
            type: 'tool-result',
            toolCallId: 'c2',
            content: '',
            state: 'complete',
            outcome: 'cancelled'
          }
        ])
      }
    })
    const calls = view.container.querySelectorAll('[data-testid="tool-call"]')
    expect([...calls].map((call) => call.getAttribute('data-status'))).toEqual([
      'streaming',
      'canceled'
    ])
  })

  it('asks a generic interrupt as a question and resolves it with the answer', async () => {
    const answers: unknown[] = []
    const question: AiChatInterrupt = {
      kind: 'generic',
      id: 'q-1',
      message: 'Which environment?',
      metadata: { options: [{ value: 'prod', label: 'Production' }, 'staging'] },
      status: 'pending',
      errors: [],
      resolveInterrupt: (value: unknown) => answers.push(value)
    }
    const view = render(AiChat, { props: { messages: thread, interrupts: [question] } })
    expect(view.getByRole('group', { name: 'Which environment?' })).toBeTruthy()
    const card = within(view.getByRole('group', { name: 'Which environment?' }))
    await userEvent.click(card.getByRole('radio', { name: 'Production' }))
    await userEvent.click(card.getByRole('button', { name: 'Submit' }))
    expect(answers).toEqual(['prod'])
    await view.rerender({ messages: thread, interrupts: [] })
    expect(view.container.querySelector('[data-testid="agent-question"]')).toHaveAttribute(
      'data-status',
      'success'
    )
  })

  it('shows the interrupt status and error, and Skip cancels it', async () => {
    let canceled = 0
    const question: AiChatInterrupt = {
      kind: 'generic',
      id: 'q-2',
      message: 'Name the bucket?',
      status: 'error',
      errors: [{ message: 'The name is taken.' }],
      resolveInterrupt: () => undefined,
      cancel: () => canceled++
    }
    const view = render(AiChat, { props: { messages: thread, interrupts: [question] } })
    const card = view.container.querySelector<HTMLElement>('[data-testid="agent-question"]')!
    expect(within(card).getByRole('textbox')).toBeTruthy()
    expect(view.container.textContent).toContain('The name is taken.')
    await userEvent.click(within(card).getByRole('button', { name: 'Skip' }))
    expect(canceled).toBe(1)
    await view.rerender({ messages: thread, interrupts: [] })
    expect(view.container.querySelector('[data-testid="agent-question"]')).toHaveAttribute(
      'data-status',
      'skipped'
    )
  })

  it('renders the Agent variant and keeps the answered question', async () => {
    const view = render(Agent)
    expect(view.container.querySelector('[data-testid="agent-activity"]')).toBeTruthy()
    expect(view.container.querySelector('[data-testid="subagent-card"]')).toHaveAttribute(
      'data-status',
      'success'
    )
    const card = within(view.getByRole('group', { name: 'How should I fix checkout?' }))
    await userEvent.click(card.getByRole('radio', { name: 'Roll back to build 1041' }))
    await userEvent.click(card.getByRole('button', { name: 'Submit' }))
    await waitFor(() =>
      expect(view.container.querySelector('[data-testid="agent-question"]')).toHaveAttribute(
        'data-status',
        'success'
      )
    )
  })

  it('passes edited arguments of an editable tool as editedArgs', async () => {
    const calls: unknown[][] = []
    const view = render(AiChat, {
      props: {
        messages: answer([deploy]),
        tools: { deploy_workload: { title: 'Deploying', approveLabel: 'Deploy', editable: true } },
        interrupts: [
          {
            kind: 'tool-approval',
            toolCallId: 'call-1',
            resolveInterrupt: (...args: unknown[]) => calls.push(args)
          }
        ]
      }
    })
    const approval = view.container.querySelector<HTMLElement>('[data-testid="tool-approval"]')!
    const field = within(approval).getByRole('textbox')
    const original = (field as HTMLTextAreaElement).value
    expect(JSON.parse(original)).toEqual({ workload: 'storefront' })
    await userEvent.clear(field)
    await userEvent.type(field, '{{"workload":"checkout"')
    expect(view.getByRole('button', { name: 'Deploy' })).toBeDisabled()
    await userEvent.type(field, '}')
    await userEvent.click(view.getByRole('button', { name: 'Deploy' }))
    expect(calls).toEqual([[true, { editedArgs: { workload: 'checkout' } }]])
    const [[, , input]] = view.emitted('approve') as [[Event, AiChatToolCallPart, unknown]]
    expect(input).toEqual({ workload: 'checkout' })
  })

  it('resolves an unedited editable tool with true only', async () => {
    const calls: unknown[][] = []
    const view = render(AiChat, {
      props: {
        messages: answer([deploy]),
        tools: { deploy_workload: { title: 'Deploying', approveLabel: 'Deploy', editable: true } },
        interrupts: [
          {
            kind: 'tool-approval',
            toolCallId: 'call-1',
            resolveInterrupt: (...args: unknown[]) => calls.push(args)
          }
        ]
      }
    })
    await userEvent.click(view.getByRole('button', { name: 'Deploy' }))
    expect(calls).toEqual([[true]])
  })

  it('shows the queue, sends while loading and emits remove-queued', async () => {
    const queue: AiChatQueuedMessage[] = [
      { id: 'w1', content: 'Then purge the cache' },
      {
        id: 'w2',
        content: {
          content: [
            { type: 'text', content: 'Read this log' },
            { type: 'image', source: { type: 'url', value: 'https://example.com/a.png' } }
          ]
        }
      }
    ]
    const view = render(AiChat, { props: { messages: thread, loading: true, queue } })
    const list = view.getByRole('list', { name: 'Queued messages' })
    expect(list.textContent).toContain('Then purge the cache')
    expect(list.textContent).toContain('Read this log')
    await userEvent.type(view.getByRole('textbox', { name: 'Prompt' }), 'And the logs')
    await userEvent.click(view.getByRole('button', { name: 'Submit' }))
    expect((view.emitted('send') as [[Event, string]])[0]![1]).toBe('And the logs')
    const [remove] = view.getAllByRole('button', { name: /^Remove/ })
    await userEvent.click(remove!)
    const [[event, item]] = view.emitted('remove-queued') as [[Event, AiChatQueuedMessage]]
    expect(event).toBeInstanceOf(Event)
    expect(item.id).toBe('w1')
  })

  it('announces the first queued message and the emptied queue', async () => {
    clearAnnouncer()
    const view = render(AiChat, { props: { messages: thread, loading: true, queue: [] } })
    expect(view.queryByRole('list', { name: 'Queued messages' })).toBeNull()
    const spoken = recordAnnouncements()
    await view.rerender({ queue: [{ id: 'w1', content: 'Then purge the cache' }] })
    await waitFor(() => expect(spoken.messages).toContain('1 message queued'))
    await view.rerender({ queue: [] })
    await waitFor(() => expect(spoken.messages).toContain('No messages queued'))
    spoken.stop()
  })

  it('does not send while loading without a queue', async () => {
    const view = render(AiChat, { props: { messages: thread, loading: true } })
    expect(view.queryByRole('button', { name: 'Submit' })).toBeNull()
  })

  it('offers older messages and emits load-more', async () => {
    const view = render(AiChat, { props: { messages: thread, moreMessages: true } })
    await userEvent.click(view.getByRole('button', { name: /earlier messages/i }))
    expect(view.emitted('load-more')!.length).toBeGreaterThan(0)
  })

  it('shows Reconnecting and Connection lost above the composer', async () => {
    const view = render(AiChat, { props: { messages: thread, connection: 'connected' } })
    await view.rerender({ messages: thread, connection: 'connecting' })
    expect(view.container.textContent).toContain('Reconnecting')
    await view.rerender({ messages: thread, connection: 'disconnected' })
    expect(view.container.textContent).toContain('Connection lost')
    await view.rerender({ messages: thread, connection: 'connected', resuming: true })
    expect(view.container.textContent).toContain('Reconnecting')
    await view.rerender({ messages: thread, connection: 'error', resuming: false })
    expect(view.container.textContent).toContain('Connection lost')
    expect(view.container.textContent).not.toContain('Reconnecting')
    await view.rerender({ messages: thread, connection: 'connected' })
    expect(view.container.textContent).not.toContain('Connection lost')
  })

  it('stays quiet while the first connection is still being made', async () => {
    const view = render(AiChat, { props: { messages: thread, connection: 'disconnected' } })
    expect(view.container.textContent).not.toContain('Connection lost')
    await view.rerender({ messages: thread, connection: 'connecting' })
    expect(view.container.textContent).not.toContain('Reconnecting')
  })

  it('draws a tool widget in a sandboxed frame and lets the app answer it', async () => {
    const replies: string[] = []
    const script = `addEventListener('message', (event) => { if (event.data && event.data.id === 7) parent.postMessage({ type: 'notify', payload: { message: event.data.result.ok } }, '*') }); parent.postMessage({ jsonrpc: '2.0', id: 7, method: 'ui/initialize', params: {} }, '*')`
    const widget: AiChatMessage = {
      id: 'a1',
      role: 'assistant',
      parts: [
        {
          type: 'ui-resource',
          resource: {
            uri: 'ui://billing/plan-picker',
            mimeType: 'text/html;profile=mcp-app',
            text: `<p>Plans</p><script>${script}<${'/'}script>`
          },
          toolCallId: 'call-1',
          toolName: 'pick_plan'
        }
      ]
    }
    const view = render(AiChat, {
      props: {
        messages: [thread[0], widget],
        tools: { pick_plan: { title: 'Plan picker' } },
        'onApp-message': (
          message: McpAppFrameMessage,
          _part: unknown,
          reply: (answer: McpAppFrameMessage) => void
        ) => {
          if (typeof message === 'object' && message && 'jsonrpc' in message) {
            reply({ jsonrpc: '2.0', id: 7, result: { ok: 'answered' } })
          } else replies.push(JSON.stringify(message))
        }
      }
    })
    await nextTick()
    const frame = view.container.querySelector('[data-testid="mcp-app-frame__view"]')
    expect(frame).toHaveAttribute('title', 'Plan picker')
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts')
    await waitFor(() =>
      expect(replies).toEqual([
        JSON.stringify({ type: 'notify', payload: { message: 'answered' } })
      ])
    )
  })

  it('sends the attached files as the multimodal content sendMessage takes', async () => {
    const view = render(AiChat, { props: { attachable: true } })
    const input = view.getByTestId('prompt-input-attach-button__input') as HTMLInputElement
    const transfer = new DataTransfer()
    transfer.items.add(new File(['hello'], 'notes.pdf', { type: 'application/pdf' }))
    transfer.items.add(
      new File([new Uint8Array([137, 80, 78, 71])], 'chart.png', { type: 'image/png' })
    )
    input.files = transfer.files
    input.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await userEvent.type(view.getByRole('textbox', { name: 'Prompt' }), 'Read these')
    await userEvent.click(view.getByRole('button', { name: 'Submit' }))
    await waitFor(() => expect(view.emitted('send')).toHaveLength(1))
    const [[event, content]] = view.emitted('send') as [[Event, AiChatContent]]
    expect(event).toBeInstanceOf(Event)
    expect(content.content).toEqual([
      { type: 'text', content: 'Read these' },
      {
        type: 'document',
        source: { type: 'data', value: 'aGVsbG8=', mimeType: 'application/pdf' },
        metadata: { name: 'notes.pdf' }
      },
      {
        type: 'image',
        source: { type: 'data', value: 'iVBORw==', mimeType: 'image/png' },
        metadata: { name: 'chart.png' }
      }
    ])
    expect(view.queryByTestId('prompt-input__files')).toBeNull()
  })

  it('shows Attach at the start, Dictate before Send and Start voice while empty', async () => {
    const view = render(AiChat)
    const box = view.getByTestId('prompt-input__box')
    const buttons = within(box).getAllByRole('button')
    expect(buttons[0]).toHaveAccessibleName('Attach files')
    const voice = within(box).getByRole('button', { name: 'Start voice conversation' })
    expect(buttons.at(-1)).toBe(voice)
    if (DICTATION)
      await expect
        .poll(() => within(box).getAllByRole('button').at(-2))
        .toHaveAccessibleName('Dictate')
    else expect(within(box).queryByRole('button', { name: 'Dictate' })).toBeNull()
    await userEvent.click(voice)
    expect(view.emitted('voice-start')).toHaveLength(1)
  })

  it('offers no attach control or voice control when they are turned off', () => {
    const view = render(AiChat, { props: { attachable: false, voice: false } })
    expect(view.queryByRole('button', { name: 'Attach files' })).toBeNull()
    expect(view.queryByRole('button', { name: 'Start voice conversation' })).toBeNull()
    expect(view.getByRole('button', { name: 'Submit' })).toBeDisabled()
  })

  it('draws the image and document a reader attached to a message', () => {
    const view = render(AiChat, {
      props: {
        messages: [
          {
            id: 'u1',
            role: 'user',
            parts: [
              { type: 'text', content: 'What is in this chart?' },
              {
                type: 'image',
                source: { type: 'data', value: 'iVBORw0KGgo=', mimeType: 'image/png' }
              },
              {
                type: 'document',
                source: { type: 'data', value: 'aGVsbG8=', mimeType: 'text/plain' },
                metadata: { name: 'notes.txt' }
              }
            ]
          }
        ]
      }
    })
    const turn = view.container.querySelector<HTMLElement>('[data-from="user"]')!
    expect(turn.textContent).toContain('What is in this chart?')
    expect(turn.querySelector('[data-testid="image-gallery"] img')).toBeTruthy()
    expect(turn.querySelector('[data-testid="file-preview"]')?.textContent).toContain('notes.txt')
  })

  it('draws a structured answer as JSON, streaming or failed', async () => {
    const view = render(AiChat, {
      props: {
        messages: answer([
          {
            type: 'structured-output',
            status: 'complete',
            raw: '{"plan":"Business"}',
            data: { plan: 'Business', seats: 12 }
          }
        ])
      }
    })
    const code = view.container.querySelector('[data-testid="code-block"]')
    expect(code?.textContent).toContain('"seats": 12')
    await view.rerender({
      messages: answer([
        {
          type: 'structured-output',
          status: 'streaming',
          raw: '{"plan":"Busi',
          partial: { plan: 'Busi' }
        }
      ]),
      loading: true
    })
    expect(view.container.querySelector('[data-testid="code-block"]')?.textContent).toContain(
      '"plan": "Busi"'
    )
    await view.rerender({
      messages: answer([
        {
          type: 'structured-output',
          status: 'error',
          raw: '',
          errorMessage: 'The plan is missing.'
        }
      ]),
      loading: false
    })
    expect(view.container.textContent).toContain('The structured answer failed')
    expect(view.container.textContent).toContain('The plan is missing.')
  })

  it('draws the text and images of a rich tool result instead of JSON', async () => {
    const view = render(AiChat, {
      props: {
        messages: answer([
          {
            type: 'tool-call',
            id: 'call-9',
            name: 'render_chart',
            arguments: '{}',
            state: 'complete'
          },
          {
            type: 'tool-result',
            toolCallId: 'call-9',
            state: 'complete',
            content: [
              { type: 'text', content: 'Requests over the last hour.' },
              {
                type: 'image',
                source: {
                  type: 'data',
                  value:
                    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
                  mimeType: 'image/png'
                }
              }
            ]
          }
        ])
      }
    })
    const call = view.container.querySelector<HTMLElement>('[data-testid="tool-call"]')!
    await userEvent.click(within(call).getAllByRole('button')[0]!)
    await waitFor(
      () => expect(call.querySelector('[data-testid="image-gallery"] img')).toBeTruthy(),
      { timeout: 3000 }
    )
    expect(call.textContent).toContain('Requests over the last hour.')
    expect(call.textContent).not.toContain('"type"')
  })

  it('shows why the answers were not sent and emits retry-interrupts', async () => {
    const view = render(AiChat, {
      props: {
        messages: thread,
        interruptErrors: [{ message: 'The server did not answer.', retryable: true }]
      }
    })
    expect(view.container.textContent).toContain('Your answer was not sent')
    expect(view.container.textContent).toContain('The server did not answer.')
    await userEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry-interrupts')).toHaveLength(1)
    await view.rerender({
      messages: thread,
      interruptErrors: [{ message: 'The request expired.', retryable: false }]
    })
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('asks an unbound interrupt and hands the answer to the app', async () => {
    const unbound: AiChatInterrupt = {
      kind: 'unbound',
      id: 'wf-1',
      message: 'Approve the purchase order?',
      metadata: { options: ['Approve', 'Reject'] },
      status: 'pending',
      errors: []
    }
    const view = render(AiChat, { props: { messages: thread, interrupts: [unbound] } })
    const card = within(view.getByRole('group', { name: 'Approve the purchase order?' }))
    expect(card.queryByRole('button', { name: 'Skip' })).toBeNull()
    await userEvent.click(card.getByRole('radio', { name: 'Approve' }))
    await userEvent.click(card.getByRole('button', { name: 'Submit' }))
    const [[event, interrupt, value]] = view.emitted('answer-interrupt') as [
      [Event, AiChatInterrupt, string]
    ]
    expect(event).toBeInstanceOf(Event)
    expect(interrupt.id).toBe('wf-1')
    expect(value).toBe('Approve')
    await waitFor(() =>
      expect(view.container.querySelector('[data-testid="agent-question"]')).toHaveAttribute(
        'data-status',
        'running'
      )
    )
  })

  it('shows placeholders while the conversation is restored', () => {
    const view = render(AiChat, { props: { hydrating: true } })
    expect(view.getByRole('status', { name: 'Loading the conversation' })).toBeTruthy()
    expect(view.container.querySelectorAll('[data-testid="skeleton"]').length).toBeGreaterThan(0)
    expect(view.queryByText('What can I help with?')).toBeNull()
    expect(view.getByRole('textbox', { name: 'Prompt' })).toBeDisabled()
  })

  it('says a response is being generated in another tab', async () => {
    const view = render(AiChat, { props: { messages: thread, sessionGenerating: true } })
    expect(view.container.textContent).toContain('Responding in another tab')
    await view.rerender({ messages: thread, sessionGenerating: true, loading: true })
    expect(view.container.textContent).not.toContain('Responding in another tab')
  })

  it('asks a tool the reader answers and emits the addToolResult payload', async () => {
    const pick: AiChatToolCallPart = {
      type: 'tool-call',
      id: 'call-7',
      name: 'pick_region',
      arguments: '{}',
      state: 'input-complete'
    }
    const view = render(AiChat, {
      props: {
        messages: answer([pick]),
        tools: {
          pick_region: {
            title: 'Picking a region',
            question: 'Which region should serve storefront?',
            answerable: true,
            options: [
              { value: 'us-east', label: 'US East' },
              { value: 'eu-west', label: 'EU West' }
            ]
          }
        }
      }
    })
    const card = within(view.getByRole('group', { name: 'Which region should serve storefront?' }))
    await userEvent.click(card.getByRole('radio', { name: 'EU West' }))
    await userEvent.click(card.getByRole('button', { name: 'Submit' }))
    const [[event, result]] = view.emitted('answer-tool') as [[Event, unknown]]
    expect(event).toBeInstanceOf(Event)
    expect(result).toEqual({ toolCallId: 'call-7', tool: 'pick_region', output: 'eu-west' })
    await view.rerender({
      messages: answer([{ ...pick, state: 'complete', output: 'eu-west' }]),
      tools: { pick_region: { title: 'Picking a region', answerable: true } }
    })
    expect(view.container.querySelector('[data-testid="agent-question"]')).toBeNull()
    expect(view.container.querySelector('[data-testid="tool-call"]')).toHaveAttribute(
      'data-status',
      'success'
    )
  })
})

describe('ai/ai-chat tool and structured slots', () => {
  interface ToolView {
    call: AiChatToolCallPart
    result?: AiChatToolResultPart
    status: string
    tool?: AiChatTool
  }

  interface StructuredView {
    part: AiChatStructuredOutputPart
    data: unknown
  }

  const prompt: AiChatMessage = {
    id: 'u1',
    role: 'user',
    parts: [{ type: 'text', content: 'How is acme-store doing?' }]
  }

  const answer = (parts: AiChatMessage['parts']): AiChatMessage[] => [
    prompt,
    { id: 'a1', role: 'assistant', parts }
  ]

  const metrics: AiChatToolCallPart = {
    type: 'tool-call',
    id: 'metrics-call',
    name: 'get_metrics',
    arguments: '{"workload":"acme-store"}',
    state: 'complete'
  }

  const metricsResult: AiChatToolResultPart = {
    type: 'tool-result',
    toolCallId: 'metrics-call',
    state: 'complete',
    content: '{"requests":8400000}'
  }

  it('shows the view under a completed call with the call, its result, status and tool', async () => {
    const seen: ToolView[] = []
    const tools = { get_metrics: { title: 'Reading the metrics' } }
    const view = render(AiChat, {
      props: { messages: answer([metrics, metricsResult]), tools },
      slots: {
        tool: (props: ToolView) => {
          seen.push(props)
          return props.call.name === 'get_metrics'
            ? h('p', { 'data-testid': 'metrics-view' }, '8.4 million requests')
            : null
        }
      }
    })
    const own = await view.findByTestId('metrics-view')
    const row = view.getByTestId('tool-call')
    expect(row).toHaveAttribute('data-status', 'success')
    expect(row.contains(own)).toBe(false)
    expect(row.compareDocumentPosition(own) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(own.textContent).toBe('8.4 million requests')
    const last = seen[seen.length - 1]!
    expect(last.call.id).toBe('metrics-call')
    expect(last.result?.toolCallId).toBe('metrics-call')
    expect(last.status).toBe('success')
    expect(last.tool).toEqual({ title: 'Reading the metrics' })
  })

  it('adds nothing under a call the view returns nothing for', async () => {
    const messages = answer([{ ...metrics, name: 'purge_cache' }, metricsResult])
    const plain = render(AiChat, { props: { messages } })
    const plainRow = await plain.findByTestId('tool-call')
    const siblings = plainRow.parentElement!.children.length
    plain.unmount()
    const seen: ToolView[] = []
    const view = render(AiChat, {
      props: { messages },
      slots: {
        tool: (props: ToolView) => {
          seen.push(props)
          return props.call.name === 'get_metrics'
            ? h('p', { 'data-testid': 'metrics-view' }, 'Metrics')
            : null
        }
      }
    })
    const row = await view.findByTestId('tool-call')
    expect(seen.length).toBeGreaterThan(0)
    expect(seen[seen.length - 1]!.call.name).toBe('purge_cache')
    expect(seen[seen.length - 1]!.tool).toBeUndefined()
    expect(view.queryByTestId('metrics-view')).toBeNull()
    expect(row.parentElement!.children).toHaveLength(siblings)
  })

  it('keeps the view out while an approval is pending or denied', async () => {
    const pending: AiChatToolCallPart = {
      ...metrics,
      state: 'approval-requested',
      approval: { id: 'approval-1', needsApproval: true }
    }
    const tool = () => h('p', { 'data-testid': 'metrics-view' }, 'Metrics')
    const view = render(AiChat, {
      props: { messages: answer([pending]) },
      slots: { tool }
    })
    await view.findByTestId('tool-approval')
    expect(view.queryByTestId('metrics-view')).toBeNull()
    await view.rerender({
      messages: answer([
        {
          ...pending,
          state: 'approval-responded',
          approval: { id: 'approval-1', needsApproval: true, approved: false }
        }
      ])
    })
    await nextTick()
    expect(view.queryByTestId('metrics-view')).toBeNull()
    await view.rerender({
      messages: answer([
        {
          ...pending,
          state: 'complete',
          approval: { id: 'approval-1', needsApproval: true, approved: true }
        },
        metricsResult
      ])
    })
    expect(await view.findByTestId('metrics-view')).toBeTruthy()
  })

  it('draws a structured answer through the slot in place of its JSON, partial while it streams', async () => {
    const seen: StructuredView[] = []
    const structured = (props: StructuredView) => {
      seen.push(props)
      return h('p', { 'data-testid': 'plan-view' }, JSON.stringify(props.data))
    }
    const view = render(AiChat, {
      props: {
        messages: answer([
          {
            type: 'structured-output',
            status: 'streaming',
            raw: '{"plan":"Busi',
            partial: { plan: 'Busi' }
          }
        ]),
        loading: true
      },
      slots: { structured }
    })
    expect((await view.findByTestId('plan-view')).textContent).toBe('{"plan":"Busi"}')
    expect(seen[seen.length - 1]!.part.status).toBe('streaming')
    expect(view.container.querySelector('[data-testid="code-block"]')).toBeNull()
    await view.rerender({
      messages: answer([
        {
          type: 'structured-output',
          status: 'complete',
          raw: '{"plan":"Business","seats":12}',
          partial: { plan: 'Business' },
          data: { plan: 'Business', seats: 12 }
        }
      ]),
      loading: false
    })
    await waitFor(() =>
      expect(view.getByTestId('plan-view').textContent).toBe('{"plan":"Business","seats":12}')
    )
    expect(view.container.querySelector('[data-testid="code-block"]')).toBeNull()
  })

  it('keeps the JSON when the structured view returns nothing, and the alert when it failed', async () => {
    const calls: StructuredView[] = []
    const view = render(AiChat, {
      props: {
        messages: answer([
          {
            type: 'structured-output',
            status: 'streaming',
            raw: '{"plan":"Busi',
            partial: { plan: 'Busi' }
          }
        ]),
        loading: true
      },
      slots: {
        structured: (props: StructuredView) => {
          calls.push(props)
          return null
        }
      }
    })
    await waitFor(() =>
      expect(view.container.querySelector('[data-testid="code-block"]')?.textContent).toContain(
        '"plan": "Busi"'
      )
    )
    expect(calls[calls.length - 1]!.data).toEqual({ plan: 'Busi' })
    expect(view.container.querySelector('[data-testid="code-block"]')).toHaveAttribute(
      'aria-busy',
      'true'
    )
    await view.rerender({
      messages: answer([
        {
          type: 'structured-output',
          status: 'complete',
          raw: '{"plan":"Business"}',
          data: { plan: 'Business' }
        }
      ]),
      loading: false
    })
    await waitFor(() =>
      expect(view.container.querySelector('[data-testid="code-block"]')?.textContent).toContain(
        '"plan": "Business"'
      )
    )
    expect(view.container.querySelector('[data-testid="code-block"]')).not.toHaveAttribute(
      'aria-busy'
    )
    calls.length = 0
    await view.rerender({
      messages: answer([
        {
          type: 'structured-output',
          status: 'error',
          raw: '',
          errorMessage: 'The plan is missing.'
        }
      ])
    })
    await waitFor(() =>
      expect(view.container.textContent).toContain('The structured answer failed')
    )
    expect(view.container.textContent).toContain('The plan is missing.')
    expect(calls).toHaveLength(0)
  })

  it('shows the app components of the ToolViews variant beside the rows', async () => {
    const view = render(ToolViews)
    const figures = await view.findByRole('group', { name: 'shop.example.com, last hour' })
    expect(figures.textContent).toContain('Cache hit ratio')
    expect(figures.querySelectorAll('[data-testid="stat-tile"]')).toHaveLength(4)
    const [metricsRow, purgeRow] = view.getAllByTestId('tool-call')
    expect(view.getAllByTestId('tool-call')).toHaveLength(2)
    expect(
      metricsRow!.compareDocumentPosition(figures) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(
      figures.compareDocumentPosition(purgeRow!) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(view.getAllByRole('group', { name: 'shop.example.com, last hour' })).toHaveLength(1)
    const diagnosis = view.getByLabelText('Workload diagnosis')
    expect(diagnosis.textContent).toContain('Healthy')
    expect(diagnosis.textContent).toContain('shop.example.com')
    expect(diagnosis.textContent).toContain('Keep the current cache settings')
    expect(diagnosis.closest('[data-testid="code-block"]')).toBeNull()
    const blocks = Array.from(view.container.querySelectorAll('[data-testid="code-block"]'))
    expect(blocks.some((block) => block.textContent?.includes('Healthy'))).toBe(false)
  })
})

describe('ai/ai-chat Generative variant', () => {
  it('draws the render_ui tree under its row with the catalog components', async () => {
    const view = render(Generative)
    const answer = await view.findByRole('region', { name: 'Cache of acme-store' })
    const row = view.getAllByTestId('tool-call')[0]!
    expect(row.getAttribute('data-status')).toBe('success')
    expect(row.compareDocumentPosition(answer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await waitFor(() =>
      expect(answer.querySelectorAll('[data-testid="stat-tile"]')).toHaveLength(3)
    )
    await waitFor(() =>
      expect(within(answer).getByLabelText(/Requests of acme-store/)).toBeTruthy()
    )
    expect(within(answer).getByLabelText('Cache settings of acme-store').textContent).toContain(
      '1 hour'
    )
    expect(await within(answer).findByRole('button', { name: 'Purge the cache' })).toBeTruthy()
    expect(answer.querySelector('[data-testid="generative-view__issue"]')).toBeNull()
  })

  it('draws the structured tree in place of its JSON', async () => {
    const view = render(Generative)
    const answer = await view.findByRole('region', { name: 'WAF events this week' })
    await waitFor(() => expect(answer.textContent).toContain('SQL injection attempts blocked'))
    const blocks = Array.from(view.container.querySelectorAll('[data-testid="code-block"]'))
    expect(blocks.some((block) => block.textContent?.includes('TimelineItem'))).toBe(false)
  })

  it('sends an allowed action back as a prompt', async () => {
    const view = render(Generative)
    const answer = await view.findByRole('region', { name: 'Cache of acme-store' })
    await userEvent.click(await within(answer).findByRole('button', { name: 'Purge the cache' }))
    await waitFor(() =>
      expect(view.container.textContent).toContain('Purge the cache of acme-store')
    )
  })

  it('holds placeholders while the render_ui arguments stream', async () => {
    const call: AiChatToolCallPart = {
      type: 'tool-call',
      id: 'render-call',
      name: 'render_ui',
      arguments:
        '{"tree":[{"component":"StatTileGroup","key":"cache","children":[{"component":"Stat',
      state: 'input-streaming'
    }
    const view = render(AiChat, {
      props: {
        messages: [
          { id: 'u1', role: 'user', parts: [{ type: 'text', content: 'Show the cache' }] },
          {
            id: 'a1',
            role: 'assistant',
            parts: [{ type: 'text', content: 'Drawing the cache of acme-store.' }, call]
          }
        ],
        loading: true
      },
      slots: {
        tool: (props: { call: AiChatToolCallPart; status: string }) =>
          h(GenerativeView, {
            tree: [{ component: 'StatTileGroup', key: 'cache', children: [{ component: 'Stat' }] }],
            streaming: props.status === 'streaming',
            ariaLabel: 'Cache'
          })
      }
    })
    const answer = await view.findByRole('region', { name: 'Cache' })
    expect(answer).toHaveAttribute('aria-busy', 'true')
    await waitFor(() =>
      expect(answer.querySelector('[data-testid="generative-view__pending"]')).not.toBeNull()
    )
    expect(answer.querySelector('[data-testid="generative-view__issue"]')).toBeNull()
  })
})

describe('ai/ai-chat history prop (A7-R6-11)', () => {
  it('leaves out the history panel and both of its header toggles when history is false', async () => {
    const view = render(AiChat, { props: { history: false } })
    await view.findByRole('heading', { level: 1 })
    expect(view.queryByRole('button', { name: 'Open conversation history' })).toBeNull()
    expect(view.queryByRole('button', { name: /(Show|Hide) conversation history/ })).toBeNull()
    expect(document.getElementById('ai-chat-history')).toBeNull()
  })
})

describe('ai/ai-chat labels', () => {
  it('rewords its start screen and history through labels', () => {
    const view = render(AiChat, {
      props: { labels: { startTitle: 'Como posso ajudar?', history: 'Histórico de conversas' } }
    })
    expect(view.getByRole('heading', { name: 'Como posso ajudar?' })).toBeTruthy()
    expect(document.getElementById('ai-chat-history')?.getAttribute('aria-label')).toBe(
      'Histórico de conversas'
    )
    expect(view.getByTestId('ai-chat__disclaimer').textContent).toContain(
      'The AI assistant can make mistakes.'
    )
  })
})
