import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import AgentsExample from '../../../../examples/copy-prompt-button/agents.vue'
import ClosableExample from '../../../../examples/copy-prompt-button/closable.vue'
import DefaultExample from '../../../../examples/copy-prompt-button/default.vue'
import DisabledExample from '../../../../examples/copy-prompt-button/disabled.vue'
import DisabledReasonExample from '../../../../examples/copy-prompt-button/disabled-reason.vue'
import LabelOnlyExample from '../../../../examples/copy-prompt-button/label-only.vue'
import SizesExample from '../../../../examples/copy-prompt-button/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import CopyPromptButton from './copy-prompt-button.vue'

const PROMPT = 'Set up the Azion CLI and link this project.'

const mockClipboard = () => vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CopyPromptButton', () => {
  it('paints the focus ring offset on the page canvas, like HighlightButton (A8-V-Action-1-2)', async () => {
    const Host = defineComponent({
      setup: () => () =>
        h('div', { class: 'p-(--spacing-md)' }, [
          h('span', { 'data-testid': 'canvas', class: 'block size-1 bg-(--bg-canvas)' }),
          h(CopyPromptButton, { value: PROMPT })
        ])
    })
    const { getByRole, getByTestId } = render(Host)
    await userEvent.setup().tab()
    const button = getByRole('button', { name: 'Copy prompt' })
    expect(document.activeElement).toBe(button)
    const canvas = getComputedStyle(getByTestId('canvas')).backgroundColor
    await waitFor(() =>
      expect(getComputedStyle(button).boxShadow).toContain(`${canvas} 0px 0px 0px 2px`)
    )
  })

  it('renders a button named by the catalog label, with the fallback testids', () => {
    const { getByRole, getByTestId } = render(CopyPromptButton, { props: { value: PROMPT } })
    const button = getByRole('button', { name: 'Copy prompt' })
    expect(button).toBe(getByTestId('copy-prompt-button'))
    expect(button).toHaveAttribute('type', 'button')
    expect(button).not.toHaveAttribute('data-theme')
    expect(button).toHaveAttribute('data-state', 'idle')
    expect(getByTestId('copy-prompt-button__label')).toMatchTextContent('Copy prompt')
  })

  it('is dark in both page themes and keeps the button itself in the page theme (CPB-2)', () => {
    const { getByRole, getByTestId } = render(CopyPromptButton, { props: { value: PROMPT } })
    const layers = getByTestId('copy-prompt-button__surface')
    expect(layers).toHaveAttribute('data-theme', 'dark')
    expect(layers).toHaveAttribute('aria-hidden', 'true')
    expect(getByRole('button')).not.toHaveAttribute('data-theme')
    const label = getByTestId('copy-prompt-button__label')
    expect(label.closest('[data-theme]')).toHaveAttribute('data-theme', 'dark')
    layers.style.color = 'var(--text-default)'
    expect(getComputedStyle(label).color).toBe(getComputedStyle(layers).color)
    const page = getByTestId('copy-prompt-button__frame')
    page.style.color = 'var(--text-default)'
    expect(getComputedStyle(label).color).not.toBe(getComputedStyle(page).color)
  })

  it('frames the chip in the shared border and rests still (CPB-2)', () => {
    const { getByRole, getByTestId } = render(CopyPromptButton, { props: { value: PROMPT } })
    const frame = getByTestId('copy-prompt-button__frame')
    frame.style.color = 'var(--border-default)'
    const button = getComputedStyle(getByRole('button'))
    expect(button.borderTopColor).toBe(getComputedStyle(frame).color)
    expect(button.borderTopWidth).toBe('1px')
    const layers = getByTestId('copy-prompt-button__surface').querySelectorAll('span')
    expect([...layers].map((el) => getComputedStyle(el).animationName)).toEqual(
      [...layers].map(() => 'none')
    )
  })

  it('maps size to the Button heights, large by default', () => {
    const { getAllByRole } = render(SizesExample)
    const buttons = getAllByRole('button', { name: 'Copy prompt' })
    expect(buttons.map((button) => button.dataset['size'])).toEqual(['small', 'medium', 'large'])
    expect(buttons.map((button) => button.getBoundingClientRect().height)).toEqual([28, 32, 40])
    const tiles = buttons.map(
      (button) => button.querySelector<HTMLElement>('[data-agent]')?.getBoundingClientRect().width
    )
    expect(tiles).toEqual([16, 16, 20])
    const { container } = render(CopyPromptButton, { props: { value: PROMPT } })
    expect(container.querySelector('[data-slot="copy-prompt-button"]')).toHaveAttribute(
      'data-size',
      'large'
    )
  })

  it('draws the default agent marks, hidden from the name and named in the description', () => {
    const { getByRole, getByTestId } = render(CopyPromptButton, { props: { value: PROMPT } })
    const marks = getByTestId('copy-prompt-button__agents')
    expect(marks).toHaveAttribute('aria-hidden', 'true')
    expect(
      [...marks.querySelectorAll<HTMLElement>('[data-agent]')].map((el) => el.dataset['agent'])
    ).toEqual(['Claude', 'ChatGPT', 'Gemini', 'Cursor'])
    expect(marks.querySelector('i')).toHaveClass('az', 'az-claude')
    expect(marks.querySelector('i')).not.toHaveClass('az-color')
    expect(getByRole('button')).toHaveAccessibleDescription(
      'Works with Claude, ChatGPT, Gemini, and Cursor'
    )
  })

  it('takes a custom agent list and draws no marks for an empty one', () => {
    const custom = render(CopyPromptButton, {
      props: { value: PROMPT, agents: [{ name: 'Devin Desktop', icon: 'az az-terminal' }] }
    })
    expect(custom.getByRole('button')).toHaveAccessibleDescription('Works with Devin Desktop')
    custom.unmount()
    const none = render(CopyPromptButton, { props: { value: PROMPT, agents: [] } })
    expect(none.queryByTestId('copy-prompt-button__agents')).toBeNull()
    expect(none.getByRole('button')).not.toHaveAttribute('aria-describedby')
  })

  it('draws an agent mark from its logo file in the chip ink', async () => {
    const { getByTestId } = render(CopyPromptButton, {
      props: {
        value: PROMPT,
        agents: [
          { name: 'Claude', logo: 'https://example.com/claude.svg' },
          { name: 'Cursor', icon: 'az az-cursor' }
        ]
      }
    })
    const marks = getByTestId('copy-prompt-button__agents')
    await waitFor(() =>
      expect(
        marks.querySelector('[data-agent="Claude"] [data-testid="third-party-logo"]')
      ).not.toBeNull()
    )
    const logo = marks.querySelector<HTMLElement>(
      '[data-agent="Claude"] [data-testid="third-party-logo"]'
    )!
    expect(logo).toHaveAttribute('data-testid', 'third-party-logo')
    expect(logo).toHaveAttribute('data-variant', 'current')
    expect(logo).toHaveAttribute('aria-hidden', 'true')
    expect(marks.querySelector('[data-agent="Cursor"] i')).toHaveClass('az-cursor')
  })

  it('wraps the chip in a tooltip that says what it does', async () => {
    const user = userEvent.setup()
    const { getByRole, getByTestId } = render(CopyPromptButton, { props: { value: PROMPT } })
    expect(getByTestId('copy-prompt-button__tooltip')).toContainElement(getByRole('button'))
    await user.hover(getByRole('button'))
    await waitFor(() =>
      expect(document.body.querySelector('[role="tooltip"]')).toMatchTextContent(
        'Copies a setup prompt for your AI coding tool'
      )
    )
  })

  it('has no dismiss button unless closable', () => {
    const { queryByRole } = render(CopyPromptButton, { props: { value: PROMPT } })
    expect(queryByRole('button', { name: 'Dismiss' })).toBeNull()
  })

  it('removes itself and emits close with the click when dismissed', async () => {
    const user = userEvent.setup()
    const { findByRole, queryByTestId, emitted } = render(CopyPromptButton, {
      props: { value: PROMPT, closable: true }
    })
    await user.click(await findByRole('button', { name: 'Dismiss' }))
    expect(emitted('close')).toHaveLength(1)
    expect(emitted<unknown[]>('close')![0][0]).toBeInstanceOf(MouseEvent)
    expect(queryByTestId('copy-prompt-button')).toBeNull()
    expect(queryByTestId('copy-prompt-button__frame')).toBeNull()
  })

  it('moves focus to the next stop when Dismiss is pressed from the keyboard (A7-R1-32)', async () => {
    const user = userEvent.setup()
    const { findByRole, getByRole } = render(ClosableExample)
    const dismiss = await findByRole('button', { name: 'Dismiss' })
    dismiss.focus()
    await user.keyboard('{Enter}')
    await waitFor(() =>
      expect(document.activeElement).toBe(getByRole('button', { name: 'Show the prompt again' }))
    )
  })

  it('emits update:open on dismiss and stays hidden or shown from v-model:open', async () => {
    const user = userEvent.setup()
    const view = render(CopyPromptButton, { props: { value: PROMPT, closable: true } })
    await user.click(await view.findByRole('button', { name: 'Dismiss' }))
    expect(view.emitted('update:open')?.[0]).toEqual([false])
    view.unmount()
    const hidden = render(CopyPromptButton, { props: { value: PROMPT, open: false } })
    expect(hidden.queryByTestId('copy-prompt-button')).toBeNull()
    await hidden.rerender({ value: PROMPT, open: true })
    expect(hidden.getByTestId('copy-prompt-button')).toBeTruthy()
  })

  it('emits the text it copied when the value changes while the write is pending', async () => {
    let finish = () => {}
    const spy = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockReturnValue(new Promise<void>((resolve) => (finish = resolve)))
    const view = render(CopyPromptButton, { props: { value: 'first' } })
    await fireEvent.click(view.getByRole('button'))
    expect(spy).toHaveBeenCalledWith('first')
    await view.rerender({ value: 'second' })
    finish()
    await waitFor(() => expect(view.emitted('copy')).toEqual([[expect.any(MouseEvent), 'first']]))
  })

  it('copies the value, emits copy, shows and announces Copied, then resets', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const spy = mockClipboard()
    const { getByRole, getByTestId, emitted } = render(CopyPromptButton, {
      props: { value: PROMPT }
    })
    await fireEvent.click(getByRole('button'))
    await waitFor(() => expect(emitted('copy')).toEqual([[expect.any(MouseEvent), PROMPT]]))
    expect(spy).toHaveBeenCalledWith(PROMPT)
    const button = getByRole('button', { name: 'Copied' })
    expect(button).toHaveAttribute('data-state', 'copied')
    expect(document.querySelector('[data-azion-announcer]')?.textContent).toBe('Copied')
    expect(getByTestId('copy-prompt-button__frame').querySelector('[role="status"]')).toBeNull()
    await vi.advanceTimersByTimeAsync(2100)
    await waitFor(() => expect(button).toHaveAttribute('data-state', 'idle'))
    vi.useRealTimers()
  })

  it('copies on Enter and Space', async () => {
    const user = userEvent.setup()
    const spy = mockClipboard()
    const { getByRole } = render(CopyPromptButton, { props: { value: PROMPT } })
    getByRole('button').focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(2))
  })

  it('does not copy or emit when disabled', async () => {
    const spy = mockClipboard()
    const { getByRole, emitted } = render(CopyPromptButton, {
      props: { value: PROMPT, disabled: true }
    })
    const button = getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('data-disabled')
    expect(button).not.toHaveAttribute('data-theme')
    expect(button.querySelector('[data-theme]')).toBeNull()
    await fireEvent.click(button)
    expect(spy).not.toHaveBeenCalled()
    expect(emitted('copy')).toBeUndefined()
  })

  it('stays focusable with a disabled reason, shows it as the title and does not copy', async () => {
    const spy = mockClipboard()
    const { getByRole, emitted } = render(CopyPromptButton, {
      props: { value: PROMPT, disabled: true, disabledReason: 'Sign in to copy the prompt' }
    })
    const button = getByRole('button')
    expect(button.hasAttribute('disabled')).toBe(false)
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAttribute('title', 'Sign in to copy the prompt')
    expect(button).toHaveAttribute('data-disabled')
    button.focus()
    expect(document.activeElement).toBe(button)
    await fireEvent.click(button)
    expect(spy).not.toHaveBeenCalled()
    expect(emitted('copy')).toBeUndefined()
  })

  it('opens the manual-copy fallback when the clipboard refuses', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('denied'))
    vi.spyOn(document, 'execCommand').mockReturnValue(false)
    const { getByRole, emitted } = render(CopyPromptButton, { props: { value: PROMPT } })
    await fireEvent.click(getByRole('button'))
    await waitFor(() => expect(document.body.querySelector('[role="dialog"]')).not.toBeNull())
    expect(emitted('copy')).toBeUndefined()
  })

  it('reads the label and description from the provider locale', () => {
    const InProvider = defineComponent({
      setup: () => () =>
        h(
          ConfigProvider,
          { catalogs: LOCALES, locale: 'pt-BR' },
          { default: () => h(CopyPromptButton, { value: PROMPT }) }
        )
    })
    const { getByRole } = render(InProvider)
    expect(getByRole('button', { name: 'Copiar prompt' })).toHaveAccessibleDescription(
      'Funciona com Claude, ChatGPT, Gemini e Cursor'
    )
  })

  it('keeps the label before the marks under dir="rtl"', () => {
    const InRtl = defineComponent({
      setup: () => () => h('div', { dir: 'rtl' }, [h(CopyPromptButton, { value: PROMPT })])
    })
    const { getByTestId } = render(InRtl)
    const label = getByTestId('copy-prompt-button__label')
    const marks = getByTestId('copy-prompt-button__agents')
    expect(label.compareDocumentPosition(marks) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('renders the examples', async () => {
    const a = render(DefaultExample)
    expect(a.getByRole('button', { name: 'Copy prompt' })).toBeTruthy()
    a.unmount()
    const b = render(AgentsExample)
    expect(b.getAllByRole('button', { name: 'Copy prompt' })).toHaveLength(1)
    expect(b.getByRole('button', { name: 'Copy prompt' })).toHaveAccessibleDescription(
      'Works with Claude, GitHub Copilot, and Devin Desktop'
    )
    b.unmount()
    const e = render(LabelOnlyExample)
    expect(e.getByRole('button', { name: 'Copy prompt' })).not.toHaveAttribute('aria-describedby')
    expect(e.queryByTestId('copy-prompt-button__agents')).toBeNull()
    e.unmount()
    const f = render(DisabledReasonExample)
    const reasoned = f.getByRole('button', { name: 'Copy prompt' })
    expect(reasoned).toHaveAttribute('aria-disabled', 'true')
    expect(reasoned).toHaveAttribute(
      'title',
      'The prompt is ready after you create your first application.'
    )
    f.unmount()
    const c = render(DisabledExample)
    expect(c.getByRole('button', { name: 'Copy prompt' })).toBeDisabled()
    c.unmount()
    const d = render(ClosableExample)
    expect(d.getByRole('button', { name: 'Onboard your agent' })).toBeTruthy()
    expect(await d.findByRole('button', { name: 'Dismiss' })).toBeTruthy()
  })

  it('has no axe violations idle, without marks and disabled', async () => {
    const a = render(CopyPromptButton, { props: { value: PROMPT } })
    await expectNoA11yViolations(a.container)
    a.unmount()
    const b = render(CopyPromptButton, { props: { value: PROMPT, agents: [] } })
    await expectNoA11yViolations(b.container)
    b.unmount()
    const c = render(CopyPromptButton, { props: { value: PROMPT, disabled: true } })
    await expectNoA11yViolations(c.container)
    c.unmount()
    const d = render(ClosableExample)
    await expectNoA11yViolations(d.container)
  })
})
