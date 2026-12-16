import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { acceptBasePaths } from './lib/in-app-links'
import { watchPages, withHome } from './lib/pages'
import app from './routes/app'
import auth from './routes/auth'
import demo from './routes/demo'
import docs from './routes/docs'
import site from './routes/site'

const routes: RouteRecordRaw[] = [...demo, ...app, ...auth, ...site, ...docs]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: withHome(routes),
  scrollBehavior: () => ({ top: 0 })
})

acceptBasePaths(router)
watchPages(router)

export default router
