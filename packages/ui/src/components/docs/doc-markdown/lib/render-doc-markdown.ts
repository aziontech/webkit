import { type Component, h, toRaw, type VNodeChild } from 'vue'

import MathFormula from '../../../ai/lib/math-formula'
import { plainText } from '../../../ai/lib/parse-markdown'
import ItemList from '../../../content/item/item-list.vue'
import RegistrationFrame from '../../../layout/registration-frame/registration-frame.vue'
import Link from '../../../navigation/link/link.vue'
import type { DocCodeGroupSample } from '../../doc-code-group/doc-code-group.vue'
import DocHeading from '../../doc-heading/doc-heading.vue'
import { type DocMarkdownNode, parseDocHeading, parseDocInline } from '../parse-doc-markdown'
import { CALLOUT_VARIANTS, type DocMarkdownTags, FRAMED_CLASS } from './doc-markdown-tags'
import { EXTERNAL, inline, renderTokens, text } from './render-doc-inline'

export interface DocMarkdownRenderContext {
  testId: string
  newTab: string
  follow: (event: globalThis.MouseEvent, target: { href: string }) => void
  overrides: Record<string, Component>
  tags: DocMarkdownTags
}

type Ctx = DocMarkdownRenderContext
type ComponentNode = Extract<DocMarkdownNode, { type: 'component' }>
type ListNode = Extract<DocMarkdownNode, { type: 'list' }>
type CodeNode = Extract<DocMarkdownNode, { type: 'code' }>

const PART_CODE_CLASS =
  'rounded-(--shape-control) bg-(--bg-hover) px-(--spacing-2xs) text-label-code-sm text-(--text-default) inset-ring inset-ring-(--border-default) forced-colors:border'

function toSample(node: CodeNode): DocCodeGroupSample {
  const title = node.meta['title']
  const bare = Object.keys(node.meta).find(
    (key) => node.meta[key] === true && key !== 'lineNumbers'
  )
  return {
    label: (typeof title === 'string' && title) || bare || undefined,
    language: node.lang || undefined,
    fileName: typeof title === 'string' ? title : undefined,
    code: node.code
  }
}

function renderTabs(ctx: Ctx, node: ComponentNode, key: number): VNodeChild {
  const panels = node.children
    .filter((child): child is ComponentNode => child.type === 'component' && child.name === 'Tab')
    .map((child, position) => ({
      value: `tab-${position}`,
      title: text(child.props['title']) || `${position + 1}`,
      children: child.children
    }))
  return h(
    ctx.tags.TabsRoot,
    { key, 'data-doc-block': '', defaultValue: panels[0]?.value ?? '' },
    {
      default: () => [
        h(ctx.tags.TabsList, null, () =>
          panels.map((panel) =>
            h(ctx.tags.TabsTrigger, { key: panel.value, value: panel.value, label: panel.title })
          )
        ),
        ...panels.map((panel) =>
          h(ctx.tags.TabsContent, { key: panel.value, value: panel.value }, () =>
            renderNodes(ctx, panel.children, false)
          )
        )
      ]
    }
  )
}

function partInline(ctx: Ctx, source: string, inlineLinks = false): VNodeChild[] {
  return parseDocInline(source).map((token): VNodeChild => {
    if (token.type === 'code') return h('code', { class: PART_CODE_CLASS }, token.value)
    if (token.type !== 'link') return renderTokens(ctx, [token])
    return h(Link, {
      label: plainText(token.children),
      href: token.href,
      size: 'small',
      inline: inlineLinks,
      target: EXTERNAL.test(token.href) ? '_blank' : undefined
    })
  })
}

function renderPartText(ctx: Ctx, source: string, key: number, partName: string): VNodeChild {
  const isFact = partName === 'KeyValueListItem'
  const tokens = isFact ? parseDocInline(source) : []
  const [token] = tokens
  if (tokens.length !== 1 || token?.type !== 'link')
    return h('span', { key }, partInline(ctx, source, isFact))
  const { href } = token
  return h(ctx.tags.TableCellLink, {
    key,
    label: plainText(token.children),
    href,
    onClick: EXTERNAL.test(href)
      ? undefined
      : (event: globalThis.MouseEvent) => ctx.follow(event, { href })
  })
}

