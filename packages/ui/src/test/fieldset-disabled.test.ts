import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { type Component, h } from 'vue'

import Input from '../components/input/input/input.vue'
import RadioGroup from '../components/input/radio-group/radio-group.vue'
import RadioGroupItem from '../components/input/radio-group/radio-group-item/radio-group-item.vue'
import Select from '../components/input/select'
import Switch from '../components/input/switch/switch.vue'
import Textarea from '../components/input/textarea/textarea.vue'

function paint(el: Element) {
  const root = getComputedStyle(el)
  const handle = getComputedStyle(el.querySelector('[data-testid$="__handle"]') as Element)
  return { fill: root.backgroundColor, border: root.borderColor, handle: handle.backgroundColor }
}

describe('a switch inside a disabled fieldset', () => {
  it.each([false, true])('paints like a disabled switch (checked %s)', (checked) => {
    const { getAllByRole } = render(() => [
      h('fieldset', { disabled: true }, [
        h(Switch, { modelValue: checked, 'aria-label': 'In fieldset' })
      ]),
      h(Switch, { modelValue: checked, disabled: true, 'aria-label': 'Disabled' }),
      h(Switch, { modelValue: checked, 'aria-label': 'Enabled' })
    ])
    const [inFieldset, disabled, enabled] = getAllByRole('switch')
    expect(paint(inFieldset as Element)).toEqual(paint(disabled as Element))
    expect(paint(inFieldset as Element)).not.toEqual(paint(enabled as Element))
  })
})

function look(el: Element) {
  const style = getComputedStyle(el)
  return {
    fill: style.backgroundColor,
    color: style.color,
    border: style.borderColor,
    cursor: style.cursor,
    opacity: style.opacity
  }
}

describe('text and choice controls inside a disabled fieldset', () => {
  it('a textarea paints like a disabled textarea', () => {
    const { getAllByRole } = render(() => [
      h('fieldset', { disabled: true }, [h(Textarea, { 'aria-label': 'In fieldset' })]),
      h(Textarea, { disabled: true, 'aria-label': 'Disabled' }),
      h(Textarea, { 'aria-label': 'Enabled' })
    ])
    const [inFieldset, disabled, enabled] = getAllByRole('textbox')
    expect(look(inFieldset as Element)).toEqual(look(disabled as Element))
    expect(look(inFieldset as Element)).not.toEqual(look(enabled as Element))
  })

  it('an input frame paints like a disabled input', () => {
    const { getAllByRole } = render(() => [
      h('fieldset', { disabled: true }, [h(Input, { 'aria-label': 'In fieldset' })]),
      h(Input, { disabled: true, 'aria-label': 'Disabled' }),
      h(Input, { 'aria-label': 'Enabled' })
    ])
    const frames = getAllByRole('textbox').map((input) => input.closest('[data-slot="input"]')!)
    expect(look(frames[0]!)).toEqual(look(frames[1]!))
    expect(look(frames[0]!)).not.toEqual(look(frames[2]!))
  })

  it('a select trigger paints like a disabled select', () => {
    const options = [{ value: 'a', label: 'Alpha' }]
    const select = (props: { disabled?: boolean }) =>
      h(
        Select,
        { options, ...props },
        { default: () => [h(Select.Trigger, { 'aria-label': 'Plan' })] }
      )
    const { getAllByTestId } = render(() => [
      h('fieldset', { disabled: true }, [select({})]),
      select({ disabled: true }),
      select({})
    ])
    const [inFieldset, disabled, enabled] = getAllByTestId('select-trigger')
    expect(look(inFieldset as Element)).toEqual(look(disabled as Element))
    expect(look(inFieldset as Element)).not.toEqual(look(enabled as Element))
  })

  it('a radio paints like a disabled radio', () => {
    const group = (props: { disabled?: boolean }) =>
      h(
        RadioGroup as Component,
        { 'aria-label': 'Plan', ...props },
        {
          default: () => [h(RadioGroupItem, { value: 'a', label: 'Alpha' })]
        }
      )
    const { getAllByTestId } = render(() => [
      h('fieldset', { disabled: true }, [group({})]),
      group({ disabled: true }),
      group({})
    ])
    const [inFieldset, disabled, enabled] = getAllByTestId('radio-group-item').map(
      (item) => item.querySelector('span') as Element
    )
    expect(look(inFieldset!)).toEqual(look(disabled!))
    expect(look(inFieldset!)).not.toEqual(look(enabled!))
  })
})
