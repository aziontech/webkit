import type { VNode, VNodeArrayChildren } from 'vue'
import { Comment, Fragment, Text } from 'vue'

export function hasContent(nodes: unknown): boolean {
  if (!Array.isArray(nodes)) return false
  return (nodes as VNodeArrayChildren).some((node) => {
    if (Array.isArray(node)) return hasContent(node)
    if (typeof node === 'string' || typeof node === 'number') return String(node).trim() !== ''
    if (typeof node !== 'object' || node === null) return false
    const vnode = node as VNode
    if (vnode.type === Comment) return false
    if (vnode.type === Text) return String(vnode.children ?? '').trim() !== ''
    if (vnode.type === Fragment) return hasContent((vnode.children ?? []) as VNodeArrayChildren)
    return true
  })
}
