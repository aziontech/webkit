import {
  type ComponentPublicInstance,
  type MaybeRefOrGetter,
  nextTick,
  type Ref,
  toValue,
  watch
} from 'vue'

type ElementRef = Readonly<Ref<globalThis.HTMLElement | null>>
type ComponentRef = Readonly<Ref<ComponentPublicInstance | null>>

export interface UseSidebarFocusOptions {
  collapsed: Readonly<Ref<boolean>>
  resizing: Readonly<Ref<boolean>>
  enabled: MaybeRefOrGetter<boolean>
  railEl: ElementRef
  handleEl: ElementRef
  expandHandleEl: ElementRef
  collapseEl: ComponentRef
  expandEl: ComponentRef
}

const rootOf = (component: ComponentPublicInstance | null): globalThis.HTMLElement | null => {
  const root: unknown = component?.$el
  return root instanceof globalThis.HTMLElement ? root : null
}

export function useSidebarFocus(options: UseSidebarFocusOptions): void {
  const { collapsed, resizing, railEl, handleEl, expandHandleEl, collapseEl, expandEl } = options

  const controls = (closed: boolean) =>
    closed
      ? { handle: expandHandleEl.value, button: rootOf(expandEl.value) }
      : { handle: handleEl.value, button: rootOf(collapseEl.value) }

  const losesFocus = (active: Element, closed: boolean) => {
    const { handle, button } = controls(!closed)
    if (active === handle || active === button) return active.matches(':focus-visible')
    return closed && Boolean(railEl.value?.contains(active))
  }

  const focusCounterpart = (active: Element, closed: boolean, fromHandle: boolean) => {
    const current = globalThis.document.activeElement
    if (current && current !== active && current !== globalThis.document.body) return
    const { handle, button } = controls(closed)
    const target = fromHandle ? (handle ?? button) : (button ?? handle)
    target?.focus({ preventScroll: true })
  }

  watch(collapsed, (closed) => {
    const active = globalThis.document.activeElement
    if (!active || resizing.value || !toValue(options.enabled)) return
    if (!losesFocus(active, closed)) return
    const fromHandle = active === controls(!closed).handle
    void nextTick(() => focusCounterpart(active, closed, fromHandle))
  })
}
