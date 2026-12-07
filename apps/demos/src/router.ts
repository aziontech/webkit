import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { watchPages, withHome } from './lib/pages'
import app from './routes/app'
import auth from './routes/auth'
import demo from './routes/demo'
import docs from './routes/docs'
import site from './routes/site'

export { navigated } from './lib/pages'

const routes: RouteRecordRaw[] = [...demo, ...app, ...auth, ...site, ...docs]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: withHome(routes),
  scrollBehavior: () => ({ top: 0 })
})

watchPages(router)
