import {
  installLeaveGuard,
  type LeaveGuardHook,
  leaveWithoutAsking
} from '@aziontech/ui/use-leave-guard'
import {
  isNavigationFailure,
  NavigationFailureType,
  type RouteLocationNormalized,
  type Router,
  useRoute,
  useRouter
} from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    keepsDraft?: boolean
  }
}

function keepsDraft(to: RouteLocationNormalized, from: RouteLocationNormalized): boolean {
  return to.meta.keepsDraft === true && to.matched.at(-2) === from.matched.at(-2)
}

export function askBeforeLeaving(router: Router) {
  installLeaveGuard({
    beforeEach: (hook: LeaveGuardHook) =>
      router.beforeEach((to, from) => keepsDraft(to, from) || hook(to, from))
  })
}

export async function reaches(router: Router, path: string): Promise<boolean> {
  return !isNavigationFailure(await router.push(path), NavigationFailureType.aborted)
}

export function useSettledLeave() {
  const route = useRoute()
  const router = useRouter()

  const leave = (path: string) => leaveWithoutAsking(() => router.push(path))

  const leaveLater = () => {
    const from = route.path
    return (path: string) => {
      if (route.path === from) void leave(path)
    }
  }

  return { leave, leaveLater }
}
