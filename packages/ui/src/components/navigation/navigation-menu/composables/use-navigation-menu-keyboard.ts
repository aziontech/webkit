import { type ComputedRef, nextTick, onScopeDispose, type Ref } from 'vue'

import { isTypingTarget } from '../../../../composables/use-shortcuts/lib/typing-target'
import {
  createChangeEventDetails,
  type NavigationMenuChangeEventDetails
} from '../lib/change-event-details'

export interface NavigationMenuTriggerEntry {
  value: string | number
  el: HTMLElement
}

export interface NavigationMenuBarEntry {
  value: string | number | null
  el: HTMLElement
}

export interface NavigationMenuKeyboardRoot {
  value: ComputedRef<string | number | null>
  orientation: ComputedRef<'horizontal' | 'vertical'>
  isRtl: () => boolean
  triggers: Readonly<Ref<readonly NavigationMenuTriggerEntry[]>>
  entries: Readonly<Ref<readonly NavigationMenuBarEntry[]>>
  popupEl: Readonly<Ref<HTMLElement | null>>
  activeTriggerEl: Readonly<Ref<HTMLElement | null>>
  setValue: (next: string | number | null, details: NavigationMenuChangeEventDetails) => void
}

export interface UseNavigationMenuKeyboardReturn {
  onTriggerKeydown: (event: KeyboardEvent) => void
  onLinkKeydown: (event: KeyboardEvent) => void
  onPopupKeydown: (event: KeyboardEvent) => void
}

const PANEL_FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function panelFocusables(panel: HTMLElement | null): HTMLElement[] {
  if (!panel) return []
  return Array.from(panel.querySelectorAll<HTMLElement>(PANEL_FOCUSABLE))
}

type Scope = { alive: boolean }

/** An arrow, `Home` or `End` pressed with `Alt`, `Ctrl` or `Meta` belongs to the browser (`Alt+ArrowLeft` is Back). */
const isModified = (event: KeyboardEvent) => event.altKey || event.ctrlKey || event.metaKey

const PANEL_MOVE_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End'])

async function focusPanel(popupEl: Readonly<Ref<HTMLElement | null>>, scope: Scope) {
  for (let attempt = 0; attempt < 5 && scope.alive; attempt += 1) {
    await nextTick()
    const items = panelFocusables(popupEl.value)
    if (items.length) {
      items[0].focus()
      return
    }
    await new Promise((resolve) => globalThis.requestAnimationFrame(() => resolve(null)))
  }
}

function movePanelFocus(event: KeyboardEvent, items: HTMLElement[], index: number): boolean {
  if (
    PANEL_MOVE_KEYS.has(event.key) &&
    (isModified(event) || isTypingTarget(event.target as Element))
  )
    return true
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    if (!items.length) return true
    event.preventDefault()
    const step = event.key === 'ArrowDown' ? 1 : -1
    items[(index + step + items.length) % items.length].focus()
    return true
  }
  if (event.key === 'Home' || event.key === 'End') {
    if (!items.length) return true
    event.preventDefault()
    items[event.key === 'Home' ? 0 : items.length - 1].focus()
    return true
  }
  return false
}

function onPopupKeydown(
  { activeTriggerEl, popupEl, setValue }: NavigationMenuKeyboardRoot,
  event: KeyboardEvent
) {
  const trigger = activeTriggerEl.value
  const items = panelFocusables(popupEl.value)
  const index = items.indexOf(document.activeElement as HTMLElement)
  if (event.key === 'Escape') {
    event.preventDefault()
    setValue(null, createChangeEventDetails('escape-key', event, trigger ?? undefined))
    trigger?.focus()
    return
  }
  if (movePanelFocus(event, items, index) || event.key !== 'Tab' || !trigger) return
  if (event.shiftKey && index <= 0) {
    event.preventDefault()
    trigger.focus()
    return
  }
  if (!event.shiftKey && index === items.length - 1) {
    setValue(null, createChangeEventDetails('focus-out', event, trigger))
    trigger.focus()
  }
}

function panelEnterKey({ orientation, isRtl }: NavigationMenuKeyboardRoot): string {
  if (orientation.value === 'horizontal') return 'ArrowDown'
  return isRtl() ? 'ArrowLeft' : 'ArrowRight'
}

