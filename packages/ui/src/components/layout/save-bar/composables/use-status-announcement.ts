import { onMounted, onScopeDispose, type Ref, watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer'

const ANNOUNCE_DELAY_MS = 100

export interface StatusAnnouncementOptions {
  /** Whether the sentence is spoken when the bar mounts (a bar shown on dirty), not only when it changes. */
  speakOnMount: () => boolean
}

function observeText(rootEl: Ref<HTMLElement | null>, onChange: () => void): void {
  let observer: globalThis.MutationObserver | undefined
  const stop = () => {
    observer?.disconnect()
    observer = undefined
  }
  watch(
    rootEl,
    (el) => {
      stop()
      if (!el || typeof window === 'undefined' || !('MutationObserver' in window)) return
      observer = new MutationObserver(() => onChange())
      observer.observe(el, { childList: true, subtree: true, characterData: true })
    },
    { immediate: true, flush: 'post' }
  )
  onScopeDispose(stop)
}

export function useStatusAnnouncement(
  rootEl: Ref<HTMLElement | null>,
  selector: () => string,
  { speakOnMount }: StatusAnnouncementOptions
): void {
  const { announce, prepare, withdraw } = useAnnouncer()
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
  onScopeDispose(() => {
    clearTimeout(timer)
    withdraw(spoken)
  })
  observeText(rootEl, speak)
}