function renderParts(ctx: Ctx, nodes: DocMarkdownNode[], partName = ''): VNodeChild[] {
  return nodes.flatMap((child, index) => {
    if (child.type === 'paragraph') return [renderPartText(ctx, child.text, index, partName)]
    if (child.type !== 'component') return []
    const part = ctx.tags.blocks[child.name]
    if (!part) return []
    const inner = renderParts(ctx, child.children, child.name)
    return [
      h(part, { key: index, ...child.props }, inner.length ? { default: () => inner } : undefined)
    ]
  })
}

function renderBuiltIn(ctx: Ctx, node: ComponentNode, key: number): VNodeChild | undefined {
  if (node.name === 'CodeGroup') {
    const samples = node.children
      .filter((child): child is CodeNode => child.type === 'code')
      .map(toSample)
    return h(ctx.tags.DocCodeGroup, { key, samples })
  }
  if (node.name === 'Tabs') return renderTabs(ctx, node, key)
  if (node.name !== 'ItemGroup') return undefined
  return h(
    RegistrationFrame,
    { key, 'data-doc-block': '', 'data-doc-chrome': '', class: 'w-full bg-(--bg-surface)' },
    { default: () => h(ItemList, null, { default: () => renderNodes(ctx, node.children, false) }) }
  )
}

function blockValues(node: ComponentNode, own: boolean): Record<string, unknown> {
  const variant = own ? CALLOUT_VARIANTS[node.name] : undefined
  const values: Record<string, unknown> = variant ? { variant, ...node.props } : { ...node.props }
  if (own && node.name === 'CardGroup' && 'cols' in values) {
    values['columns'] ??= values['cols']
    delete values['cols']
  }
  return values
}

function renderChrome(
  ctx: Ctx,
  node: ComponentNode,
  component: Component,
  values: Record<string, unknown>,
  key: number
): VNodeChild {
  const parts = renderParts(ctx, node.children)
  const slots: Record<string, () => VNodeChild> = parts.length ? { default: () => parts } : {}
  if (node.name === 'Carousel') {
    slots['controls'] = () => [
      h(ctx.tags.content.CarouselPrevious),
      h(ctx.tags.content.CarouselNext)
    ]
  }
  const frame = FRAMED_CLASS[node.name]
  if (frame) {
    return h('div', { key, 'data-doc-block': '', 'data-doc-chrome': '', class: frame }, [
      h(component, values, slots)
    ])
  }
  return h(
    component,
    { key, 'data-doc-block': '', 'data-doc-chrome': '', ...values },
    Object.keys(slots).length ? slots : undefined
  )
}

function renderChildren(
  ctx: Ctx,
  node: ComponentNode,
  component: Component,
  own: boolean
): VNodeChild[] {
  return own && ctx.tags.inlineBody.has(component)
    ? renderBody(ctx, node.children, ctx.tags.paragraphBody.has(component))
    : renderNodes(ctx, node.children, false)
}

function renderComponent(ctx: Ctx, node: ComponentNode, key: number): VNodeChild {
  const override = toRaw(ctx.overrides)[node.name]
  const builtIn = override ? undefined : renderBuiltIn(ctx, node, key)
  if (builtIn !== undefined) return builtIn
  const component = override ?? ctx.tags.blocks[node.name]
  if (!component) return null
  const values = blockValues(node, !override)
  const slots: Record<string, () => VNodeChild> = {}
  if (!override && node.name === 'Frame' && typeof values['caption'] === 'string') {
    const caption = values['caption']
    delete values['caption']
    slots['caption'] = () => inline(ctx, caption)
  }
  if (!override && ctx.tags.chrome.has(component))
    return renderChrome(ctx, node, component, values, key)
  const children = renderChildren(ctx, node, component, !override)
  if (children.length) slots['default'] = () => children
  return h(component, { key, ...values }, slots)
}

