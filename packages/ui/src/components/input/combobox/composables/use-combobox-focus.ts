import type { ComputedRef, Ref } from 'vue'

import { useElementListener } from '../../../../composables/use-element-listener'
import { tabbableIn } from '../../../../utils/tabbable'
import type { UseComboboxKeyboardReturn } from './use-combobox-keyboard'

export interface UseComboboxFocusReturn {
  focusInput: () => void
  focusIsInPanel: () => boolean
  staysInside: (event: FocusEvent) => boolean
  onInputKeydown: (event: KeyboardEvent) => void
  onPanelKeydown: (event: KeyboardEvent) => void
}

export function useComboboxFocus(
  anchorEl: Ref<HTMLElement | null>,
  panelEl: Ref<HTMLElement | null>,
  expanded: ComputedRef<boolean>,
  keyboard: UseComboboxKeyboardReturn,
  onFieldPress: () => void
): UseComboboxFocusReturn {
  const inputEl = () => anchorEl.value?.querySelector('input') ?? null
  const focusInput = () => inputEl()?.focus()
  const focusIsInPanel = () => Boolean(panelEl.value?.contains(document.activeElement))

  const stops = () =>
    expanded.value && panelEl.value
      ? tabbableIn(panelEl.value).filter((el) => !el.closest('[role="listbox"]'))
      : []

  const staysInside = (event: FocusEvent) => {
    const to = event.relatedTarget
    return to instanceof Node && (to === inputEl() || Boolean(panelEl.value?.contains(to)))
  }

  const onInputKeydown = (event: KeyboardEvent) => {
    if (event.isComposing || event.keyCode === 229) return
    const stop = event.key === 'Tab' && !event.shiftKey ? stops()[0] : undefined
    if (!stop) return keyboard.onKeydown(event)
    event.preventDefault()
    stop.focus()
  }

  const onPanelTab = (event: KeyboardEvent) => {
    const list = stops()
    const index = list.findIndex((el) => el === document.activeElement)
    const next = list[index + (event.shiftKey ? -1 : 1)]
    if (next || event.shiftKey) event.preventDefault()
    if (next) return next.focus()
    focusInput()
    if (!event.shiftKey) keyboard.onKeydown(event)
  }

  const onPanelKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Tab') onPanelTab(event)
    else if (event.key === 'Escape') {
      focusInput()
      keyboard.onKeydown(event)
    }
  }

  const onPanelPress = () => {
    if (focusIsInPanel()) focusInput()
  }

  useElementListener(panelEl, 'click', onPanelPress, true)
  useElementListener(anchorEl, 'click', (event) => {
    if (event.target instanceof Element && !event.target.closest('button')) onFieldPress()
  })

  return { focusInput, focusIsInPanel, staysInside, onInputKeydown, onPanelKeydown }
}
