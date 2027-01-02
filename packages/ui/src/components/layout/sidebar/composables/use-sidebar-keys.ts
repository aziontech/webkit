import { computed, type ComputedRef, type Ref, type WritableComputedRef } from 'vue'

import { type Direction, logicalArrowKey } from '../../../../composables/use-direction'
import { useElementListener } from '../../../../composables/use-element-listener'
import { useShortcuts } from '../../../../composables/use-shortcuts/use-shortcuts'
import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
import { SIDEBAR_NUDGE_STEP } from './use-sidebar-rail'

const isEditable = (target: globalThis.Element | null) => {
  if (!(target instanceof globalThis.HTMLElement)) return false
  if (target.isContentEditable) return true
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export function useSidebarKeys(
  handleEl: Ref<globalThis.HTMLElement | null>,
  expandHandleEl: Ref<globalThis.HTMLElement | null>,
  shortcut: () => boolean,
  collapsed: WritableComputedRef<boolean>,
  dir: Readonly<Ref<Direction>>,
  nudge: (delta: number) => void,
  tapToExpand: () => void,
  onHandleClick: (event: MouseEvent | KeyboardEvent) => void
): ComputedRef<string | undefined> {
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const shortcutActive = computed(() => shortcutsEnabled.value && shortcut())

  const toggle = () => {
    collapsed.value = !collapsed.value
  }

  const when = () => shortcutActive.value && !isEditable(globalThis.document?.activeElement ?? null)

  useShortcuts([
    { keys: 'meta+b', handler: toggle, when },
    { keys: 'ctrl+b', handler: toggle, when }
  ])

  const keyShortcuts = computed(() => (shortcutActive.value ? 'Control+B Meta+B' : undefined))

  const onHandleKey = (event: globalThis.KeyboardEvent, expandOnly = false) => {
    const key = logicalArrowKey(event.key, dir.value)
    if (key === 'ArrowRight') nudge(SIDEBAR_NUDGE_STEP)
    else if (key === 'ArrowLeft' && !expandOnly) nudge(-SIDEBAR_NUDGE_STEP)
    else return
    event.preventDefault()
  }

  useElementListener(handleEl, 'keydown', (event: globalThis.KeyboardEvent) => {
    if (event.key === ' ') onHandleClick(event)
    else onHandleKey(event)
  })
  useElementListener(handleEl, 'click', onHandleClick)
  useElementListener(handleEl, 'dblclick', () => {
    collapsed.value = true
  })
  useElementListener(expandHandleEl, 'keydown', (event: globalThis.KeyboardEvent) =>
    onHandleKey(event, true)
  )
  useElementListener(expandHandleEl, 'click', tapToExpand)

  return keyShortcuts
}
