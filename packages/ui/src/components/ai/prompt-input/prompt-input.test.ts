import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { commands, server, userEvent as keys } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import DefaultExample from '../../../../examples/prompt-input/default.vue'
import ShortcutMenus from '../../../../examples/prompt-input/shortcut-menus.vue'
import StreamingExample from '../../../../examples/prompt-input/streaming.vue'
import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { pasteEvent } from '../../../test/paste-event'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import { filterOptions, findQuery } from './composables/use-prompt-input-menu'
import PromptInputCompound from './index'
import { findReference, withoutReference } from './lib/references'
import PromptInput from './prompt-input.vue'

function harness(props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
  const submitted: string[] = []
  const submitEvents: Event[] = []
  const stops: Event[] = []
  const value = ref((props.initial as string) ?? '')
  const Host = defineComponent({
    setup: () => () =>
      h(
        PromptInput,
        {
          ...props,
          modelValue: value.value,
          'onUpdate:modelValue': (next: string) => (value.value = next),
          onSubmit: (event: Event, payload: { value: string }) => {
            submitEvents.push(event)
            submitted.push(payload.value)
          },
          onStop: (event: Event) => stops.push(event)
        },
        slots
      )
  })
  return { ...render(Host), value, submitted, submitEvents, stops }
}

