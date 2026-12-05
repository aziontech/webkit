import type { RouteRecordRaw } from 'vue-router'

const DOCS = 'Azion Docs'

const routes: RouteRecordRaw[] = [
  {
    path: '/docs',
    component: () => import('../pages/docs/docs-layout-page.vue'),
    meta: { shell: 'focused' },
    children: [
      {
        path: '',
        name: 'docs-home',
        component: () => import('../pages/docs/docs-home-page.vue'),
        meta: { title: DOCS }
      },
      {
        path: 'guides/first-deploy',
        name: 'docs-guide',
        component: () => import('../pages/docs/docs-guide-page.vue'),
        meta: { title: `First deploy in a few minutes - ${DOCS}` }
      },
      {
        path: 'reference/request-rules',
        name: 'docs-reference',
        component: () => import('../pages/docs/docs-reference-page.vue'),
        meta: { title: `Request rules - ${DOCS}` }
      },
      {
        path: 'changelog',
        name: 'docs-changelog',
        component: () => import('../pages/docs/docs-changelog-page.vue'),
        meta: { title: `Changelog - ${DOCS}` }
      },
      {
        path: ':path(.*)*',
        name: 'docs-not-found',
        component: () => import('../pages/docs/docs-not-found-page.vue'),
        meta: { title: `Page not found - ${DOCS}` }
      }
    ]
  }
]

export default routes
