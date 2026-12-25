import { toast } from '@aziontech/ui/toast'
import { leaveWithoutAsking } from '@aziontech/ui/use-leave-guard'
import type { Router } from 'vue-router'

const KEY = 'azion-ui-demos:reloaded'
const MISSING =
  /dynamically imported module|importing a module script failed|unable to preload css|module script/i

export const isMissingFile = (error: unknown): boolean =>
  error instanceof Error && MISSING.test(error.message)

export function openWithFullLoad(router: Pick<Router, 'onError' | 'afterEach' | 'resolve'>) {
  router.onError((error, to) => {
    if (!isMissingFile(error)) return
    const { href } = router.resolve(to.fullPath)
    if (sessionStorage.getItem(KEY) === href) {
      toast.error('The page could not be loaded. Check your connection, then try again.', {
        closable: true
      })
      return
    }
    sessionStorage.setItem(KEY, href)
    void leaveWithoutAsking(() => globalThis.location.assign(href))
  })
  router.afterEach((_to, _from, failure) => {
    if (!failure) sessionStorage.removeItem(KEY)
  })
}
