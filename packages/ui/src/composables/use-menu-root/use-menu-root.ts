import { nextTick, onScopeDispose, type Ref, watch } from 'vue'

import { nextTabbableAfter } from '../../utils/tabbable'
import { useOverlayLayer } from '../use-overlay-layer'
import type { Align, Side } from '../use-placement'
import { useShortcutRegistry } from '../use-shortcuts/use-shortcuts'
import { useShortcutsEnabled } from '../use-shortcuts/use-shortcuts-enabled'
import { useMenuLevel } from './composables/use-menu-level'
import { commandShortcutKeys } from './lib/command-keys'
import { createTypeahead, focusMenuItem, type MenuFocusTarget } from './lib/menu-items'
import {
  activateHighlighted,
  clearHighlight,
  focusOnOpen,
  inRegion,
  isTextField,
  moveHighlight,
  regionTab
} from './lib/menu-regions'

export type { MenuFocusTarget }
export { createTypeahead, focusMenuItem, useMenuLevel }

/** Identifier an option emits on the root `select` event. */
export type MenuOptionValue = string | number

/** The pointer or keyboard event that activated a menu item. */
export type MenuActivationEvent = globalThis.MouseEvent | globalThis.KeyboardEvent

/** State shared by a menu root and every item part it renders. */
export interface MenuContext {
  /** Stable test-id prefix derived from the root component. */
  testId: string
  /** Current open state of the whole menu. */
  isOpen: Readonly<Ref<boolean>>
  /** Whether the root is disabled. */
  disabled: Readonly<Ref<boolean>>
  /** Side the top-level panel landed on. */
  side: Readonly<Ref<Side>>
  /** Alignment the top-level panel landed on. */
  align: Readonly<Ref<Align>>
  /** Id of the element that labels the top-level panel. */
  triggerId: string
  /** Id of the top-level menu element. */
  panelId: string
  /** Anchor element of the top-level panel. */
  triggerEl: Ref<globalThis.HTMLElement | null>
  /** Top-level floating panel. */
  panelEl: Ref<globalThis.HTMLElement | null>
  /** Element groups of this menu level teleport their content into. */
  panelBodyEl: Ref<globalThis.HTMLElement | null>
  /** Opens or closes the whole menu. */
  setOpen: (value: boolean) => void
  /** Emits select for an item; closes the whole menu unless `close` is false. */
  selectOption: (value: MenuOptionValue, event: MenuActivationEvent, close?: boolean) => void
  /** Registers a window shortcut for an option's command hint; returns the unregister function. */
  registerCommand: (
    command: string,
    activate: (event: globalThis.KeyboardEvent) => void
  ) => () => void
  /** Moves focus to the first enabled item of this menu level. */
  focusFirstOption: () => void
  /** Moves focus to the last enabled item of this menu level. */
  focusLastOption: () => void
  /** Moves focus to the next enabled item of this menu level, wrapping around. */
  focusNextOption: () => void
  /** Moves focus to the previous enabled item of this menu level, wrapping around. */
  focusPrevOption: () => void
  /** Returns focus to the element that opened the menu. */
  focusTrigger: () => void
  /** Id of the sub-menu open on this menu level, or null. */
  activeSub: Readonly<Ref<string | null>>
  /** Opens the sub-menu with this id on this level (null closes it); `delay` waits before switching away from an open one. */
  setActiveSub: (id: string | null, delay?: boolean) => void
  /** Cancels a pending delayed sub-menu switch on this level. */
  cancelSubClose: () => void
  /** Registers a floating sub-menu panel so clicks inside it do not dismiss the menu. */
  registerSubPanel: (panel: () => globalThis.HTMLElement | null) => () => void
}

/** The per-level sub-menu bookkeeping a menu panel owns. */
export interface MenuLevel {
  activeSub: Readonly<Ref<string | null>>
  setActiveSub: (id: string | null, delay?: boolean) => void
  cancelSubClose: () => void
}

