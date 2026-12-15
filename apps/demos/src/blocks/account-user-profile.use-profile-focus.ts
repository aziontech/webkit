import { type MaybeRefOrGetter, nextTick, readonly, type Ref, ref, toValue, watch } from 'vue'

export interface UseProfileFocusReturn {
  /** The id of the selected tab, which names the tab panel. */
  panelLabel: Readonly<Ref<string | undefined>>
  /** Remembers the field last focused outside the SaveBar. */
  onFocusin: (event: FocusEvent) => void
  /** Focuses the first invalid field once the panel that holds it has entered. */
  onPanelEnter: () => void
  /** Focuses the first invalid field now, or once its panel enters. */
  focusInvalid: () => Promise<void>
}

export function useProfileFocus(
  rootEl: MaybeRefOrGetter<HTMLElement | null>,
  panelSource: MaybeRefOrGetter<unknown>,
  dirty: MaybeRefOrGetter<boolean>
): UseProfileFocusReturn {
  const panelLabel = ref<string | undefined>(undefined)
  const lastFieldEl = ref<HTMLElement | null>(null)
  let focusInvalidOnEnter = false

  const invalidField = () =>
    toValue(rootEl)?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? null

  watch(
    () => toValue(panelSource),
    async () => {
      await nextTick()
      panelLabel.value =
        toValue(rootEl)?.querySelector('[role="tab"][aria-selected="true"]')?.id || undefined
    },
    { immediate: true, deep: true }
  )

  watch(
    () => toValue(dirty),
    async (isDirty) => {
      if (isDirty) return
      await nextTick()
      const active = globalThis.document?.activeElement
      if (lastFieldEl.value?.isConnected && (!active || active === globalThis.document.body))
        lastFieldEl.value.focus()
    }
  )

  const onFocusin = (event: FocusEvent) => {
    const target = event.target
    if (target instanceof HTMLElement && !target.closest('[data-testid="save-bar"]'))
      lastFieldEl.value = target
  }

  const onPanelEnter = () => {
    if (focusInvalidOnEnter) invalidField()?.focus()
    focusInvalidOnEnter = false
  }

  const focusInvalid = async () => {
    await nextTick()
    const invalid = invalidField()
    focusInvalidOnEnter = !invalid
    invalid?.focus()
  }

  return {
    panelLabel: readonly(panelLabel),
    onFocusin,
    onPanelEnter,
    focusInvalid
  }
}
