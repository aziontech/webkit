import {
  cloneVNode,
  Comment,
  defineComponent,
  Fragment,
  h,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  type PropType,
  ref,
  Text,
  type VNode,
  type VNodeArrayChildren
} from 'vue'

import { triggerControl } from '../../../utils/trigger-control'

export type TriggerAria = Record<string, string | undefined>

function flatten(nodes: VNodeArrayChildren, out: VNode[] = []): VNode[] {
  for (const node of nodes) {
    if (Array.isArray(node)) flatten(node, out)
    else if (node && typeof node === 'object')
      if ((node as VNode).type === Fragment)
        flatten(((node as VNode).children ?? []) as VNodeArrayChildren, out)
      else out.push(node as VNode)
  }
  return out
}

type Slot = (...args: unknown[]) => VNodeArrayChildren

const nameOf = ({ type }: VNode): string => (type as { name?: string }).name ?? ''

function isControl(vnode: VNode): boolean {
  const { type, props } = vnode
  if (typeof type !== 'string') return /^((Icon)?Button|AppHeaderAccount)$/.test(nameOf(vnode))
  const p = props ?? {}
  return (
    /^(button|input|select|textarea)$/.test(type) ||
    (type === 'a' && p['href'] != null) ||
    p['role'] === 'button' ||
    Number(p['tabindex'] ?? -1) >= 0
  )
}

function isInert(nodes: VNodeArrayChildren): boolean {
  return flatten(nodes).every(
    (vnode) =>
      vnode.type === Comment ||
      vnode.type === Text ||
      (typeof vnode.type === 'string' &&
        !isControl(vnode) &&
        (!Array.isArray(vnode.children) || isInert(vnode.children))) ||
      (/^(Avatar|Badge|Tag|SeverityTag)$/.test(nameOf(vnode)) && !vnode.children)
  )
}

const isMenuItem = (vnode: VNode): boolean =>
  nameOf(vnode) === 'DropdownMenuItem' && !vnode.props?.['href']

function openFromItem(
  nodes: VNode[],
  aria: TriggerAria,
  onClick: (event: globalThis.Event) => void
): VNode[] {
  return nodes.map((vnode) =>
    isMenuItem(vnode)
      ? cloneVNode(vnode, {
          'aria-haspopup': aria['aria-haspopup'] as 'dialog' | undefined,
          onClick
        })
      : vnode
  )
}

const NON_TEXT_INPUTS = [
  'button',
  'submit',
  'reset',
  'checkbox',
  'radio',
  'file',
  'image',
  'color',
  'range'
]

const POPUP_ARIA = ['aria-expanded', 'aria-haspopup', 'aria-controls']

const HOST_CLASS = 'relative rounded-(--shape-button) has-[>[data-variant=circle]]:rounded-full'

const TOUCH_TARGET_CLASS = 'absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block'

function isTextEntry(el: globalThis.HTMLElement): boolean {
  if (el.hasAttribute('role')) return false
  if (el instanceof globalThis.HTMLTextAreaElement) return true
  return el instanceof globalThis.HTMLInputElement && !NON_TEXT_INPUTS.includes(el.type)
}

function controlAria(first: VNode, own: TriggerAria): TriggerAria {
  own['id'] = first.props?.['id'] ?? own['id']
  const p = first.props ?? {}
  if (
    !p['role'] &&
    (first.type === 'textarea' ||
      (first.type === 'input' && !NON_TEXT_INPUTS.includes(String(p['type'] ?? 'text'))))
  ) {
    for (const name of POPUP_ARIA) delete own[name]
  }
  return own
}

function applyAttrs(el: globalThis.HTMLElement, attrs: TriggerAria): void {
  if (isTextEntry(el)) {
    for (const name of POPUP_ARIA) delete attrs[name]
  }
  for (const [name, value] of Object.entries(attrs))
    if (value !== undefined) el.setAttribute(name, value)
    else if (name !== 'id') el.removeAttribute(name)
}

function merge(nodes: VNode[], aria: () => TriggerAria): boolean {
  const index = nodes.findIndex(
    (vnode) => vnode.type !== Comment && !(vnode.type === Text && !String(vnode.children).trim())
  )
  const first = nodes[index]
  if (!first) return false
  if (isControl(first)) {
    nodes[index] = cloneVNode(first, controlAria(first, aria()), true)
    return true
  }
  const inner = (first.children as Record<string, Slot> | null)?.['default']
  if (nameOf(first) !== 'Tooltip' || typeof inner !== 'function') return false
  nodes[index] = cloneVNode(first, null, true)
  nodes[index].children = {
    default: (...args: unknown[]) => {
      const out = flatten([inner(...args)])
      merge(out, aria)
      return out
    }
  }
  return true
}

export const TriggerHost = defineComponent({
  name: 'TriggerHost',
  props: {
    aria: { type: Object as PropType<TriggerAria>, required: true },
    controlId: { type: String, default: undefined },
    disabled: Boolean,
    asButton: Boolean
  },
  emits: ['control', 'click', 'keydown'],
  setup(props, { slots, emit }) {
    const hostEl = ref<globalThis.HTMLElement | null>(null)
    let control: globalThis.HTMLElement | null = null
    let ownsId = false
    let ofMenu = false

    const hostAttrs = (): TriggerAria => ({
      ...props.aria,
      id: props.controlId,
      ...(props.asButton && { role: 'button', tabindex: props.disabled ? '-1' : '0' })
    })

    const release = (el: globalThis.HTMLElement) => {
      for (const name of [...Object.keys(props.aria), 'role', 'tabindex'])
        if (name in props.aria || el === hostEl.value) el.removeAttribute(name)
      if (ownsId) el.removeAttribute('id')
    }

    const sync = () => {
      const host = hostEl.value
      if (!host) return
      const next = triggerControl(host)
      if (next === host && ofMenu) return emit('control', null)
      if (control !== next) {
        if (control) release(control)
        ownsId = !!props.controlId && (!next.id || next.id === props.controlId)
        control = next
      }
      const attrs = next === host ? hostAttrs() : { ...props.aria, id: undefined }
      if (ownsId) attrs['id'] = props.controlId
      applyAttrs(next, attrs)
      emit('control', next)
    }

    const relay = (event: globalThis.Event) => emit(event.type as 'click' | 'keydown', event)
    const onItem = (event: globalThis.Event) => emit('click', event)
    const listen = (on?: boolean) => {
      for (const type of ['click', 'keydown'])
        if (on) hostEl.value?.addEventListener(type, relay)
        else hostEl.value?.removeEventListener(type, relay)
    }

    onMounted(() => {
      listen(true)
      sync()
    })
    onUpdated(sync)
    onBeforeUnmount(() => {
      listen()
      if (control) release(control)
      emit('control', null)
    })

    return () => {
      const nodes = flatten(slots['default']?.() ?? [])
      ofMenu = props.asButton && nodes.some(isMenuItem)
      if (ofMenu) return h('span', { ref: hostEl }, openFromItem(nodes, props.aria, onItem))
      if (merge(nodes, () => ({ ...props.aria, id: props.controlId })))
        return h('span', { ref: hostEl }, nodes)
      if (!isInert(nodes)) return h('span', { ref: hostEl }, nodes)
      return h('span', { ref: hostEl, class: HOST_CLASS, ...hostAttrs() }, [
        ...nodes,
        h('span', { 'aria-hidden': 'true', 'data-slot': 'touch-target', class: TOUCH_TARGET_CLASS })
      ])
    }
  }
})
