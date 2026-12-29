import { render, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import AiChat, { type AiChatArtifact } from '../../../../blocks/ai/ai-chat/ai-chat.vue'
import type { AiChatMessage } from '../../../utils/ai-chat'

const messages: AiChatMessage[] = [
  { id: 'u1', role: 'user', parts: [{ type: 'text', content: 'Write the purge guide' }] },
  { id: 'a1', role: 'assistant', parts: [{ type: 'text', content: 'The guide is ready.' }] }
]
const guide: AiChatArtifact = {
  id: 'guide',
  title: 'purge-guide.md',
  type: 'document',
  format: 'Markdown',
  versions: [{ messageId: 'a1', content: '# Purge guide\n\nPurge **one URL** at a time.' }]
}
const query: AiChatArtifact = {
  id: 'query',
  title: 'orders.sql',
  language: 'sql',
  format: 'SQL',
  versions: [{ messageId: 'a1', content: 'select 1' }]
}

describe('ai/ai-chat documents on a desktop', () => {
  beforeEach(async () => {
    await page.viewport(1280, 900)
  })
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it('shows no card, panel or resize handle without documents', () => {
    const view = render(AiChat, { props: { messages } })
    expect(view.queryByRole('separator')).toBeNull()
    expect(view.container.querySelector('[data-artifact-open]')).toBeNull()
  })

  it('opens the newest document by itself and reports its key', async () => {
    const view = render(AiChat, { props: { messages, artifacts: [guide, query] } })
    expect(await view.findByRole('region', { name: 'orders.sql' })).toBeTruthy()
    expect(view.emitted('update:artifactKey')).toEqual([['query']])
    expect(view.getByRole('button', { name: 'Open purge-guide.md' })).toBeTruthy()
  })

  it('keeps the document the app opens first', async () => {
    const view = render(AiChat, {
      props: { messages, artifacts: [guide, query], artifactKey: 'guide' }
    })
    expect(await view.findByRole('region', { name: 'purge-guide.md' })).toBeTruthy()
    expect(view.emitted('update:artifactKey')).toBeUndefined()
  })

  it('opens the first document of a running chat without losing the typed prompt or the focus', async () => {
    const view = render(AiChat, { props: { messages } })
    const prompt = view.getByRole('textbox', { name: 'Prompt' })
    await userEvent.click(prompt)
    await userEvent.type(prompt, 'And by tag?')
    await view.rerender({ messages, artifacts: [guide] })
    expect(await view.findByRole('region', { name: 'purge-guide.md' })).toBeTruthy()
    expect(view.getByRole('textbox', { name: 'Prompt' })).toBe(prompt)
    expect(prompt).toHaveValue('And by tag?')
    expect(document.activeElement).toBe(prompt)
  })

  it('draws a Markdown document as text and closes to null', async () => {
    const view = render(AiChat, { props: { messages, artifacts: [guide] } })
    const panel = await view.findByRole('region', { name: 'purge-guide.md' })
    await waitFor(() => expect(panel.querySelector('strong')).toHaveTextContent('one URL'))
    await userEvent.click(view.getByRole('button', { name: 'Close purge-guide.md' }))
    expect(view.emitted('update:artifactKey')?.at(-1)).toEqual([null])
    await waitFor(() => expect(view.queryByRole('region', { name: 'purge-guide.md' })).toBeNull())
    expect(view.queryByRole('separator')).toBeNull()
  })

  it('lets the app draw its own pane in place of the document panel', () => {
    const view = render(AiChat, {
      props: { messages, artifacts: [guide] },
      slots: { canvas: '<p>My pane</p>' }
    })
    expect(view.getByText('My pane')).toBeTruthy()
    expect(view.queryByRole('region', { name: 'purge-guide.md' })).toBeNull()
  })
})

describe('ai/ai-chat documents on a phone', () => {
  it('opens a document only when the reader taps Open', async () => {
    await page.viewport(390, 844)
    try {
      const view = render(AiChat, { props: { messages, artifacts: [guide] } })
      const open = await view.findByRole('button', { name: 'Open purge-guide.md' })
      expect(view.queryByRole('dialog')).toBeNull()
      expect(view.emitted('update:artifactKey')).toBeUndefined()
      await userEvent.click(open)
      const drawer = await view.findByRole('dialog')
      expect(drawer).toMatchTextContent('Purge one URL at a time.')
      expect(view.emitted('update:artifactKey')).toEqual([['guide']])
    } finally {
      await page.viewport(414, 896)
    }
  })
})
