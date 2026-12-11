import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'demo-index',
    component: () => import('../pages/demo-index-page.vue'),
    meta: { title: 'Demos' }
  }
]

export default routes
