import { type Ref, shallowRef, watchEffect } from 'vue'

export function useMediaScrollProgressLine(progress: Readonly<Ref<number>>): (el: unknown) => void {
  const lineEl = shallowRef<HTMLElement | null>(null)
  watchEffect(
    () => {
      lineEl.value?.style.setProperty('width', `${progress.value * 100}%`)
    },
    { flush: 'post' }
  )
  return (el) => {
    if (el instanceof HTMLElement) lineEl.value = el
  }
}
