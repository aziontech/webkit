import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, nextTick } from 'vue'

import ChatMessageActions from '../../examples/chat-message/actions.vue'
import ChatMessageError from '../../examples/chat-message/error.vue'
import ConversationDefault from '../../examples/conversation/default.vue'
import PromptInputCharacterLimit from '../../examples/prompt-input/character-limit.vue'
import PromptInputDefault from '../../examples/prompt-input/default.vue'
import StreamingResponseDefault from '../../examples/streaming-response/default.vue'
import StreamingResponseWithCitations from '../../examples/streaming-response/with-citations.vue'
import ToolApprovalIrreversible from '../../examples/tool-approval/irreversible.vue'
import ToolCallDefault from '../../examples/tool-call/default.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

async function mount(component: object) {
  const view = render({ render: () => h('div', [h(component)]) })
  await nextTick()
  await frame()
  return view
}

function tokenColor(token: string): string {
  const probe = document.createElement('span')
  probe.style.color = `var(${token})`
  document.body.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

const px = (
  el: Element,
  property: 'fontSize' | 'fontWeight' | 'lineHeight' | 'paddingInlineStart'
) => parseFloat(getComputedStyle(el)[property])

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('AI text styles (styled)', () => {
  it('paints error text on a surface with --text-danger, never --danger-foreground', async () => {
    const chat = await mount(ChatMessageError)
    const error = chat.getByTestId('chat-message__error')
    expect(getComputedStyle(error).color).toBe(tokenColor('--text-danger'))
    expect(getComputedStyle(error).color).not.toBe(tokenColor('--danger-foreground'))
    chat.unmount()

    const prompt = await mount(PromptInputCharacterLimit)
    const counter = prompt.container.querySelector<HTMLElement>('.tabular-nums[data-invalid]')!
    expect(getComputedStyle(counter).color).toBe(tokenColor('--text-danger'))
    prompt.unmount()

    const approval = await mount(ToolApprovalIrreversible)
    const shield = approval.container.querySelector<HTMLElement>('.az-shield')!
    expect(getComputedStyle(shield).color).toBe(tokenColor('--danger-mark'))
  })

  it.each([320, 1280])(
    'sets a response heading at least as large as the body and in medium weight at %ipx',
    async (width) => {
      await page.viewport(width, 900)
      const view = await mount(StreamingResponseDefault)
      const heading = view.container.querySelector<HTMLElement>('[data-level]')!
      const paragraph = view.container.querySelector<HTMLElement>('p')!
      expect(px(heading, 'fontSize')).toBeGreaterThanOrEqual(px(paragraph, 'fontSize'))
      expect(px(heading, 'fontWeight')).toBeGreaterThan(px(paragraph, 'fontWeight'))
    }
  )

  it('reads a response at ChatGPT sizes at 1280px', async () => {
    await page.viewport(1280, 900)
    const view = await mount(StreamingResponseDefault)
    const paragraph = view.container.querySelector<HTMLElement>('p')!
    expect(px(paragraph, 'fontSize')).toBe(16)
    expect(px(paragraph, 'lineHeight')).toBe(26)
    const heading = view.container.querySelector<HTMLElement>('[data-level]')!
    expect(px(heading, 'fontSize')).toBe(18)
    expect(px(heading, 'fontWeight')).toBe(600)
    const below = heading.nextElementSibling!.getBoundingClientRect().top
    expect(below - heading.getBoundingClientRect().bottom).toBe(8)
    const list = view.container.querySelector<HTMLElement>('ol')!
    const item = list.querySelector<HTMLElement>('li')!
    expect(px(list, 'paddingInlineStart') + px(item, 'paddingInlineStart')).toBe(32)
    expect(px(item, 'lineHeight')).toBe(26)
    const code = paragraph.querySelector<HTMLElement>('code')!
    expect(px(code, 'fontSize')).toBe(14)
    expect(px(code, 'fontWeight')).toBe(500)
  })

  it('draws the response actions as 32px buttons with larger muted icons', async () => {
    await page.viewport(1280, 900)
    const view = await mount(ChatMessageActions)
    const share = view.getByTestId('chat-message-actions__share')
    expect(share.getBoundingClientRect().height).toBe(32)
    const icon = share.querySelector<HTMLElement>('i')!
    expect(px(icon, 'fontSize')).toBe(18)
    expect(getComputedStyle(icon).color).toBe(tokenColor('--text-muted'))
    const copyIcon = view.getByTestId('chat-message-actions__copy').querySelector<HTMLElement>('i')!
    expect(px(copyIcon, 'fontSize')).toBe(18)
  })

  it('centres the thread at 752px of content with 36px between messages at 1280px', async () => {
    await page.viewport(1280, 900)
    const view = await mount(ConversationDefault)
    const message = view.container.querySelector<HTMLElement>('article[data-from]')!
    const column = message.parentElement!
    const style = getComputedStyle(column)
    expect(parseFloat(style.maxWidth) - parseFloat(style.paddingInlineStart) * 2).toBe(752)
    expect(parseFloat(style.rowGap)).toBe(36)
  })

  it('keeps the tool name chip tall enough for its descenders and the title readable', async () => {
    const view = await mount(ToolCallDefault)
    const chip = view.container.querySelector<HTMLElement>('code')!
    expect(chip.getBoundingClientRect().height).toBeGreaterThan(px(chip, 'fontSize') * 1.2)
    const title = chip.previousElementSibling as HTMLElement
    expect(title.textContent?.trim()).toBe('Purging one URL')
    expect(px(title, 'fontSize')).toBeGreaterThanOrEqual(14)
  })

  it.each([
    [440, false],
    [800, true]
  ])(
    'keeps the composer on one row in a %ipx host, showing the model name: %s',
    async (width, named) => {
      await page.viewport(1280, 900)
      const view = render({
        render: () => h('div', { style: `width: ${width}px` }, [h(PromptInputDefault)])
      })
      await nextTick()
      await frame()
      const textarea = view.getByTestId('prompt-input__textarea')
      const trigger = await view.findByTestId('prompt-input-model-picker')
      const submit = view.getByTestId('prompt-input__voice')
      const top = (el: Element) => el.getBoundingClientRect().top
      expect(Math.abs(top(trigger) - top(textarea))).toBeLessThan(12)
      expect(Math.abs(top(submit) - top(textarea))).toBeLessThan(12)
      const label = trigger.querySelector<HTMLElement>('.truncate')!
      expect(label.getBoundingClientRect().width > 1).toBe(named)
      expect(trigger.textContent).toContain(label.textContent!.trim())
    }
  )

  it('draws an answer table without a frame or fills, a rule under each row', async () => {
    await page.viewport(1280, 900)
    const view = await mount(StreamingResponseDefault)
    const table = view.container.querySelector<HTMLElement>('table')!
    const scroller = table.parentElement!
    expect(getComputedStyle(scroller).borderTopWidth).toBe('0px')
    const head = table.querySelector<HTMLElement>('thead')!
    expect(getComputedStyle(head).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    const th = table.querySelector<HTMLElement>('th')!
    expect(px(th, 'fontWeight')).toBe(600)
    expect(px(th, 'fontSize')).toBe(14)
    expect(px(th, 'paddingInlineStart')).toBe(0)
    expect(getComputedStyle(th).borderBottomWidth).toBe('1px')
    const cell = table.querySelector<HTMLElement>('td')!
    expect(px(cell, 'paddingInlineStart')).toBe(0)
    expect(px(cell, 'fontSize')).toBe(14)
  })

  it('draws a citation chip 20px tall and at most 100px wide', async () => {
    await page.viewport(1280, 900)
    const view = await mount(StreamingResponseWithCitations)
    const chips = Array.from(view.container.querySelectorAll<HTMLElement>('.max-w-25'))
    expect(chips.length).toBeGreaterThan(0)
    for (const chip of chips) {
      const box = chip.getBoundingClientRect()
      expect(Math.round(box.height)).toBe(20)
      expect(box.width).toBeLessThanOrEqual(100)
    }
  })
})