export interface UseMenuRootOptions {
  testId: string
  isOpen: Readonly<Ref<boolean>>
  disabled: Readonly<Ref<boolean>>
  side: Readonly<Ref<Side>>
  align: Readonly<Ref<Align>>
  triggerId: string
  panelId: string
  triggerEl: Ref<globalThis.HTMLElement | null>
  panelEl: Ref<globalThis.HTMLElement | null>
  panelBodyEl: Ref<globalThis.HTMLElement | null>
  setOpen: (value: boolean) => void
  onSelect: (event: MenuActivationEvent, value: MenuOptionValue) => void
  focusTrigger: () => void
}

export interface UseMenuRootReturn {
  context: MenuContext
  onPanelKeydown: (event: globalThis.KeyboardEvent) => void
}

type MenuKeyAction = MenuFocusTarget | 'Escape' | 'Tab' | 'type' | null

function menuKeyAction(event: globalThis.KeyboardEvent, typing: boolean): MenuKeyAction {
  const key = event.key
  if (key === 'ArrowDown') return 'next'
  if (key === 'ArrowUp') return 'prev'
  if (key === 'Home' || key === 'End') {
    if (typing) return null
    return key === 'Home' ? 'first' : 'last'
  }
  if (key === 'Escape' || key === 'Tab') return key
  return !typing && isPrintable(event) ? 'type' : null
}

export const isPrintable = (event: globalThis.KeyboardEvent): boolean =>
  event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey

export function tabOut(panel: globalThis.HTMLElement | null): void {
  const from = globalThis.document?.activeElement as globalThis.HTMLElement | null
  if (!from || from === globalThis.document.body || panel?.contains(from)) return
  nextTabbableAfter(from, panel)?.focus()
}

function closeMenu(
  event: globalThis.KeyboardEvent,
  options: UseMenuRootOptions,
  action: 'Escape' | 'Tab'
): void {
  const panel = options.panelEl.value
  options.setOpen(false)
  options.focusTrigger()
  if (action === 'Tab' && !event.shiftKey) tabOut(panel)
}

function moveFocus(
  panel: globalThis.HTMLElement | null,
  field: globalThis.HTMLElement | null,
  target: MenuFocusTarget
): void {
  if (field) return moveHighlight(panel, field, target)
  clearHighlight(panel)
  focusMenuItem(panel, target)
}

function keyTarget(
  event: globalThis.KeyboardEvent,
  panel: globalThis.HTMLElement | null
): { typing: boolean; field: globalThis.HTMLElement | null } {
  const target = event.target instanceof globalThis.HTMLElement ? event.target : null
  const typing = isTextField(target)
  return { typing, field: typing && inRegion(panel, target) ? target : null }
}

function panelKeydown(
  event: globalThis.KeyboardEvent,
  options: UseMenuRootOptions,
  typeahead: (event: globalThis.KeyboardEvent) => void,
  isCommandKey: (key: string) => boolean
): void {
  const panel = options.panelEl.value
  const { typing, field } = keyTarget(event, panel)
  if (field && event.key === 'Enter') return activateHighlighted(panel, event)
  const action = menuKeyAction(event, typing)
  if (!action) return
  if (action === 'type') return isCommandKey(event.key.toLowerCase()) ? undefined : typeahead(event)
  if (action === 'Tab' && regionTab(panel, event) === 'moved') return
  event.preventDefault()
  if (action === 'Escape' || action === 'Tab') return closeMenu(event, options, action)
  moveFocus(panel, field, action)
}

function outsidePress(
  options: UseMenuRootOptions,
  subPanels: Set<() => globalThis.HTMLElement | null>,
  isInsideHigherLayer: (target: globalThis.Node) => boolean
): (active: boolean) => void {
  const onDocumentMousedown = (event: globalThis.MouseEvent) => {
    if (!options.isOpen.value) return
    const target = event.target as globalThis.Node | null
    if (!target) return
    if (options.triggerEl.value?.contains(target)) return
    if (options.panelEl.value?.contains(target)) return
    for (const panel of subPanels) if (panel()?.contains(target)) return
    if (isInsideHigherLayer(target)) return
    options.setOpen(false)
  }
  return (active) => {
    if (active) globalThis.document?.addEventListener('mousedown', onDocumentMousedown)
    else globalThis.document?.removeEventListener('mousedown', onDocumentMousedown)
  }
}

