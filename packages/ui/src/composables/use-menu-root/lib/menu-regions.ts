import { raisesKeyboard, takesTyping } from '../../../utils/on-screen-keyboard'
import { tabbableIn } from '../../../utils/tabbable'
import { type MenuFocusTarget, menuItems, reveal, scrollIntoList } from './menu-items'

const HIGHLIGHT = 'data-highlighted'

const lastListItem = new WeakMap<globalThis.HTMLElement, globalThis.HTMLElement>()

type TabResult = 'moved' | 'out' | null

function menuBody(panel: globalThis.HTMLElement): globalThis.HTMLElement | null {
  return panel.querySelector<globalThis.HTMLElement>(':scope > [role="menu"]')
}

function regionControls(panel: globalThis.HTMLElement | null): {
  before: globalThis.HTMLElement[]
  after: globalThis.HTMLElement[]
} {
  const body = panel ? menuBody(panel) : null
  if (!panel || !body) return { before: [], after: [] }
  const outside = tabbableIn(panel).filter((el) => !body.contains(el))
  const before = outside.filter((el) =>
    Boolean(body.compareDocumentPosition(el) & globalThis.Node.DOCUMENT_POSITION_PRECEDING)
  )
  return { before, after: outside.filter((el) => !before.includes(el)) }
}

export function isTextField(el: globalThis.Element | null): boolean {
  return Boolean(
    el?.matches?.(
      'textarea, input:not([type=checkbox], [type=radio], [type=button], [type=submit])'
    )
  )
}

export function inRegion(
  panel: globalThis.HTMLElement | null,
  el: globalThis.Element | null
): boolean {
  const body = panel ? menuBody(panel) : null
  return Boolean(panel && el && panel.contains(el) && !body?.contains(el))
}

export function focusOnOpen(panel: globalThis.HTMLElement | null, fallback: () => void): void {
  const header = regionControls(panel).before[0]
  if (header && !(raisesKeyboard() && takesTyping(header))) header.focus({ preventScroll: true })
  else fallback()
}

function highlighted(panel: globalThis.HTMLElement): globalThis.HTMLElement | null {
  return panel.querySelector<globalThis.HTMLElement>(`[${HIGHLIGHT}]`)
}

export function clearHighlight(panel: globalThis.HTMLElement | null): void {
  if (!panel) return
  panel.querySelectorAll(`[${HIGHLIGHT}]`).forEach((el) => el.removeAttribute(HIGHLIGHT))
  for (const field of tabbableIn(panel)) {
    if (inRegion(panel, field) && isTextField(field)) field.removeAttribute('aria-activedescendant')
  }
}

function highlight(
  panel: globalThis.HTMLElement,
  field: globalThis.HTMLElement,
  item: globalThis.HTMLElement
): void {
  clearHighlight(panel)
  item.setAttribute(HIGHLIGHT, '')
  scrollIntoList(item)
  if (item.id) field.setAttribute('aria-activedescendant', item.id)
}

export function moveHighlight(
  panel: globalThis.HTMLElement | null,
  field: globalThis.HTMLElement,
  target: MenuFocusTarget
): void {
  if (!panel) return
  const items = menuItems(panel)
  if (items.length === 0) return
  const current = highlighted(panel)
  const index = current ? items.indexOf(current) : -1
  let next: globalThis.HTMLElement
  if (target === 'first') next = items[0]
  else if (target === 'last') next = items[items.length - 1]
  else if (target === 'next') next = items[(index + 1) % items.length]
  else next = items[(index <= 0 ? items.length : index) - 1]
  highlight(panel, field, next)
}

export function activateHighlighted(
  panel: globalThis.HTMLElement | null,
  event: globalThis.KeyboardEvent
): void {
  const item = panel ? highlighted(panel) : null
  if (!item || !menuItems(panel).includes(item)) return
  event.preventDefault()
  if (item instanceof globalThis.HTMLAnchorElement) {
    item.click()
    return
  }
  item.dispatchEvent(
    new globalThis.KeyboardEvent('keydown', { key: 'Enter', bubbles: false, cancelable: true })
  )
}

function enterList(panel: globalThis.HTMLElement, from: globalThis.HTMLElement | null): boolean {
  const items = menuItems(panel)
  const mark = highlighted(panel) ?? lastListItem.get(panel) ?? null
  const item = mark && items.includes(mark) ? mark : items[0]
  clearHighlight(panel)
  if (!item) return false
  reveal(item)
  return item !== from
}

function focusedElement(): globalThis.HTMLElement | null {
  const active = globalThis.document?.activeElement
  return active instanceof globalThis.HTMLElement ? active : null
}

function enterStop(
  panel: globalThis.HTMLElement,
  stop: globalThis.HTMLElement | 'list',
  active: globalThis.HTMLElement | null
): boolean {
  if (stop === 'list') return enterList(panel, active)
  const item = active && menuItems(panel).includes(active) ? active : null
  if (item) lastListItem.set(panel, item)
  stop.focus({ preventScroll: true })
  if (item && isTextField(stop)) highlight(panel, stop, item)
  return true
}

export function regionTab(
  panel: globalThis.HTMLElement | null,
  event: globalThis.KeyboardEvent
): TabResult {
  const { before, after } = regionControls(panel)
  if (!panel || (before.length === 0 && after.length === 0)) return null
  const stops: (globalThis.HTMLElement | 'list')[] = [...before, 'list', ...after]
  const active = focusedElement()
  const start = active ? stops.indexOf(active) : -1
  const from = start >= 0 ? start : stops.indexOf('list')
  const step = event.shiftKey ? -1 : 1
  for (let index = from + step; index >= 0 && index < stops.length; index += step) {
    if (!enterStop(panel, stops[index], active)) continue
    event.preventDefault()
    return 'moved'
  }
  return 'out'
}
