import userEvent from '@testing-library/user-event'
import { fireEvent, render, screen, waitFor } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { userEvent as browser } from 'vitest/browser'
import { defineComponent, h, nextTick, reactive, ref } from 'vue'

import Default from '../../../../examples/combobox/default.vue'
import Disabled from '../../../../examples/combobox/disabled.vue'
import ErrorExample from '../../../../examples/combobox/error.vue'
import Groups from '../../../../examples/combobox/groups.vue'
import Invalid from '../../../../examples/combobox/invalid.vue'
import LoadMore from '../../../../examples/combobox/load-more.vue'
import Loading from '../../../../examples/combobox/loading.vue'
import Readonly from '../../../../examples/combobox/readonly.vue'
import Server from '../../../../examples/combobox/server.vue'
import Sizes from '../../../../examples/combobox/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeComboboxPattern } from '../../../test/patterns'
import Dialog from '../../overlay/dialog'
import Field from '../field'
import Combobox from './combobox.vue'
import ComboboxLoadMore from './combobox-load-more/combobox-load-more.vue'

const describedText = (control: Element) =>
  (control.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => (id ? document.getElementById(id)?.textContent?.trim() : ''))
    .join(' ')

const options = [
  { value: 'API_URL', description: 'Suggested' },
  { value: 'API_TOKEN' },
  { value: 'NODE_ENV', disabled: true },
  { value: 'LOG_LEVEL', label: 'Log level' }
]

const pageDefaults = {
  options: options as { value: string; label?: string; disabled?: boolean }[],
  loading: false,
  error: '',
  moreRows: true,
  loadingMore: false,
  moreCount: 0,
  testId: ''
}

const optionEls = () =>
  Array.from(document.body.querySelectorAll<HTMLElement>('[role="option"]')).filter(
    (el) => !el.closest('[style*="display: none"]')
  )

const announced = () => document.querySelector('[data-azion-announcer]')?.textContent ?? ''

const lastValue = (emitted: Record<string, unknown[][]>) =>
  emitted['update:modelValue']?.at(-1)?.[0] as string | undefined