function renderBody(ctx: Ctx, nodes: DocMarkdownNode[], inParagraph: boolean): VNodeChild[] {
  return nodes.flatMap((child, index) => {
    const rendered =
      inParagraph && child.type === 'list'
        ? renderInlineList(ctx, child, index)
        : renderNode(ctx, child, index, true)
    return index ? [' ', rendered] : [rendered]
  })
}

function renderInlineList(ctx: Ctx, node: ListNode, key: number): VNodeChild {
  const first = node.start ?? 1
  return h(
    'span',
    { key, class: 'block pt-(--spacing-xs) first:pt-0' },
    node.items.flatMap((item, index) => {
      const line = h('span', { key: index, class: 'block' }, [
        node.ordered ? `${first + index}. ` : '- ',
        ...inline(ctx, item.text),
        ...(item.children.length
          ? [
              ' ',
              h('span', { class: 'block ps-(--spacing-md)' }, renderBody(ctx, item.children, true))
            ]
          : [])
      ])
      return index ? [' ', line] : [line]
    })
  )
}

function renderList(ctx: Ctx, node: ListNode, key: number) {
  return h(
    node.ordered ? 'ol' : 'ul',
    { key, start: node.start },
    node.items.map((item, index) =>
      h('li', { key: index }, [
        ...inline(ctx, item.text),
        ...renderNodes(ctx, item.children, false)
      ])
    )
  )
}

function renderNode(ctx: Ctx, node: DocMarkdownNode, key: number, inBody: boolean): VNodeChild {
  const { TableRoot, TableHeader, TableBody, TableRow, TableHeadCell, TableCell } = ctx.tags
  switch (node.type) {
    case 'heading':
      return h(
        DocHeading,
        { key, level: node.depth, anchor: node.id },
        { default: () => renderTokens(ctx, parseDocHeading(node.text)) }
      )
    case 'paragraph':
      return inBody
        ? h('span', { key, class: 'block pt-(--spacing-xs) first:pt-0' }, inline(ctx, node.text))
        : h('p', { key }, inline(ctx, node.text))
    case 'list':
      return renderList(ctx, node, key)
    case 'code':
      return h(ctx.tags.DocCodeGroup, {
        key,
        samples: [toSample(node)],
        showLineNumbers: node.meta['lineNumbers'] === true
      })
    case 'table':
      return h(
        TableRoot,
        { key, 'data-doc-block': '', 'data-doc-chrome': '', bordered: true, wrapLines: true },
        () => [
          h(TableHeader, null, () =>
            h(TableRow, null, () =>
              node.head.map((cell, index) =>
                h(TableHeadCell, { key: index, align: node.align[index] }, () =>
                  partInline(ctx, cell)
                )
              )
            )
          ),
          h(TableBody, null, () =>
            node.rows.map((row, rowIndex) =>
              h(TableRow, { key: rowIndex }, () =>
                row.map((cell, index) =>
                  h(TableCell, { key: index, align: node.align[index] }, () =>
                    /\d/.test(cell) && parseDocInline(cell).every((token) => token.type === 'text')
                      ? h('bdi', partInline(ctx, cell))
                      : partInline(ctx, cell)
                  )
                )
              )
            )
          )
        ]
      )
    case 'blockquote':
      return h('blockquote', { key }, renderNodes(ctx, node.children, false))
    case 'divider':
      return h('hr', { key })
    case 'math':
      return h(MathFormula, { key, tex: node.tex, display: true, class: 'mt-(--spacing-md)' })
    case 'component':
      return renderComponent(ctx, node, key)
  }
}

export function renderNodes(ctx: Ctx, nodes: DocMarkdownNode[], inBody: boolean): VNodeChild[] {
  return nodes.map((node, index) => renderNode(ctx, node, index, inBody))
}
