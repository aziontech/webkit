import { vi } from 'vitest'
import { type Component, h } from 'vue'
import { createMemoryHistory, createRouter, type Router, type RouteRecordRaw } from 'vue-router'

const blank: Component = { render: () => h('div') }

const CATCH_ALL: RouteRecordRaw[] = [{ path: '/:path(.*)*', component: blank }]

export async function testRouter(
  path = '/',
  routes: RouteRecordRaw[] = CATCH_ALL
): Promise<Router> {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  vi.spyOn(router, 'push').mockResolvedValue(undefined)
  return router
}

export const withRouter = (router: Router) => ({ global: { plugins: [router] } })
