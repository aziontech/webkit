import './reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { type Component, h } from 'vue'

import AgentQuestionDefault from '../../examples/agent-question/default.vue'
import AgentActivity from '../components/ai/agent-activity/agent-activity.vue'
import ConversationHistory from '../components/ai/conversation-history/conversation-history.vue'
import PromptQueue from '../components/ai/prompt-queue/prompt-queue.vue'
import StreamingResponse from '../components/ai/streaming-response/streaming-response.vue'
import DocMarkdown from '../components/docs/doc-markdown/doc-markdown.vue'
import DocProse from '../components/docs/doc-prose/doc-prose.vue'

const DocPage = (props: { source: string }) => h(DocProse, null, () => h(DocMarkdown, props))
DocPage.props = ['source']

const mount = (
  component: object | typeof DocPage,
  props: Record<string, unknown> = {},
  width = 640,
  dir = 'rtl'
) =>
  render({
    render: () => h('div', { dir, style: `width: ${width}px` }, [h(component as Component, props)])
  })

function byText(root: Element, text: string): DOMRect {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    if (walker.currentNode.textContent?.trim() !== text) continue
    const range = document.createRange()
    range.selectNodeContents(walker.currentNode)
    return range.getBoundingClientRect()
  }
  throw new Error(`no text "${text}"`)
}

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('AI text in right-to-left (styled)', () => {
  it('starts a step title and description beside the status glyph', async () => {
    await page.viewport(1280, 900)
    const { container } = mount(AgentActivity, {
      steps: [
        { key: 'a', title: 'Reading files', description: 'cache.md', status: 'success' },
        { key: 'b', title: 'Writing', status: 'pending' }
      ],
      open: true
    })
    const glyph = container
      .querySelector('[data-slot="agent-activity-media"]')!
      .getBoundingClientRect()
    for (const text of ['Reading files', 'cache.md']) {
      const gap = glyph.left - byText(container, text).right
      expect(gap).toBeGreaterThanOrEqual(0)
      expect(gap).toBeLessThan(20)
    }
  })

  it('keeps a queued message beside its marker, on one line and clamped', async () => {
    await page.viewport(1280, 900)
    const long = 'Check the asset path of every image. '.repeat(12).trim()
    const { container } = mount(PromptQueue, {
      items: [
        { id: 'a', text: 'Purge the cache' },
        { id: 'b', text: long }
      ]
    })
    const markers = container.querySelectorAll('[data-testid="prompt-queue__marker"]')
    for (const [index, text] of ['Purge the cache', long].entries()) {
      const gap = markers[index]!.getBoundingClientRect().left - byText(container, text).right
      expect(gap).toBeGreaterThanOrEqual(0)
      expect(gap).toBeLessThan(20)
    }
  })

  it('starts an option label on the edge of its description', async () => {
    await page.viewport(1280, 900)
    const { container } = mount(AgentQuestionDefault)
    const label = byText(container, 'Staging')
    expect(Math.abs(label.right - byText(container, 'Preview traffic only.').right)).toBeLessThan(2)
  })

  it('starts chat, description and project titles at the inline start of the row', async () => {
    await page.viewport(1280, 900)
    const { container } = mount(
      ConversationHistory,
      {
        projects: [{ id: 'p', title: 'acme' }],
        items: [
          { id: 'a', title: 'Purge', updatedAt: '2026-11-11T14:20:00Z' },
          { id: 'b', title: 'Rules', description: 'Draft', updatedAt: '2026-11-11T14:20:00Z' }
        ],
        now: '2026-11-11T15:00:00Z'
      },
      320
    )
    await waitFor(() => byText(container, 'Purge'))
    const row = container.querySelector('[data-slot="conversation-history-item"]')!
    const start =
      row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingInlineStart)
    for (const text of ['Purge', 'Rules', 'Draft'])
      expect(Math.abs(start - byText(container, text).right)).toBeLessThan(3)
    const folder = container.querySelector('.az-folder, .az-folder-open')!.getBoundingClientRect()
    const gap = folder.left - byText(container, 'acme').right
    expect(gap).toBeGreaterThanOrEqual(0)
    expect(gap).toBeLessThan(24)
  })
})

describe('AI answer details (styled)', () => {
  it.each([
    ['StreamingResponse', StreamingResponse, 'content'],
    ['DocMarkdown', DocPage, 'source']
  ])(
    'keeps the same space above and below a display formula in %s',
    async (_name, component, prop) => {
      await page.viewport(1280, 900)
      const { container } = mount(
        component,
        { [prop]: 'Before.\n\n$$\n\\frac{a}{b}\n$$\n\nAfter.' },
        640,
        'ltr'
      )
      await waitFor(() => expect(container.querySelector('.katex-display')).toBeTruthy(), {
        timeout: 5000
      })
      const formula = container.querySelector('.katex-display')!
      await waitFor(() => expect(getComputedStyle(formula).display).toBe('block'))
      const box = formula.getBoundingClientRect()
      const above = box.top - byText(container, 'Before.').bottom
      const below = byText(container, 'After.').top - box.bottom
      expect(above).toBeGreaterThan(12)
      expect(Math.abs(above - below)).toBeLessThan(3)
    }
  )

  it('never wraps the new-tab glyph away from the last word of the link', async () => {
    await page.viewport(1280, 900)
    for (let width = 90; width <= 220; width += 5) {
      const view = mount(
        StreamingResponse,
        { content: 'Read [Azion documentation](https://www.example.com/docs).' },
        width,
        'ltr'
      )
      const glyph = view.container.querySelector('.az-external-link')!.getBoundingClientRect()
      const link = view.getByRole('link').firstChild!
      const range = document.createRange()
      range.setStart(link, link.textContent!.length - 1)
      range.setEnd(link, link.textContent!.length)
      const last = range.getBoundingClientRect()
      expect(glyph.top).toBeLessThan(last.bottom)
      view.unmount()
    }
  })
})
