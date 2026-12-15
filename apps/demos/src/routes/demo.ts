import type { RouteRecordRaw } from 'vue-router'

import { docsDemosHref, servedByDocs } from '../lib/docs-demos'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'demo-index',
    component: () => import('../pages/demo-index-page.vue'),
    beforeEnter: () => {
      if (!servedByDocs) return true
      window.location.replace(docsDemosHref())
      return false
    },
    meta: { title: 'Demos' }
  }
]

export default routes
