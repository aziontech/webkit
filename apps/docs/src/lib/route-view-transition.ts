import { nextTick } from 'vue'
import { type Router, START_LOCATION } from 'vue-router'

const settled = () => new Promise<void>((done) => setTimeout(done, 0))

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function routeViewTransitions(router: Router): void {
  if (import.meta.env.SSR || typeof document.startViewTransition !== 'function') return
  let finish: (() => void) | null = null

  router.beforeResolve((to, from) => {
    if (from === START_LOCATION || to.path === from.path) return
    if (to.meta.bare === true || from.meta.bare === true || reducedMotion()) return
    return new Promise<void>((ready) => {
      document.startViewTransition(
        () =>
          new Promise<void>((done) => {
            finish = done
            ready()
          })
      )
    })
  })

  router.afterEach(async () => {
    if (!finish) return
    const done = finish
    finish = null
    await nextTick()
    await settled()
    done()
  })
}
