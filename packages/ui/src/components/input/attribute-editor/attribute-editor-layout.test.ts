import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { type Component, defineComponent, h, nextTick } from 'vue'

import Disabled from '../../../../examples/attribute-editor/disabled.vue'
import Groups from '../../../../examples/attribute-editor/groups.vue'
import RowDetails from '../../../../examples/attribute-editor/row-details.vue'
import Tags from '../../../../examples/attribute-editor/tags.vue'
import DisabledTags from '../../../../examples/tag-editor/disabled.vue'
import NumberInput from '../number-input/number-input.vue'
import PasswordInput from '../password-input/password-input.vue'
import TagEditor from '../tag-editor/tag-editor.vue'
import AttributeEditorRoot from './attribute-editor.vue'

const at = async (width: number, content: Component, dir = 'ltr') => {
  const view = render(
    defineComponent(() => () => h('div', { dir, style: { width: `${width}px` } }, [h(content)]))
  )
  await nextTick()
  return view
}

const box = (element: Element) => element.getBoundingClientRect()
const grid = (cell: Element) => {
  const row = cell.closest('li')
  if (!row) throw new Error('The cell has no row.')
  return row
}

describe('AttributeEditor', () => {
  it('drops the frame a NumberInput and a PasswordInput draw inside a cell', async () => {
    const Editor = defineComponent(
      () => () =>
        h(
          AttributeEditorRoot,
          {
            items: [{ port: 443, token: '' }],
            definition: [
              { key: 'port', label: 'Port' },
              { key: 'token', label: 'Token' }
            ]
          },
          {
            'cell-port': () =>
              h(NumberInput as Component, { modelValue: 443, 'aria-label': 'Port' }),
            'cell-token': () => h(PasswordInput, { modelValue: '', 'aria-label': 'Token' })
          }
        )
    )
    const view = await at(900, Editor)
    for (const cell of view.getAllByTestId('attribute-editor__cell-frame')) {
      const frame = cell.firstElementChild
      if (!frame) throw new Error('The cell is empty.')
      const style = getComputedStyle(frame)
      expect(style.borderTopWidth).toBe('0px')
      expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)')
      expect(box(frame).height).toBeLessThanOrEqual(box(cell).height)
      expect(style.borderTopRightRadius).toBe(getComputedStyle(cell).borderTopRightRadius)
    }
  })

  it.each([
    ['ltr', 'right'],
    ['rtl', 'left']
  ] as const)('ends the stacked row actions on the field edge in %s', async (dir, side) => {
    const view = await at(358, Tags, dir)
    const cell = view.getAllByTestId('tag-editor__editor__cell-frame')[0]
    if (!cell) throw new Error('No cell.')
    const button = grid(cell).querySelector('button')
    if (!button) throw new Error('No action.')
    expect(box(button)[side]).toBeCloseTo(box(cell)[side], 0)
    expect(box(button).bottom).toBeLessThan(box(cell).top)
  })

  it('keeps the actions after the cells on one line when the row is wide', async () => {
    const view = await at(900, Tags)
    const cells = view.getAllByTestId('tag-editor__editor__cell-frame')
    const [first, last] = cells
    if (!first || !last) throw new Error('No cells.')
    const button = grid(first).querySelector('button')
    if (!button) throw new Error('No action.')
    expect(box(button).left).toBeGreaterThan(box(last).right)
    expect(box(button).top).toBeCloseTo(box(first).top, 0)
    expect(box(last).top).toBe(box(first).top)
  })

  it.each([
    ['AttributeEditor', Disabled, 'attribute-editor__cell'],
    ['TagEditor', DisabledTags, 'tag-editor__editor__cell']
  ])('leaves no empty action line above a disabled stacked row of %s', async (_, example, id) => {
    const view = await at(358, example)
    const cell = view.getAllByTestId(id)[0]
    if (!cell) throw new Error('No cell.')
    expect(box(cell).top).toBeCloseTo(box(grid(cell)).top, 0)
  })

  it('keeps the disabled Undo of a marked tag visible when stacked', async () => {
    const tags = [{ key: 'env', value: 'staging', existing: true, markedForRemoval: true }]
    const Marked = defineComponent(
      () => () => h(TagEditor, { tags, disabled: true, 'aria-label': 'Tags' })
    )
    const view = await at(358, Marked)
    const undo = view.getByTestId('tag-editor__undo')
    const cell = view.getAllByTestId('tag-editor__editor__cell-frame')[0]
    if (!cell) throw new Error('No cell.')
    expect(box(undo).height).toBe(32)
    expect(box(undo).right).toBeCloseTo(box(cell).right, 0)
  })

  it('keeps the disabled Remove column reserved when the row is wide', async () => {
    const view = await at(900, Disabled)
    const last = view.getAllByTestId('attribute-editor__cell-frame')[1]
    if (!last) throw new Error('No cell.')
    expect(box(grid(last)).right - box(last).right).toBeGreaterThan(32)
  })

  it('keeps each disabled TagEditor field under its header when the row is wide', async () => {
    const view = await at(900, DisabledTags)
    const header = view.getByTestId('tag-editor__editor__header')
    const label = [...header.querySelectorAll('span')].find((e) => e.textContent.trim() === 'Value')
    const value = view.getAllByTestId('tag-editor__editor__cell-frame')[1]
    if (!label || !value) throw new Error('No Value column.')
    expect(Math.abs(box(label).left - box(value).left)).toBeLessThanOrEqual(1)
  })

  it('starts the stacked connectors on the field edge', async () => {
    const view = await at(358, Groups)
    const cell = view.getAllByTestId('attribute-editor__cell-frame')[0]
    if (!cell) throw new Error('No cell.')
    const connectors = [
      ...view.getAllByTestId('attribute-editor__if'),
      ...view.getAllByTestId('attribute-editor__join')
    ]
    expect(connectors.length).toBeGreaterThan(1)
    for (const connector of connectors) {
      expect(box(connector).left).toBeCloseTo(box(cell).left, 0)
    }
  })

  it.each([
    [358, 'ltr'],
    [560, 'ltr'],
    [560, 'rtl'],
    [1100, 'ltr']
  ])('starts and ends every group on the editor edges at %i px in %s', async (width, dir) => {
    const view = await at(width, Groups, dir)
    const editor = box(view.getByTestId('attribute-editor'))
    for (const group of view.getAllByTestId('attribute-editor__group')) {
      const frame = box(group.querySelector('[data-grouped]')!)
      expect(frame.left).toBeCloseTo(editor.left, 0)
      expect(frame.right).toBeCloseTo(editor.right, 0)
    }
  })

  it('insets a stacked group by the same space on every side', async () => {
    const view = await at(358, Groups)
    const group = view.getAllByTestId('attribute-editor__group')[0]!
    const frame = box(group.querySelector('[data-grouped]')!)
    const inset = 17
    const cell = box(view.getAllByTestId('attribute-editor__cell-frame')[0]!)
    const add = box(view.getAllByTestId('attribute-editor__add')[0]!)
    expect(box(view.getByTestId('attribute-editor__if')).top - frame.top).toBeCloseTo(inset, 0)
    expect(cell.left - frame.left).toBeCloseTo(inset, 0)
    expect(frame.right - cell.right).toBeCloseTo(inset, 0)
    expect(frame.bottom - add.bottom).toBeCloseTo(inset, 0)
  })

  it.each([
    [358, 'ltr'],
    [900, 'ltr'],
    [900, 'rtl']
  ])('lines the row details up with the cells at %i px in %s', async (width, dir) => {
    const view = await at(width, RowDetails, dir)
    const cells = view.getAllByTestId('attribute-editor__cell-frame')
    const details = view.getAllByTestId('attribute-editor__details')
    details.forEach((detail, index) => {
      const row = [cells[index * 2]!, cells[index * 2 + 1]!].map(box)
      expect(box(detail).left).toBeCloseTo(Math.min(...row.map((cell) => cell.left)), 0)
      expect(box(detail).right).toBeCloseTo(Math.max(...row.map((cell) => cell.right)), 0)
      expect(box(detail).top).toBeGreaterThan(Math.max(...row.map((cell) => cell.bottom)))
    })
  })

  it('takes no space under a row whose details draw nothing', async () => {
    const Plain = defineComponent(
      () => () =>
        h(
          AttributeEditorRoot,
          { items: [{ key: 'A' }], definition: [{ key: 'key', label: 'Key' }] },
          { 'row-details': () => [] }
        )
    )
    const view = await at(358, Plain)
    expect(box(view.getByTestId('attribute-editor__details')).height).toBe(0)
    const cell = view.getByTestId('attribute-editor__cell-frame')
    expect(box(grid(cell)).bottom).toBeCloseTo(box(cell).bottom, 0)
  })
})
