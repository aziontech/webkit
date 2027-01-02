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
import ToolCallPending from '../../examples/tool-call/pending.vue'
import AgentActivity from '../components/ai/agent-activity/agent-activity.vue'
import { parkPointerForTest } from './park-pointer'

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
  property: 'fontSize' | 'fontWeight' | 'lineHeight' | 'paddingInlineStart' | 'borderTopWidth'
) => parseFloat(getComputedStyle(el)[property])

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('AI text styles (styled)', () => {
  it('draws no box for an agent activity with no steps, and the box once a step arrives', async () => {
    const view = render(AgentActivity)
    const list = view.getByTestId('agent-activity__steps')
    expect(getComputedStyle(list).display).toBe('none')
    expect(view.getByTestId('agent-activity').getBoundingClientRect().height).toBe(0)
    await view.rerender({ steps: [{ key: 'read', title: 'Reading files', status: 'running' }] })
    expect(getComputedStyle(list).display).toBe('flex')
    expect(list.getBoundingClientRect().height).toBeGreaterThan(0)
  })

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
    'sets a response heading at least as large as the body at %ipx',
    async (width) => {
      await page.viewport(width, 900)
      const view = await mount(StreamingResponseDefault)
      const heading = view.container.querySelector<HTMLElement>('[data-level]')!
      const paragraph = view.container.querySelector<HTMLElement>('p')!
      expect(px(heading, 'fontSize')).toBeGreaterThanOrEqual(px(paragraph, 'fontSize'))
    }
  )

  it('reads a response at the DocProse sizes at 1280px', async () => {
    await page.viewport(1280, 900)
    const view = await mount(StreamingResponseDefault)
    const paragraph = view.container.querySelector<HTMLElement>('p')!
    expect(px(paragraph, 'fontSize')).toBe(16)
    expect(px(paragraph, 'lineHeight')).toBe(26)
    expect(getComputedStyle(paragraph).color).toBe(tokenColor('--text-default'))
    const quote = view.container.querySelector<HTMLElement>('blockquote p')!
    expect(getComputedStyle(quote).color).toBe(tokenColor('--text-muted'))
    const list = view.container.querySelector<HTMLElement>('ol')!
    const item = list.querySelector<HTMLElement>('li')!
    expect(px(list, 'paddingInlineStart')).toBe(24)
    expect(px(item, 'lineHeight')).toBe(26)
    const code = paragraph.querySelector<HTMLElement>('code')!
    expect(px(code, 'fontSize')).toBe(14)
  })

  it('draws the response actions as 32px buttons with larger muted icons', async () => {
    await page.viewport(1280, 900)
    await parkPointerForTest()
    const view = await mount(ChatMessageActions)
    const share = view.getByTestId('chat-message-actions__share')
    expect(share.getBoundingClientRect().height).toBe(32)
    const icon = share.querySelector<HTMLElement>('i')!
    expect(px(icon, 'fontSize')).toBe(18)
    expect(getComputedStyle(icon).color).toBe(tokenColor('--text-muted'))
    const copyIcon = view.getByTestId('chat-message-actions__copy').querySelector<HTMLElement>('i')!
    expect(px(copyIcon, 'fontSize')).toBe(18)
  })

  it('centres the thread at 752px of content with 24px between messages at 1280px', async () => {
    await page.viewport(1280, 900)
    const view = await mount(ConversationDefault)
    const message = view.container.querySelector<HTMLElement>('article[data-from]')!
    const column = message.parentElement!
    const style = getComputedStyle(column)
    expect(parseFloat(style.maxWidth) - parseFloat(style.paddingInlineStart) * 2).toBe(752)
    expect(parseFloat(style.rowGap)).toBe(24)
  })

  it('keeps the tool name chip tall enough for its descenders and the title readable', async () => {
    const view = await mount(ToolCallPending)
    const chip = view.container.querySelector<HTMLElement>('code')!
    expect(chip.getBoundingClientRect().height).toBeGreaterThan(px(chip, 'fontSize') * 1.2)
    const title = chip.previousElementSibling as HTMLElement
    expect(title.textContent?.trim()).toBe('Purging one URL')
    expect(px(title, 'fontSize')).toBeGreaterThanOrEqual(14)
  })

  it.each([
    [440, true],
    [800, false]
  ])(
    'lays the composer out for a %ipx host (icon-only model: %s), with attach, the text and voice on one row',
    async (width, iconOnly) => {
      await page.viewport(1280, 900)
      const view = render({
        render: () => h('div', { style: `width: ${width}px` }, [h(PromptInputDefault)])
      })
      await nextTick()
      await frame()
      const textarea = view.getByTestId('prompt-input__textarea')
      const trigger = await view.findByTestId('prompt-input-model-picker')
      const attach = view.getByTestId('prompt-input-attach-button')
      const submit = view.getByTestId('prompt-input__voice')
      const top = (el: Element) => el.getBoundingClientRect().top
      expect(Math.abs(top(submit) - top(attach))).toBeLessThan(12)
      expect(Math.abs(top(attach) - top(textarea))).toBeLessThan(12)
      const label = trigger.querySelector<HTMLElement>('.truncate')
      if (iconOnly) expect(label?.getBoundingClientRect().width ?? 0).toBe(0)
      else {
        expect(label!.getBoundingClientRect().width).toBeGreaterThan(1)
        expect(trigger.textContent).toContain(label!.textContent!.trim())
      }
    }
  )

  it('draws an answer table with open lines: no box and no header fill', async () => {
    await page.viewport(1280, 900)
    const view = await mount(StreamingResponseDefault)
    const table = await view.findByTestId('streaming-response__table')
    expect(table).toHaveAttribute('data-doc-chrome')
    expect(px(table, 'borderTopWidth')).toBe(0)
    expect(getComputedStyle(table).borderInlineStartWidth).toBe('0px')
    const th = table.querySelector<HTMLElement>('th')!
    expect(getComputedStyle(table.querySelector('thead')!).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(th).borderInlineStartWidth).toBe('0px')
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