let commandOrder = 0

const earlierFirst = (order: number): number => 1 / (2 + order)

function shortcutPriority(options: UseMenuRootOptions): number {
  if (options.isOpen.value) return 2
  const focused = globalThis.document?.activeElement ?? null
  return focused && options.triggerEl.value?.contains(focused) ? 1 : 0
}

function selectOption(
  options: UseMenuRootOptions,
  value: MenuOptionValue,
  event: MenuActivationEvent,
  close = true
): void {
  const wasOpen = options.isOpen.value
  options.onSelect(event, value)
  if (close && wasOpen) {
    options.setOpen(false)
    options.focusTrigger()
  }
}

function commandRegistrar(
  options: UseMenuRootOptions,
  shortcuts: ReturnType<typeof useShortcutRegistry>,
  enabled: Readonly<Ref<boolean>>,
  commandKeys: Set<string>
): MenuContext['registerCommand'] {
  return (command, activate) => {
    const keys = commandShortcutKeys(command)
    if (!keys || typeof globalThis.window === 'undefined') return () => {}
    const tieBreak = earlierFirst(commandOrder++)
    commandKeys.add(keys.toLowerCase())
    const remove = shortcuts.register({
      keys,
      handler: activate,
      when: () => enabled.value && !options.disabled.value,
      element: options.triggerEl,
      priority: () => shortcutPriority(options) + tieBreak
    })
    return () => {
      commandKeys.delete(keys.toLowerCase())
      remove()
    }
  }
}

export function useMenuRoot(options: UseMenuRootOptions): UseMenuRootReturn {
  const { isOpen, disabled, panelEl, triggerEl, setOpen, focusTrigger } = options

  const level = useMenuLevel()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const shortcuts = useShortcutRegistry()
  const subPanels = new Set<() => globalThis.HTMLElement | null>()
  const commandKeys = new Set<string>()

  const focusFirstOption = () => focusMenuItem(panelEl.value, 'first')
  const typeahead = createTypeahead(panelEl)

  const { isInsideHigherLayer } = useOverlayLayer(isOpen, { element: panelEl })
  const listenOutside = outsidePress(options, subPanels, isInsideHigherLayer)

  if (isOpen.value) listenOutside(true)
  onScopeDispose(() => listenOutside(false))

  watch(isOpen, async (open) => {
    listenOutside(open)
    if (!open) {
      level.setActiveSub(null)
      return
    }
    await nextTick()
    focusOnOpen(panelEl.value, focusFirstOption)
  })

  const context: MenuContext = {
    testId: options.testId,
    isOpen,
    disabled,
    side: options.side,
    align: options.align,
    triggerId: options.triggerId,
    panelId: options.panelId,
    triggerEl,
    panelEl,
    panelBodyEl: options.panelBodyEl,
    setOpen,
    selectOption: (value, event, close) => selectOption(options, value, event, close),
    registerCommand: commandRegistrar(options, shortcuts, shortcutsEnabled, commandKeys),
    focusFirstOption,
    focusLastOption: () => focusMenuItem(panelEl.value, 'last'),
    focusNextOption: () => focusMenuItem(panelEl.value, 'next'),
    focusPrevOption: () => focusMenuItem(panelEl.value, 'prev'),
    focusTrigger,
    activeSub: level.activeSub,
    setActiveSub: level.setActiveSub,
    cancelSubClose: level.cancelSubClose,
    registerSubPanel: (panel) => {
      subPanels.add(panel)
      return () => subPanels.delete(panel)
    }
  }

  return {
    context,
    onPanelKeydown: (event) =>
      panelKeydown(
        event,
        options,
        typeahead,
        (key) => shortcutsEnabled.value && commandKeys.has(key)
      )
  }
}
