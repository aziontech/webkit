import { toast } from '@aziontech/ui/toast'
import {
  createRouter,
  createWebHistory,
  type RouteLocationNormalized,
  type RouteRecordRaw
} from 'vue-router'

import { acceptBasePaths } from './lib/in-app-links'
import { askBeforeLeaving } from './lib/leave'
import { openWithFullLoad } from './lib/missing-files'
import { watchPages, withHome } from './lib/pages'
import app from './routes/app'
import auth from './routes/auth'
import demo from './routes/demo'
import docs from './routes/docs'
import site from './routes/site'

const routes: RouteRecordRaw[] = [...demo, ...app, ...auth, ...site, ...docs]

const WAIT_FRAMES = 60

const nextFrame = () => new Promise((resolve) => globalThis.requestAnimationFrame(resolve))

async function showSection({ hash, fullPath }: RouteLocationNormalized) {
  const id = hash.slice(1)
  for (let frame = 0; frame < WAIT_FRAMES; frame += 1) {
    const section = document.getElementById(id)
    if (section) {
      section.scrollIntoView()
      return false
    }
    await nextFrame()
    if (router.currentRoute.value.fullPath !== fullPath) return false
  }
  return { top: 0 }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: withHome(routes),
  scrollBehavior: (to, _from, saved) => saved ?? (to.hash ? showSection(to) : { top: 0 })
})

acceptBasePaths(router)
askBeforeLeaving(router)
watchPages(router)
openWithFullLoad(router, () =>
  toast.error('The page could not be loaded. Check your connection, then try again.', {
    closable: true
  })
)

export default router
