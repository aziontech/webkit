import type { RouteRecordRaw } from 'vue-router'

const SITE_SHELL = { shell: 'focused' } as const

const routes: RouteRecordRaw[] = [
  {
    path: '/site',
    component: () => import('../pages/site/site-layout-page.vue'),
    meta: { ...SITE_SHELL, title: 'Website' },
    children: [
      {
        path: '',
        name: 'site-home',
        component: () => import('../pages/site/site-home-page.vue'),
        meta: { ...SITE_SHELL, title: 'Website' }
      },
      {
        path: 'azion',
        name: 'site-azion-home',
        component: () => import('../pages/site/site-azion-home-page.vue'),
        meta: { ...SITE_SHELL, title: 'Azion home' }
      },
      {
        path: 'pricing',
        name: 'site-pricing',
        component: () => import('../pages/site/site-pricing-page.vue'),
        meta: { ...SITE_SHELL, title: 'Pricing' }
      },
      {
        path: 'products/sql-database',
        name: 'site-product',
        component: () => import('../pages/site/site-product-page.vue'),
        meta: { ...SITE_SHELL, title: 'SQL Database' }
      },
      {
        path: 'blog',
        name: 'site-blog',
        component: () => import('../pages/site/site-blog-page.vue'),
        meta: { ...SITE_SHELL, title: 'Blog' }
      },
      {
        path: 'contact',
        name: 'site-contact',
        component: () => import('../pages/site/site-contact-page.vue'),
        meta: { ...SITE_SHELL, title: 'Contact' }
      }
    ]
  }
]

export default routes
