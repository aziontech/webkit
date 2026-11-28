import type { VNode, VNodeArrayChildren } from 'vue'
import { Comment, createTextVNode, Fragment, Text } from 'vue'

export function hasRenderedContent(nodes: VNodeArrayChildren): boolean {
  return nodes.some((node) => {
    if (Array.isArray(node)) return hasRenderedContent(node)
    if (typeof node === 'string' || typeof node === 'number') return String(node).trim() !== ''
    if (typeof node !== 'object' || node === null) return false
    const vnode = node as VNode
    if (vnode.type === Comment) return false
    if (vnode.type === Text) return String(vnode.children ?? '').trim() !== ''
    if (vnode.type === Fragment)
      return hasRenderedContent((vnode.children ?? []) as VNodeArrayChildren)
    return true
  })
}

export function renderedNodes(nodes: VNodeArrayChildren): VNode[] {
  return nodes.flatMap((node): VNode[] => {
    if (Array.isArray(node)) return renderedNodes(node)
    if (typeof node === 'string' || typeof node === 'number')
      return String(node).trim() === '' ? [] : [createTextVNode(String(node))]
    if (typeof node !== 'object' || node === null) return []
    const vnode = node as VNode
    if (vnode.type === Fragment) return renderedNodes((vnode.children ?? []) as VNodeArrayChildren)
    return hasRenderedContent([vnode]) ? [vnode] : []
  })
}

export function countRenderedNodes(nodes: VNodeArrayChildren): number {
  return renderedNodes(nodes).length
}
