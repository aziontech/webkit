import { useMutationObserver } from '@vueuse/core'
import { onMounted, onScopeDispose, type Ref } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer'

/** Wait after mount before the first sentence, so a freshly made live region is in the accessibility tree. */
const ANNOUNCE_DELAY_MS = 100

export interface StatusAnnouncementOptions {
  /** Whether the sentence is spoken when the bar mounts (a bar shown on dirty), not only when it changes. */
  speakOnMount: () => boolean
}

/**
 * Speaks the bar's status sentence through the page's one persistent live region (`useAnnouncer`).
 * A `role="status"` mounted together with its text, as a bar shown when the form turns dirty is, is
 * often not announced (A7-R3-11). The sentence is spoken on mount when `speakOnMount` holds, and
 * whenever its text changes.
 */
export function useStatusAnnouncement(
  rootEl: Ref<HTMLElement | null>,
  selector: () => string,
  { speakOnMount }: StatusAnnouncementOptions
): void {
  const { announce, prepare } = useAnnouncer()
  let spoken = ''
  let timer: ReturnType<typeof setTimeout> | undefined

  const read = () =>
    rootEl.value?.querySelector(selector())?.textContent?.replace(/\s+/g, ' ').trim() ?? ''

  const speak = () => {
    const text = read()
    if (text === spoken) return
    spoken = text
    announce(text)
  }

  onMounted(() => {
    prepare()
    if (speakOnMount()) timer = setTimeout(speak, ANNOUNCE_DELAY_MS)
    else spoken = read()
  })
  onScopeDispose(() => clearTimeout(timer))
  useMutationObserver(rootEl, speak, { childList: true, subtree: true, characterData: true })
}
