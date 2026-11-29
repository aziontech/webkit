import { nextTick, type Ref } from 'vue'

import type { ListboxFocusIntent } from '../use-listbox-content'

export interface ListboxLazy {
  revealAll: () => void
  hasHidden: () => boolean
  /** Mounts only the chunks around the selected options; false when it found none. */
  revealSelected?: () => boolean
}

const OPTION_SELECTOR = '[role="option"]:not([data-disabled])'

export const activeElement = (): globalThis.HTMLElement | null =>
  document.activeElement instanceof HTMLElement ? document.activeElement : null

export const enabledOptions = (root: globalThis.HTMLElement | null): globalThis.HTMLElement[] =>
  Array.from(root?.querySelectorAll<globalThis.HTMLElement>(OPTION_SELECTOR) ?? []).filter(
    (option) => option.style.display !== 'none'
  )

export function stepIndex(key: string, currentIndex: number, length: number): number {
  if (key === 'ArrowDown') return currentIndex < length - 1 ? currentIndex + 1 : 0
  if (key === 'ArrowUp') return currentIndex > 0 ? currentIndex - 1 : length - 1
  if (key === 'Home') return 0
  if (key === 'End') return length - 1
  return currentIndex
}

export function createTypeahead(
  root: Ref<globalThis.HTMLElement | null>,
  lazy: Readonly<Ref<ListboxLazy | null>>,
  textFieldSelector: string
): (key: string) => boolean {
  let typed = ''
  let typedAt = 0
  return (key) => {
    const el = root.value
    if (!el) return false
    if (el.contains(document.activeElement) && document.activeElement?.matches(textFieldSelector))
      return false
    lazy.value?.revealAll()
    const now = Date.now()
    typed = now - typedAt > 500 ? key : typed + key
    typedAt = now
    const list = enabledOptions(el)
    const lowered = typed.toLocaleLowerCase()
    const query = [...lowered].every((char) => char === lowered[0]) ? lowered[0] : lowered
    const active = activeElement()
    const index = active ? list.indexOf(active) : -1
    const start = index === -1 ? 0 : index + (query.length === 1 ? 1 : 0)
    const ordered = [...list.slice(start), ...list.slice(0, start)]
    const match = ordered.find((option) =>
      (option.textContent ?? '').trim().toLocaleLowerCase().startsWith(query)
    )
    match?.focus()
    return Boolean(match)
  }
}

async function focusEdge(
  intent: 'first' | 'last',
  lazy: ListboxLazy | null,
  moveFocus: (key: string) => void
): Promise<void> {
  if (intent === 'last' && lazy?.hasHidden()) {
    lazy.revealAll()
    await nextTick()
  }
  moveFocus(intent === 'first' ? 'Home' : 'End')
}

export const isTypeaheadKey = (event: globalThis.KeyboardEvent): boolean =>
  event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey

export function outsidePress(
  root: Ref<globalThis.HTMLElement | null>,
  triggerEl: Ref<globalThis.HTMLElement | null>,
  isOpen: () => boolean,
  setOpen: (value: boolean) => void
): (event: globalThis.PointerEvent) => void {
  return (event) => {
    const el = root.value
    const target = event.target as globalThis.Node | null
    if (!isOpen() || !el || !target || el.contains(target)) return
    if (!triggerEl.value?.contains(target)) setOpen(false)
  }
}

export async function focusOnOpen(
  el: globalThis.HTMLElement | null,
  pendingFocus: Ref<ListboxFocusIntent>,
  keepFocus: boolean | undefined,
  lazy: ListboxLazy | null,
  moveFocus: (key: string) => void,
  typeahead: (key: string) => boolean,
  filled = false
): Promise<void> {
  if (!el) return
  const intent = pendingFocus.value
  pendingFocus.value = ''
  if (keepFocus && intent !== 'first' && intent !== 'last') return
  const search = el.querySelector<globalThis.HTMLElement>(
    'input:not([type="checkbox"]):not([type="radio"]):not([disabled])'
  )
  if (search) {
    search.focus()
    return
  }
  if (intent === 'first' || intent === 'last') return focusEdge(intent, lazy, moveFocus)
  if (intent.startsWith('type:') && typeahead(intent.slice(5))) return
  await focusSelected(el, lazy, filled)
}

async function focusSelected(
  el: globalThis.HTMLElement,
  lazy: ListboxLazy | null,
  filled: boolean
): Promise<void> {
  const selected = () =>
    el.querySelector<globalThis.HTMLElement>(
      `[role="option"][aria-selected="true"]:not([data-disabled])`
    )
  if (filled && !selected() && lazy?.hasHidden()) {
    if (lazy.revealSelected?.()) await nextTick()
    if (!selected()) {
      lazy.revealAll()
      await nextTick()
    }
  }
  const target = selected() ?? el.querySelector<globalThis.HTMLElement>(OPTION_SELECTOR)
  target?.focus()
}

export function wrapsPastMounted(key: string, root: globalThis.HTMLElement | null): boolean {
  if (key === 'Home') return false
  if (key === 'End') return true
  const list = enabledOptions(root)
  const active = activeElement()
  const index = active ? list.indexOf(active) : -1
  if (key === 'ArrowDown')
    return index === list.length - 1 || gapBetween(root, active, list[index + 1])
  return index <= 0 || gapBetween(root, list[index - 1], active)
}

const FOLLOWING = 4

function gapBetween(
  root: globalThis.HTMLElement | null,
  first: globalThis.HTMLElement | null | undefined,
  last: globalThis.HTMLElement | null | undefined
): boolean {
  if (!root || !first || !last) return false
  return Array.from(root.querySelectorAll('[data-chunk][aria-hidden="true"]')).some(
    (placeholder) =>
      Boolean(first.compareDocumentPosition(placeholder) & FOLLOWING) &&
      Boolean(placeholder.compareDocumentPosition(last) & FOLLOWING)
  )
}
