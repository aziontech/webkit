import { defaultDocument, defaultWindow, useEventListener } from '@vueuse/core'
import { onMounted, onScopeDispose } from 'vue'

export function useWindowInactive(pause: () => void, resume: () => void): void {
  let paused = false

  const hold = () => {
    if (paused) return
    paused = true
    pause()
  }

  const release = () => {
    if (!paused) return
    paused = false
    resume()
  }

  useEventListener(defaultDocument, 'visibilitychange', () => {
    if (document.visibilityState === 'hidden') hold()
    else if (document.hasFocus()) release()
  })
  useEventListener(defaultWindow, 'blur', hold)
  useEventListener(defaultWindow, 'focus', () => {
    if (document.visibilityState !== 'hidden') release()
  })

  onMounted(() => {
    if (document.visibilityState === 'hidden') hold()
  })
  onScopeDispose(release)
}
