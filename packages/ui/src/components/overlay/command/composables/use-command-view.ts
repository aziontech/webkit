import { onScopeDispose, shallowReactive } from 'vue'

export interface UseCommandViewReturn {
  inView: (id: string) => boolean
  observeView: (id: string, el: HTMLElement) => () => void
}

export function useCommandView(rootMargin = '200px 0px'): UseCommandViewReturn {
  const inside = shallowReactive(new Set<string>())
  const ids = new WeakMap<Element, string>()
  const supported = typeof IntersectionObserver !== 'undefined'
  let observer: IntersectionObserver | null = null

  const connect = (): IntersectionObserver =>
    new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = ids.get(entry.target)
          if (id === undefined) continue
          if (entry.isIntersecting) inside.add(id)
          else inside.delete(id)
        }
      },
      { rootMargin }
    )

  const observeView = (id: string, el: HTMLElement): (() => void) => {
    if (!supported) return () => {}
    observer ??= connect()
    ids.set(el, id)
    observer.observe(el)
    return () => {
      observer?.unobserve(el)
      inside.delete(id)
    }
  }

  onScopeDispose(() => {
    observer?.disconnect()
    observer = null
  })

  return { inView: (id) => !supported || inside.has(id), observeView }
}
