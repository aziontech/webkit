import type { RouteRecordRaw } from 'vue-router'

import { findDocsTopic } from '../lib/docs'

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
        path: 'get-started/first-deploy',
        name: 'docs-guide',
        component: () => import('../pages/docs/docs-guide-page.vue'),
        meta: { title: `First deploy in a few minutes - ${DOCS}` }
      },
      {
        path: 'applications',
        name: 'docs-reference',
        component: () => import('../pages/docs/docs-reference-page.vue'),
        meta: { title: `Applications - ${DOCS}` }
      },
      {
        path: 'agent-setup',
        name: 'docs-agent-setup',
        component: () => import('../pages/docs/docs-agent-setup-page.vue'),
        meta: { title: `Agent setup - ${DOCS}` }
      },
      {
        path: 'agent-setup/claude-code',
        name: 'docs-agent-guide',
        component: () => import('../pages/docs/docs-agent-guide-page.vue'),
        meta: { title: `Claude Code - ${DOCS}` }
      },
      {
        path: 'release-notes',
        name: 'docs-release-notes',
        component: () => import('../pages/docs/docs-release-notes-page.vue'),
        meta: { title: `Release notes - ${DOCS}` }
      },
      { path: 'changelog', redirect: { name: 'docs-release-notes' } },
      {
        path: ':page+',
        name: 'docs-topic',
        component: () => import('../pages/docs/docs-topic-page.vue'),
        beforeEnter: (to) =>
          findDocsTopic(to.params.page ?? '')
            ? true
            : { name: 'docs-not-found', params: { path: to.params.page }, hash: to.hash },
        meta: {
          title: (route) =>
            [findDocsTopic(route.params.page ?? '')?.title, DOCS].filter(Boolean).join(' - '),
          indexTitle: `Topic - ${DOCS}`
        }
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
