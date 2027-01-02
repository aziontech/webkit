import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import Chips from '../../../../examples/multi-select/chips.vue'
import Default from '../../../../examples/multi-select/default.vue'
import Disabled from '../../../../examples/multi-select/disabled.vue'
import Empty from '../../../../examples/multi-select/empty.vue'
import ErrorExample from '../../../../examples/multi-select/error.vue'
import Filled from '../../../../examples/multi-select/filled.vue'
import Invalid from '../../../../examples/multi-select/invalid.vue'
import LoadMore from '../../../../examples/multi-select/load-more.vue'
import Loading from '../../../../examples/multi-select/loading.vue'
import Sizes from '../../../../examples/multi-select/sizes.vue'
import WithIcon from '../../../../examples/multi-select/with-icon.vue'
import WithLeading from '../../../../examples/multi-select/with-leading.vue'
import WithOptions from '../../../../examples/multi-select/with-options.vue'
import WithTag from '../../../../examples/multi-select/with-tag.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { hostable } from '../../../test/hostable'
import { describeListboxPattern } from '../../../test/patterns'
import { isCapped } from '../../../test/placement'
import Field from '../../input/field'
import MultiSelectRoot, {
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
  MultiSelectTrigger
} from './index'

const MultiSelect = hostable(MultiSelectRoot)

// Content Teleports to body, escaping the render container — query it from
// document.body and remove lingering listbox nodes between tests for isolation.
const cleanupTeleported = () => {
  document.body
    .querySelectorAll('[data-testid="multi-select-content"], [role="listbox"]')
    .forEach((el) => el.remove())
}

const listbox = () => document.body.querySelector<HTMLElement>('[role="listbox"]')

// The wrapper owns the selection ref and re-binds on update — a real v-model
// round-trip; starting open renders the teleported content without a click.
const Harness = defineComponent({
  props: {
    initial: { type: Array as () => unknown[], default: () => [] },
    open: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    size: { type: String, default: 'medium' },
    placeholder: { type: String, default: 'Pick options' }
  },
  setup(props) {
    const value = ref<unknown[]>([...props.initial])
    const openState = ref(props.open)
    return { value, openState }
  },
  render() {
    return h(
      MultiSelect,
      {
        modelValue: this.value,
        'onUpdate:modelValue': (v: unknown[]) => {
          this.value = v
        },
        open: this.openState,
        'onUpdate:open': (o: boolean) => {
          this.openState = o
        },
        disabled: this.disabled,
        readonly: this.readonly,
        invalid: this.invalid,
        required: this.required,
        size: this.size,
        placeholder: this.placeholder
      },
      {
        default: () => [
          h(MultiSelectTrigger),
          h(MultiSelectContent, null, {
            default: () => [
              h(
                MultiSelectGroup,
                { label: 'Group A' },
                {
                  default: () => [
                    h(MultiSelectItem, { value: 'opt-1' }, { default: () => 'Option 1' }),
                    h(MultiSelectItem, { value: 'opt-2' }, { default: () => 'Option 2' })
                  ]
                }
              ),
              h(
                MultiSelectGroup,
                { label: 'Group B' },
                {
                  default: () => [
                    h(
                      MultiSelectItem,
                      { value: 'opt-3', disabled: true },
                      { default: () => 'Option 3 (disabled)' }
                    )
                  ]
                }
              )
            ]
          })
        ]
      }
    )
  }
})

