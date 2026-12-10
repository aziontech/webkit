import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onMounted,
  onScopeDispose,
  type Ref,
  toValue
} from 'vue'

import { passPress } from '../../../../composables/use-shortcuts/lib/pass-press'
import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
import { isSubmitPress, submitKeyshortcuts } from '../lib/submit-press'

export interface UseCodeEditorSubmitOptions {
  rootEl: Ref<HTMLElement | null>
  hostEl: Ref<HTMLElement | null>
  disabled: MaybeRefOrGetter<boolean>
  onSubmit: (event: KeyboardEvent) => void
}

export interface UseCodeEditorSubmitReturn {
  keyShortcuts: ComputedRef<string>
}

export function useCodeEditorSubmit(
  options: UseCodeEditorSubmitOptions
): UseCodeEditorSubmitReturn {
  const { enabled } = useShortcutsEnabled()
  const submitOn = computed(() => enabled.value && !toValue(options.disabled))
  const keyShortcuts = computed(() => (submitOn.value ? submitKeyshortcuts() : ''))

  const onSubmitPress = (event: KeyboardEvent): void => {
    const root = options.rootEl.value
    if (!root || event.target === root || !submitOn.value || !isSubmitPress(event)) return
    options.onSubmit(event)
    const host = options.hostEl.value
    if (!(event.target instanceof Node) || !host?.contains(event.target)) return
    passPress(event, root)
  }

  let listening: HTMLElement | null = null
  onMounted(() => {
    listening = options.rootEl.value
    listening?.addEventListener('keydown', onSubmitPress, true)
  })
  onScopeDispose(() => listening?.removeEventListener('keydown', onSubmitPress, true))

  return { keyShortcuts }
}
