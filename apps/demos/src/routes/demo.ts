import type { RouteRecordRaw } from 'vue-router'

const LEGACY = [
  'onboarding',
  'resources',
  'network-lists',
  'settings',
  'profile',
  'assistant',
  'workloads',
  'support'
]

const routes: RouteRecordRaw[] = LEGACY.map((area) => ({
  path: `/${area}/:rest(.*)*`,
  redirect: (to) => ({ path: `/app${to.path}`, query: to.query, hash: to.hash })
}))

export default routes
