import { Comment, Fragment, isVNode, type VNode, type VNodeArrayChildren } from 'vue'

export function flattenNodes(children: VNodeArrayChildren, out: VNode[] = []): VNode[] {
  for (const child of children) {
    if (Array.isArray(child)) flattenNodes(child, out)
    else if (isVNode(child) && child.type !== Comment) {
      if (child.type === Fragment && Array.isArray(child.children)) {
        flattenNodes(child.children as VNodeArrayChildren, out)
      } else out.push(child)
    }
  }
  return out
}

export function findSlotItems(
  nodes: unknown,
  isSelected: (value: unknown) => boolean,
  item: unknown,
  group: unknown
): VNode[] {
  const found: VNode[] = []
  const walk = (list: unknown): void => {
    if (!Array.isArray(list)) return
    for (const node of flattenNodes(list)) {
      const { type, children } = node
      if (type === item) {
        if (isSelected(node.props?.['value'])) found.push(node)
      } else if (type === group) {
        walk(Array.isArray(children) ? children : Object(children).default?.())
      } else if (typeof type !== 'symbol') found.push(node)
    }
  }
  walk(nodes)
  return found
}