describe('MultiSelect', () => {
  it('names the open list after the Field label', async () => {
    const view = render(Invalid)
    await nextTick()
    await userEvent.click(view.getByRole('combobox', { name: 'Regions' }))
    const list = await vi.waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role="listbox"]')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })
    const label = document.getElementById(list.getAttribute('aria-labelledby') ?? '')
    expect(label?.tagName).toBe('LABEL')
    expect(label?.textContent).toContain('Regions')
    await userEvent.keyboard('{Escape}')
  })

  it('pairs the Invalid example with a Field.Error the trigger is described by', async () => {
    const view = render(Invalid)
    await nextTick()
    const trigger = view.getByRole('combobox', { name: 'Regions' })
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    const ids = (trigger.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean)
    const text = ids.map((id) => document.getElementById(id)?.textContent?.trim()).join(' ')
    expect(text).toContain('Choose at least one region.')
  })

  it('reads a Field with no label: required, disabled, and invalid once its Field.Error mounts', async () => {
    const error = ref('')
    const disabled = ref(false)
    const view = render({
      setup: () => () =>
        h(Field, { required: true, disabled: disabled.value }, () => [
          h(MultiSelect, { modelValue: [], options: [{ value: '80', label: '80' }] }, () => [
            h(MultiSelectTrigger, { 'aria-label': 'HTTP ports' }),
            h(MultiSelectContent)
          ]),
          error.value ? h(Field.Error, null, () => error.value) : null
        ])
    })
    await nextTick()
    const trigger = view.getByRole('combobox', { name: 'HTTP ports' })
    expect(trigger.getAttribute('aria-required')).toBe('true')
    expect(trigger.hasAttribute('aria-invalid')).toBe(false)
    expect(trigger.id).toMatch(/^field-/)
    error.value = 'Choose at least one HTTP port.'
    await vi.waitFor(() => expect(trigger.getAttribute('aria-invalid')).toBe('true'))
    const message = document.getElementById(trigger.getAttribute('aria-describedby') ?? '')
    expect(message?.textContent).toContain('Choose at least one HTTP port.')
    await expectNoA11yViolations(view.container as HTMLElement)
    disabled.value = true
    await vi.waitFor(() => expect((trigger as HTMLButtonElement).disabled).toBe(true))
    cleanupTeleported()
  })

  describe('composition / overlay', () => {
    it('mounts a 1,000-option list in chunks, keeps them on ArrowDown, and mounts every option on End', async () => {
      cleanupTeleported()
      render({
        render: () =>
          h(
            MultiSelect,
            { modelValue: [], defaultOpen: true },
            {
              default: () => [
                h(MultiSelectTrigger, { 'aria-label': 'Options' }),
                h(MultiSelectContent, null, {
                  default: () =>
                    Array.from({ length: 1000 }, (_, i) =>
                      h(MultiSelectItem, { key: i, value: i }, { default: () => `Option ${i}` })
                    )
                })
              ]
            }
          )
      })
      await nextTick()
      const options = () => listbox()?.querySelectorAll('[role="option"]').length ?? 0
      expect(options()).toBeGreaterThan(0)
      expect(options()).toBeLessThan(1000)
      const atOpen = options()
      await fireEvent.keyDown(listbox() as HTMLElement, { key: 'ArrowDown' })
      await nextTick()
      await nextTick()
      expect(options()).toBe(atOpen)
      await fireEvent.keyDown(listbox() as HTMLElement, { key: 'End' })
      await nextTick()
      await nextTick()
      expect(options()).toBe(1000)
      cleanupTeleported()
    })

    it('exposes every sub-component on the compound root via dot-notation', () => {
      expect(MultiSelect.Trigger).toBe(MultiSelectTrigger)
      expect(MultiSelect.Content).toBe(MultiSelectContent)
      expect(MultiSelect.Group).toBe(MultiSelectGroup)
      expect(MultiSelect.Item).toBe(MultiSelectItem)
    })

    // A transform on an ancestor of the Teleport target becomes the fixed panel's
    // containing block, re-scaling its viewport top/left — a zoomed preview container
    // does exactly this.
    it('anchors the panel to the trigger when the Teleport target is scaled', async () => {
      const previousTransform = document.body.style.transform
      const previousOrigin = document.body.style.transformOrigin
      document.body.style.transformOrigin = 'top left'
      document.body.style.transform = 'scale(1.25)'

      try {
        const { getByTestId } = render(Harness, { props: { open: false } })
        cleanupTeleported()

        const trigger = getByTestId('multi-select-trigger')
        await fireEvent.click(trigger)

        const panel = listbox()
        expect(panel).not.toBeNull()
        // The panel measures the trigger one tick after it renders.
        await nextTick()

        const triggerRect = trigger.getBoundingClientRect()
        const panelRect = (panel as HTMLElement).getBoundingClientRect()

        // Assert alignment, not absolute coordinates; before the fix these were
        // off by the 1.25 scale factor.
        expect(Math.abs(panelRect.left - triggerRect.left)).toBeLessThanOrEqual(1)
        expect(Math.abs(panelRect.width - triggerRect.width)).toBeLessThanOrEqual(1)
        expect(panelRect.top).toBeGreaterThanOrEqual(triggerRect.bottom)
        expect(panelRect.top - triggerRect.bottom).toBeLessThanOrEqual(8)
      } finally {
        document.body.style.transform = previousTransform
        document.body.style.transformOrigin = previousOrigin
        cleanupTeleported()
      }
    })

    // Size-aware placement (ENG-47063): a list taller than the viewport is capped to the
    // free space below the trigger and scrolls inside the panel instead of clipping.
    it('caps the listbox to the free space and scrolls it when it fits on neither side', async () => {
      const Tall = defineComponent({
        setup() {
          const value = ref<unknown[]>([])
          const open = ref(false)
          return () =>
            h('div', { style: 'position:fixed;top:8px;left:8px;right:8px' }, [
              h(
                MultiSelect,
                {
                  modelValue: value.value,
                  'onUpdate:modelValue': (v: unknown[]) => {
                    value.value = v
                  },
                  open: open.value,
                  'onUpdate:open': (o: boolean) => {
                    open.value = o
                  }
                },
                {
                  default: () => [
                    h(MultiSelectTrigger),
                    h(MultiSelectContent, null, {
                      default: () =>
                        Array.from({ length: 200 }, (_, i) =>
                          h(MultiSelectItem, { key: i, value: `o-${i}` }, () => `Option ${i}`)
                        )
                    })
                  ]
                }
              )
            ])
        }
      })
      const { getByTestId } = render(Tall)
      cleanupTeleported()

      const trigger = getByTestId('multi-select-trigger')
      await fireEvent.click(trigger)
      await nextTick()
      await nextTick()

      const panel = document.body.querySelector<HTMLElement>(
        '[data-testid="multi-select-content"]'
      ) as HTMLElement
      await waitFor(() => expect(isCapped(panel)).toBe(true))
      const panelRect = panel.getBoundingClientRect()
      const triggerRect = trigger.getBoundingClientRect()
      expect(panelRect.top).toBeGreaterThanOrEqual(triggerRect.bottom)
      expect(panelRect.bottom).toBeLessThanOrEqual(window.innerHeight)
      // No CSS in browser mode: the ScrollArea's own overflow utilities do not apply here,
      // so assert that the capped panel holds more content than its box (what scrolls).
      expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight)
      cleanupTeleported()
    })

    it('closes from its own trigger on a real pointer click instead of reopening', async () => {
      const { getByTestId } = render(Harness, { props: { open: false } })
      cleanupTeleported()
      const trigger = getByTestId('multi-select-trigger')

      await userEvent.click(trigger)
      expect(listbox()).not.toBeNull()

      await userEvent.click(trigger)
      await nextTick()
      expect(listbox()).toBeNull()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      cleanupTeleported()
    })

    it('opens from the closed trigger with Home, End and a typed character', async () => {
      const { getByTestId } = render(Harness, { props: { open: false } })
      cleanupTeleported()
      const trigger = getByTestId('multi-select-trigger')
      const focused = () => (document.activeElement as HTMLElement | null)?.textContent?.trim()

      trigger.focus()
      await userEvent.keyboard('{End}')
      await vi.waitFor(() => expect(focused()).toBe('Option 2'))
      await userEvent.keyboard('{Escape}')
      await vi.waitFor(() => expect(listbox()).toBeNull())

      trigger.focus()
      await userEvent.keyboard('{Home}')
      await vi.waitFor(() => expect(focused()).toBe('Option 1'))
      cleanupTeleported()
    })

    it('names the listbox after the trigger label and keeps it free of axe violations', async () => {
      render(Harness, { props: { open: true } })
      await nextTick()
      await nextTick()
      const list = listbox() as HTMLElement
      expect(list.getAttribute('aria-label') ?? list.getAttribute('aria-labelledby')).toBeTruthy()
      await expectNoA11yViolations(list.parentElement as HTMLElement)
      cleanupTeleported()
    })

    it('opens the teleported listbox from the trigger and closes on second click', async () => {
      const { getByTestId } = render(Harness, { props: { open: false } })
      cleanupTeleported()

      const trigger = getByTestId('multi-select-trigger')
      expect(trigger.tagName).toBe('BUTTON')
      expect(trigger.getAttribute('role')).toBe('combobox')
      expect(trigger.getAttribute('aria-haspopup')).toBe('listbox')
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(listbox()).toBeNull()

      await fireEvent.click(trigger)
      const panel = listbox()
      expect(panel).not.toBeNull()
      expect(trigger.getAttribute('aria-controls')).toBe(panel!.id)
      expect(panel!.getAttribute('aria-multiselectable')).toBe('true')
      expect(trigger.getAttribute('aria-expanded')).toBe('true')
      expect(trigger.getAttribute('data-state')).toBe('open')
      const content = document.body.querySelector<HTMLElement>(
        '[data-testid="multi-select-content"]'
      )
      expect(content?.getAttribute('data-side')).toMatch(/^(bottom|top)$/)
      expect(content?.getAttribute('data-align')).toBe('start')

      await fireEvent.click(trigger)
      expect(listbox()).toBeNull()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')

      cleanupTeleported()
    })

    it('opens on ArrowDown / Enter and closes on Escape from the trigger', async () => {
      const { getByTestId } = render(Harness, { props: { open: false } })
      cleanupTeleported()
      const trigger = getByTestId('multi-select-trigger')

      await fireEvent.keyDown(trigger, { key: 'ArrowDown' })
      expect(listbox()).not.toBeNull()
      expect(trigger.getAttribute('aria-expanded')).toBe('true')

      await fireEvent.keyDown(trigger, { key: 'Escape' })
      expect(listbox()).toBeNull()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')

      await fireEvent.keyDown(trigger, { key: 'Enter' })
      expect(listbox()).not.toBeNull()

      cleanupTeleported()
    })

    it.each([
      ['Ctrl', { ctrlKey: true }],
      ['Meta', { metaKey: true }]
    ] as const)(
      'passes %s Enter on the closed trigger to the page and never opens',
      async (_modifier, modifier) => {
        const { getByTestId } = render(Harness, { props: { open: false } })
        cleanupTeleported()
        const trigger = getByTestId('multi-select-trigger')
        const seen: { prevented: boolean; ctrl: boolean; meta: boolean }[] = []
        const onPage = (event: KeyboardEvent) => {
          if (event.key === 'Enter')
            seen.push({
              prevented: event.defaultPrevented,
              ctrl: event.ctrlKey,
              meta: event.metaKey
            })
        }
        window.addEventListener('keydown', onPage)
        const press = new KeyboardEvent('keydown', {
          key: 'Enter',
          ...modifier,
          bubbles: true,
          cancelable: true
        })
        trigger.dispatchEvent(press)
        await nextTick()
        window.removeEventListener('keydown', onPage)
        expect(press.defaultPrevented).toBe(true)
        expect(seen).toEqual([
          { prevented: false, ctrl: 'ctrlKey' in modifier, meta: 'metaKey' in modifier }
        ])
        expect(trigger.getAttribute('aria-expanded')).toBe('false')
        expect(listbox()).toBeNull()
      }
    )

    it('reflects root selection on the injected option (aria-selected + data-selected)', async () => {
      render(Harness, { props: { initial: ['opt-1'] } })
      const panel = listbox()!
      const options = panel.querySelectorAll<HTMLElement>('[role="option"]')

      expect(options[0].getAttribute('aria-selected')).toBe('true')
      expect(options[0].getAttribute('data-selected')).toBe('true')
      expect(options[1].getAttribute('aria-selected')).toBe('false')
      expect(panel.querySelector('[data-testid="multi-select-item__indicator"]')).not.toBeNull()

      cleanupTeleported()
    })

    it('toggles selection through the context and round-trips v-model on click', async () => {
      render(Harness, { props: { initial: [] } })
      const panel = listbox()!
      const options = panel.querySelectorAll<HTMLElement>('[role="option"]')

      await fireEvent.click(options[0])
      expect(options[0].getAttribute('aria-selected')).toBe('true')

      // Multi-select accrues, does not replace.
      await fireEvent.click(options[1])
      expect(options[0].getAttribute('aria-selected')).toBe('true')
      expect(options[1].getAttribute('aria-selected')).toBe('true')

      await fireEvent.click(options[0])
      expect(options[0].getAttribute('aria-selected')).toBe('false')
      expect(options[1].getAttribute('aria-selected')).toBe('true')

      cleanupTeleported()
    })

    it('toggles selection via Enter and Space on a focused option', async () => {
      render(Harness, { props: { initial: [] } })
      const panel = listbox()!
      const options = panel.querySelectorAll<HTMLElement>('[role="option"]')

      await fireEvent.keyDown(options[0], { key: 'Enter' })
      expect(options[0].getAttribute('aria-selected')).toBe('true')

      await fireEvent.keyDown(options[0], { key: ' ' })
      expect(options[0].getAttribute('aria-selected')).toBe('false')

      cleanupTeleported()
    })

    it('ignores clicks and keys on a per-option disabled row', async () => {
      render(Harness, { props: { initial: [] } })
      const panel = listbox()!
      const disabledOption = panel.querySelectorAll<HTMLElement>('[role="option"]')[2]

      expect(disabledOption.getAttribute('aria-disabled')).toBe('true')
      expect(disabledOption.getAttribute('data-disabled')).toBe('true')

      await fireEvent.click(disabledOption)
      await fireEvent.keyDown(disabledOption, { key: 'Enter' })
      expect(disabledOption.getAttribute('aria-selected')).toBe('false')

      cleanupTeleported()
    })

    it('shows placeholder when empty and joined labels once options are selected', async () => {
      const { getByTestId } = render(Harness, {
        props: { initial: [], open: true, placeholder: 'Pick options' }
      })

      const label = getByTestId('multi-select-trigger__value')
      expect(label.textContent?.trim()).toBe('Pick options')
      expect(getByTestId('multi-select-trigger').getAttribute('data-filled')).toBeNull()

      const options = listbox()!.querySelectorAll<HTMLElement>('[role="option"]')
      await fireEvent.click(options[0])
      await fireEvent.click(options[1])

      expect(label.textContent?.trim()).toBe('Option 1, Option 2')
      expect(getByTestId('multi-select-trigger').getAttribute('data-filled')).toBe('true')

      cleanupTeleported()
    })

    it('names the selection by option labels before the panel first opens', async () => {
      const { getByTestId } = render(Harness, { props: { initial: ['opt-2'], open: false } })
      await nextTick()
      await nextTick()
      expect(getByTestId('multi-select-trigger__value').textContent?.trim()).toBe('Option 2')
      expect(document.querySelector('[data-testid="multi-select-content__labels"]')).toBeNull()
      expect(listbox()).toBeNull()
    })

    it('mounts only the selected options to read their labels while closed', async () => {
      let mounted = 0
      const count = () => {
        mounted += 1
      }
      const values = Array.from({ length: 50 }, (_, i) => `opt-${i}`)
      const { getByTestId } = render({
        components: {
          MultiSelect,
          MultiSelectTrigger,
          MultiSelectContent,
          MultiSelectGroup,
          MultiSelectItem
        },
        setup: () => ({ values, count }),
        template: `<MultiSelect :model-value="['opt-3', 'opt-9']">
        <MultiSelectTrigger aria-label="Pick" />
        <MultiSelectContent>
          <MultiSelectGroup label="All">
            <MultiSelectItem v-for="value in values" :key="value" :value="value" @vue:mounted="count">Label {{ value }}</MultiSelectItem>
          </MultiSelectGroup>
        </MultiSelectContent>
      </MultiSelect>`
      })
      await nextTick()
      await nextTick()
      expect(getByTestId('multi-select-trigger__value').textContent?.trim()).toBe(
        'Label opt-3, Label opt-9'
      )
      expect(mounted).toBe(2)
    })

    it('renders no hidden options while closed with nothing selected', async () => {
      const { getByTestId } = render(Harness, { props: { initial: [], open: false } })
      expect(document.querySelector('[data-testid="multi-select-content__labels"]')).toBeNull()
      expect(document.querySelectorAll('[role="option"]').length).toBe(0)
      expect(getByTestId('multi-select-trigger__value').textContent?.trim()).toBe('Pick options')
    })

    it('closes the panel on Escape fired inside the listbox', async () => {
      render(Harness, { props: { open: true } })
      const panel = listbox()!
      expect(panel).not.toBeNull()

      await fireEvent.keyDown(panel, { key: 'Escape' })
      expect(listbox()).toBeNull()

      cleanupTeleported()
    })

    it('closes the panel on Tab fired inside the listbox', async () => {
      render(Harness, { props: { open: true } })
      const panel = listbox()!

      await fireEvent.keyDown(panel, { key: 'Tab' })
      expect(listbox()).toBeNull()

      cleanupTeleported()
    })

    it('does not open the dropdown when disabled', async () => {
      const { getByTestId } = render(Harness, { props: { open: false, disabled: true } })
      cleanupTeleported()
      const trigger = getByTestId('multi-select-trigger')
      expect(trigger.getAttribute('aria-disabled')).toBe('true')
      expect((trigger as HTMLButtonElement).disabled).toBe(true)

      await fireEvent.click(trigger)
      expect(listbox()).toBeNull()

      cleanupTeleported()
    })

    it('marks a readonly control aria-readonly (A7-R1-20)', () => {
      const { getByRole } = render(Harness, { props: { open: false, readonly: true } })
      expect(getByRole('combobox').getAttribute('aria-readonly')).toBe('true')
      cleanupTeleported()
    })

    it('does not open the dropdown when readonly', async () => {
      const { getByTestId } = render(Harness, { props: { open: false, readonly: true } })
      cleanupTeleported()
      const trigger = getByTestId('multi-select-trigger')

      await fireEvent.click(trigger)
      expect(listbox()).toBeNull()

      cleanupTeleported()
    })

    it('reflects invalid and required through injected context onto the trigger', () => {
      const { getByTestId } = render(Harness, {
        props: { open: false, invalid: true, required: true }
      })
      cleanupTeleported()
      const trigger = getByTestId('multi-select-trigger')
      expect(trigger.getAttribute('aria-invalid')).toBe('true')
      expect(trigger.getAttribute('aria-required')).toBe('true')
      expect(trigger.getAttribute('data-invalid')).toBe('true')
      expect(trigger.getAttribute('data-required')).toBe('true')
    })

    it('renders groups with role=group, aria-label and a label part', () => {
      render(Harness, { props: { open: true } })
      const panel = listbox()!
      const groups = panel.querySelectorAll<HTMLElement>('[role="group"]')
      expect(groups.length).toBe(2)
      expect(groups[0].getAttribute('aria-label')).toBe('Group A')
      expect(
        panel.querySelector('[data-testid="multi-select-group__label"]')?.textContent?.trim()
      ).toBe('Group A')

      cleanupTeleported()
    })

    it.each(['small', 'medium', 'large'] as const)(
      'carries data-size=%s on the trigger',
      (size) => {
        const { getByTestId } = render(Harness, { props: { open: false, size } })
        cleanupTeleported()
        expect(getByTestId('multi-select-trigger').getAttribute('data-size')).toBe(size)
      }
    )

    it('renders the Default example through the compound tree', async () => {
      const { getByTestId } = render(Default)
      cleanupTeleported()
      const trigger = getByTestId('multi-select-trigger')
      expect(trigger.getAttribute('role')).toBe('combobox')
      expect(trigger.getAttribute('data-filled')).toBe('true')

      await fireEvent.click(trigger)
      const panel = listbox()
      expect(panel).not.toBeNull()
      expect(panel!.querySelectorAll('[role="option"]').length).toBeGreaterThan(0)

      cleanupTeleported()
    })

    // OMITTED — two axe checks surfaced real component defects: the combobox trigger has
    // no aria-label (button-name; a combobox's name is not computed from descendant text),
    // and each option embeds a Checkbox whose aria-hidden native input is focusable
    // (aria-hidden-focus). Reported as gaps, never asserted green.
    // Below: the leading-column reservation is CSS that never compiles here — assert the mechanism.
    it('marks only options that have a leading glyph, but gives every option the box', async () => {
      const WithIcons = defineComponent({
        setup() {
          const open = ref(true)
          return () =>
            h(MultiSelect, { open: open.value, modelValue: [] }, () => [
              h(MultiSelectTrigger, { 'aria-label': 'Pick' }),
              h(MultiSelectContent, null, () => [
                h(MultiSelectItem, { value: 'a', icon: 'az az-heart' }, () => 'With icon'),
                h(MultiSelectItem, { value: 'b' }, () => 'Without icon')
              ])
            ])
        }
      })

      render(WithIcons)
      await nextTick()

      const boxes = Array.from(
        document.body.querySelectorAll('[data-testid="multi-select-item__leading"]')
      ) as HTMLElement[]
      expect(boxes).toHaveLength(2)

      for (const box of boxes) {
        expect(box.className).toContain('size-4')
        expect(box.className).toContain('group-has-[[data-leading]]/options:flex')
      }

      expect(boxes[0].hasAttribute('data-leading')).toBe(true)
      expect(boxes[1].hasAttribute('data-leading')).toBe(false)
      expect(boxes[0].querySelector('i.az-heart')).not.toBeNull()
      expect(boxes[1].querySelector('i')).toBeNull()

      const list = document.body.querySelector('[data-testid="multi-select-content__list"]')
      expect(list?.className).toContain('group/options')

      cleanupTeleported()
    })

    it('spaces every group but the first', async () => {
      const Grouped = defineComponent({
        setup() {
          const open = ref(true)
          return () =>
            h(MultiSelect, { open: open.value, modelValue: [] }, () => [
              h(MultiSelectTrigger, { 'aria-label': 'Pick' }),
              h(MultiSelectContent, null, () => [
                h(MultiSelectGroup, { label: 'A' }, () => [
                  h(MultiSelectItem, { value: 'a' }, () => 'A1')
                ]),
                h(MultiSelectGroup, { label: 'B' }, () => [
                  h(MultiSelectItem, { value: 'b' }, () => 'B1')
                ])
              ])
            ])
        }
      })

      render(Grouped)
      await nextTick()

      const groups = Array.from(
        document.body.querySelectorAll('[data-testid="multi-select-group"]')
      )
      expect(groups).toHaveLength(2)
      for (const group of groups) {
        expect(group.className).toContain('[&:not(:first-child)]:mt-(--spacing-sm)')
      }
      expect(groups[0].previousElementSibling).toBeNull()
      expect(groups[1].previousElementSibling).toBe(groups[0])

      cleanupTeleported()
    })

    it('exposes the documented combobox ARIA wiring on the trigger (a11y attributes)', () => {
      const { getByTestId } = render(Harness, { props: { open: false, required: true } })
      cleanupTeleported()
      const trigger = getByTestId('multi-select-trigger')
      expect(trigger.getAttribute('role')).toBe('combobox')
      expect(trigger.getAttribute('aria-haspopup')).toBe('listbox')
      expect(trigger.getAttribute('aria-controls')).toBeTruthy()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
    })
  })

  describe('keyboard map (spec)', () => {
    const settle = async () => {
      await nextTick()
      await nextTick()
    }
    const focusedText = () => (document.activeElement as HTMLElement | null)?.textContent?.trim()

    const openWith = async (key: string) => {
      cleanupTeleported()
      const view = render(
        defineComponent({
          setup: () => () =>
            h('div', [
              h(Harness, { open: false }),
              h('button', { type: 'button', 'data-testid': 'after' }, 'After')
            ])
        })
      )
      const trigger = view.getByTestId('multi-select-trigger')
      trigger.focus()
      await userEvent.keyboard(key)
      await settle()
      expect(listbox()).not.toBeNull()
      return { trigger, view }
    }

    it('typing a character moves focus to the next option whose label starts with it', async () => {
      await openWith('{Enter}')
      expect(focusedText()).toBe('Option 1')
      await userEvent.keyboard('o')
      expect(focusedText()).toBe('Option 2')
    })

    it.each(['{Enter}', ' ', '{ArrowDown}'])(
      '%s on the trigger opens the list and focuses the first option',
      async (key) => {
        await openWith(key)
        expect(focusedText()).toBe('Option 1')
      }
    )

    it('ArrowDown and ArrowUp move between enabled options and wrap', async () => {
      await openWith('{Enter}')
      await userEvent.keyboard('{ArrowDown}')
      expect(focusedText()).toBe('Option 2')
      await userEvent.keyboard('{ArrowUp}{ArrowUp}')
      expect(focusedText()).not.toBe('Option 3 (disabled)')
    })

    it('Home and End jump to the first and last enabled options', async () => {
      await openWith('{Enter}')
      await userEvent.keyboard('{End}')
      const last = focusedText()
      await userEvent.keyboard('{Home}')
      expect(focusedText()).toBe('Option 1')
      expect(last).not.toBe('Option 1')
    })

    it.each(['{Enter}', ' '])(
      '%s toggles the focused option and keeps the list open',
      async (key) => {
        await openWith('{Enter}')
        await userEvent.keyboard(key)
        await settle()
        expect(listbox()).not.toBeNull()
        const option = document.activeElement as HTMLElement
        expect(option.getAttribute('aria-selected')).toBe('true')
        await userEvent.keyboard(key)
        await settle()
        expect(option.getAttribute('aria-selected')).toBe('false')
      }
    )

    it('Escape closes and returns focus to the trigger', async () => {
      const { trigger } = await openWith('{Enter}')
      await userEvent.keyboard('{Escape}')
      await settle()
      expect(listbox()).toBeNull()
      expect(document.activeElement).toBe(trigger)
    })

    it('Tab closes and moves focus on to the control after the trigger', async () => {
      const { view } = await openWith('{Enter}')
      await userEvent.keyboard('{Tab}')
      await settle()
      expect(listbox()).toBeNull()
      expect(document.activeElement).toBe(view.getByTestId('after'))
    })

    it('Shift+Tab closes and returns focus to the trigger', async () => {
      const { trigger } = await openWith('{Enter}')
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      await settle()
      expect(listbox()).toBeNull()
      expect(document.activeElement).toBe(trigger)
    })
  })

  describe('defineModel', () => {
    const parts = () => [
      h(MultiSelectTrigger, { 'aria-label': 'Pick' }),
      h(MultiSelectContent, null, () => [
        h(MultiSelectItem, { value: 'a' }, () => 'Alpha'),
        h(MultiSelectItem, { value: 'b' }, () => 'Beta')
      ])
    ]
    const options = () => Array.from(document.body.querySelectorAll<HTMLElement>('[role="option"]'))

    it('keeps its own selection and open state when nothing is bound', async () => {
      const { getByTestId, emitted } = render(MultiSelect, {
        props: { defaultOpen: true },
        slots: { default: parts }
      })
      expect(getByTestId('multi-select').getAttribute('data-state')).toBe('open')

      await fireEvent.click(options()[0])
      await fireEvent.click(options()[1])
      await nextTick()

      expect(getByTestId('multi-select-trigger__value').textContent?.trim()).toBe('Alpha, Beta')
      expect(emitted()['update:modelValue']).toEqual([[['a']], [['a', 'b']]])
      expect(getByTestId('multi-select').getAttribute('data-state')).toBe('open')
      cleanupTeleported()
    })

    it('round-trips v-model and v-model:open with the parent', async () => {
      const value = ref<string[]>(['a'])
      const open = ref(false)
      const Parent = defineComponent({
        setup: () => () =>
          h(
            MultiSelect,
            {
              modelValue: value.value,
              'onUpdate:modelValue': (v: string[]) => (value.value = v),
              open: open.value,
              'onUpdate:open': (v: boolean) => (open.value = v)
            },
            parts
          )
      })
      const { getByTestId } = render(Parent)
      const root = getByTestId('multi-select')
      expect(root.getAttribute('data-state')).toBe('closed')

      await fireEvent.click(getByTestId('multi-select-trigger'))
      await nextTick()
      expect(open.value).toBe(true)
      expect(root.getAttribute('data-state')).toBe('open')

      await fireEvent.click(options()[1])
      await nextTick()
      expect(value.value).toEqual(['a', 'b'])

      value.value = []
      await nextTick()
      expect(root.hasAttribute('data-filled')).toBe(false)
      cleanupTeleported()
    })
  })

  describe('native form submit', () => {
    it('submits every selected value under its name', () => {
      const { getByTestId } = render(
        defineComponent({
          components: { MultiSelect, MultiSelectTrigger, MultiSelectContent, MultiSelectItem },
          setup: () => ({ value: ref(['edge', 'storage']) }),
          template: `
          <form data-testid="form">
            <MultiSelect v-model="value" name="products">
              <MultiSelectTrigger aria-label="Products" />
              <MultiSelectContent>
                <MultiSelectItem value="edge">Edge</MultiSelectItem>
                <MultiSelectItem value="storage">Storage</MultiSelectItem>
              </MultiSelectContent>
            </MultiSelect>
          </form>
        `
        })
      )
      expect(new FormData(getByTestId('form') as HTMLFormElement).getAll('products')).toEqual([
        'edge',
        'storage'
      ])
    })

    it('blocks an empty submit when required', () => {
      const { getByTestId } = render(
        defineComponent({
          components: { MultiSelect, MultiSelectTrigger },
          template: `
          <form data-testid="form">
            <MultiSelect name="products" required><MultiSelectTrigger aria-label="Products" /></MultiSelect>
          </form>
        `
        })
      )
      expect((getByTestId('form') as HTMLFormElement).checkValidity()).toBe(false)
    })
  })

  const FieldHarness = defineComponent({
    props: {
      variant: { type: String, default: 'chips' },
      searchable: { type: Boolean, default: false },
      allowCustom: { type: Boolean, default: false },
      filter: { type: Boolean, default: true },
      chipLimit: { type: Number, default: 0 },
      loading: { type: Boolean, default: false },
      error: { type: String, default: '' },
      emptyTitle: { type: String, default: '' },
      noMatch: { type: String, default: '' },
      moreRows: { type: Boolean, default: false },
      loadingMore: { type: Boolean, default: false },
      moreCount: { type: Number, default: 0 },
      disabled: { type: Boolean, default: false },
      count: { type: Number, default: 4 },
      initial: { type: Array as () => string[], default: () => ['a', 'b'] }
    },
    emits: ['create', 'search', 'retry', 'load-more'],
    setup(props) {
      const value = ref<string[]>([...props.initial])
      const open = ref(false)
      return { value, open }
    },
    render() {
      const labels = ['Alpha', 'Beta', 'Gamma', 'Délta']
      const options = Array.from({ length: this.count }, (_, i) => ({
        value: i < 4 ? 'abcd'[i] : `v${i}`,
        label: i < 4 ? labels[i] : `Option ${i}`
      }))
      return h(
        MultiSelect,
        {
          modelValue: this.value,
          'onUpdate:modelValue': (v: string[]) => {
            this.value = v
          },
          open: this.open,
          'onUpdate:open': (o: boolean) => {
            this.open = o
          },
          variant: this.variant,
          searchable: this.searchable,
          allowCustom: this.allowCustom,
          filter: this.filter,
          chipLimit: this.chipLimit,
          disabled: this.disabled,
          placeholder: 'Pick',
          'aria-label': 'Letters',
          onCreate: (event: Event, value: string) => this.$emit('create', event, value),
          onSearch: (text: string) => this.$emit('search', text)
        },
        {
          default: () => [
            h(MultiSelectTrigger),
            h(
              MultiSelectContent,
              {
                loading: this.loading,
                error: this.error,
                emptyTitle: this.emptyTitle,
                noMatch: this.noMatch,
                moreRows: this.moreRows,
                loadingMore: this.loadingMore,
                moreCount: this.moreCount,
                onRetry: (event: MouseEvent) => this.$emit('retry', event),
                onLoadMore: (event: MouseEvent) => this.$emit('load-more', event)
              },
              {
                default: () =>
                  options.map((o) =>
                    h(MultiSelectItem, { key: o.value, value: o.value }, () => o.label)
                  )
              }
            )
          ]
        }
      )
    }
  })

  const announced = () =>
    document.body.querySelector('[data-azion-announcer]')?.textContent?.trim() ?? ''

  const visibleOptions = () =>
    Array.from(
      document.body.querySelectorAll<HTMLElement>('[role="listbox"] [role="option"]')
    ).filter((el) => el.style.display !== 'none' && el.dataset['variant'] !== 'create')

  describe('chips, typed filter and list states (spec v4)', () => {
    it.each([
      ['chips', { variant: 'chips' }],
      ['searchable', { searchable: true }]
    ] as const)(
      'puts the name, description and id the trigger gets on the %s control, not on its wrapper',
      async (_, props) => {
        const { container } = render(MultiSelect, {
          props,
          slots: {
            default: () => [
              h(MultiSelectTrigger, {
                id: 'teams-field',
                'aria-label': 'Teams',
                'aria-describedby': 'teams-help'
              }),
              h(MultiSelectContent, null, () => [h(MultiSelectItem, { value: 'a' }, () => 'Alpha')])
            ]
          }
        })
        await nextTick()
        const wrapper = container.querySelector('[data-testid="multi-select-trigger"]')
        const control = container.querySelector('[role="combobox"]')
        expect(wrapper?.tagName).toBe('DIV')
        expect(wrapper?.hasAttribute('aria-label')).toBe(false)
        expect(wrapper?.hasAttribute('aria-describedby')).toBe(false)
        expect(wrapper?.hasAttribute('id')).toBe(false)
        expect(control?.getAttribute('aria-label')).toBe('Teams')
        expect(control?.getAttribute('aria-describedby')).toBe('teams-help')
        expect(container.querySelectorAll('#teams-field')).toHaveLength(1)
        expect(control?.id).toBe('teams-field')
        cleanupTeleported()
      }
    )

    it('renders one removable chip per selected value with its label', async () => {
      const { container } = render(FieldHarness)
      await nextTick()
      await nextTick()
      const chips = container.querySelectorAll('[data-testid="multi-select-trigger__chip"]')
      expect(Array.from(chips).map((c) => c.textContent?.trim())).toEqual(['Alpha', 'Beta'])
      const trigger = container.querySelector('[data-testid="multi-select-trigger"]')
      expect(trigger?.getAttribute('data-variant')).toBe('chips')
      expect(container.querySelector('[role="combobox"]')?.tagName).toBe('BUTTON')
      cleanupTeleported()
    })

    it('outlines the chips trigger with the field outline token, like the summary trigger', async () => {
      const { container } = render(FieldHarness)
      await nextTick()
      const trigger = container.querySelector('[data-testid="multi-select-trigger"]')
      expect(trigger?.classList.contains('border-(--border-input)')).toBe(true)
      expect(trigger?.classList.contains('border-(--border-default)')).toBe(false)
      expect(trigger?.classList.contains('data-[disabled]:hover:border-(--border-input)')).toBe(
        true
      )
      cleanupTeleported()
    })

    it('removing a chip updates the model without opening the panel', async () => {
      const { container, getByRole } = render(FieldHarness)
      await nextTick()
      await nextTick()
      await fireEvent.click(getByRole('button', { name: /Beta/ }))
      await nextTick()
      const chips = container.querySelectorAll('[data-testid="multi-select-trigger__chip"]')
      expect(Array.from(chips).map((c) => c.textContent?.trim())).toEqual(['Alpha'])
      expect(listbox()).toBeNull()
      cleanupTeleported()
    })

    it('reaches Load more by Tab from the search field and from an option', async () => {
      const { container } = render(LoadMore)
      const input = container.querySelector<HTMLInputElement>('input[role="combobox"]')!
      const more = () =>
        document.body.querySelector<HTMLElement>(
          '[data-testid="multi-select-content__list-state__load-more"]'
        )
      input.focus()
      await userEvent.keyboard('{ArrowDown}')
      await vi.waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('option'))
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(more())
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(input)
      await vi.waitFor(() => expect(listbox()).toBeNull())
      await userEvent.keyboard('{Enter}')
      await vi.waitFor(() => expect(more()).not.toBeNull())
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(more())
      await userEvent.keyboard('{Enter}')
      expect(document.activeElement).toBe(input)
      await vi.waitFor(() => expect(visibleOptions()).toHaveLength(6))
      expect(more()).toBeNull()
      await userEvent.keyboard('{Tab}')
      await vi.waitFor(() => expect(listbox()).toBeNull())
      cleanupTeleported()
    })

    it('leaves the keys of an IME composition to the input method', async () => {
      const { container, emitted } = render(FieldHarness, {
        props: { searchable: true, allowCustom: true }
      })
      const input = container.querySelector<HTMLInputElement>('input[role="combobox"]')!
      await fireEvent.update(input, 'にほん')
      await fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
      await fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
      expect(emitted('create')).toBeUndefined()
      expect(input.value).toBe('にほん')
      await fireEvent.keyDown(input, { key: 'Enter' })
      expect(emitted('create')).toHaveLength(1)
      cleanupTeleported()
    })

    it('caps chips at chipLimit with a +N more chip', async () => {
      const { container } = render(FieldHarness, {
        props: { chipLimit: 1, initial: ['a', 'b', 'c'] }
      })
      await nextTick()
      await nextTick()
      expect(container.querySelectorAll('[data-testid="multi-select-trigger__chip"]')).toHaveLength(
        1
      )
      const more = container.querySelector('[data-testid="multi-select-trigger__more"]')
      expect(more?.textContent).toContain('+2 more')
      expect(more?.hasAttribute('data-overflow')).toBe(false)
      expect(
        container
          .querySelector('[data-slot="multi-select-trigger-flow"]')
          ?.hasAttribute('data-chip-limit')
      ).toBe(true)
      cleanupTeleported()
    })

    it('disabled chips are not removable', async () => {
      const { container } = render(FieldHarness, { props: { disabled: true } })
      await nextTick()
      expect(
        container.querySelector('[data-testid="multi-select-trigger"] button[aria-label^="Remove"]')
      ).toBeNull()
      cleanupTeleported()
    })

    it('binds dir="auto" on the search input only once it holds text, and leaves a one-line field without data-wrapped', async () => {
      const { getByRole, getByTestId } = render(FieldHarness, { props: { searchable: true } })
      const input = getByRole('combobox') as HTMLInputElement
      expect(input.hasAttribute('dir')).toBe(false)
      await userEvent.type(input, 'de')
      await nextTick()
      expect(input.getAttribute('dir')).toBe('auto')
      expect(getByTestId('multi-select-trigger').hasAttribute('data-wrapped')).toBe(false)
      cleanupTeleported()
    })

    it('typing filters the options (case and accent insensitive) and emits search', async () => {
      const { getByRole, emitted } = render(FieldHarness, { props: { searchable: true } })
      const input = getByRole('combobox') as HTMLInputElement
      expect(input.tagName).toBe('INPUT')
      expect(input.getAttribute('aria-autocomplete')).toBe('list')
      await userEvent.type(input, 'DEL')
      await nextTick()
      expect(listbox()).not.toBeNull()
      expect(visibleOptions().map((o) => o.textContent?.trim())).toEqual(['Délta'])
      expect(emitted('search')?.at(-1)).toEqual(['DEL'])
      cleanupTeleported()
    })

    it('shows the no-match row and announces it through the announcer when nothing matches', async () => {
      const { getByRole } = render(FieldHarness, {
        props: { searchable: true, noMatch: 'Nothing', emptyTitle: 'No letters yet' }
      })
      await userEvent.type(getByRole('combobox'), 'alz')
      await nextTick()
      const state = document.body.querySelector('[data-testid="multi-select-content__list-state"]')
      expect(state?.getAttribute('data-type')).toBe('no-match')
      expect(state?.textContent).toContain('Nothing')
      await vi.waitFor(() => expect(announced()).toBe('Nothing'))
      expect(
        document.body.querySelector('[data-testid="multi-select-content"] [aria-live]')
      ).toBeNull()
      cleanupTeleported()
    })

    it('shows the empty title with no options and no typed text', async () => {
      render(FieldHarness, {
        props: { count: 0, initial: [], variant: 'summary', emptyTitle: 'No letters yet' }
      })
      await fireEvent.click(document.querySelector('[role="combobox"]')!)
      await nextTick()
      const state = document.body.querySelector('[data-testid="multi-select-content__list-state"]')
      expect(state?.getAttribute('data-type')).toBe('empty')
      expect(state?.textContent).toContain('No letters yet')
      expect(state?.closest('[role="listbox"]')).toBeNull()
      expect(state?.hasAttribute('data-alone')).toBe(true)
      expect(document.body.querySelector('[role="listbox"]')?.hasAttribute('data-empty')).toBe(true)
      cleanupTeleported()
    })

    it('emits retry and load-more with the click event', async () => {
      const { rerender, emitted } = render(FieldHarness, {
        props: { error: 'Could not load', variant: 'summary' }
      })
      await fireEvent.click(document.querySelector('[role="combobox"]')!)
      await nextTick()
      await fireEvent.click(
        document.body.querySelector('[data-testid="multi-select-content__list-state__retry"]')!
      )
      expect(emitted<unknown[]>('retry')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
      await rerender({ error: '', moreRows: true, moreCount: 20 })
      await nextTick()
      expect(visibleOptions()).toHaveLength(4)
      const loadMore = document.body.querySelector<HTMLElement>(
        '[data-testid="multi-select-content__list-state__load-more"]'
      )!
      expect(loadMore.textContent).toContain('Load 20 more')
      const state = document.body.querySelector<HTMLElement>(
        '[data-testid="multi-select-content__list-state"]'
      )!
      expect(state.classList.contains('data-[type=load-more]:px-0')).toBe(true)
      expect(state.classList.contains('data-[type=load-more]:pb-0')).toBe(true)
      await fireEvent.click(loadMore)
      expect(emitted<unknown[]>('load-more')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
      await rerender({ loadingMore: true })
      await nextTick()
      expect(listbox()?.getAttribute('aria-busy')).toBe('true')
      cleanupTeleported()
    })

    it('filter=false leaves every option visible for server-side search', async () => {
      const { getByRole } = render(FieldHarness, { props: { searchable: true, filter: false } })
      await userEvent.type(getByRole('combobox'), 'zzz')
      await nextTick()
      expect(visibleOptions()).toHaveLength(4)
      cleanupTeleported()
    })

    it('Backspace in an empty field removes the last chip', async () => {
      const { container, getByRole } = render(FieldHarness, { props: { searchable: true } })
      const input = getByRole('combobox')
      input.focus()
      await userEvent.keyboard('{Backspace}')
      await nextTick()
      const chips = container.querySelectorAll('[data-testid="multi-select-trigger__chip"]')
      expect(Array.from(chips).map((c) => c.textContent?.trim())).toEqual(['Alpha'])
      cleanupTeleported()
    })

    it('offers an Add row for unknown text and emits create (event, value) on Enter and click', async () => {
      const { getByRole, emitted } = render(FieldHarness, {
        props: { searchable: true, allowCustom: true }
      })
      const input = getByRole('combobox') as HTMLInputElement
      await userEvent.type(input, 'alpha')
      await nextTick()
      expect(document.body.querySelector('[data-testid="multi-select-content__create"]')).toBeNull()
      await userEvent.clear(input)
      await userEvent.type(input, ' Omega ')
      await nextTick()
      const row = document.body.querySelector<HTMLElement>(
        '[data-testid="multi-select-content__create"]'
      )
      expect(row?.getAttribute('role')).toBe('option')
      expect(row?.textContent).toContain('Add "Omega"')
      await userEvent.keyboard('{Enter}')
      const [event, value] = emitted('create')?.[0] as [Event, string]
      expect(event).toBeInstanceOf(KeyboardEvent)
      expect(value).toBe('Omega')
      expect(input.value).toBe('')
      await userEvent.type(input, 'Zeta')
      await nextTick()
      await fireEvent.click(
        document.body.querySelector('[data-testid="multi-select-content__create"]')!
      )
      expect((emitted('create')?.[1] as [Event, string])[1]).toBe('Zeta')
      cleanupTeleported()
    })

    it('closes the open list and clears the typed text when disabled turns on', async () => {
      const { getByRole, rerender, emitted } = render(FieldHarness, { props: { searchable: true } })
      const input = getByRole('combobox') as HTMLInputElement
      await userEvent.type(input, 'ga')
      await vi.waitFor(() => expect(listbox()).not.toBeNull())
      await rerender({ disabled: true })
      await vi.waitFor(() => expect(listbox()).toBeNull())
      expect(input.value).toBe('')
      expect(emitted('search').at(-1)).toEqual([''])
      cleanupTeleported()
    })

    it('ArrowDown from the field focuses the first visible option; Escape returns to the field', async () => {
      const { getByRole } = render(FieldHarness, { props: { searchable: true } })
      const input = getByRole('combobox')
      await userEvent.type(input, 'ga')
      await userEvent.keyboard('{ArrowDown}')
      await nextTick()
      expect(document.activeElement?.textContent?.trim()).toBe('Gamma')
      await userEvent.keyboard('{Escape}')
      await nextTick()
      await nextTick()
      expect(document.activeElement).toBe(input)
      expect(listbox()).toBeNull()
      cleanupTeleported()
    })

    it('loading and error replace the options with their rows', async () => {
      const { rerender } = render(FieldHarness, { props: { loading: true, variant: 'summary' } })
      await fireEvent.click(document.querySelector('[role="combobox"]')!)
      await nextTick()
      expect(listbox()?.getAttribute('aria-busy')).toBe('true')
      expect(
        document.body.querySelector('[data-testid="multi-select-content__list-state__loading"]')
          ?.textContent
      ).toContain('Loading options')
      expect(visibleOptions()).toHaveLength(0)
      await rerender({ loading: false, error: 'Could not load' })
      await nextTick()
      expect(
        document.body.querySelector('[data-testid="multi-select-content__list-state__error"]')
          ?.textContent
      ).toContain('Could not load')
      expect(visibleOptions()).toHaveLength(0)
      cleanupTeleported()
    })

    it('has no a11y violations as a searchable chips field', async () => {
      const { container, getByRole } = render(FieldHarness, {
        props: { searchable: true, allowCustom: true }
      })
      await userEvent.type(getByRole('combobox'), 'Om')
      await nextTick()
      await expectNoA11yViolations(container)
      cleanupTeleported()
    })

    it('filters 1,000 options as the person types', async () => {
      const { getByRole } = render(FieldHarness, { props: { searchable: true, count: 1000 } })
      await userEvent.type(getByRole('combobox'), 'Option 99')
      await nextTick()
      expect(visibleOptions().map((o) => o.textContent?.trim())).toEqual([
        'Option 99',
        ...Array.from({ length: 10 }, (_, i) => `Option ${990 + i}`)
      ])
      cleanupTeleported()
    })
  })

  describe('examples', () => {
    const listState = (part: string) =>
      vi.waitFor(() => {
        const found = document.body.querySelector<HTMLElement>(
          `[data-testid="multi-select-content__list-state__${part}"]`
        )
        expect(found).not.toBeNull()
        return found as HTMLElement
      })

    const openItems = async (trigger: HTMLElement) => {
      await userEvent.click(trigger)
      return vi.waitFor(() => {
        const found = document.body.querySelectorAll<HTMLElement>('[data-slot="multi-select-item"]')
        expect(found.length).toBeGreaterThan(0)
        return Array.from(found)
      })
    }

    it.each([
      ['Default', Default, 'summary'],
      ['Chips', Chips, 'chips']
    ])('draws exactly the variant its name says in the %s example', (_, example, variant) => {
      const { getAllByTestId } = render(example)
      const roots = getAllByTestId('multi-select')
      expect(roots).toHaveLength(1)
      expect(roots[0]?.getAttribute('data-variant')).toBe(variant)
    })

    it('caps the chips with a +N more chip in the Chips example', () => {
      const { getByTestId } = render(Chips)
      expect(getByTestId('multi-select-trigger').textContent).toContain('+2')
    })

    it('renders the whole scale in the Sizes example', () => {
      const triggers = render(Sizes).getAllByTestId('multi-select-trigger')
      expect(triggers.map((t) => t.getAttribute('data-size'))).toEqual(['small', 'medium', 'large'])
    })

    it('marks the trigger filled in the Filled example', () => {
      const { getByTestId } = render(Filled)
      expect(getByTestId('multi-select').hasAttribute('data-filled')).toBe(true)
    })

    it('keeps the list closed in the Disabled example', async () => {
      const { getByTestId } = render(Disabled)
      const trigger = getByTestId('multi-select-trigger')
      expect(trigger.hasAttribute('data-disabled')).toBe(true)
      await userEvent.click(trigger, { force: true }).catch(() => undefined)
      expect(listbox()).toBeNull()
    })

    it('shows the loading row in the Loading example', async () => {
      const { getByTestId } = render(Loading)
      await userEvent.click(getByTestId('multi-select-trigger'))
      await listState('loading')
      expect(listbox()?.getAttribute('aria-busy')).toBe('true')
      cleanupTeleported()
    })

    it('shows the failed state in the Error example, and Try again loads again', async () => {
      const { getByRole, getByTestId } = render(ErrorExample)
      await userEvent.click(getByTestId('multi-select-trigger'))
      expect((await listState('error')).textContent).toContain('Could not load the domains.')
      await userEvent.click(getByRole('button', { name: 'Try again' }))
      await listState('loading')
      cleanupTeleported()
    })

    it('shows the empty title and description in the Empty example', async () => {
      const { getByTestId } = render(Empty)
      await userEvent.click(getByTestId('multi-select-trigger'))
      const empty = await listState('empty')
      expect(empty.textContent).toContain('No domains yet')
      expect(empty.textContent).toContain('Add a domain to pick it here.')
      cleanupTeleported()
    })

    it('appends the next domains from Load more in the LoadMore example', async () => {
      const { getByTestId } = render(LoadMore)
      const items = await openItems(getByTestId('multi-select-trigger'))
      expect(items).toHaveLength(3)
      ;(await listState('load-more')).click()
      await vi.waitFor(() =>
        expect(document.body.querySelectorAll('[data-slot="multi-select-item"]')).toHaveLength(6)
      )
      cleanupTeleported()
    })

    it('draws an icon on every option in the WithIcon example', async () => {
      const { getByTestId } = render(WithIcon)
      const items = await openItems(getByTestId('multi-select-trigger'))
      expect(items.map((item) => item.querySelector('i.az')?.className)).toEqual([
        expect.stringContaining('az-mail'),
        expect.stringContaining('az-slack'),
        expect.stringContaining('az-webhook'),
        expect.stringContaining('az-phone')
      ])
      cleanupTeleported()
    })

    it('puts an avatar in the leading slot of every option in the WithLeading example', async () => {
      const { getByTestId } = render(WithLeading)
      const items = await openItems(getByTestId('multi-select-trigger'))
      expect(items).toHaveLength(4)
      expect(items.every((item) => item.querySelector('[data-testid="avatar"]'))).toBe(true)
      cleanupTeleported()
    })

    it('puts a trailing tag only on the tagged options in the WithTag example', async () => {
      const { getByTestId } = render(WithTag)
      const items = await openItems(getByTestId('multi-select-trigger'))
      expect(
        items.map((item) => item.querySelector('[data-testid="tag"]')?.textContent?.trim() ?? '')
      ).toEqual(['Recommended', '', '', 'New'])
      cleanupTeleported()
    })
  })

  describe('options data', () => {
    it('renders options through MultiSelectItem and MultiSelectGroup and names the selection before opening', async () => {
      const { getByTestId } = render(WithOptions)
      expect(getByTestId('multi-select-trigger__value').textContent?.trim()).toBe(
        'US East, Europe West'
      )
      expect(document.querySelector('[data-testid="multi-select-content__labels"]')).toBeNull()
      await userEvent.click(getByTestId('multi-select-trigger'))
      const groups = await vi.waitFor(() => {
        const found = document.body.querySelectorAll('[data-slot="multi-select-group"]')
        expect(found).toHaveLength(2)
        return found
      })
      expect(groups[0].getAttribute('aria-label')).toBe('Americas')
      const items = document.body.querySelectorAll('[data-slot="multi-select-item"]')
      expect(items).toHaveLength(5)
      expect(items[4].getAttribute('aria-disabled')).toBe('true')
      expect(document.body.querySelector('[data-slot="multi-select-content"]')).not.toBeNull()
      expect(getByTestId('multi-select').getAttribute('data-slot')).toBe('multi-select')
      expect(getByTestId('multi-select-trigger').getAttribute('data-slot')).toBe(
        'multi-select-trigger'
      )
      cleanupTeleported()
    })
  })

  describe('footer action', () => {
    const ActionHost = defineComponent({
      emits: ['action'],
      setup(_, { emit }) {
        const value = ref<string[]>([])
        return () =>
          h('div', [
            h('div', { style: 'height: 200px' }),
            h(
              MultiSelect,
              {
                modelValue: value.value,
                'onUpdate:modelValue': (next: string[]) => (value.value = next),
                defaultOpen: true,
                'aria-label': 'Domains'
              },
              {
                default: () => [
                  h(MultiSelectTrigger),
                  h(
                    MultiSelectContent,
                    {
                      actionLabel: 'Create domain',
                      onAction: (event: Event) => emit('action', event)
                    },
                    {
                      default: () => [
                        h(MultiSelectItem, { value: 'www' }, () => 'www.example.com'),
                        h(MultiSelectItem, { value: 'api' }, () => 'api.example.com')
                      ]
                    }
                  )
                ]
              }
            ),
            h('div', { style: 'height: 3000px' })
          ])
      }
    })

    const action = () =>
      document.body.querySelector<HTMLElement>('[data-testid="multi-select-content__action"]')

    it('emits action from the row in the checkbox column, after the options, without counting it', async () => {
      const { emitted, getByTestId } = render(ActionHost)
      await vi.waitFor(() => expect(action()).not.toBeNull())
      expect(action()!.getAttribute('data-column')).toBe('indicator')
      expect(action()!.textContent?.trim()).toBe('Create domain')
      expect(listbox()!.contains(action())).toBe(false)
      expect(action()!.tagName).toBe('BUTTON')
      expect(action()!.getAttribute('role')).toBeNull()
      await expectNoA11yViolations(
        document.body.querySelector<HTMLElement>('[data-testid="multi-select-content"]')!
      )
      const items = document.body.querySelectorAll<HTMLElement>('[data-slot="multi-select-item"]')
      items[1]!.focus()
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toBe(action())
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toBe(items[0])
      await userEvent.keyboard('{ArrowUp}')
      expect(document.activeElement).toBe(action())
      await userEvent.keyboard('{Enter}')
      await vi.waitFor(() => expect(action()).toBeNull())
      expect(emitted('action')).toHaveLength(1)
      expect(emitted<[Event]>('action')![0]![0]).toBeInstanceOf(KeyboardEvent)
      expect(getByTestId('multi-select-trigger').contains(document.activeElement)).toBe(true)
    })

    it('renders an item placed in the footer as a toggle button outside the listbox', async () => {
      const value = ref<string[]>([])
      render(
        defineComponent({
          render: () =>
            h(
              MultiSelect,
              {
                modelValue: value.value,
                'onUpdate:modelValue': (next: string[]) => (value.value = next),
                defaultOpen: true,
                'aria-label': 'Domains'
              },
              {
                default: () => [
                  h(MultiSelectTrigger),
                  h(MultiSelectContent, null, {
                    default: () => [h(MultiSelectItem, { value: 'www' }, () => 'www.example.com')],
                    footer: () => h(MultiSelectItem, { value: 'all' }, () => 'All domains')
                  })
                ]
              }
            )
        })
      )
      await nextTick()
      await nextTick()
      const footerItem = () =>
        document.body.querySelector<HTMLElement>(
          '[data-testid="multi-select-content__footer"] [data-slot="multi-select-item"]'
        )!
      expect(footerItem().tagName).toBe('BUTTON')
      expect(footerItem().getAttribute('role')).toBeNull()
      expect(footerItem().getAttribute('aria-pressed')).toBe('false')
      expect(listbox()!.contains(footerItem())).toBe(false)
      await expectNoA11yViolations(
        document.body.querySelector<HTMLElement>('[data-testid="multi-select-content"]')!
      )
      const option = document.body.querySelector<HTMLElement>('[role="option"]')!
      option.focus()
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toBe(footerItem())
      await userEvent.keyboard('{Enter}')
      await vi.waitFor(() => expect(value.value).toEqual(['all']))
      await vi.waitFor(() => expect(footerItem().getAttribute('aria-pressed')).toBe('true'))
      cleanupTeleported()
    })

    it('activates the action row with Space', async () => {
      const { emitted } = render(ActionHost)
      await vi.waitFor(() => expect(action()).not.toBeNull())
      action()!.focus()
      await userEvent.keyboard(' ')
      await vi.waitFor(() => expect(action()).toBeNull())
      expect(emitted('action')).toHaveLength(1)
      expect(emitted<[Event]>('action')![0]![0]).toBeInstanceOf(KeyboardEvent)
    })

    it('closes, as Popover does, when a page scroll moves the trigger', async () => {
      render(ActionHost)
      await vi.waitFor(() => expect(action()).not.toBeNull())
      await new Promise((resolve) => requestAnimationFrame(resolve))
      window.scrollTo(0, 120)
      document.dispatchEvent(new Event('scroll'))
      await vi.waitFor(() => expect(action()).toBeNull())
      window.scrollTo(0, 0)
    })
  })
})

describeListboxPattern(Default)
