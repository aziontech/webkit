import { describe, expect, it } from 'vitest'
import { createCommentVNode, createTextVNode, defineComponent, Fragment, h, type VNode } from 'vue'

import { findSlotItems, flattenNodes } from './slot-items'

const Item = defineComponent({
  name: 'Item',
  props: { value: { type: null, default: undefined } },
  setup: () => () => null
})
const Group = defineComponent({
  name: 'Group',
  setup:
    (_, { slots }) =>
    () =>
      slots.default?.()
})
const Wrapper = defineComponent({
  name: 'Wrapper',
  setup:
    (_, { slots }) =>
    () =>
      slots.default?.()
})

const selected = new Set<unknown>(['b', ''])
const isSelected = (value: unknown) => selected.has(value)
const find = (nodes: unknown) => findSlotItems(nodes, isSelected, Item, Group)

const kept = (nodes: VNode[]) =>
  nodes.map((node) => (node.type === Item ? node.props?.['value'] : node.type))

describe('findSlotItems', () => {
  it('keeps only the selected items of a flat list', () => {
    const nodes = ['a', 'b', 'c'].map((value) => h(Item, { value }, () => value.toUpperCase()))
    expect(kept(find(nodes))).toEqual(['b'])
  })

  it('walks fragments and v-for arrays, and skips comments and text', () => {
    const nodes = [
      createCommentVNode('v-if'),
      createTextVNode(' '),
      h(Fragment, [[h(Item, { value: 'a' }), h(Item, { value: 'b' })], createCommentVNode('')]),
      h(Item, { value: '' }, () => 'Auto')
    ]
    expect(kept(find(nodes))).toEqual(['b', ''])
  })

  it('walks into a group, through its compiled slot or an array of children', () => {
    const compiled = h(Group, null, { default: () => [h(Item, { value: 'b' })] })
    const plain = h(Group, null, () => [h(Item, { value: 'c' })])
    const array = h(Group, null, [h(Item, { value: '' })])
    expect(kept(find([compiled, plain, array]))).toEqual(['b', ''])
  })

  it('returns an empty list when no item is selected', () => {
    expect(find([h(Item, { value: 'z' })])).toEqual([])
    expect(find(undefined)).toEqual([])
  })

  it('keeps a node it cannot resolve as it is, so it renders and its items record their labels', () => {
    const functional = () => null
    const nodes = [
      h(Item, { value: 'a' }),
      h(Wrapper, null, () => [h(Item, { value: 'c' })]),
      h('div', [h(Item, { value: 'b' })]),
      h(functional)
    ]
    expect(kept(find(nodes))).toEqual([Wrapper, 'div', functional])
  })
})

describe('flattenNodes', () => {
  it('flattens arrays and fragments and drops comments', () => {
    const a = h('span')
    const b = h(Item)
    const text = createTextVNode('x')
    expect(flattenNodes([[a], h(Fragment, [createCommentVNode(''), b]), text])).toEqual([
      a,
      b,
      text
    ])
  })
})
