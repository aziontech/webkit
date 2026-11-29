import {
  Comment,
  computed,
  defineComponent,
  Fragment,
  type FunctionalComponent,
  h,
  isVNode,
  onBeforeUpdate,
  type PropType,
  shallowRef,
  type VNode,
  type VNodeArrayChildren
} from 'vue'

import { useLazyChunks } from '../use-lazy-chunks'

function flatten(children: VNodeArrayChildren, out: VNode[] = []): VNode[] {
  for (const child of children) {
    if (Array.isArray(child)) flatten(child, out)
    else if (isVNode(child) && child.type !== Comment) {
      if (child.type === Fragment && Array.isArray(child.children)) {
        flatten(child.children as VNodeArrayChildren, out)
      } else out.push(child)
    }
  }
  return out
}

const LazyChunk: FunctionalComponent<{ nodes: VNode[] }> = (props) => props.nodes
LazyChunk.props = ['nodes']

export default defineComponent({
  name: 'LazyNodes',
  props: {
    rowHeight: { type: Number, required: true },
    threshold: { type: Number, default: 300 },
    chunkSize: { type: Number, default: 100 },
    rootMargin: { type: String, default: undefined },
    tag: { type: String, default: 'div' },
    revealed: { type: Function as PropType<(node: VNode) => boolean>, default: undefined }
  },
  setup(props, { slots, expose }) {
    const { split, observe, reveal, revealAll } = useLazyChunks({
      rowHeight: props.rowHeight,
      threshold: props.threshold,
      chunkSize: props.chunkSize,
      rootMargin: props.rootMargin
    })
    const slot = shallowRef(slots['default'])
    onBeforeUpdate(() => {
      if (slots['default'] !== slot.value) slot.value = slots['default']
    })
    const nodes = computed(() => flatten(slot.value?.() ?? []))
    const chunkNodes = computed(() => {
      const all = nodes.value
      if (all.length <= props.threshold) return [all]
      const out: VNode[][] = []
      for (let start = 0; start < all.length; start += props.chunkSize) {
        out.push(all.slice(start, start + props.chunkSize))
      }
      return out
    })
    let chunked = false
    let gapped = false
    expose({ revealAll, hasHidden: () => chunked, hasGap: () => gapped })
    let revealed = props.revealed
    return () => {
      const test = revealed
      revealed = undefined
      const first = test ? chunkNodes.value.findIndex((chunk) => chunk.some(test)) : -1
      if (first > 0) reveal([first - 1, first, first + 1])
      const chunks = split(nodes.value)
      chunked = chunks.some((chunk) => !chunk.mounted)
      gapped = chunks.some(
        (chunk, index) => chunk.mounted && index > 0 && !chunks[index - 1].mounted
      )
      return chunks.map((chunk) =>
        chunk.mounted
          ? h(LazyChunk, {
              key: `lazy-chunk-${chunk.index}`,
              nodes: chunkNodes.value[chunk.index]
            })
          : h(props.tag, {
              key: `lazy-placeholder-${chunk.index}`,
              ref: (el: unknown) => observe(el, chunk.index),
              'data-chunk': chunk.index,
              'aria-hidden': 'true',
              style: { height: `${chunk.estimatedHeight}px`, flexShrink: 0 }
            })
      )
    }
  }
})
