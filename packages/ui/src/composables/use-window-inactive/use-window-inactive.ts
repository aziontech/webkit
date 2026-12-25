import { onMounted, onScopeDispose } from 'vue'

const listen = (target: globalThis.EventTarget | undefined, type: string, handler: () => void) => {
  if (!target) return
  target.addEventListener(type, handler)
  onScopeDispose(() => target.removeEventListener(type, handler))
}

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

  const client = typeof window !== 'undefined'
  listen(client ? document : undefined, 'visibilitychange', () => {
    if (document.visibilityState === 'hidden') hold()
    else if (document.hasFocus()) release()
  })
  listen(client ? window : undefined, 'blur', hold)
  listen(client ? window : undefined, 'focus', () => {
    if (document.visibilityState !== 'hidden') release()
  })

  onMounted(() => {
    if (document.visibilityState === 'hidden') hold()
  })
  onScopeDispose(release)
}
