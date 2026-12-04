import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Calls `pause` once when the window is hidden or loses focus and `resume` once when it is back,
 * so a timed message never expires unseen (WCAG 2.2.1). A component mounted in a hidden tab starts
 * paused; unmounting releases a pause it still holds. The window's focus is read only from its
 * `blur`/`focus` events, never from `document.hasFocus()` at mount, which is false in a frame the
 * reader has not clicked into.
 */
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
  const onFocus = () => {
    if (document.visibilityState !== 'hidden') release()
  }
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') hold()
    else if (document.hasFocus()) release()
  }
  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', hold)
    window.addEventListener('focus', onFocus)
    if (document.visibilityState === 'hidden') hold()
  })
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('blur', hold)
    window.removeEventListener('focus', onFocus)
    release()
  })
}
