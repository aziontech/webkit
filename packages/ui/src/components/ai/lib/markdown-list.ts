import { defineComponent, h, type PropType, type VNode } from 'vue'

import type { SourcesItem } from '../sources/types'
import MarkdownInline from './markdown-inline-cited'
import type { MarkdownList as MarkdownListNode } from './parse-markdown'

function renderList(
  list: MarkdownListNode,
  sources: SourcesItem[],
  nested: boolean,
  revealClass: string
): VNode {
  return h(
    list.ordered ? 'ol' : 'ul',
    {
      start: list.ordered && list.start !== 1 ? list.start : undefined,
      'data-ordered': list.ordered || undefined,
      'data-nested': nested || undefined
    },
    list.items.map((item, index) =>
      h('li', { key: index }, [
        h(MarkdownInline, { nodes: item.children, sources, revealClass }),
        item.list ? renderList(item.list, sources, true, revealClass) : null
      ])
    )
  )
}

export default defineComponent({
  name: 'MarkdownList',
  props: {
    list: { type: Object as PropType<MarkdownListNode>, required: true },
    sources: { type: Array as PropType<SourcesItem[]>, default: () => [] },
    revealClass: { type: String, default: '' }
  },
  setup(props) {
    return () => renderList(props.list, props.sources, false, props.revealClass)
  }
})