/** `Tab` enters an open panel that has something to focus; the enter arrow enters any panel. */
function wantsPanel(
  root: NavigationMenuKeyboardRoot,
  event: KeyboardEvent,
  ownValue: string | number | undefined,
  tabIn: boolean
): boolean {
  if (tabIn) return panelFocusables(root.popupEl.value).length > 0
  return event.key === panelEnterKey(root) && ownValue != null
}

function enterPanel(
  root: NavigationMenuKeyboardRoot,
  event: KeyboardEvent,
  ownTrigger: HTMLElement,
  ownValue: string | number | undefined,
  scope: Scope
): boolean {
  const { value, popupEl, setValue } = root
  const ownOpen = ownValue != null && value.value === ownValue
  const tabIn = event.key === 'Tab' && !event.shiftKey && ownOpen
  if (!wantsPanel(root, event, ownValue, tabIn)) return false
  if (!tabIn && isModified(event)) return true
  event.preventDefault()
  if (!tabIn && !ownOpen && ownValue != null)
    setValue(ownValue, createChangeEventDetails('trigger-press', event, ownTrigger))
  void focusPanel(popupEl, scope)
  return true
}

function barSequence({ entries }: NavigationMenuKeyboardRoot): NavigationMenuBarEntry[] {
  return entries.value.filter(({ el }) => el.isConnected && el.getClientRects().length > 0)
}

function barStep({ orientation, isRtl }: NavigationMenuKeyboardRoot, key: string): number {
  const isHorizontal = orientation.value === 'horizontal'
  const flipped = isHorizontal && isRtl()
  const nextKey = isHorizontal ? (flipped ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown'
  const prevKey = isHorizontal ? (flipped ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp'
  return key === nextKey ? 1 : key === prevKey ? -1 : 0
}

function barTarget(
  root: NavigationMenuKeyboardRoot,
  key: string,
  sequence: NavigationMenuBarEntry[]
) {
  const count = sequence.length
  if (key === 'Home') return sequence[0]
  if (key === 'End') return sequence[count - 1]
  const focused = sequence.findIndex((entry) => entry.el === document.activeElement)
  const baseIndex =
    focused !== -1 ? focused : sequence.findIndex((entry) => entry.value === root.value.value)
  return sequence[(baseIndex + barStep(root, key) + count) % count]
}

function moveBetweenTriggers(root: NavigationMenuKeyboardRoot, event: KeyboardEvent) {
  const { value, setValue } = root
  const edge = event.key === 'Home' || event.key === 'End'
  if ((!edge && !barStep(root, event.key)) || isModified(event)) return
  event.preventDefault()
  const sequence = barSequence(root)
  if (!sequence.length) return
  const entry = barTarget(root, event.key, sequence)
  entry.el.focus()
  // On a closed bar the arrows only move focus; an open panel follows to the trigger (A7-R3-5).
  if (value.value != null)
    setValue(entry.value, createChangeEventDetails('list-navigation', event, entry.el))
}

function onTriggerKeydown(root: NavigationMenuKeyboardRoot, event: KeyboardEvent, scope: Scope) {
  const { triggers, value, setValue } = root
  const ownTrigger = event.currentTarget as HTMLElement
  const ownValue = triggers.value.find((entry) => entry.el === ownTrigger)?.value
  const toggle = event.key === 'Enter' || event.key === ' '
  if (event.key === 'Escape' || toggle) {
    event.preventDefault()
    if (!toggle) setValue(null, createChangeEventDetails('escape-key', event, ownTrigger))
    else if (ownValue != null)
      setValue(
        value.value === ownValue ? null : ownValue,
        createChangeEventDetails('trigger-press', event, ownTrigger)
      )
    return
  }
  if (!enterPanel(root, event, ownTrigger, ownValue, scope)) moveBetweenTriggers(root, event)
}

export function useNavigationMenuKeyboard(
  root: NavigationMenuKeyboardRoot
): UseNavigationMenuKeyboardReturn {
  const scope: Scope = { alive: true }
  onScopeDispose(() => {
    scope.alive = false
  })
  return {
    onTriggerKeydown: (event) => onTriggerKeydown(root, event, scope),
    onLinkKeydown: (event) => moveBetweenTriggers(root, event),
    onPopupKeydown: (event) => onPopupKeydown(root, event)
  }
}
