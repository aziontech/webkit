import '../../reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import AiChat from '../../../../blocks/ai/ai-chat/ai-chat.vue'
import { sampleLongThread } from '../../../../blocks/ai/ai-chat/sample'
import type { AiChatMessage } from '../../../utils/ai-chat'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 30)))

function chat() {
  const messages = ref<AiChatMessage[]>([...sampleLongThread])
  const loading = ref(false)
  const Host = defineComponent({
    setup: () => () =>
      h('div', { style: 'height: 640px; width: 1024px; display: flex; flex-direction: column' }, [
        h(AiChat, { messages: messages.value, loading: loading.value })
      ])
  })
  return { ...render(Host), messages, loading }
}

const sent: AiChatMessage = {
  id: 'sent-1',
  role: 'user',
  parts: [{ type: 'text', content: 'Purge the cache of styles.css on storefront.' }]
}

const answer = (content: string): AiChatMessage => ({
  id: 'sent-1-answer',
  role: 'assistant',
  parts: [{ type: 'text', content }]
})

describe('ai/ai-chat scrolling after a send', () => {
  it('glides the sent prompt under the floating header and keeps it there while the answer streams', async () => {
    const { getByRole, getByTestId, messages, loading } = chat()
    await frame()
    const log = getByRole('log')
    expect(log.scrollHeight).toBeGreaterThan(log.clientHeight)

    messages.value = [...messages.value, sent, answer('Open')]
    loading.value = true
    const prompt = () => {
      const prompts = log.querySelectorAll<HTMLElement>('article[data-from="user"]')
      return prompts[prompts.length - 1] as HTMLElement
    }
    const offset = () => prompt().getBoundingClientRect().top - log.getBoundingClientRect().top
    await vi.waitFor(() => expect(prompt()).toMatchTextContent('styles.css'))
    await vi.waitFor(() => expect(Math.abs(offset() - 64)).toBeLessThan(2), { timeout: 3000 })
    expect(getByTestId('conversation')).not.toHaveAttribute('data-pinned')

    await vi.waitFor(
      async () => {
        const now = log.scrollTop
        await frame()
        expect(log.scrollTop).toBe(now)
      },
      { timeout: 3000 }
    )
    const before = log.scrollTop
    messages.value = [
      ...messages.value.slice(0, -1),
      answer('Open Real-Time Purge, choose URL and paste the address of styles.css.')
    ]
    await frame()
    expect(log.scrollTop).toBe(before)
    expect(Math.abs(offset() - 64)).toBeLessThan(2)
  })
})
