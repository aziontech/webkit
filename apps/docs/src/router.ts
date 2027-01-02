import type { RouteRecordRaw } from 'vue-router'

import {
  AREA_PAGES,
  assetsTarget,
  DEMOS_PATH,
  MOVED,
  PLANNED_PAGES,
  RELEASES_PATH,
  WEBSITE_INDEXES,
  websiteIndexPath
} from './lib/areas'
import { MOVED_FROM_FOUNDATIONS } from './lib/patterns'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('./pages/home-page.vue') },
  {
    path: '/components',
    name: 'components',
    component: () => import('./pages/components-page.vue')
  },
  {
    path: '/gallery/components/:name(.*)',
    redirect: (to) => ({ path: `/components/${String(to.params.name)}`, hash: to.hash })
  },
  {
    path: '/components/:name(.*)',
    name: 'component',
    component: () => import('./pages/component-gallery-page.vue')
  },
  { path: '/blocks', name: 'blocks', component: () => import('./pages/blocks-page.vue') },
  { path: '/blocks/:id(.*)', name: 'block', component: () => import('./pages/block-page.vue') },
  ...Object.entries(MOVED).map(([path, redirect]) => ({ path, redirect })),
  { path: '/assets', redirect: (to) => assetsTarget(to.hash) },
  {
    path: '/foundations',
    name: 'foundations',
    component: () => import('./pages/foundations-page.vue')
  },
  {
    path: '/foundations/icons',
    name: 'icons',
    component: () => import('./pages/icons-page.vue')
  },
  ...MOVED_FROM_FOUNDATIONS.map((slug) => ({
    path: `/foundations/${slug}`,
    redirect: `/patterns/${slug}`
  })),
  {
    path: '/foundations/:slug',
    name: 'foundation',
    component: () => import('./pages/foundation-page.vue')
  },
  { path: '/ai', name: 'ai', component: () => import('./pages/ai-page.vue') },
  { path: '/patterns', name: 'patterns', component: () => import('./pages/patterns-page.vue') },
  {
    path: '/patterns/:slug/:reference?',
    name: 'pattern',
    component: () => import('./pages/pattern-page.vue')
  },
  { path: '/brand', name: 'brand', component: () => import('./pages/brand-page.vue') },
  {
    path: '/brand/logo',
    name: 'brand-logo',
    component: () => import('./pages/brand-logo-page.vue')
  },
  {
    path: '/brand/voice-and-tone',
    name: 'brand-voice',
    component: () => import('./pages/brand-voice-page.vue')
  },
  ...AREA_PAGES.map((page) => ({
    path: page.path,
    name: `area:${page.path}`,
    component: () => import('./pages/area-doc-page.vue'),
    meta: { areaPage: page.path }
  })),
  ...WEBSITE_INDEXES.map((name) => ({
    path: websiteIndexPath(name),
    name: `website:${name}`,
    component: () => import('./pages/website-index-page.vue'),
    meta: { websiteIndex: name }
  })),
  {
    path: '/marketing/assets/:kind',
    name: 'asset-kind',
    component: () => import('./pages/assets-page.vue')
  },
  {
    path: '/marketing/assets/product-visuals/:category',
    name: 'asset-category',
    component: () => import('./pages/assets-page.vue')
  },
  {
    path: DEMOS_PATH,
    name: 'demos',
    component: () => import('./pages/demos-page.vue')
  },
  {
    path: `${DEMOS_PATH}/:flow`,
    name: 'demo',
    component: () => import('./pages/demo-page.vue')
  },
  {
    path: RELEASES_PATH,
    name: 'releases',
    component: () => import('./pages/releases-page.vue')
  },
  ...PLANNED_PAGES.map((page) => ({
    path: page.path,
    name: `planned:${page.path}`,
    component: () => import('./pages/planned-page.vue'),
    meta: { plannedPage: page.path }
  })),
  {
    path: '/frame/block',
    name: 'block-frame-shell',
    component: () => import('./pages/block-frame-page.vue'),
    meta: { bare: true }
  },
  {
    path: '/frame/block/:id(.*)/:state',
    name: 'block-frame',
    component: () => import('./pages/block-frame-page.vue'),
    meta: { bare: true }
  },
  {
    path: '/frame/example/:path(.*)*',
    name: 'example-frame',
    component: () => import('./pages/example-frame-page.vue'),
    meta: { bare: true }
  },
  { path: '/404', name: 'not-found', component: () => import('./pages/not-found-page.vue') },
  { path: '/:path(.*)*', component: () => import('./pages/not-found-page.vue') }
]
