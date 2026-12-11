import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import Chips from '../../examples/multi-select/chips.vue'
import MultiSelect from '../components/input/multi-select'

const tags = ['certificates', 'domains', 'firewall', 'functions']

const TagsField = (width: string, modelValue: string[], dir = 'ltr') =>
  defineComponent({
    setup: () => () =>
      h('div', { dir, style: `width: ${width}` }, [
        h(
          MultiSelect,
          {
            modelValue,
            variant: 'chips',
            searchable: true,
            allowCustom: true,
            placeholder: 'Add tags',
            'aria-label': 'Tags'
          },
          {
            default: () => [
              h(MultiSelect.Trigger),
              h(MultiSelect.Content, null, {
                default: () => tags.map((tag) => h(MultiSelect.Item, { value: tag }, () => tag))
              })
            ]
          }
        )
      ])
  })

const rect = (el: Element) => el.getBoundingClientRect()

describe('MultiSelect trigger layout (styled)', () => {
  it('keeps two chips, the search input and the chevron on one 32px line in a narrow column (A8-V-blocks-6-16)', async () => {
    const { getByTestId } = render(TagsField('266px', ['certificates', 'domains']))
    const field = getByTestId('multi-select-trigger')
    await vi.waitFor(() => expect(rect(field).height).toBe(32))
    const chevron = rect(getByTestId('multi-select-trigger__chevron'))
    const input = rect(getByTestId('multi-select-trigger__input'))
    expect(chevron.bottom).toBeLessThanOrEqual(rect(field).bottom)
    expect(
      Math.abs(chevron.top + chevron.height / 2 - (input.top + input.height / 2))
    ).toBeLessThan(1)
  })

  it('pads a wrapped chips field so no chip sits closer than 4px to the outline (A8-V-Input-2-6)', async () => {
    const { container, getByTestId } = render(Chips)
    const field = getByTestId('multi-select-trigger')
    await vi.waitFor(() => expect(field.hasAttribute('data-wrapped')).toBe(true))
    const outline = rect(field)
    const chips = [...container.querySelectorAll('[data-testid^="multi-select-trigger__"]')]
      .filter((el) => /__(chip|more)$/.test(el.getAttribute('data-testid') ?? ''))
      .map(rect)
    const firstTop = Math.min(...chips.map((chip) => chip.top))
    const lastBottom = Math.max(...chips.map((chip) => chip.bottom))
    expect(firstTop - outline.top).toBeGreaterThanOrEqual(5)
    expect(outline.bottom - lastBottom).toBeGreaterThanOrEqual(5)
  })

  it('keeps a single-line chips field at the 32px control height', async () => {
    const { getByTestId } = render(TagsField('400px', ['domains']))
    const field = getByTestId('multi-select-trigger')
    await vi.waitFor(() => expect(rect(field).height).toBe(32))
    expect(field.hasAttribute('data-wrapped')).toBe(false)
  })

  it('puts the empty search placeholder at the inline start in a right-to-left frame (A8-V-Input-2-3)', async () => {
    const { getByTestId } = render(TagsField('320px', [], 'rtl'))
    const input = getByTestId('multi-select-trigger__input') as HTMLInputElement
    expect(input.hasAttribute('dir')).toBe(false)
    expect(getComputedStyle(input).direction).toBe('rtl')
  })
})
