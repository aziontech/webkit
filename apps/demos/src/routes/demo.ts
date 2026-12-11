import type { RouteRecordRaw } from 'vue-router'

const LEGACY = [
  'onboarding',
  'resources',
  'network-lists',
  'settings',
  'profile',
  'assistant',
  'workloads',
  'support',
  'home',
  'account',
  'create',
  'functions'
]

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'demo-index',
    component: () => import('../pages/demo-index-page.vue'),
    meta: { title: 'Demos' }
  },
  { path: '/access-lists/:rest(.*)*', redirect: '/app/network-lists' },
  { path: '/account/teams/:rest(.+)', redirect: '/app/account/teams' },
  {
    path: '/create/deploy',
    redirect: (to) =>
      to.query.template
        ? `/app/create/templates/${String(to.query.template)}`
        : '/app/marketplace/templates'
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