describe('PromptInput', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(PromptInput).getByTestId('prompt-input')).toBeTruthy()
    expect(
      render(PromptInput, { attrs: { 'data-testid': 'mine' } }).getByTestId('mine')
    ).toBeTruthy()
  })

  it('names the text area and shows the placeholder from the catalog', () => {
    const { getByRole } = render(PromptInput)
    const textarea = getByRole('textbox', { name: 'Prompt' })
    expect(textarea).toHaveAttribute('placeholder', 'Ask a question')
    expect(textarea).toHaveAttribute('enterkeyhint', 'send')
  })

  it('submits the trimmed prompt on Enter and adds a line on Shift+Enter', async () => {
    const { getByRole, value, submitted, submitEvents } = harness()
    const textarea = getByRole('textbox')
    await userEvent.click(textarea)
    await userEvent.keyboard('  first line{Shift>}{Enter}{/Shift}second  ')
    expect(value.value).toBe('  first line\nsecond  ')
    expect(submitted).toEqual([])
    await userEvent.keyboard('{Enter}')
    expect(submitted).toEqual(['first line\nsecond'])
    expect(submitEvents[0]).toBeInstanceOf(KeyboardEvent)
  })

  it.skipIf(server.browser !== 'chromium')(
    'adds a line on Enter with a coarse pointer, where the Submit button sends',
    async () => {
      await commands.emulateTouch(true)
      try {
        const { getByRole, value, submitted } = harness()
        const textarea = getByRole('textbox')
        expect(matchMedia('(pointer: coarse)').matches).toBe(true)
        await nextTick()
        expect(textarea).toHaveAttribute('enterkeyhint', 'enter')
        await userEvent.click(textarea)
        await userEvent.keyboard('line one{Enter}line two')
        expect(value.value).toBe('line one\nline two')
        expect(submitted).toEqual([])
        await userEvent.click(getByRole('button', { name: 'Submit' }))
        expect(submitted).toEqual(['line one\nline two'])
      } finally {
        await commands.emulateTouch(false)
      }
    }
  )

  it('submits from the Submit button, which stays disabled while empty', async () => {
    const { getByRole, submitted, submitEvents } = harness()
    const submit = getByRole('button', { name: 'Submit' })
    expect(submit).toBeDisabled()
    await userEvent.type(getByRole('textbox'), 'Purge one URL')
    expect(submit).not.toBeDisabled()
    await userEvent.click(submit)
    expect(submitted).toEqual(['Purge one URL'])
    expect(submitEvents[0]).toBeInstanceOf(MouseEvent)
  })

  it('submits from the Submit button with Space, as a native button', async () => {
    const { getByRole, submitted } = harness()
    await userEvent.type(getByRole('textbox'), 'Purge one URL')
    getByRole('button', { name: 'Submit' }).focus()
    await userEvent.keyboard(' ')
    expect(submitted).toEqual(['Purge one URL'])
  })

  it('does not submit during an IME composition', async () => {
    const { getByRole, submitted } = harness({ initial: 'かな' })
    const textarea = getByRole('textbox')
    textarea.dispatchEvent(new CompositionEvent('compositionstart'))
    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    expect(submitted).toEqual([])
    textarea.dispatchEvent(new CompositionEvent('compositionend'))
    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    expect(submitted).toEqual(['かな'])
  })

  it.each(['pending', 'streaming'] as const)(
    'swaps Submit for Stop while %s and blocks Enter',
    async (status) => {
      const { getByRole, queryByRole, submitted, stops, container } = harness({
        initial: 'next prompt',
        status
      })
      expect(container.querySelector('[data-status]')).toHaveAttribute('data-status', status)
      expect(queryByRole('button', { name: 'Submit' })).toBeNull()
      const textarea = getByRole('textbox')
      expect(textarea).not.toBeDisabled()
      await userEvent.click(textarea)
      await userEvent.keyboard('{Enter}')
      expect(submitted).toEqual([])
      await userEvent.click(getByRole('button', { name: 'Stop generating' }))
      expect(stops).toHaveLength(1)
      expect(stops[0]).toBeInstanceOf(MouseEvent)
    }
  )

  it('opens on the streaming status in the Streaming example, and Stop returns it to ready', async () => {
    const { container, getByRole, queryByRole } = render(StreamingExample)
    const root = container.querySelector('[data-status]')
    expect(root).toHaveAttribute('data-status', 'streaming')
    expect(queryByRole('button', { name: 'Submit' })).toBeNull()
    expect(getByRole('textbox')).not.toBeDisabled()
    await userEvent.click(getByRole('button', { name: 'Stop generating' }))
    expect(root).toHaveAttribute('data-status', 'ready')
    expect(getByRole('button', { name: 'Submit' })).toBeTruthy()
  })

  it.each(['pending', 'streaming'] as const)(
    'keeps Stop and submits beside it while %s with queueable',
    async (status) => {
      const { getByRole, queryByRole, submitted, stops, value } = harness({
        initial: 'next prompt',
        status,
        queueable: true
      })
      const stop = getByRole('button', { name: 'Stop generating' })
      const send = getByRole('button', { name: 'Submit' })
      expect(stop.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      await userEvent.click(getByRole('textbox'))
      await userEvent.keyboard('{Enter}')
      expect(submitted).toEqual(['next prompt'])
      await userEvent.click(send)
      expect(submitted).toEqual(['next prompt', 'next prompt'])
      value.value = ''
      await nextTick()
      expect(queryByRole('button', { name: 'Submit' })).toBeNull()
      await userEvent.click(stop)
      expect(stops).toHaveLength(1)
    }
  )

  it('counts characters and blocks submit over the limit', async () => {
    const { getByRole, getByTestId, submitted } = harness({ initial: 'abcdef', maxLength: 4 })
    const textarea = getByRole('textbox')
    expect(getByTestId('prompt-input__counter')).toMatchTextContent('6/4')
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(getByTestId('prompt-input')).toHaveAttribute('data-invalid')
    expect(textarea.getAttribute('aria-describedby')).toContain(
      getByTestId('prompt-input__counter').id
    )
    expect(getByRole('button', { name: 'Submit' })).toBeDisabled()
    await userEvent.click(textarea)
    await userEvent.keyboard('g')
    expect(announced()).toBe('3 characters over the limit')
    await userEvent.keyboard('{Enter}')
    expect(submitted).toEqual([])
  })

  it('hides the counter until the prompt reaches 80% of the limit', async () => {
    const { getByRole, queryByTestId, value } = harness({ initial: 'abc', maxLength: 10 })
    const textarea = getByRole('textbox')
    expect(queryByTestId('prompt-input__counter')).toBeNull()
    expect(textarea).not.toHaveAttribute('aria-describedby')
    value.value = 'abcdefgh'
    await nextTick()
    expect(queryByTestId('prompt-input__counter')).toMatchTextContent('8/10')
    expect(textarea.getAttribute('aria-describedby')).toContain(
      queryByTestId('prompt-input__counter')!.id
    )
    value.value = ''
    await nextTick()
    expect(queryByTestId('prompt-input__counter')).toBeNull()
  })

  it('disables the text area, submit and the actions slot', () => {
    const { getByRole } = harness(
      { initial: 'x', disabled: true },
      { actions: () => h('button', { type: 'button' }, 'Attach') }
    )
    expect(getByRole('textbox')).toBeDisabled()
    expect(getByRole('button', { name: 'Submit' })).toBeDisabled()
    expect(getByRole('button', { name: 'Attach' })).toBeDisabled()
  })

  it('keeps the text area focusable and describes it with the disabledReason', async () => {
    const reason = 'You reached the message limit. It resets at 14:00.'
    const { getByRole, getByTestId, value, submitted } = harness(
      { initial: 'x', disabled: true, disabledReason: reason },
      { actions: () => h('button', { type: 'button' }, 'Attach') }
    )
    const textarea = getByRole('textbox') as HTMLTextAreaElement
    const line = getByTestId('prompt-input__disabled-reason')
    expect(line).toMatchTextContent(reason)
    expect(getByTestId('prompt-input')).toHaveAttribute('data-disabled')
    expect(textarea).not.toHaveAttribute('disabled')
    expect(textarea).toHaveAttribute('aria-disabled', 'true')
    expect(textarea).toHaveAttribute('readonly')
    expect(textarea.getAttribute('aria-describedby')?.split(' ')[0]).toBe(line.id)
    expect(getByRole('button', { name: 'Submit' })).toBeDisabled()
    expect(getByRole('button', { name: 'Attach' })).toBeDisabled()
    await userEvent.tab()
    expect(document.activeElement).toBe(textarea)
    await userEvent.keyboard('more{Enter}')
    expect(value.value).toBe('x')
    expect(submitted).toEqual([])
    await expectNoA11yViolations(getByTestId('prompt-input'))
  })

  it('shows no reason line and disables natively when not disabled or without a reason', async () => {
    const { getByRole, queryByTestId, rerender } = render(PromptInput, {
      props: { disabledReason: 'Unavailable' }
    })
    expect(queryByTestId('prompt-input__disabled-reason')).toBeNull()
    expect(getByRole('textbox')).not.toHaveAttribute('aria-disabled')
    await rerender({ disabledReason: '', disabled: true })
    expect(queryByTestId('prompt-input__disabled-reason')).toBeNull()
    expect(getByRole('textbox')).toBeDisabled()
  })

  it('describes the text area with the hint and renders attachments', () => {
    const { getByRole, getByTestId } = harness(
      {},
      { hint: () => 'The AI assistant can make mistakes.', attachments: () => h('span', 'log.txt') }
    )
    const hint = getByTestId('prompt-input__hint')
    expect(getByRole('textbox').getAttribute('aria-describedby')).toContain(hint.id)
    expect(getByTestId('prompt-input__attachments')).toMatchTextContent('log.txt')
  })

  it('starts with minRows rows and stacks the composer above one row', () => {
    const { getByRole, getByTestId } = harness({ minRows: 3 })
    expect(getByRole('textbox')).toHaveAttribute('rows', '3')
    expect(getByTestId('prompt-input')).toHaveAttribute('data-multiline')
  })

  it('grows with the text up to maxRows', async () => {
    const { getByRole } = harness({ maxRows: 3 })
    const textarea = getByRole('textbox') as HTMLTextAreaElement
    const one = textarea.getBoundingClientRect().height
    await userEvent.click(textarea)
    await userEvent.keyboard('a{Shift>}{Enter}{/Shift}b')
    const two = textarea.getBoundingClientRect().height
    expect(two).toBeGreaterThan(one)
    await userEvent.keyboard(
      '{Shift>}{Enter}{/Shift}c{Shift>}{Enter}{/Shift}d{Shift>}{Enter}{/Shift}e'
    )
    const capped = textarea.getBoundingClientRect().height
    expect(getComputedStyle(textarea).overflowY).toBe('auto')
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}f')
    expect(textarea.getBoundingClientRect().height).toBe(capped)
  })

  it('measures its height again when the text area changes width', async () => {
    const { getByRole } = harness({
      placeholder: 'A long hint that wraps over several lines when the text area is narrow',
      maxRows: 6
    })
    const textarea = getByRole('textbox') as HTMLTextAreaElement
    textarea.style.width = '600px'
    await nextTick()
    const wide = textarea.getBoundingClientRect().height
    textarea.style.width = '40px'
    await expect.poll(() => textarea.getBoundingClientRect().height).toBeGreaterThan(wide)
    const narrow = textarea.getBoundingClientRect().height
    textarea.style.width = '600px'
    await expect.poll(() => textarea.getBoundingClientRect().height).toBeLessThan(narrow)
  })

  it('stays a single pill until the text takes a second line, then stacks until it is cleared', async () => {
    const { getByRole, getByTestId, value } = harness()
    const box = getByTestId('prompt-input__box')
    expect(box).not.toHaveAttribute('data-multiline')
    await userEvent.click(getByRole('textbox'))
    await userEvent.keyboard('a')
    await nextTick()
    expect(box).not.toHaveAttribute('data-multiline')
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}b')
    await expect.poll(() => box.hasAttribute('data-multiline')).toBe(true)
    expect(getByTestId('prompt-input')).toHaveAttribute('data-multiline')
    await userEvent.keyboard('{Backspace}{Backspace}')
    await nextTick()
    await nextTick()
    expect(box).toHaveAttribute('data-multiline')
    value.value = ''
    await expect.poll(() => box.hasAttribute('data-multiline')).toBe(false)
  })

  it('stacks while files are attached', () => {
    const { getByTestId } = harness({
      files: [{ file: { name: 'log.txt', size: 10, type: 'text/plain' } }]
    })
    expect(getByTestId('prompt-input__box')).toHaveAttribute('data-multiline')
  })

  it('marks the file line with data-overflow while its tokens run past the edge', async () => {
    const files = Array.from({ length: 12 }, (_, index) => ({
      file: { name: `report-${index}.txt`, size: 10, type: 'text/plain' }
    }))
    const { findByTestId } = harness({ files })
    const list = await findByTestId('prompt-input__files')
    await expect.poll(() => list.hasAttribute('data-overflow')).toBe(true)
  })

  it('reads its strings from the provider locale', () => {
    const { getByRole } = render(
      defineComponent({
        setup: () => () =>
          h(ConfigProvider, { locale: 'es', catalogs: LOCALES }, { default: () => h(PromptInput) })
      })
    )
    expect(getByRole('textbox')).toHaveAttribute('placeholder', 'Haz una pregunta')
    expect(getByRole('button', { name: 'Enviar' })).toBeTruthy()
  })

  it('focuses the text area from a click anywhere in the box, but not on its controls', async () => {
    const { container } = harness({}, { actions: () => h('button', { type: 'button' }, 'Tools') })
    const box = container.querySelector('[data-testid="prompt-input__box"]') as HTMLElement
    const textarea = screen.getByRole('textbox')
    textarea.blur()
    await userEvent.click(box)
    expect(document.activeElement).toBe(textarea)
    textarea.blur()
    await userEvent.click(screen.getByRole('button', { name: 'Tools' }))
    expect(document.activeElement).not.toBe(textarea)
  })

  it('has no axe violations', async () => {
    const { container } = harness({ initial: 'abc', maxLength: 10 }, { hint: () => 'Disclaimer.' })
    await expectNoA11yViolations(container)
  })

  describe('shortcut menus', () => {
    const textbox = () => document.querySelector<HTMLTextAreaElement>('textarea')!
    const settle = async () => {
      await nextTick()
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
    }
    const typeInto = async (input: HTMLTextAreaElement, text: string) => {
      input.focus()
      await keys.keyboard(text)
      await settle()
    }
    const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]')

    it('opens on a trigger at a word start, filters, and is driven from the text area', async () => {
      render(ShortcutMenus)
      const input = textbox()
      expect(input).toHaveAttribute('aria-keyshortcuts', '/ @')
      expect(input).not.toHaveAttribute('aria-controls')
      await typeInto(input, 'Check @im')
      expect(listbox()).toHaveAccessibleName('Resources')
      const options = [...listbox()!.querySelectorAll('[role="option"]')]
      expect(options.map((option) => option.textContent?.trim())).toEqual(['image-resizeFunction'])
      expect(input.getAttribute('aria-controls')).toBe(listbox()!.id)
      expect(input.getAttribute('aria-activedescendant')).toBe(options[0]!.id)
      expect(input).toHaveAttribute('aria-autocomplete', 'list')
      expect(document.body.textContent).toContain('1 suggestion')
      await expectNoA11yViolations(document.body.firstElementChild as HTMLElement)
    })

    it('renders each option label and description with dir="auto"', async () => {
      render(ShortcutMenus)
      await typeInto(textbox(), 'Check @im')
      const option = listbox()!.querySelector('[role="option"]')!
      expect(option.querySelectorAll('[dir="auto"]').length).toBeGreaterThanOrEqual(1)
      expect(option.querySelector('[dir="auto"]')).toMatchTextContent('image-resize')
    })

    it('exports the query and filter helpers another component reuses', () => {
      const field = document.createElement('textarea')
      field.value = 'mail jane@example.com cc @ja'
      field.setSelectionRange(field.value.length, field.value.length)
      const options = [
        { value: 'jane.doe', label: 'Jane Doe' },
        { value: 'john.smith', label: 'John Smith' }
      ]
      const query = findQuery(field, [{ trigger: '@', label: 'People', options }])
      expect(query).toMatchObject({ start: 25, text: 'ja' })
      expect(filterOptions(query)).toEqual([options[0]])
      field.value = 'jane@exa'
      field.setSelectionRange(8, 8)
      expect(findQuery(field, [{ trigger: '@', label: 'People', options }])).toBeNull()
    })

    it('opens the menu below the box when there is no room above it, above otherwise', async () => {
      render(ShortcutMenus)
      await typeInto(textbox(), '/')
      expect(listbox()?.dataset['side']).toBe('bottom')
      await keys.keyboard('{Escape}')
      await settle()
      const spacer = document.createElement('div')
      spacer.style.height = `${window.innerHeight - 160}px`
      document.body.prepend(spacer)
      await typeInto(textbox(), ' /')
      expect(listbox()?.dataset['side']).toBe('top')
      spacer.remove()
    })

    it('inserts the choice, adds a reference chip and submits it with the text', async () => {
      const view = render(ShortcutMenus)
      const input = textbox()
      await typeInto(input, 'Why does @')
      await keys.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{Enter}')
      await settle()
      expect(input.value).toBe('Why does @image-resize ')
      expect(listbox()).toBeNull()
      const refs = await view.findByRole('list', { name: 'References' })
      expect(refs.textContent).toContain('@image-resize')
      await typeInto(input, 'fail')
      await keys.keyboard('{Enter}')
      await settle()
      expect(view.getByText(/Sent “Why does @image-resize fail” with @image-resize/)).toBeTruthy()
    })

    it('does not open mid-word, closes on Escape, and Enter submits once closed', async () => {
      const view = render(ShortcutMenus)
      const input = textbox()
      await typeInto(input, 'a/b')
      expect(listbox()).toBeNull()
      await typeInto(input, ' /ex')
      expect(listbox()).toHaveAccessibleName('Commands')
      await keys.keyboard('{Escape}')
      await settle()
      expect(listbox()).toBeNull()
      await keys.keyboard('{Enter}')
      await settle()
      expect(view.getByText(/Sent “a\/b \/ex” with no references/)).toBeTruthy()
    })

    it('stays closed on the token Escape dismissed, and opens again on the next one', async () => {
      const view = render(ShortcutMenus)
      const input = textbox()
      await typeInto(input, '/ex')
      await keys.keyboard('{Escape}')
      await typeInto(input, 'p')
      expect(listbox()).toBeNull()
      await keys.keyboard('{Enter}')
      await settle()
      expect(view.getByText(/Sent “\/exp” with no references/)).toBeTruthy()
      await typeInto(input, '/')
      expect(listbox()).toHaveAccessibleName('Commands')
      await keys.keyboard('{Escape}')
      await typeInto(input, 'x @')
      expect(listbox()).toHaveAccessibleName('Resources')
    })

    it('leaves the field on Shift+Tab without inserting an option', async () => {
      const view = render({ render: () => [h('button', 'Before'), h(ShortcutMenus)] })
      const input = textbox()
      await typeInto(input, '/ex')
      expect(listbox()).toBeTruthy()
      if (server.browser === 'webkit') view.getByRole('button', { name: 'Before' }).tabIndex = 0
      await keys.keyboard('{Shift>}{Tab}{/Shift}')
      await settle()
      expect(input.value).toBe('/ex')
      expect(listbox()).toBeNull()
      expect(document.activeElement).not.toBe(input)
    })

    it('tells references whose names start the same apart', async () => {
      const web = { trigger: '@', value: '1', label: 'checkout-web' }
      const checkout = { trigger: '@', value: '2', label: 'checkout' }
      const team = { trigger: '@', value: '3', label: 'checkout team' }
      const all = [web, checkout, team]
      expect(withoutReference('@checkout-web @checkout ', checkout, all)).toBe('@checkout-web ')
      expect(withoutReference('@checkout @checkout-web ', checkout, all)).toBe('@checkout-web ')
      expect(withoutReference('@checkout @checkout-web ', web, all)).toBe('@checkout ')
      expect(withoutReference('@checkout team, @checkout.', checkout, all)).toBe(
        '@checkout team, .'
      )
      expect(findReference('@checkout-web', checkout, [checkout])).toBe(-1)
      expect(findReference('ops@checkout', checkout, all)).toBe(-1)
      expect(findReference('(@checkout)', checkout, all)).toBe(1)
      expect(findReference('@checkoutの設定', checkout, all)).toBe(0)
      expect(findReference('@checkoutão', checkout, all)).toBe(-1)

      const sent: string[][] = []
      const Host = defineComponent({
        setup() {
          const text = ref('@checkout-web fails')
          const references = ref([web, checkout])
          return () =>
            h(PromptInput, {
              modelValue: text.value,
              references: references.value,
              onSubmit: (_event: Event, payload: { references: { label: string }[] }) =>
                sent.push(payload.references.map((item) => item.label))
            })
        }
      })
      render(Host)
      textbox().focus()
      await keys.keyboard('{Enter}')
      expect(sent).toEqual([['checkout-web']])
    })

    it('removing a reference chip removes its text', async () => {
      const view = render(ShortcutMenus)
      const input = textbox()
      await typeInto(input, '/sum')
      await keys.keyboard('{Tab}')
      await settle()
      expect(input.value).toBe('/summarize ')
      await keys.click(await view.findByRole('button', { name: /Remove/ }))
      await settle()
      expect(input.value).toBe('')
      expect(view.queryByRole('list', { name: 'References' })).toBeNull()
    })
  })

  describe('slot presence', () => {
    it('follows a v-if slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { queryByTestId, container } = render({
        components: { PromptInput },
        setup: () => ({ shown }),
        template: `<PromptInput aria-label="Message"><template v-if="shown" #hint><span data-testid="probe">Slotted</span></template></PromptInput>`
      })
      expect(
        (container.querySelector('textarea')?.getAttribute('aria-describedby') ?? '').includes(
          queryByTestId('prompt-input__hint')?.id ?? 'none'
        )
      ).toBe(false)

      shown.value = true
      await nextTick()
      expect(
        (container.querySelector('textarea')?.getAttribute('aria-describedby') ?? '').includes(
          queryByTestId('prompt-input__hint')?.id ?? 'none'
        )
      ).toBe(true)
      expect(queryByTestId('probe')).not.toBeNull()

      shown.value = false
      await nextTick()
      expect(
        (container.querySelector('textarea')?.getAttribute('aria-describedby') ?? '').includes(
          queryByTestId('prompt-input__hint')?.id ?? 'none'
        )
      ).toBe(false)
      expect(queryByTestId('probe')).toBeNull()
    })
  })

  describe('composition', () => {
    const P = PromptInputCompound
    type Scope = Record<string, ReturnType<typeof ref<unknown>>>
    type Slots = Record<string, () => unknown>

    const sample = (name: string, type = 'text/plain', size = 10) =>
      new File(['x'.repeat(size)], name, { type })

    function composer(
      state: Record<string, unknown>,
      build: (
        scope: Scope,
        record: (name: string, ...args: unknown[]) => void
      ) => {
        props?: Record<string, unknown>
        slots?: Slots
      }
    ) {
      const events: { name: string; args: unknown[] }[] = []
      const record = (name: string, ...args: unknown[]) => events.push({ name, args })
      const scope = Object.fromEntries(
        Object.entries(state).map(([key, value]) => [key, ref<unknown>(value)])
      ) as Scope
      const Host = defineComponent({
        setup: () => () => {
          const { props = {}, slots = {} } = build(scope, record)
          return h(P, props, slots)
        }
      })
      return { ...render(Host), events, scope }
    }

    const bind = (scope: Scope, key: string, model = 'modelValue') => ({
      [model]: scope[key]!.value,
      [`onUpdate:${model}`]: (next: unknown) => (scope[key]!.value = next)
    })
    const names = (value: unknown) => (value as { file: File }[]).map((item) => item.file.name)

    function drop(target: Element, files: File[], type: 'dragenter' | 'drop' = 'drop') {
      const transfer = new DataTransfer()
      for (const file of files) transfer.items.add(file)
      target.dispatchEvent(
        new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: transfer })
      )
    }

    it('attaches every part to the compound root', () => {
      expect(PromptInputCompound).toBe(PromptInput)
      for (const part of [
        'AttachButton',
        'DictateButton',
        'ModelPicker',
        'ContextPicker',
        'Tools',
        'AccessPicker'
      ])
        expect(PromptInputCompound).toHaveProperty(part)
    })

    it('throws when a part is rendered outside a PromptInput', () => {
      expect(() => render(P.AttachButton)).toThrow(/within a PromptInput/)
    })

    it('picks files with the attach button and submits them with the text', async () => {
      const { getByRole, getByTestId, findByTestId, events, scope } = composer(
        { files: [] },
        (scope, record) => ({
          props: {
            ...bind(scope, 'files', 'files'),
            onSubmit: (event: Event, payload: unknown) => record('submit', event, payload)
          },
          slots: { actions: () => h(P.AttachButton) }
        })
      )
      expect(getByRole('button', { name: 'Attach files' })).toBeTruthy()
      const input = getByTestId('prompt-input-attach-button__input') as HTMLInputElement
      expect(input).toHaveAttribute('multiple')
      const transfer = new DataTransfer()
      transfer.items.add(sample('notes.txt'))
      input.files = transfer.files
      input.dispatchEvent(new Event('change', { bubbles: true }))
      await nextTick()
      expect(names(scope.files!.value)).toEqual(['notes.txt'])
      expect(await findByTestId('prompt-input__files')).toBeTruthy()
      await userEvent.click(getByRole('button', { name: 'Submit' }))
      const submit = events.find((event) => event.name === 'submit')
      expect(names((submit?.args[1] as { files: unknown }).files)).toEqual(['notes.txt'])
    })

    it('takes dropped and pasted files only with an attach button', async () => {
      const without = composer({ files: [] }, (scope) => ({
        props: bind(scope, 'files', 'files')
      }))
      drop(without.getByTestId('prompt-input__box'), [sample('a.txt')])
      await nextTick()
      expect(without.scope.files!.value).toEqual([])
      without.unmount()

      const { getByTestId, queryByTestId, getByRole, scope } = composer({ files: [] }, (scope) => ({
        props: bind(scope, 'files', 'files'),
        slots: { actions: () => h(P.AttachButton) }
      }))
      const box = getByTestId('prompt-input__box')
      drop(box, [sample('a.txt')], 'dragenter')
      await nextTick()
      expect(box).toHaveAttribute('data-dragging')
      expect(getByTestId('prompt-input__drop')).toMatchTextContent('Drop files to attach')
      drop(box, [sample('a.txt')])
      await nextTick()
      expect(box).not.toHaveAttribute('data-dragging')
      expect(queryByTestId('prompt-input__drop')).toBeNull()

      const transfer = new DataTransfer()
      transfer.items.add(sample('shot.png', 'image/png'))
      getByRole('textbox').dispatchEvent(pasteEvent(transfer))
      await nextTick()
      expect(names(scope.files!.value)).toEqual(['a.txt', 'shot.png'])
    })

    it('rejects files past accept, maxFileSize and maxFiles, and says why', async () => {
      const { getByTestId, events, scope } = composer({ files: [] }, (scope, record) => ({
        props: {
          ...bind(scope, 'files', 'files'),
          accept: '.txt',
          maxFileSize: 100,
          maxFiles: 2,
          onReject: (event: Event, payload: unknown) => record('reject', event, payload)
        },
        slots: { actions: () => h(P.AttachButton) }
      }))
      drop(getByTestId('prompt-input__box'), [
        sample('a.txt'),
        sample('b.png', 'image/png'),
        sample('big.txt', 'text/plain', 500),
        sample('c.txt'),
        sample('d.txt')
      ])
      await nextTick()
      expect(names(scope.files!.value)).toEqual(['a.txt', 'c.txt'])
      expect(events.every((event) => event.args[0] instanceof DragEvent)).toBe(true)
      expect(
        events.map((event) => {
          const payload = event.args[1] as { reason: string; files: File[] }
          return [payload.reason, payload.files.map((file) => file.name)]
        })
      ).toEqual([
        ['accept', ['b.png']],
        ['max-file-size', ['big.txt']],
        ['max-files', ['d.txt']]
      ])
      const line = getByTestId('prompt-input__rejected')
      expect(line).not.toHaveAttribute('aria-live')
      expect(announced()).toContain('1 file not added: up to 2 files')
      expect(line).toMatchTextContent('1 file not added: not an accepted type')
      expect(line).toMatchTextContent('1 file not added: larger than 100')
      expect(line).toMatchTextContent('1 file not added: up to 2 files')
    })

    it('blocks submit while a file is uploading or failed, and allows files without text', async () => {
      const { getByRole, scope } = composer(
        { files: [{ file: { name: 'a.txt' }, loading: true }] },
        (scope) => ({ props: bind(scope, 'files', 'files') })
      )
      expect(getByRole('button', { name: 'Submit' })).toBeDisabled()
      scope.files!.value = [{ file: { name: 'a.txt' }, error: 'Failed' }]
      await nextTick()
      expect(getByRole('button', { name: 'Submit' })).toBeDisabled()
      scope.files!.value = [{ file: { name: 'a.txt' } }]
      await nextTick()
      expect(getByRole('button', { name: 'Submit' })).toBeEnabled()
    })

    it('keeps every file on one line and describes a failed file by its message', async () => {
      const { findByTestId, getAllByTestId, getByRole, scope } = composer(
        {
          files: [
            { file: { name: 'access-log-production.txt', size: 182000, type: 'text/plain' } },
            {
              file: { name: 'request-trace.json', size: 64000, type: 'application/json' },
              error: 'The upload failed.'
            }
          ]
        },
        (scope) => ({ props: bind(scope, 'files', 'files') })
      )
      const list = await findByTestId('prompt-input__files')
      expect(list).toHaveAttribute('data-slot', 'prompt-input-files')
      const tokens = getAllByTestId('prompt-input__files__token')
      expect(tokens.map((token) => token.getAttribute('data-status'))).toEqual(['idle', 'error'])
      expect(within(tokens[0]!).getByTestId('prompt-input__files__meta')).toBeTruthy()
      expect(within(tokens[1]!).queryByTestId('prompt-input__files__meta')).toBeNull()
      const failedName = tokens[1]!.querySelector('[data-slot="prompt-input-file-name"]')!
      expect(failedName).toHaveTextContent('request-trace.json')
      expect(failedName.className).not.toContain('sr-only')
      expect(failedName.className).toContain('group-data-[status=error]/file:text-(--text-danger)')
      expect(tokens[1]!.querySelector('i.az-circle-x')).not.toBeNull()
      const remove = getByRole('button', { name: 'Remove request-trace.json' })
      expect(remove).toHaveAccessibleDescription('The upload failed.')
      await userEvent.click(remove)
      expect(names(scope.files!.value)).toEqual(['access-log-production.txt'])
      await expectNoA11yViolations(list)
    })

    it('shows the voice control while there is nothing to send, then Submit', async () => {
      const { getByRole, queryByRole, events, scope } = composer({ text: '' }, (scope, record) => ({
        props: {
          ...bind(scope, 'text'),
          voice: true,
          'onVoice-start': (event: Event) => record('voice', event)
        }
      }))
      await userEvent.click(getByRole('button', { name: 'Start voice conversation' }))
      expect(events.map((event) => event.name)).toEqual(['voice'])
      expect(events[0]!.args[0]).toBeInstanceOf(MouseEvent)
      expect(queryByRole('button', { name: 'Submit' })).toBeNull()
      scope.text!.value = 'Hello'
      await nextTick()
      expect(queryByRole('button', { name: 'Start voice conversation' })).toBeNull()
      expect(getByRole('button', { name: 'Submit' })).toBeEnabled()
    })

    it('swaps voice to End voice conversation and disables dictate while voiceActive is true', async () => {
      const { getByRole, queryByRole, events } = composer(
        { active: false, listening: false },
        (scope, record) => ({
          props: {
            voice: true,
            voiceActive: Boolean(scope.active!.value),
            'onVoice-start': () => (scope.active!.value = true),
            'onVoice-end': (event: Event) => {
              record('voice-end', event)
              scope.active!.value = false
            }
          },
          slots: {
            end: () =>
              h(P.DictateButton, { ...bind(scope, 'listening', 'listening'), transcriber: 'app' })
          }
        })
      )
      const dictate = getByRole('button', { name: 'Dictate' })
      expect(dictate).toBeEnabled()
      await userEvent.click(getByRole('button', { name: 'Start voice conversation' }))
      await nextTick()
      expect(queryByRole('button', { name: 'Start voice conversation' })).toBeNull()
      expect(dictate).toBeDisabled()
      expect(dictate.querySelector('.az-microphone-off')).toBeTruthy()
      expect(document.activeElement).toBe(getByRole('textbox'))
      getByRole('button', { name: 'End voice conversation' }).focus()
      await userEvent.click(getByRole('button', { name: 'End voice conversation' }))
      await nextTick()
      expect(document.activeElement).toBe(getByRole('textbox'))
      expect(events.map((event) => event.name)).toEqual(['voice-end'])
      expect(events[0]!.args[0]).toBeInstanceOf(MouseEvent)
      expect(dictate).toBeEnabled()
    })

    it('keeps dictate focusable with its disabledReason during a voice conversation', async () => {
      const reason = 'End the voice conversation to dictate'
      const { getByRole } = composer({}, () => ({
        props: { voice: true, voiceActive: true },
        slots: {
          end: () => h(P.DictateButton, { transcriber: 'app', disabledReason: reason })
        }
      }))
      const dictate = getByRole('button', { name: 'Dictate' })
      expect(dictate).not.toHaveAttribute('disabled')
      expect(dictate).toHaveAttribute('aria-disabled', 'true')
      expect(dictate).toHaveAttribute('title', reason)
      dictate.focus()
      expect(document.activeElement).toBe(dictate)
    })

    it('moves focus to the text area when the focused control swaps', async () => {
      const { getByRole, scope } = composer({ text: 'Hello' }, (scope) => ({
        props: { ...bind(scope, 'text'), voice: true, onSubmit: () => (scope.text!.value = '') }
      }))
      await userEvent.click(getByRole('button', { name: 'Submit' }))
      await nextTick()
      await nextTick()
      expect(scope.text!.value).toBe('')
      expect(getByRole('button', { name: 'Start voice conversation' })).toBeTruthy()
      expect(document.activeElement).toBe(getByRole('textbox'))
    })

    it('renders the end and footer slots and disables them with the composer', () => {
      const { getByTestId, getByRole } = composer({}, () => ({
        props: { disabled: true },
        slots: {
          end: () => h('button', { type: 'button' }, 'End'),
          footer: () => h('button', { type: 'button' }, 'Footer')
        }
      }))
      expect(getByTestId('prompt-input__footer')).toHaveAttribute('disabled')
      expect(getByRole('button', { name: 'Footer' })).toBeDisabled()
      expect(getByRole('button', { name: 'End' })).toBeDisabled()
    })

    it('picks a model and a mode from the model picker panel', async () => {
      const { findByTestId, scope } = composer({ model: 'sol', mode: 'low' }, (scope) => ({
        slots: {
          end: () =>
            h(P.ModelPicker, {
              ...bind(scope, 'model'),
              ...bind(scope, 'mode', 'mode'),
              modeLabel: 'Effort',
              models: [
                { value: 'sol', label: 'Sol 6.1', description: 'Everyday' },
                { value: 'terra', label: 'Terra 6.1' }
              ],
              modes: [
                { value: 'low', label: 'Low' },
                { value: 'high', label: 'High' }
              ]
            })
        }
      }))
      const trigger = await findByTestId('prompt-input-model-picker')
      expect(trigger).toMatchTextContent('Sol 6.1')
      expect(trigger).toMatchTextContent('Low')
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
      await userEvent.click(trigger)
      const panel = within(await screen.findByTestId('prompt-input-model-picker__panel'))
      const list = within(panel.getByTestId('prompt-input-model-picker__list'))
      expect(list.getByRole('button', { name: 'Sol 6.1' })).toHaveAttribute('aria-pressed', 'true')
      expect(list.getByRole('button', { name: 'Sol 6.1' })).toHaveAttribute('data-autofocus')
      expect(panel.getByText('Everyday')).toBeTruthy()
      await userEvent.click(list.getByRole('button', { name: 'Terra 6.1' }))
      expect(scope.model!.value).toBe('terra')
      const settings = within(panel.getByTestId('prompt-input-model-picker__settings'))
      expect(settings.getByText('Effort')).toBeTruthy()
      const modes = settings.getAllByTestId('prompt-input-model-picker__mode')
      expect(modes[0]).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(modes[1]!)
      expect(scope.mode!.value).toBe('high')
      await nextTick()
      expect(trigger).toMatchTextContent('Terra 6.1')
      expect(trigger).toMatchTextContent('High')
      await keys.keyboard('{Escape}')
    })

    it('filters by provider or favorites from the rail and by the search field', async () => {
      const { findByTestId, scope } = composer(
        { model: 'gemini-4', favorites: ['gemini-4'] },
        (scope) => ({
          slots: {
            end: () =>
              h(P.ModelPicker, {
                ...bind(scope, 'model'),
                ...bind(scope, 'favorites', 'favoriteKeys'),
                providers: [
                  { value: 'google', label: 'Google', icon: 'az az-gemini' },
                  { value: 'anthropic', label: 'Anthropic', icon: 'az az-claude' }
                ],
                models: [
                  { value: 'gemini-4', label: 'Gemini 4 Neon', provider: 'google', shortcut: '⌘1' },
                  {
                    value: 'claude-4',
                    label: 'Claude Sonnet 4',
                    provider: 'anthropic',
                    shortcut: '⌘2'
                  }
                ]
              })
          }
        })
      )
      const trigger = await findByTestId('prompt-input-model-picker')
      expect(trigger.querySelector('.az-gemini')).toBeTruthy()
      await userEvent.click(trigger)
      const panel = within(await screen.findByTestId('prompt-input-model-picker__panel'))
      const rail = within(panel.getByRole('group', { name: 'Providers' }))
      expect(panel.getByText('⌘1')).toBeTruthy()
      await userEvent.click(rail.getByRole('button', { name: 'Favorites' }))
      expect(rail.getByRole('button', { name: 'Favorites' })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
      expect(panel.getAllByTestId('prompt-input-model-picker__option')).toHaveLength(1)
      await userEvent.click(rail.getByRole('button', { name: 'Anthropic' }))
      const claude = panel.getByRole('button', { name: 'Claude Sonnet 4' })
      expect(panel.queryByRole('button', { name: 'Gemini 4 Neon' })).toBeNull()
      await userEvent.click(claude)
      expect(scope.model!.value).toBe('claude-4')
      await nextTick()
      expect(trigger.querySelector('.az-claude')).toBeTruthy()
      await userEvent.click(rail.getByRole('button', { name: 'Anthropic' }))
      await userEvent.type(panel.getByRole('searchbox', { name: 'Search models' }), 'zzz')
      expect(panel.getByText('No matches')).toBeTruthy()
      await keys.keyboard('{Escape}')
    })

    it('says there are no favorites yet when the favorites filter is empty', async () => {
      const { findByTestId } = composer({ model: 'sol', favorites: [] }, (scope) => ({
        slots: {
          end: () =>
            h(P.ModelPicker, {
              ...bind(scope, 'model'),
              ...bind(scope, 'favorites', 'favoriteKeys'),
              providers: [{ value: 'acme', label: 'Acme AI' }],
              models: [
                { value: 'sol', label: 'Sol 6.1', provider: 'acme' },
                { value: 'terra', label: 'Terra 6.1', provider: 'acme' }
              ]
            })
        }
      }))
      await userEvent.click(await findByTestId('prompt-input-model-picker'))
      const panel = within(await screen.findByTestId('prompt-input-model-picker__panel'))
      expect(panel.getAllByTestId('prompt-input-model-picker__option')).toHaveLength(2)
      expect(screen.queryByTestId('prompt-input-model-picker__settings')).toBeNull()
      await userEvent.click(panel.getByRole('button', { name: 'Favorites' }))
      expect(panel.getByText('No favorites yet. Star a model to keep it here.')).toBeTruthy()
      await keys.keyboard('{Escape}')
    })

    it('stars a model by pointer or keyboard and keeps the panel open', async () => {
      const { findByTestId, scope } = composer({ model: 'sol', favorites: [] }, (scope) => ({
        slots: {
          end: () =>
            h(P.ModelPicker, {
              ...bind(scope, 'model'),
              ...bind(scope, 'favorites', 'favoriteKeys'),
              models: [
                { value: 'sol', label: 'Sol 6.1' },
                { value: 'terra', label: 'Terra 6.1' },
                { value: 'luna', label: 'Luna 5' }
              ]
            })
        }
      }))
      await userEvent.click(await findByTestId('prompt-input-model-picker'))
      const panel = within(await screen.findByTestId('prompt-input-model-picker__panel'))
      await userEvent.click(panel.getByRole('button', { name: 'Add to favorites: Terra 6.1' }))
      expect(scope.favorites!.value).toEqual(['terra'])
      expect(scope.model!.value).toBe('sol')
      expect(screen.getByTestId('prompt-input-model-picker__panel')).toBeVisible()
      expect(
        panel.getByRole('button', { name: 'Remove from favorites: Terra 6.1' })
      ).toHaveAttribute('aria-pressed', 'true')
      expect(announced()).toBe('Terra 6.1 added to favorites')
      const luna = panel.getByRole('button', { name: 'Luna 5' })
      const shortcut = luna.getAttribute('aria-keyshortcuts')
      expect(shortcut).toMatch(/^(Meta|Control)\+D$/)
      luna.focus()
      const modifier = shortcut!.startsWith('Meta') ? 'Meta' : 'Control'
      await keys.keyboard(`{${modifier}>}d{/${modifier}}`)
      expect(scope.favorites!.value).toEqual(['terra', 'luna'])
      expect(scope.model!.value).toBe('sol')
      await keys.keyboard('{Escape}')
    })

    const starred = (scope: Scope) => ({
      ...bind(scope, 'model'),
      ...bind(scope, 'favorites', 'favoriteKeys'),
      providers: [{ value: 'acme', label: 'Acme AI' }],
      models: [
        { value: 'sol', label: 'Sol 6.1', provider: 'acme' },
        { value: 'terra', label: 'Terra 6.1', provider: 'acme' },
        { value: 'luna', label: 'Luna 5', provider: 'acme' }
      ]
    })
    const favoritesState = { model: 'sol', favorites: ['sol', 'terra', 'luna'] }

    it('keeps focus in the favorites list when a star or the shortcut removes the row', async () => {
      const { findByTestId } = composer({ ...favoritesState }, (scope) => ({
        slots: { end: () => h(P.ModelPicker, starred(scope)) }
      }))
      await userEvent.click(await findByTestId('prompt-input-model-picker'))
      const panel = within(await screen.findByTestId('prompt-input-model-picker__panel'))
      await userEvent.click(panel.getByRole('button', { name: 'Favorites' }))
      const star = (model: string) =>
        panel.getByRole('button', { name: `Remove from favorites: ${model}` })
      star('Terra 6.1').focus()
      await keys.keyboard('{Enter}')
      await nextTick()
      expect(document.activeElement).toBe(star('Luna 5'))
      await keys.keyboard('{Enter}')
      await nextTick()
      expect(document.activeElement).toBe(star('Sol 6.1'))
      const row = panel.getByRole('button', { name: 'Sol 6.1' })
      row.focus()
      const modifier = row.getAttribute('aria-keyshortcuts')!.split('+')[0]
      await keys.keyboard(`{${modifier}>}d{/${modifier}}`)
      await nextTick()
      expect(document.activeElement).toBe(panel.getByRole('searchbox'))
      await keys.keyboard('{Escape}')
    })

    it('announces a star change in the phone dialog and keeps focus on a star', async () => {
      const { findByTestId } = composer({ ...favoritesState }, (scope) => ({
        slots: { end: () => h(P.ModelPicker, starred(scope)) }
      }))
      await userEvent.click(await findByTestId('prompt-input-model-picker__compact'))
      const sheet = within(await screen.findByTestId('prompt-input-model-picker__dialog'))
      const dialog = screen.getByRole('dialog')
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
      const star = (region: string, name: string) =>
        within(sheet.getByRole('region', { name: region })).getByRole('button', { name })
      for (const [model, next] of [
        ['Sol 6.1', 'Terra 6.1'],
        ['Terra 6.1', 'Luna 5']
      ]) {
        star('Favorites', `Remove from favorites: ${model}`).focus()
        await keys.keyboard('{Enter}')
        await nextTick()
        expect(announced()).toBe(`${model} removed from favorites`)
        expect(document.activeElement).toBe(star('Favorites', `Remove from favorites: ${next}`))
      }
      await keys.keyboard('{Enter}')
      await nextTick()
      expect(sheet.queryByRole('region', { name: 'Favorites' })).toBeNull()
      expect(document.activeElement).toBe(star('Acme AI', 'Add to favorites: Luna 5'))
      await keys.keyboard('{Escape}')
    })

    it('names the access picker by its title alone while no mode is chosen', async () => {
      const { findByTestId } = composer({}, () => ({
        slots: {
          footer: () => h(P.AccessPicker, { options: [{ value: 'full', label: 'Full access' }] })
        }
      }))
      expect(await findByTestId('prompt-input-access-picker')).toHaveAccessibleName('Permissions')
    })

    it('drops the favorite shortcut when keyboard shortcuts are off', async () => {
      render(
        defineComponent({
          setup: () => () =>
            h(ConfigProvider, { keyboardShortcuts: false }, () =>
              h(
                PromptInput,
                { modelValue: '' },
                {
                  end: () =>
                    h(P.ModelPicker, {
                      modelValue: 'sol',
                      models: [
                        { value: 'sol', label: 'Sol 6.1' },
                        { value: 'terra', label: 'Terra 6.1' }
                      ]
                    })
                }
              )
            )
        })
      )
      await userEvent.click(await screen.findByTestId('prompt-input-model-picker'))
      const panel = within(await screen.findByTestId('prompt-input-model-picker__panel'))
      expect(panel.getByRole('button', { name: 'Terra 6.1' })).not.toHaveAttribute(
        'aria-keyshortcuts'
      )
      await keys.keyboard('{Escape}')
    })

    it('shows the mode description, the mode notes and the toggles in the settings column', async () => {
      const { findByTestId, scope } = composer(
        { model: 'sol', mode: 'low', toggles: [] },
        (scope) => ({
          slots: {
            end: () =>
              h(P.ModelPicker, {
                ...bind(scope, 'model'),
                ...bind(scope, 'mode', 'mode'),
                ...bind(scope, 'toggles', 'toggleKeys'),
                modeLabel: 'Effort',
                modeDescription: 'More effort gives more complete answers.',
                models: [{ value: 'sol', label: 'Sol 6.1' }],
                modes: [
                  { value: 'low', label: 'Low', description: 'Recommended' },
                  {
                    value: 'max',
                    label: 'Max',
                    description: '3.5× usage',
                    severity: 'warning',
                    icon: 'az az-triangle-alert'
                  }
                ],
                toggles: [{ value: 'ultracode', label: 'Ultracode' }]
              })
          }
        })
      )
      await userEvent.click(await findByTestId('prompt-input-model-picker'))
      const panel = within(await screen.findByTestId('prompt-input-model-picker__panel'))
      expect(panel.getByTestId('prompt-input-model-picker__mode-description')).toHaveTextContent(
        'More effort gives more complete answers.'
      )
      expect(panel.getByRole('list', { name: 'Effort' })).toHaveAccessibleDescription(
        'More effort gives more complete answers.'
      )
      expect(panel.getByText('3.5× usage').closest('[data-severity]')).toHaveAttribute(
        'data-severity',
        'warning'
      )
      const ultracode = panel.getByRole('switch', { name: 'Ultracode' })
      expect(ultracode).toHaveAttribute('aria-checked', 'false')
      await userEvent.click(ultracode)
      expect(scope.toggles!.value).toEqual(['ultracode'])
      expect(screen.getByTestId('prompt-input-model-picker__panel')).toBeVisible()
      await keys.keyboard('{Escape}')
    })

    it('opens the phone dialog from the compact button with provider sections', async () => {
      const { findByTestId, scope } = composer(
        { model: 'sol', mode: 'high', favorites: ['terra'], toggles: [] },
        (scope) => ({
          slots: {
            end: () =>
              h(P.ModelPicker, {
                ...bind(scope, 'model'),
                ...bind(scope, 'mode', 'mode'),
                ...bind(scope, 'favorites', 'favoriteKeys'),
                providers: [{ value: 'acme', label: 'Acme AI', icon: 'az az-sparkles' }],
                models: [
                  { value: 'sol', label: 'Sol 6.1', provider: 'acme' },
                  { value: 'terra', label: 'Terra 6.1', provider: 'acme' }
                ],
                modes: [
                  { value: 'low', label: 'Low' },
                  { value: 'high', label: 'High' }
                ],
                modeLabel: 'Effort',
                toggles: [{ value: 'ultracode', label: 'Ultracode' }],
                ...bind(scope, 'toggles', 'toggleKeys')
              })
          }
        })
      )
      const compact = await findByTestId('prompt-input-model-picker__compact')
      expect(compact).toHaveAccessibleName('Model: Sol 6.1, High')
      await userEvent.click(compact)
      const sheet = within(await screen.findByTestId('prompt-input-model-picker__dialog'))
      const favorites = within(sheet.getByRole('region', { name: 'Favorites' }))
      expect(favorites.getByRole('button', { name: 'Terra 6.1' })).toBeTruthy()
      const acme = within(sheet.getByRole('region', { name: 'Acme AI' }))
      expect(acme.getByRole('button', { name: 'Sol 6.1' })).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(acme.getByRole('button', { name: 'Terra 6.1' }))
      expect(scope.model!.value).toBe('terra')
      await userEvent.click(acme.getByRole('button', { name: 'Add to favorites: Sol 6.1' }))
      expect(scope.favorites!.value).toEqual(['terra', 'sol'])
      await userEvent.click(sheet.getByRole('radio', { name: 'Low' }))
      expect(scope.mode!.value).toBe('low')
      await userEvent.click(sheet.getByRole('switch', { name: 'Ultracode' }))
      expect(scope.toggles!.value).toEqual(['ultracode'])
      await userEvent.type(sheet.getByRole('searchbox'), 'terra')
      expect(acme.queryByRole('button', { name: 'Sol 6.1' })).toBeNull()
      await keys.keyboard('{Escape}')
    })

    it('renders the footer bar and picks an access mode from the access picker', async () => {
      const { findByTestId, scope } = composer({ model: 'sol', access: 'supervised' }, (scope) => ({
        slots: {
          end: () =>
            h(
              P.ModelPicker,
              { ...bind(scope, 'model'), models: [{ value: 'sol', label: 'Sol 6.1' }] },
              {
                footer: () =>
                  h(P.AccessPicker, {
                    ...bind(scope, 'access'),
                    options: [
                      {
                        value: 'supervised',
                        label: 'Supervised',
                        icon: 'az az-lock',
                        description: 'Ask before commands and file changes.'
                      },
                      {
                        value: 'full',
                        label: 'Full access',
                        icon: 'az az-lock-open',
                        description: 'Allow commands and edits without prompts.'
                      }
                    ]
                  })
              }
            )
        }
      }))
      await userEvent.click(await findByTestId('prompt-input-model-picker'))
      const footer = await screen.findByTestId('prompt-input-model-picker__footer')
      const trigger = await within(footer).findByTestId('prompt-input-access-picker')
      expect(trigger).toHaveAccessibleName('Permissions: Supervised')
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
      await userEvent.click(trigger)
      const panel = within(await screen.findByTestId('prompt-input-access-picker__panel'))
      const modes = panel.getByRole('radiogroup', { name: 'Permissions' })
      expect(within(modes).getByRole('radio', { name: 'Supervised' })).toHaveAttribute(
        'aria-checked',
        'true'
      )
      expect(panel.getByText('Ask before commands and file changes.')).toBeTruthy()
      await userEvent.click(within(modes).getByRole('radio', { name: 'Full access' }))
      expect(scope.access!.value).toBe('full')
      await nextTick()
      expect(panel.getByText('Allow commands and edits without prompts.')).toBeTruthy()
      expect(announced()).toBe('Full access. Allow commands and edits without prompts.')
      expect(trigger).toHaveAccessibleName('Permissions: Full access')
      expect(screen.getByTestId('prompt-input-model-picker__panel')).toBeTruthy()
      await keys.keyboard('{Escape}')
      await keys.keyboard('{Escape}')
    })

    it('chooses and removes a context from the context picker', async () => {
      const { findByTestId, scope } = composer({ project: '' }, (scope) => ({
        slots: {
          footer: () =>
            h(P.ContextPicker, {
              ...bind(scope, 'project'),
              placeholder: 'Choose project',
              options: [{ value: 'acme-store', label: 'acme-store' }]
            })
        }
      }))
      const trigger = await findByTestId('prompt-input-context-picker')
      expect(trigger).toMatchTextContent('Choose project')
      await userEvent.click(trigger)
      await userEvent.click(await screen.findByRole('menuitem', { name: /acme-store/ }))
      expect(scope.project!.value).toBe('acme-store')
      await nextTick()
      expect(trigger).toMatchTextContent('acme-store')
      await userEvent.click(trigger)
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove context' }))
      expect(scope.project!.value).toBe('')
    })

    it('turns tools on from the menu and off from their chips', async () => {
      const { getByRole, findByRole, scope } = composer({ tools: [] }, (scope) => ({
        slots: {
          footer: () =>
            h(P.Tools, {
              ...bind(scope, 'tools'),
              label: 'Plugins',
              tools: [
                { value: 'search', label: 'Web search' },
                { value: 'research', label: 'Deep research' }
              ]
            })
        }
      }))
      await userEvent.click(await findByRole('button', { name: 'Plugins' }))
      await userEvent.click(await screen.findByRole('menuitemcheckbox', { name: /Deep research/ }))
      await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Web search/ }))
      expect(scope.tools!.value).toEqual(['search', 'research'])
      await keys.keyboard('{Escape}')
      expect(getByRole('list', { name: 'Enabled tools' })).toMatchTextContent('Web search')
      await userEvent.click(getByRole('button', { name: /Remove Web search/ }))
      expect(scope.tools!.value).toEqual(['research'])
    })

    it('opens the add menu from the attach button with tools, picks photos and stacks on a tool', async () => {
      const { getByRole, getByTestId, findByRole, scope } = composer(
        { files: [], tools: [] },
        (scope) => ({
          props: { ...bind(scope, 'files', 'files'), accept: 'image/*,application/pdf' },
          slots: {
            actions: () =>
              h(P.AttachButton, {
                ...bind(scope, 'tools'),
                tools: [
                  { value: 'web-search', label: 'Web search', icon: 'az az-globe' },
                  { value: 'create-image', label: 'Create image' }
                ]
              })
          }
        })
      )
      await expect
        .poll(() => getByRole('button', { name: 'Attach files' }).getAttribute('aria-haspopup'))
        .toBeTruthy()
      await userEvent.click(await findByRole('button', { name: 'Attach files' }))
      expect(await screen.findByRole('menuitem', { name: /Photos/ })).toBeTruthy()
      expect(screen.getByRole('menuitem', { name: /Files/ })).toBeTruthy()
      expect(screen.queryByRole('menuitem', { name: /Camera/ })).toBeNull()
      await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Web search/ }))
      expect(scope.tools!.value).toEqual(['web-search'])
      await keys.keyboard('{Escape}')
      expect(getByRole('list', { name: 'Enabled tools' })).toMatchTextContent('Web search')
      expect(getByTestId('prompt-input__box')).toHaveAttribute('data-multiline')
      const photos = getByTestId('prompt-input-attach-button__photos-input') as HTMLInputElement
      expect(photos).toHaveAttribute('accept', 'image/*')
      const transfer = new DataTransfer()
      transfer.items.add(sample('photo.png', 'image/png'))
      photos.files = transfer.files
      photos.dispatchEvent(new Event('change', { bubbles: true }))
      await nextTick()
      expect(names(scope.files!.value)).toEqual(['photo.png'])
      await userEvent.click(getByRole('button', { name: /Remove Web search/ }))
      expect(scope.tools!.value).toEqual([])
    })

    it('toggles listening with an app transcriber and announces it', async () => {
      const { getByRole, scope } = composer({ on: false }, (scope) => ({
        slots: {
          end: () => h(P.DictateButton, { ...bind(scope, 'on', 'listening'), transcriber: 'app' })
        }
      }))
      await userEvent.click(getByRole('button', { name: 'Dictate' }))
      expect(scope.on!.value).toBe(true)
      expect(announced()).toBe('Listening')
      await userEvent.click(getByRole('button', { name: 'Stop dictation' }))
      expect(scope.on!.value).toBe(false)
      expect(announced()).toBe('Dictation stopped')
    })

    it('writes the browser transcript into the prompt, and hides without speech recognition', async () => {
      const scope = window as unknown as Record<string, unknown>
      const saved = [scope.SpeechRecognition, scope.webkitSpeechRecognition]
      scope.SpeechRecognition = undefined
      scope.webkitSpeechRecognition = undefined
      const hidden = composer({}, () => ({ slots: { end: () => h(P.DictateButton) } }))
      await nextTick()
      expect(hidden.queryByTestId('prompt-input-dictate-button')).toBeNull()
      hidden.unmount()

      const created: {
        onresult: ((event: unknown) => void) | null
        onend: (() => void) | null
        lang: string
      }[] = []
      scope.SpeechRecognition = class {
        lang = ''
        continuous = false
        interimResults = false
        onresult: ((event: unknown) => void) | null = null
        onerror = null
        onend: (() => void) | null = null
        constructor() {
          created.push(this)
        }
        start() {}
        stop() {
          this.onend?.()
        }
        abort() {}
      }
      const { getByRole, scope: state } = composer({ text: 'Hello' }, (scope) => ({
        props: bind(scope, 'text'),
        slots: { end: () => h(P.DictateButton, { lang: 'en-US' }) }
      }))
      await nextTick()
      await userEvent.click(getByRole('button', { name: 'Dictate' }))
      expect(created[0]!.lang).toBe('en-US')
      const result = (transcript: string, isFinal: boolean) =>
        Object.assign([{ transcript }], { isFinal })
      created[0]!.onresult!({ resultIndex: 0, results: [result('world', false)] })
      await nextTick()
      expect(state.text!.value).toBe('Hello world')
      created[0]!.onresult!({ resultIndex: 0, results: [result('world again', true)] })
      await userEvent.click(getByRole('button', { name: 'Stop dictation' }))
      expect(state.text!.value).toBe('Hello world again')
      expect(announced()).toBe('Dictation stopped')
      scope.SpeechRecognition = saved[0]
      scope.webkitSpeechRecognition = saved[1]
    })

    describe('browser dictation', () => {
      interface Session {
        onresult: ((event: unknown) => void) | null
        onerror: ((event: { error: string }) => void) | null
        onend: (() => void) | null
        aborted: boolean
      }
      const host = window as unknown as Record<string, unknown>
      let saved: unknown
      let sessions: Session[] = []

      beforeEach(() => {
        saved = host.SpeechRecognition
        sessions = []
        host.SpeechRecognition = class {
          lang = ''
          onresult = null
          onerror = null
          onend = null
          aborted = false
          constructor() {
            sessions.push(this as unknown as Session)
          }
          start() {}
          stop() {}
          abort() {
            this.aborted = true
          }
        }
      })
      afterEach(() => {
        host.SpeechRecognition = saved
      })

      const hear = async (session: Session, transcript: string, isFinal: boolean) => {
        session.onresult?.({
          resultIndex: 0,
          results: [Object.assign([{ transcript }], { isFinal })]
        })
        await nextTick()
      }

      async function dictate(text = '') {
        const view = composer({ text }, (scope) => ({
          props: { ...bind(scope, 'text'), onSubmit: () => (scope.text!.value = '') },
          slots: { end: () => h(P.DictateButton) }
        }))
        await nextTick()
        await userEvent.click(view.getByRole('button', { name: 'Dictate' }))
        return { ...view, text: () => view.scope.text!.value }
      }

      it('ends when the prompt is sent, and never brings the sent text back', async () => {
        const view = await dictate()
        const [session] = sessions
        const { onend } = session!
        await hear(session!, 'purge the cache', true)
        await userEvent.type(view.getByRole('textbox'), '{Enter}')
        await nextTick()
        expect(view.text()).toBe('')
        expect(session!.aborted).toBe(true)
        expect(view.getByRole('button', { name: 'Dictate' })).toBeTruthy()
        expect(announced()).toBe('Dictation stopped')
        await hear(session!, 'purge the cache', true)
        expect(session!.onend).toBeNull()
        expect(onend).toBeTruthy()
        expect(view.text()).toBe('')
      })

      it('keeps what the reader types while dictating', async () => {
        const view = await dictate()
        const [session] = sessions
        await hear(session!, 'purge the cash', true)
        view.scope.text!.value = 'purge the cache'
        await nextTick()
        await hear(session!, 'now', false)
        expect(view.text()).toBe('purge the cache now')
        view.scope.text!.value = 'purge the cache now, please'
        await nextTick()
        await hear(session!, 'now', true)
        expect(view.text()).toBe('purge the cache now, please')
        await hear(session!, 'thanks', true)
        expect(view.text()).toBe('purge the cache now, please thanks')
        view.scope.text!.value = 'purge the cache'
        await nextTick()
        session!.onend!()
        await nextTick()
        expect(view.text()).toBe('purge the cache')
      })

      it('ends when a typed prompt is sent before anything was heard', async () => {
        const view = await dictate()
        await userEvent.type(view.getByRole('textbox'), 'purge the cache{Enter}')
        await nextTick()
        expect(view.text()).toBe('')
        expect(sessions[0]!.aborted).toBe(true)
        expect(view.getByRole('button', { name: 'Dictate' })).toBeTruthy()
      })

      it('goes on when the recognizer takes back all it heard', async () => {
        const view = await dictate()
        await hear(sessions[0]!, 'uh', false)
        await hear(sessions[0]!, '', false)
        expect(view.text()).toBe('')
        expect(sessions[0]!.aborted).toBe(false)
        await hear(sessions[0]!, 'purge the cache', true)
        expect(view.text()).toBe('purge the cache')
      })

      it('repeats no word when the reader edits twice within one utterance', async () => {
        const view = await dictate()
        const [session] = sessions
        await hear(session!, 'purge', false)
        view.scope.text!.value = 'Purge:'
        await nextTick()
        await hear(session!, 'purge the', false)
        expect(view.text()).toBe('Purge: the')
        view.scope.text!.value = 'Now purge: the'
        await nextTick()
        await hear(session!, 'purge the cache', true)
        expect(view.text()).toBe('Now purge: the cache')
      })

      it('ignores the late end of a session that was replaced', async () => {
        const view = await dictate()
        const first = sessions[0]!
        const { onend } = first
        await userEvent.click(view.getByRole('button', { name: 'Stop dictation' }))
        await userEvent.click(view.getByRole('button', { name: 'Dictate' }))
        expect(sessions).toHaveLength(2)
        expect(first.aborted).toBe(true)
        expect(first.onend).toBeNull()
        expect(onend).toBeTruthy()
        expect(view.getByRole('button', { name: 'Stop dictation' })).toBeTruthy()
        view.unmount()
        expect(sessions[1]!.aborted).toBe(true)
        expect(sessions[1]!.onresult).toBeNull()
      })

      it('announces why dictation failed', async () => {
        const view = await dictate()
        sessions[0]!.onerror!({ error: 'not-allowed' })
        sessions[0]!.onend!()
        await nextTick()
        expect(view.getByRole('button', { name: 'Dictate' })).toBeTruthy()
        expect(announced()).toBe('Microphone access is blocked')
      })
    })

    describe('focus after a removal', () => {
      const press = async (button: HTMLElement) => {
        button.focus()
        await userEvent.keyboard('{Enter}')
        await nextTick()
        await nextTick()
      }

      it('moves to the text area from a file, and keeps the other rows mounted', async () => {
        const { getByRole, findByRole } = composer(
          { files: ['a.txt', 'b.txt', 'c.txt'].map((name) => ({ file: sample(name) })) },
          (scope) => ({ props: bind(scope, 'files', 'files') })
        )
        const remove = await findByRole('button', { name: 'Remove a.txt' })
        const last = getByRole('button', { name: 'Remove c.txt' })
        await press(remove)
        expect(document.activeElement).toBe(getByRole('textbox'))
        expect(getByRole('button', { name: 'Remove c.txt' })).toBe(last)
      })

      it('moves to the text area from a reference', async () => {
        const { getByRole, findByRole } = composer(
          { refs: [{ trigger: '@', value: 'site', label: 'site' }] },
          (scope) => ({ props: bind(scope, 'refs', 'references') })
        )
        await press(await findByRole('button', { name: /Remove @site/ }))
        expect(document.activeElement).toBe(getByRole('textbox'))
      })

      it.each(['Tools', 'AttachButton'] as const)(
        'moves to the text area from a tool chip of %s',
        async (part) => {
          const { getByRole, findByRole } = composer({ tools: ['search'] }, (scope) => ({
            slots: {
              [part === 'Tools' ? 'footer' : 'actions']: () =>
                h(P[part], {
                  ...bind(scope, 'tools'),
                  tools: [{ value: 'search', label: 'Web search' }]
                })
            }
          }))
          await press(await findByRole('button', { name: /Remove Web search/ }))
          expect(document.activeElement).toBe(getByRole('textbox'))
        }
      )
    })

    it('renders the full composer example with no axe violations', async () => {
      const { container, getByRole, findByRole, findAllByRole } = render(DefaultExample)
      expect(getByRole('button', { name: 'Start voice conversation' })).toBeTruthy()
      expect(getByRole('button', { name: 'Attach files' })).toBeTruthy()
      expect(await findByRole('button', { name: /Choose project/ })).toBeTruthy()
      expect(
        await findAllByRole('button', { name: 'Model: Gemini 4 Neon, Medium' })
      ).not.toHaveLength(0)
      await expectNoA11yViolations(container)
    })
  })
})
