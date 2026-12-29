import { useMediaQuery } from '@aziontech/ui/use-media-query'
import { computed, type ComputedRef, onScopeDispose, type Ref, watch } from 'vue'

export interface UseDrawerFullScreenReturn {
  /** The screen leaves room around the drawer, so full screen changes something. */
  expandable: Readonly<Ref<boolean>>
  /** The conversation covers the whole screen now. */
  covering: ComputedRef<boolean>
}

export function useDrawerFullScreen(
  fullScreen: Ref<boolean>,
  open: Ref<boolean>,
  bodyEl: Readonly<Ref<HTMLElement | null>>
): UseDrawerFullScreenReturn {
  const expandable = useMediaQuery('(min-width: 40rem)', true)
  const covering = computed(() => fullScreen.value && expandable.value)

  function keepFocusIn(dialog: HTMLElement) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const active = document.activeElement
        if (dialog.isConnected && (!active || active === document.body)) dialog.focus()
      })
    )
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    if (event.isComposing || event.keyCode === 229) return
    const dialog = bodyEl.value?.closest<HTMLElement>('[role="dialog"]')
    if (!dialog?.contains(event.target as Node | null)) return
    event.preventDefault()
    fullScreen.value = false
    keepFocusIn(dialog)
  }

  const unlisten = () => globalThis.window?.removeEventListener('keydown', onKeydown)

  watch(
    () => open.value && covering.value,
    (listening) => {
      if (listening) globalThis.window?.addEventListener('keydown', onKeydown)
      else unlisten()
    },
    { immediate: true }
  )
  onScopeDispose(unlisten)

  return { expandable, covering }
}
