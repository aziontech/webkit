import { type Component, computed, type ComputedRef, h, provide, type Ref } from 'vue'

import { usePortalLocale } from '../../../composables/use-translate'
import { PanelHeaderEndInjectionKey } from '../panel/injection-key'

/** The part of a Dialog or Drawer context the content shell reads. */
interface ModalContentContext {
  testId: string
  closable: boolean
}

/** Options of `useModalContent`. */
interface UseModalContentOptions {
  /** Test id of the content when the caller sets none. */
  defaultTestId: string
  /** Close button the panel header gets while the overlay is `closable`. */
  close: Component
  /** Open state from `useModalOverlay`. */
  isOpen: Readonly<Ref<boolean>>
}

/** What `useModalContent` returns. */
interface UseModalContentReturn {
  testId: ComputedRef<string>
  /** Every attribute but `class`, which the caller merges into its own classes. */
  forwardedAttrs: ComputedRef<Record<string, unknown>>
  /** `open` or `closed`, for the portal and backdrop `data-state`. */
  presenceState: ComputedRef<'open' | 'closed'>
  portalLocale: ReturnType<typeof usePortalLocale>
}

export function useModalContent(
  attrs: Record<string, unknown>,
  ctx: ModalContentContext | undefined,
  { defaultTestId, close, isOpen }: UseModalContentOptions
): UseModalContentReturn {
  const testId = computed(() => String(attrs['data-testid'] ?? defaultTestId))
  const forwardedAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'))
  )
  const AutoClose = () => h(close, { 'data-testid': `${ctx?.testId}__close` })
  provide(PanelHeaderEndInjectionKey, {
    panelTestId: `${testId.value}__panel-shell`,
    component: computed(() => (ctx?.closable ? AutoClose : null))
  })
  const presenceState = computed(() => (isOpen.value ? 'open' : 'closed'))
  return { testId, forwardedAttrs, presenceState, portalLocale: usePortalLocale() }
}
