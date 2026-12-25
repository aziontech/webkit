import { defineComponent, h, type PropType, type SlotsType, type VNode } from 'vue'

import type { SourcesItem } from '../sources/types'
import MarkdownInline from './markdown-inline-cited'
import type {
  MarkdownBlock,
  MarkdownList as MarkdownListNode,
  MarkdownListItem
} from './parse-markdown'

type CodeBlockNode = Extract<MarkdownBlock, { type: 'code' }>
type RenderCode = (props: { block: CodeBlockNode }) => VNode[]

interface ListContext {
  sources: SourcesItem[]
  revealClass: string
  code?: RenderCode
}

function renderItemBlock(block: MarkdownBlock, context: ListContext): VNode | VNode[] | null {
  if (block.type === 'list') return renderList(block, context, true)
  if (block.type === 'code') return context.code?.({ block }) ?? null
  if (block.type !== 'paragraph') return null
  const { sources, revealClass } = context
  return h('p', [h(MarkdownInline, { nodes: block.children, sources, revealClass })])
}

function renderItem(item: MarkdownListItem, index: number, context: ListContext): VNode {
  const { sources, revealClass } = context
  return h('li', { key: index }, [
    h(MarkdownInline, { nodes: item.children, sources, revealClass }),
    item.list ? renderList(item.list, context, true) : null,
    ...(item.blocks ?? []).map((block) => renderItemBlock(block, context))
  ])
}

function renderList(list: MarkdownListNode, context: ListContext, nested: boolean): VNode {
  return h(
    list.ordered ? 'ol' : 'ul',
    {
      start: list.ordered && list.start !== 1 ? list.start : undefined,
      'data-ordered': list.ordered || undefined,
      'data-nested': nested || undefined
    },
    list.items.map((item, index) => renderItem(item, index, context))
  )
}

export default defineComponent({
  name: 'MarkdownList',
  props: {
    list: { type: Object as PropType<MarkdownListNode>, required: true },
    sources: { type: Array as PropType<SourcesItem[]>, default: () => [] },
    revealClass: { type: String, default: '' }
  },
  slots: Object as SlotsType<{ code: { block: CodeBlockNode } }>,
  setup(props, { slots }) {
    return () =>
      renderList(
        props.list,
        { sources: props.sources, revealClass: props.revealClass, code: slots.code },
        false
      )
  }
})
