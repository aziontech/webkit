import { onMounted } from 'vue'

import { raisesKeyboard } from '../../utils/on-screen-keyboard'

/** What `useEntryFocus` returns. */
export interface UseEntryFocusReturn {
  /** Runs a focus the reader did not ask for, unless it would open the on-screen keyboard. */
  focusUnlessTouch: (focus: () => void) => void
}

export function useEntryFocus(focus?: () => void): UseEntryFocusReturn {
  const focusUnlessTouch = (run: () => void): void => {
    if (!raisesKeyboard()) run()
  }

  if (focus) onMounted(() => focusUnlessTouch(focus))

  return { focusUnlessTouch }
}
