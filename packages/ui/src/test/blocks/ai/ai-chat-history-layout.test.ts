import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'

import type { AiChatThread } from '../../../../blocks/ai/ai-chat/lib/ai-chat-history'
import AiChatHistoryRow from '../../../../blocks/ai/ai-chat/parts/ai-chat-history-row.vue'
import { sampleThreads } from '../../../../blocks/ai/ai-chat/sample'

afterEach(() => cleanup())

const row = (thread: AiChatThread, viewMode: 'detailed' | 'compact') =>
  render({
    render: () =>
      h('div', { dir: 'rtl', style: 'width: 240px' }, [h(AiChatHistoryRow, { thread, viewMode })])
  })

const lineOf = (element: HTMLElement) => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return range.getBoundingClientRect()
}

describe('ai/ai-chat history row in right-to-left', () => {
  it.each(['detailed', 'compact'] as const)(
    'keeps the start of an English title on the %s row',
    (viewMode) => {
      const base = { ...sampleThreads[0]!, draft: false }
      const long = 'Checkout on acme-store times out for customers in the EU region after a deploy'
      const cut = row({ ...base, title: long }, viewMode).getByText(long)
      expect(cut.scrollWidth).toBeGreaterThan(cut.clientWidth)
      expect(Math.abs(lineOf(cut).left - cut.getBoundingClientRect().left)).toBeLessThanOrEqual(1)
      cleanup()

      const short = row({ ...base, title: 'Purge' }, viewMode).getByText('Purge')
      expect(
        Math.abs(lineOf(short).right - short.getBoundingClientRect().right)
      ).toBeLessThanOrEqual(1)
    }
  )
})
