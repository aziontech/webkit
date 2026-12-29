import { type Component, defineComponent, h, type PropType, type VNodeChild } from 'vue'

import { useTranslate } from '../../../composables/use-translate'
import * as en from '../../../locales/en'
import type { SourcesItem } from '../sources/types'
import MathFormula from './math-formula'
import type { MarkdownInline as MarkdownInlineNode } from './parse-markdown'

const EXTERNAL = /^https?:/i

const CODE_CLASS =
  'rounded-(--shape-control) bg-(--bg-hover) box-decoration-clone px-1 py-px text-(--text-default) inset-ring inset-ring-(--border-default)'
const SHORT_CODE = 24
const EXTERNAL_ICON_CLASS =
  'az az-external-link ms-0.5 inline-block text-body-xs leading-none no-underline'
const LINK_CLASS = 'text-(--text-link) underline underline-offset-2 focus-ring'

type ContainerNode = Extract<MarkdownInlineNode, { children: MarkdownInlineNode[] }>
type LeafNode = Exclude<MarkdownInlineNode, ContainerNode>

interface RenderContext {
  revealClass: string
  sources: SourcesItem[]
  citation?: Component
  codeText: string
  newTab: string
}

function renderLink(href: string, children: VNodeChild[], newTab: string): VNodeChild {
  if (!EXTERNAL.test(href)) return h('a', { href, class: LINK_CLASS }, children)
  return h('a', { href, target: '_blank', rel: 'noopener noreferrer', class: LINK_CLASS }, [
    ...children,
    h('span', { class: 'whitespace-nowrap', 'aria-hidden': 'true' }, [
      '\u2060',
      h('i', { class: EXTERNAL_ICON_CLASS, 'aria-hidden': 'true' })
    ]),
    h('span', { class: 'sr-only' }, ` ${newTab}`)
  ])
}

function renderContainer(node: ContainerNode, context: RenderContext): VNodeChild {
  const children = renderNodes(node.children, context)
  switch (node.type) {
    case 'strong':
      return h('strong', { class: 'font-(--font-weight-semibold) text-(--text-default)' }, children)
    case 'em':
      return h('em', children)
    case 'link':
      return renderLink(node.href, children, context.newTab)
  }
}

const SPACE_RUN = /(\s+)/u

function revealWords(value: string, revealClass: string): VNodeChild[] {
  return value
    .split(SPACE_RUN)
    .filter(Boolean)
    .map((part) => (part.trim() ? h('span', { class: revealClass }, part) : part))
}

function renderLeaf(
  node: LeafNode,
  { revealClass, sources, citation, codeText }: RenderContext
): VNodeChild {
  switch (node.type) {
    case 'text':
      return revealClass ? revealWords(node.value, revealClass) : node.value
    case 'break':
      return h('br')
    case 'math':
      return h(MathFormula, {
        tex: node.value,
        display: node.display,
        class: node.display ? 'my-(--spacing-md)' : undefined
      })
    case 'code':
      return h(
        'code',
        {
          dir: 'ltr',
          class: `${CODE_CLASS} ${codeText}${node.value.length <= SHORT_CODE ? ' whitespace-nowrap' : ''}`
        },
        node.value
      )
    case 'citation':
      return citation
        ? h(citation, { indexes: node.indexes, sources })
        : `[${node.indexes.join('][')}]`
  }
}

const CLOSING = /^\s+(?=[.,;:!?)\]])/
const WORD_START = /^[\p{L}\p{N}]/u
const OPEN_END = /[\s([{"'“‘]$/
const TRAILING_SPACE = /\s+$/u
const NO_BREAK_SPACE = '\u00A0'

function citationSpacing(nodes: MarkdownInlineNode[]): MarkdownInlineNode[] {
  if (!nodes.some((node) => node.type === 'citation')) return nodes
  const out: MarkdownInlineNode[] = []
  nodes.forEach((node, index) => {
    const before = nodes[index - 1]
    const after = nodes[index + 1]
    if (node.type === 'citation') {
      if (before?.type === 'citation') out.push({ type: 'text', value: NO_BREAK_SPACE })
      out.push(node)
      return
    }
    if (node.type !== 'text') {
      out.push(node)
      return
    }
    let value = node.value
    if (before?.type === 'citation') {
      value = value.replace(CLOSING, '')
      if (WORD_START.test(value)) value = ` ${value}`
    }
    if (after?.type === 'citation') {
      const trimmed = value.replace(TRAILING_SPACE, '')
      if (trimmed !== value || !OPEN_END.test(value)) value = `${trimmed}${NO_BREAK_SPACE}`
    }
    out.push({ type: 'text', value })
  })
  return out
}

function renderNodes(nodes: MarkdownInlineNode[], context: RenderContext): VNodeChild[] {
  return citationSpacing(nodes).map((node) =>
    'children' in node ? renderContainer(node, context) : renderLeaf(node, context)
  )
}

export function createMarkdownInline(citation?: Component, codeText = 'text-label-code-sm') {
  return defineComponent({
    name: 'MarkdownInline',
    props: {
      nodes: { type: Array as PropType<MarkdownInlineNode[]>, required: true },
      sources: { type: Array as PropType<SourcesItem[]>, default: () => [] },
      revealClass: { type: String, default: '' }
    },
    setup(props) {
      const { t } = useTranslate({ common: en.common })
      return () =>
        renderNodes(props.nodes, {
          revealClass: props.revealClass,
          sources: props.sources,
          citation,
          codeText,
          newTab: t('common.newTab')
        })
    }
  })
}

export default createMarkdownInline()
