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

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'demo-index',
    component: () => import('../pages/demo-index-page.vue'),
    meta: { title: 'Demos' }
  },
  ...LEGACY.map((area): RouteRecordRaw => ({
    path: `/${area}/:rest(.*)*`,
    redirect: (to) => ({
      path: `/app${to.path}`,
      query: to.query,
      hash: to.hash
    })
  }))
]

export default routes