describe('Combobox', () => {
  it('opens from defaultOpen and reports and follows v-model:open', async () => {
    const seeded = render(Combobox, {
      props: { options, ariaLabel: 'Variable', defaultOpen: true }
    })
    expect(seeded.getByTestId('combobox').getAttribute('data-state')).toBe('open')
    seeded.unmount()

    const view = render(Combobox, {
      props: { options, ariaLabel: 'Variable', open: false, 'onUpdate:open': () => {} }
    })
    await fireEvent.focus(view.getByRole('combobox'))
    expect(view.emitted()['update:open']).toEqual([[true]])
    expect(view.getByTestId('combobox').getAttribute('data-state')).toBe('closed')
    await view.rerender({ open: true })
    expect(view.getByTestId('combobox').getAttribute('data-state')).toBe('open')
    view.unmount()
  })

  it('sets an option description at the option label step, never above it', async () => {
    render(Combobox, { props: { options, ariaLabel: 'Variable', defaultOpen: true } })
    await nextTick()
    const description = Array.from(document.body.querySelectorAll('span')).find(
      (el) => el.textContent?.trim() === 'Suggested'
    ) as HTMLElement
    expect(description.classList).toContain('text-label-sm')
    expect(description.className).not.toContain('text-body-sm')
  })

  it('shows the search icon by default, another icon or none', async () => {
    const icon = (view: ReturnType<typeof render>) =>
      view.getByTestId('combobox__input').parentElement?.querySelector('i')?.className ?? ''
    const plain = render(Combobox, { props: { options } })
    expect(icon(plain)).toContain('az-search')
    plain.unmount()
    const clock = render(Combobox, { props: { options, icon: 'az az-clock' } })
    expect(icon(clock)).toContain('az-clock')
    expect(icon(clock)).not.toContain('az-search')
    clock.unmount()
    const none = render(Combobox, { props: { options, icon: '' } })
    expect(icon(none)).toBe('')
  })

  it('opens a long list scrolled to the committed option', async () => {
    const hours = Array.from({ length: 48 }, (_, index) => ({
      value: `${String(Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`
    }))
    const style = document.head.appendChild(document.createElement('style'))
    style.textContent = '[data-testid="combobox__listbox"] { max-height: 10rem; overflow-y: auto }'
    const view = render(Combobox, { props: { options: hours, modelValue: '18:00' } })
    await fireEvent.focus(view.getByTestId('combobox__input'))
    const list = await waitFor(() => {
      const found = document.body.querySelector<HTMLElement>('[data-testid="combobox__listbox"]')
      expect(found?.style.display).not.toBe('none')
      return found as HTMLElement
    })
    await waitFor(() => expect(list.scrollTop).toBeGreaterThan(0))
    const selected = list.querySelector<HTMLElement>('[aria-selected="true"]') as HTMLElement
    const listBox = list.getBoundingClientRect()
    const rowBox = selected.getBoundingClientRect()
    expect(rowBox.top).toBeGreaterThanOrEqual(listBox.top)
    expect(rowBox.bottom).toBeLessThanOrEqual(listBox.bottom)
    style.remove()
  })

  it('shows noMatch when the typed text matches nothing', async () => {
    const view = render(Combobox, {
      props: { options, ariaLabel: 'Variable', allowCustom: false, noMatch: 'Nothing here' }
    })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await fireEvent.update(input, 'zzz')
    await waitFor(() =>
      expect(view.getByTestId('list-state__no-match').textContent?.trim()).toBe('Nothing here')
    )
    expect(announced()).toBe('Nothing here')
    view.unmount()
  })

  it('wires the ARIA 1.2 combobox pattern and opens on focus', async () => {
    const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
    const input = view.getByRole('combobox')
    expect(input.getAttribute('aria-autocomplete')).toBe('list')
    expect(input.getAttribute('aria-expanded')).toBe('false')
    await fireEvent.focus(input)
    expect(input.getAttribute('aria-expanded')).toBe('true')
    const listbox = document.getElementById(input.getAttribute('aria-controls') ?? '')
    expect(listbox?.getAttribute('role')).toBe('listbox')
    expect(optionEls()).toHaveLength(4)
    expect(view.getByTestId('combobox').getAttribute('data-state')).toBe('open')
    view.unmount()
  })

  it('emits update:open and follows a bound v-model:open', async () => {
    const open = ref(false)
    const view = render(
      defineComponent({
        components: { Combobox },
        setup: () => ({ open, options }),
        template: '<Combobox v-model:open="open" :options="options" aria-label="Variable" />'
      })
    )
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    expect(open.value).toBe(true)
    open.value = false
    await nextTick()
    expect(input.getAttribute('aria-expanded')).toBe('false')
    open.value = true
    await nextTick()
    expect(input.getAttribute('aria-expanded')).toBe('true')
    view.unmount()
  })

  it('filters by value and label, accent and case insensitive, and announces the count', async () => {
    const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await fireEvent.update(input, 'lóg')
    expect(optionEls().map((el) => el.textContent?.trim())).toEqual(['Log level', 'Use "lóg"'])
    await waitFor(() => expect(announced()).toBe('2 results'))
    expect(view.emitted()['search']?.at(-1)).toEqual(['lóg'])
    view.unmount()
  })

  it('folds the option strings once, not again on every keystroke', async () => {
    const many = Array.from({ length: 200 }, (_, i) => ({ value: `v${i}`, label: `Café ${i}` }))
    const view = render(Combobox, { props: { options: many, ariaLabel: 'Origin' } })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await fireEvent.update(input, 'c')
    const normalize = vi.spyOn(String.prototype, 'normalize')
    try {
      for (const query of ['ca', 'caf', 'cafe']) await fireEvent.update(input, query)
      expect(optionEls()).toHaveLength(201)
      expect(normalize.mock.calls.length).toBeLessThan(20)
    } finally {
      normalize.mockRestore()
      view.unmount()
    }
  })

  it('moves the highlight with arrows, skips disabled options and commits with Enter', async () => {
    const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.getAttribute('aria-activedescendant')).toBe(optionEls()[0]?.id)
    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.getAttribute('aria-activedescendant')).toBe(optionEls()[3]?.id)
    await fireEvent.keyDown(input, { key: 'Home' })
    expect(input.getAttribute('aria-activedescendant')).toBe(optionEls()[0]?.id)
    await fireEvent.keyDown(input, { key: 'End' })
    await fireEvent.keyDown(input, { key: 'Enter' })
    expect(lastValue(view.emitted())).toBe('LOG_LEVEL')
    expect((input as HTMLInputElement).value).toBe('Log level')
    expect(input.getAttribute('aria-expanded')).toBe('false')
    view.unmount()
  })

  it('accepts a custom value and emits create', async () => {
    const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await fireEvent.update(input, 'FEATURE_FLAG ')
    await fireEvent.keyDown(input, { key: 'Enter' })
    expect(lastValue(view.emitted())).toBe('FEATURE_FLAG')
    const created = view.emitted()['create'] as [Event, string][]
    expect(created).toHaveLength(1)
    expect(created[0]![0]).toBeInstanceOf(KeyboardEvent)
    expect(created[0]![1]).toBe('FEATURE_FLAG')
    view.unmount()
  })

  it('emits create with the click event first when the custom row is clicked', async () => {
    const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await fireEvent.update(input, 'FEATURE_FLAG')
    const custom = document.body.querySelector<HTMLElement>(
      '[data-testid="combobox__option"][data-type="custom"]'
    )
    expect(custom).toBeTruthy()
    await fireEvent.click(custom!)
    const created = view.emitted()['create'] as [Event, string][]
    expect(created).toHaveLength(1)
    expect(created[0]![0]).toBeInstanceOf(MouseEvent)
    expect(created[0]![1]).toBe('FEATURE_FLAG')
    view.unmount()
  })

  it('commits an exact match typed in another case to the option value', async () => {
    const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await fireEvent.update(input, 'api_url')
    await fireEvent.blur(input)
    expect(lastValue(view.emitted())).toBe('API_URL')
    expect(view.emitted()['create']).toBeUndefined()
    view.unmount()
  })

  it('restores the last value when custom entry is off and nothing matches', async () => {
    const view = render(Combobox, {
      props: { options, ariaLabel: 'Variable', modelValue: 'API_URL', allowCustom: false }
    })
    const input = view.getByRole('combobox') as HTMLInputElement
    await fireEvent.focus(input)
    await fireEvent.update(input, 'nothing')
    expect(optionEls()).toHaveLength(0)
    expect(view.getByTestId('list-state__no-match').textContent?.trim()).toBe('No matches')
    await fireEvent.keyDown(input, { key: 'Tab' })
    expect(view.emitted()['update:modelValue']).toBeUndefined()
    expect(input.value).toBe('API_URL')
    view.unmount()
  })

  it('Escape closes the list, then restores the typed text', async () => {
    const view = render(Combobox, {
      props: { options, ariaLabel: 'Variable', modelValue: 'API_URL' }
    })
    const input = view.getByRole('combobox') as HTMLInputElement
    await fireEvent.focus(input)
    await fireEvent.update(input, 'API')
    await fireEvent.keyDown(input, { key: 'Escape' })
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(input.value).toBe('API')
    await fireEvent.keyDown(input, { key: 'Escape' })
    expect(input.value).toBe('API_URL')
    view.unmount()
  })

  it('picks an option with the pointer and ignores disabled options', async () => {
    const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    const disabled = optionEls()[2] as HTMLElement
    expect(disabled.getAttribute('aria-disabled')).toBe('true')
    await fireEvent.click(disabled)
    expect(view.emitted()['update:modelValue']).toBeUndefined()
    await fireEvent.click(optionEls()[1] as HTMLElement)
    expect(lastValue(view.emitted())).toBe('API_TOKEN')
    view.unmount()
  })

  it('renders groups as named listbox groups', async () => {
    const view = render(Combobox, {
      props: {
        ariaLabel: 'Header',
        options: [
          { value: 'a', group: 'Recent' },
          { value: 'b', group: 'Standard' },
          { value: 'c', group: 'Standard' }
        ]
      }
    })
    await fireEvent.focus(view.getByRole('combobox'))
    const groups = Array.from(document.body.querySelectorAll<HTMLElement>('[role="group"]'))
    expect(groups).toHaveLength(2)
    const title = document.getElementById(groups[1]?.getAttribute('aria-labelledby') ?? '')
    expect(title?.textContent).toBe('Standard')
    expect(groups[1]?.querySelectorAll('[role="option"]')).toHaveLength(2)
    view.unmount()
  })

  it('shows the loading row and spinner, and clears the value', async () => {
    const view = render(Combobox, {
      props: { options: [], ariaLabel: 'Region', loading: true, clearable: true, modelValue: 'x' }
    })
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    expect(view.getByTestId('combobox__spinner')).toBeTruthy()
    expect(view.getByTestId('list-state__loading').textContent?.trim()).toBe('Loading options')
    expect(view.getByRole('listbox', { hidden: true }).getAttribute('aria-busy')).toBe('true')
    await fireEvent.click(view.getByRole('button', { name: 'Clear' }))
    expect(lastValue(view.emitted())).toBe('')
    expect(document.activeElement).toBe(input)
    view.unmount()
  })

  it('reserves room for the clear button through data-clearable, not a class toggle', async () => {
    const view = render(Combobox, {
      props: { options: [], ariaLabel: 'Region', clearable: true, modelValue: 'x' }
    })
    const anchor = view.getByTestId('combobox').firstElementChild as HTMLElement
    expect(anchor.hasAttribute('data-clearable')).toBe(true)
    expect(anchor.querySelector(':scope > [data-slot="input"]')).not.toBeNull()
    expect(anchor.querySelector('.pe-9')).toBeNull()
    await view.rerender({ modelValue: '' })
    expect(anchor.hasAttribute('data-clearable')).toBe(false)
    view.unmount()
  })

  it('takes id, describedby, invalid and required from Field', async () => {
    const Host = defineComponent({
      components: { Combobox, Field, FieldLabel: Field.Label, FieldError: Field.Error },
      setup: () => ({ value: ref('') }),
      template: `
        <Field required invalid>
          <FieldLabel>Name</FieldLabel>
          <Combobox v-model="value" :options="[{ value: 'one' }]" />
          <FieldError>Required.</FieldError>
        </Field>`
    })
    const view = render(Host)
    await nextTick()
    const input = view.getByRole('combobox', { name: /^Name/ })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-required')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBeTruthy()
    expect(view.getByTestId('combobox').hasAttribute('data-invalid')).toBe(true)
    await expectNoA11yViolations(view.container)
    view.unmount()
  })

  it('does not open when disabled or read-only', async () => {
    const view = render(Combobox, { props: { options, ariaLabel: 'Variable', readonly: true } })
    await fireEvent.focus(view.getByRole('combobox'))
    expect(view.getByRole('combobox').getAttribute('aria-expanded')).toBe('false')
    view.unmount()
  })

  it('keeps vertical keys under dir="rtl" and renders the list mirrored', async () => {
    const view = render(
      defineComponent({
        components: { Combobox },
        setup: () => ({ options }),
        template: '<div dir="rtl"><Combobox :options="options" aria-label="Variable" /></div>'
      })
    )
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.getAttribute('aria-activedescendant')).toBe(optionEls()[0]?.id)
    const panel = view.getByTestId('combobox__panel')
    expect(panel.getAttribute('data-side')).toBe('bottom')
    expect(panel.getAttribute('data-align')).toBe('start')
    view.unmount()
  })

  it.each([
    ['Default', Default],
    ['Groups', Groups],
    ['Server', Server],
    ['Error', ErrorExample],
    ['LoadMore', LoadMore],
    ['Sizes', Sizes]
  ])('renders the %s example without axe violations, open and closed', async (_, Example) => {
    const view = render(Example)
    await expectNoA11yViolations(view.container)
    const input = view.getAllByRole('combobox')[0]!
    await fireEvent.focus(input)
    await nextTick()
    await expectNoA11yViolations(view.container)
    const listbox = document.getElementById(input.getAttribute('aria-controls') ?? '')
    await expectNoA11yViolations(listbox as HTMLElement)
    view.unmount()
  })

  describe('list states', () => {
    it('marks its root with data-slot and writes no live region of its own', async () => {
      const view = render(Combobox, {
        props: { options, ariaLabel: 'Variable', defaultOpen: true }
      })
      expect(view.getByTestId('combobox').getAttribute('data-slot')).toBe('combobox')
      expect(
        document.body.querySelectorAll('[aria-live]:not([data-azion-announcer])')
      ).toHaveLength(0)
      view.unmount()
    })

    it('stays closed on an empty field unless emptyTitle asks for the no-data state', async () => {
      const plain = render(Combobox, { props: { ariaLabel: 'Variable' } })
      await fireEvent.focus(plain.getByRole('combobox'))
      expect(plain.getByRole('combobox').getAttribute('aria-expanded')).toBe('false')
      plain.unmount()
      const view = render(Combobox, {
        props: {
          ariaLabel: 'Variable',
          emptyTitle: 'No variables yet',
          emptyDescription: 'Type a name.'
        }
      })
      await fireEvent.focus(view.getByRole('combobox'))
      expect(view.getByRole('combobox').getAttribute('aria-expanded')).toBe('true')
      expect(view.getByTestId('list-state__empty').textContent).toContain('No variables yet')
      expect(view.getByTestId('list-state__empty').textContent).toContain('Type a name.')
      view.unmount()
    })

    it('shows the error outside the listbox and emits retry on a click that keeps the list open', async () => {
      const view = render(Combobox, {
        props: { options: [], ariaLabel: 'Region', error: 'Could not load the regions.' }
      })
      const input = view.getByRole('combobox')
      await userEvent.click(input)
      expect(input.getAttribute('aria-expanded')).toBe('true')
      const state = view.getByTestId('list-state')
      expect(state.closest('[role="listbox"]')).toBeNull()
      expect(view.getByTestId('combobox__panel').contains(state)).toBe(true)
      expect(view.getByTestId('list-state__error').textContent).toContain(
        'Could not load the regions.'
      )
      const retry = view.getByTestId('list-state__retry')
      const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
      retry.dispatchEvent(down)
      expect(down.defaultPrevented).toBe(true)
      await userEvent.click(retry)
      const emitted = view.emitted()['retry'] as [Event][]
      expect(emitted).toHaveLength(1)
      expect(emitted[0]![0]).toBeInstanceOf(MouseEvent)
      expect(document.activeElement).toBe(input)
      expect(input.getAttribute('aria-expanded')).toBe('true')
      view.unmount()
    })

    it('does not close when focus moves into the panel', async () => {
      const view = render(Combobox, {
        props: { options: [], ariaLabel: 'Region', error: 'Could not load the regions.' }
      })
      const input = view.getByRole('combobox')
      await fireEvent.focus(input)
      await fireEvent.blur(input, { relatedTarget: view.getByTestId('list-state__retry') })
      expect(input.getAttribute('aria-expanded')).toBe('true')
      view.unmount()
    })

    describe('ComboboxLoadMore', () => {
      const paged = (overrides: Partial<typeof pageDefaults> = {}) => {
        const state = reactive({ ...pageDefaults, ...overrides })
        const onLoadMore = vi.fn()
        const Host = defineComponent({
          setup: () => () =>
            h(
              Combobox,
              {
                options: state.options,
                ariaLabel: 'Variable',
                loading: state.loading,
                error: state.error
              },
              {
                'load-more': () =>
                  h(ComboboxLoadMore, {
                    moreRows: state.moreRows,
                    loadingMore: state.loadingMore,
                    moreCount: state.moreCount,
                    ...(state.testId ? { 'data-testid': state.testId } : {}),
                    onLoadMore
                  })
              }
            )
        })
        const view = render(Host)
        return { state, onLoadMore, view }
      }

      it('renders in the panel, outside the listbox, and emits load-more with the click', async () => {
        const { view, onLoadMore } = paged()
        const input = view.getByRole('combobox')
        await userEvent.click(input)
        const part = view.getByTestId('combobox-load-more')
        expect(part.getAttribute('data-slot')).toBe('combobox-load-more')
        expect(part.closest('[role="listbox"]')).toBeNull()
        expect(view.getByTestId('combobox__panel').contains(part)).toBe(true)
        const button = view.getByTestId('combobox-load-more__state__load-more')
        expect(button.textContent?.trim()).toBe('Load more')
        const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
        button.dispatchEvent(down)
        expect(down.defaultPrevented).toBe(true)
        await userEvent.click(button)
        expect(onLoadMore).toHaveBeenCalledTimes(1)
        expect(onLoadMore.mock.calls[0]![0]).toBeInstanceOf(MouseEvent)
        expect(document.activeElement).toBe(input)
        expect(input.getAttribute('aria-expanded')).toBe('true')
        view.unmount()
      })

      it('lets the consumer data-testid win and reads Load N more from moreCount', async () => {
        const { view } = paged({ testId: 'region-pages', moreCount: 3 })
        await fireEvent.focus(view.getByRole('combobox'))
        expect(view.queryByTestId('combobox-load-more')).toBeNull()
        expect(view.getByTestId('region-pages__state__load-more').textContent?.trim()).toBe(
          'Load 3 more'
        )
        view.unmount()
      })

      it('marks the listbox busy while loadingMore and does not emit again', async () => {
        const { view, state, onLoadMore } = paged()
        await fireEvent.focus(view.getByRole('combobox'))
        const listbox = view.getByTestId('combobox__listbox')
        expect(listbox.hasAttribute('aria-busy')).toBe(false)
        state.loadingMore = true
        await nextTick()
        expect(listbox.getAttribute('aria-busy')).toBe('true')
        await fireEvent.click(view.getByTestId('combobox-load-more__state__load-more'))
        expect(onLoadMore).not.toHaveBeenCalled()
        expect(optionEls()).toHaveLength(4)
        state.options = [...options, { value: 'REGION' }]
        state.loadingMore = false
        await nextTick()
        await nextTick()
        expect(listbox.hasAttribute('aria-busy')).toBe(false)
        expect(announced()).toContain('5')
        view.unmount()
      })

      it('hides while the list is loading, failed or empty', async () => {
        const { view, state } = paged({ loading: true })
        await fireEvent.focus(view.getByRole('combobox'))
        expect(view.queryByTestId('combobox-load-more')).toBeNull()
        state.loading = false
        state.error = 'Could not load the variables.'
        await nextTick()
        expect(view.queryByTestId('combobox-load-more')).toBeNull()
        state.error = ''
        state.options = []
        await nextTick()
        expect(view.queryByTestId('combobox-load-more')).toBeNull()
        state.options = options
        await nextTick()
        expect(view.getByTestId('combobox-load-more')).toBeTruthy()
        state.moreRows = false
        await nextTick()
        expect(view.queryByTestId('combobox-load-more__state__load-more')).toBeNull()
        view.unmount()
      })

      it('throws a clear error outside Combobox', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        expect(() => render(ComboboxLoadMore)).toThrow(
          'useComboboxContext must be used within <Combobox>.'
        )
        warn.mockRestore()
      })
    })

    it('renders the Error example and loads again on retry', async () => {
      const view = render(ErrorExample)
      const input = view.getByRole('combobox', { name: 'Region' })
      await fireEvent.focus(input)
      await waitFor(() =>
        expect(document.body.querySelector('[data-testid="list-state__retry"]')).not.toBeNull()
      )
      expect(document.body.textContent).toContain('Could not load the regions.')
      await fireEvent.click(document.body.querySelector('[data-testid="list-state__retry"]')!)
      await waitFor(() => expect(optionEls().length).toBe(4), { timeout: 2000 })
      view.unmount()
    })

    it('renders the LoadMore example and appends a page on load-more', async () => {
      const view = render(LoadMore)
      await fireEvent.focus(view.getByRole('combobox', { name: 'Origin region' }))
      await waitFor(() => expect(optionEls()).toHaveLength(3))
      const loadMore = document.body.querySelector<HTMLElement>(
        '[data-testid="combobox-load-more__state__load-more"]'
      )!
      expect(loadMore.textContent?.trim()).toBe('Load 3 more')
      await fireEvent.click(loadMore)
      await waitFor(() => expect(optionEls()).toHaveLength(6), { timeout: 2000 })
      expect(
        document.body.querySelector('[data-testid="combobox-load-more__state__load-more"]')
      ).toBeNull()
      view.unmount()
    })
  })

  describe('commit and reopen', () => {
    it('Clear drops the typed text without committing or creating it', async () => {
      const view = render(Combobox, {
        props: { options, ariaLabel: 'Variable', clearable: true }
      })
      const input = view.getByRole('combobox') as HTMLInputElement
      await browser.click(input)
      await browser.keyboard('FOO')
      await browser.click(view.getByRole('button', { name: 'Clear' }))
      expect(input.value).toBe('')
      expect(view.emitted()['create']).toBeUndefined()
      expect(view.emitted()['update:modelValue']).toBeUndefined()
      expect(document.activeElement).toBe(input)
      view.unmount()
    })

    it('a click on the focused field or its icon opens the list again', async () => {
      const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
      const input = view.getByRole('combobox')
      await browser.click(input)
      await browser.click(optionEls()[0]!)
      expect(input.getAttribute('aria-expanded')).toBe('false')
      await browser.click(input)
      expect(input.getAttribute('aria-expanded')).toBe('true')
      await browser.keyboard('{Escape}')
      expect(input.getAttribute('aria-expanded')).toBe('false')
      await fireEvent.click(view.getByTestId('combobox').querySelector('[data-slot="leading"]')!)
      expect(input.getAttribute('aria-expanded')).toBe('true')
      view.unmount()
    })

    it.each(['Enter', 'Tab', 'blur'])(
      'does not commit the typed value of a disabled option on %s',
      async (leave) => {
        const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
        const input = view.getByRole('combobox') as HTMLInputElement
        await fireEvent.focus(input)
        await fireEvent.update(input, 'NODE_ENV')
        expect(optionEls()).toHaveLength(1)
        if (leave === 'blur') await fireEvent.blur(input)
        else await fireEvent.keyDown(input, { key: leave })
        expect(view.emitted()['update:modelValue']).toBeUndefined()
        expect(view.emitted()['create']).toBeUndefined()
        expect(input.value).toBe('')
        view.unmount()
      }
    )

    it('leaves the keys of an IME composition to the input method', async () => {
      const view = render(Combobox, { props: { options, ariaLabel: 'Variable' } })
      const input = view.getByRole('combobox')
      await fireEvent.focus(input)
      await fireEvent.update(input, 'にほん')
      for (const key of ['Enter', 'Tab', 'Escape', 'ArrowDown']) {
        await fireEvent.keyDown(input, { key, isComposing: true })
      }
      await fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
      expect(view.emitted()['create']).toBeUndefined()
      expect(input.getAttribute('aria-expanded')).toBe('true')
      expect(input.hasAttribute('aria-activedescendant')).toBe(false)
      await fireEvent.keyDown(input, { key: 'Enter' })
      expect(view.emitted()['create']).toHaveLength(1)
      view.unmount()
    })
  })

  describe('server filtering', () => {
    const searches = (view: ReturnType<typeof render>) =>
      (view.emitted<[string]>('search') ?? []).map(([text]) => text)

    it('emits an empty search once when the typed text ends, only with filter off', async () => {
      const server = render(Combobox, {
        props: { options, ariaLabel: 'Region', filter: false, allowCustom: false, clearable: true }
      })
      const input = server.getByRole('combobox')
      await fireEvent.focus(input)
      await fireEvent.blur(input)
      expect(searches(server)).toEqual([])
      await fireEvent.focus(input)
      await fireEvent.update(input, 'zzz')
      await fireEvent.blur(input)
      expect(searches(server)).toEqual(['zzz', ''])
      await fireEvent.update(input, 'api')
      await fireEvent.click(server.getByRole('button', { name: 'Clear' }))
      expect(searches(server)).toEqual(['zzz', '', 'api', ''])
      server.unmount()

      const local = render(Combobox, { props: { options, ariaLabel: 'Region' } })
      await fireEvent.focus(local.getByRole('combobox'))
      await fireEvent.update(local.getByRole('combobox'), 'api')
      await fireEvent.blur(local.getByRole('combobox'))
      expect(searches(local)).toEqual(['api'])
      local.unmount()
    })

    it('keeps the label of the value while the options no longer hold it', async () => {
      const view = render(Combobox, {
        props: {
          options,
          ariaLabel: 'Variable',
          filter: false,
          allowCustom: false,
          modelValue: 'LOG_LEVEL'
        }
      })
      const input = view.getByRole('combobox') as HTMLInputElement
      expect(input.value).toBe('Log level')
      await fireEvent.focus(input)
      await fireEvent.update(input, 'api')
      await view.rerender({ options: [{ value: 'API_URL' }] })
      await fireEvent.keyDown(input, { key: 'Escape' })
      await fireEvent.keyDown(input, { key: 'Escape' })
      expect(input.value).toBe('Log level')
      view.unmount()
    })

    it('lists every region again in the Server example after an unmatched text', async () => {
      const view = render(Server)
      const input = view.getByRole('combobox', { name: 'Region' }) as HTMLInputElement
      await browser.click(input)
      await browser.keyboard('zzz')
      await waitFor(() => expect(optionEls()).toHaveLength(0), { timeout: 2000 })
      await browser.keyboard('{Tab}')
      expect(input.value).toBe('')
      await browser.click(input)
      await waitFor(() => expect(optionEls()).toHaveLength(5), { timeout: 2000 })
      view.unmount()
    })
  })

  describe('panel buttons by keyboard', () => {
    const button = (id: string) => document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`)
    const loadMoreButton = () => button('combobox-load-more__state__load-more')

    it('Tab reaches Try again, Enter presses it and focus returns to the field', async () => {
      const view = render(ErrorExample)
      const input = view.getByRole('combobox', { name: 'Region' })
      input.focus()
      await nextTick()
      await browser.keyboard('{Tab}')
      expect(document.activeElement).toBe(button('list-state__retry'))
      expect(input.getAttribute('aria-expanded')).toBe('true')
      await browser.keyboard('{Enter}')
      expect(document.activeElement).toBe(input)
      await waitFor(() => expect(optionEls()).toHaveLength(4), { timeout: 2000 })
      expect(document.activeElement).toBe(input)
      view.unmount()
    })

    it('Tab reaches Load more; Shift+Tab and Escape return to the field', async () => {
      const view = render(LoadMore)
      const input = view.getByRole('combobox', { name: 'Origin region' })
      input.focus()
      await nextTick()
      await browser.keyboard('{Tab}')
      expect(document.activeElement).toBe(loadMoreButton())
      await browser.keyboard('{Shift>}{Tab}{/Shift}')
      expect(document.activeElement).toBe(input)
      expect(input.getAttribute('aria-expanded')).toBe('true')
      await browser.keyboard('{Tab}{Escape}')
      expect(document.activeElement).toBe(input)
      expect(input.getAttribute('aria-expanded')).toBe('false')
      await browser.keyboard('{ArrowDown}{Tab}{Enter}')
      expect(document.activeElement).toBe(input)
      await waitFor(() => expect(optionEls()).toHaveLength(6), { timeout: 2000 })
      view.unmount()
    })

    it.each(['Tab past the button', 'a press elsewhere'])(
      '%s commits the typed text and closes the list',
      async (leave) => {
        const view = render(
          defineComponent({
            components: { Combobox },
            setup: () => ({ value: ref('') }),
            template:
              '<div><Combobox v-model="value" error="Failed." aria-label="Variable" @retry="() => {}" /><button type="button">After</button><p>{{ value }}</p></div>'
          })
        )
        const input = view.getByRole('combobox')
        await browser.click(input)
        await browser.keyboard('FOO{Tab}')
        expect(document.activeElement).toBe(button('list-state__retry'))
        expect(view.container.querySelector('p')?.textContent).toBe('')
        const after = view.getByRole('button', { name: 'After' })
        if (leave.startsWith('Tab')) await browser.keyboard('{Tab}')
        else after.focus()
        await waitFor(() => expect(input.getAttribute('aria-expanded')).toBe('false'))
        expect(document.activeElement).toBe(after)
        expect(view.container.querySelector('p')?.textContent).toBe('FOO')
        view.unmount()
      }
    )

    it('Tab reaches the button inside a dialog, and Escape on it keeps the dialog open', async () => {
      const view = render(
        defineComponent({
          components: {
            Combobox,
            Dialog,
            DialogContent: Dialog.Content,
            DialogTitle: Dialog.Title
          },
          setup: () => ({ open: ref(true) }),
          template:
            '<Dialog v-model:open="open"><DialogContent><DialogTitle>Edit</DialogTitle><Combobox error="Failed." aria-label="Variable" @retry="() => {}" /></DialogContent></Dialog>'
        })
      )
      const input = await waitFor(() => screen.getByRole('combobox', { name: 'Variable' }))
      await browser.click(input)
      await browser.keyboard('{Tab}')
      expect(document.activeElement).toBe(button('list-state__retry'))
      await browser.keyboard('{Escape}')
      expect(document.activeElement).toBe(input)
      expect(input.getAttribute('aria-expanded')).toBe('false')
      expect(screen.getByRole('dialog')).toBeTruthy()
      await browser.keyboard('{ArrowDown}{Tab}{Tab}')
      await waitFor(() => expect(input.getAttribute('aria-expanded')).toBe('false'))
      expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true)
      view.unmount()
    })

    it('Tab past Load more commits the highlighted option', async () => {
      const view = render(LoadMore)
      const input = view.getByRole('combobox', { name: 'Origin region' }) as HTMLInputElement
      input.focus()
      await nextTick()
      await browser.keyboard('{ArrowDown}{Tab}{Tab}')
      expect(input.value).toBe('US East (Virginia)')
      expect(input.getAttribute('aria-expanded')).toBe('false')
      view.unmount()
    })
  })

  describe('option slot', () => {
    it('replaces the option content and follows the highlighted and selected row', async () => {
      const view = render(Combobox, {
        props: { options, ariaLabel: 'Variable', modelValue: 'API_TOKEN' },
        slots: {
          option: (scope: { option: { value: string }; active: boolean; selected: boolean }) =>
            h(
              'span',
              {
                'data-testid': 'custom',
                'data-active': String(scope.active),
                'data-selected': String(scope.selected)
              },
              scope.option.value
            )
        }
      })
      const input = view.getByRole('combobox')
      await fireEvent.focus(input)
      await waitFor(() =>
        expect(document.body.querySelectorAll('[data-testid="custom"]').length).toBe(4)
      )
      const custom = () =>
        Array.from(document.body.querySelectorAll<HTMLElement>('[data-testid="custom"]'))
      expect(custom().map((el) => el.dataset['selected'])).toEqual([
        'false',
        'true',
        'false',
        'false'
      ])
      await fireEvent.keyDown(input, { key: 'ArrowDown' })
      await fireEvent.keyDown(input, { key: 'ArrowDown' })
      await waitFor(() =>
        expect(custom().map((el) => el.dataset['active'])).toEqual([
          'false',
          'true',
          'false',
          'false'
        ])
      )
    })
  })

  describe('long lists', () => {
    it('mounts a long list in chunks and still reaches the last option by keyboard', async () => {
      const options = Array.from({ length: 600 }, (_, i) => ({
        value: `v${i}`,
        label: `Origin ${i}`
      }))
      const view = render(Combobox, { props: { options, ariaLabel: 'Origin', allowCustom: false } })
      const input = view.getByRole('combobox')
      await fireEvent.focus(input)
      await waitFor(() => expect(document.body.querySelector('[role="listbox"]')).not.toBeNull())
      expect(document.body.querySelectorAll('[role="option"]').length).toBeLessThan(600)
      await fireEvent.keyDown(input, { key: 'ArrowUp' })
      await waitFor(() => {
        const id = input.getAttribute('aria-activedescendant')
        expect(id && document.getElementById(id)?.textContent).toContain('Origin 599')
      })
    })
  })

  describe('state and scale examples', () => {
    it('Disabled turns the field off and keeps the value', async () => {
      const view = render(Disabled)
      await nextTick()
      const field = view.getByRole('combobox', { name: 'Region' }) as HTMLInputElement
      expect(field.disabled).toBe(true)
      expect(field.value).toBe('us-east-1')
      expect(view.getByTestId('combobox')).toHaveAttribute('data-disabled')
      await expectNoA11yViolations(view.container)
    })

    it('Readonly shows the value and opens no list', async () => {
      const view = render(Readonly)
      const field = view.getByRole('combobox', { name: 'Region' }) as HTMLInputElement
      expect(field.readOnly).toBe(true)
      expect(field.value).toBe('us-east-1')
      await fireEvent.focus(field)
      await nextTick()
      expect(field.getAttribute('aria-expanded')).toBe('false')
      await expectNoA11yViolations(view.container)
    })

    it('Invalid marks the field and describes it with the error', async () => {
      const view = render(Invalid)
      await nextTick()
      const field = view.getByRole('combobox', { name: 'Region' }) as HTMLInputElement
      expect(field.getAttribute('aria-invalid')).toBe('true')
      expect(view.getByTestId('combobox')).toHaveAttribute('data-invalid')
      expect(describedText(field)).toContain('Choose a region.')
      await expectNoA11yViolations(view.container)
    })

    it('Loading shows the loading row and marks the list busy', async () => {
      const view = render(Loading)
      const field = view.getByRole('combobox', { name: 'Region' })
      await fireEvent.focus(field)
      await waitFor(() => {
        const listbox = document.getElementById(field.getAttribute('aria-controls') ?? '')
        expect(listbox?.getAttribute('aria-busy')).toBe('true')
      })
      await expectNoA11yViolations(view.container)
      view.unmount()
    })

    it('Sizes renders the whole scale in order', () => {
      const view = render(Sizes)
      const sizes = Array.from(
        view.container.querySelectorAll('[data-testid="combobox"] [data-slot="input"]')
      ).map((frame) => frame.getAttribute('data-size'))
      expect(sizes).toEqual(['small', 'medium', 'large'])
    })
  })
})

describeComboboxPattern(Default)
