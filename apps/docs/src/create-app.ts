import { createHead as createClientHead } from '@unhead/vue/client'
import { createHead as createServerHead } from '@unhead/vue/server'
import { createApp, createSSRApp } from 'vue'
import { createMemoryHistory, createRouter, createWebHistory, START_LOCATION } from 'vue-router'

import App from './app.vue'
import { openWithFullLoad } from './lib/missing-files'
import { preloadRoute } from './lib/route-data'
import { routeViewTransitions } from './lib/route-view-transition'
import { routes } from './router'

export function createDocsApp(prerendered: boolean) {
  const app = prerendered ? createSSRApp(App) : createApp(App)
  const head = import.meta.env.SSR ? createServerHead() : createClientHead()
  const router = createRouter({
    history: import.meta.env.SSR ? createMemoryHistory() : createWebHistory(),
    routes,
    scrollBehavior(to, from, saved) {
      if (saved) return saved
      if (to.hash) return { el: to.hash, top: 80 }
      return from === START_LOCATION ? false : { top: 0 }
    }
  })
  router.beforeResolve(async (to) => {
    await preloadRoute(to)
  })
  routeViewTransitions(router)
  if (!import.meta.env.SSR) openWithFullLoad(router)
  app.use(head)
  app.use(router)
  return { app, head, router }
}
