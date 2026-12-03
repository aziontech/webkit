import { Comment, Fragment, Text, type VNode, type VNodeArrayChildren } from 'vue'

export function hasSlotContent(nodes: VNodeArrayChildren): boolean {
  return nodes.some((node) => {
    if (Array.isArray(node)) return hasSlotContent(node)
    if (typeof node === 'string' || typeof node === 'number') return String(node).trim() !== ''
    if (typeof node !== 'object' || node === null) return false
    const vnode = node as VNode
    if (vnode.type === Comment) return false
    if (vnode.type === Text) return String(vnode.children ?? '').trim() !== ''
    if (vnode.type === Fragment) return hasSlotContent((vnode.children ?? []) as VNodeArrayChildren)
    return true
  })
}
