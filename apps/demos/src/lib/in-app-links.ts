import { leavingLink } from '@aziontech/ui/utils/leave-link'
import { onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'

export function useInAppLinks() {
  const router = useRouter()
  const follow = (event: MouseEvent) => {
    const link = leavingLink(event)
    if (!link || event.defaultPrevented) return
    const url = new URL(link.href, globalThis.location.href)
    if (url.origin !== globalThis.location.origin) return
    event.preventDefault()
    const base = import.meta.env.BASE_URL.replace(/\/$/, '')
    const path =
      base && url.pathname.startsWith(`${base}/`) ? url.pathname.slice(base.length) : url.pathname
    router.push(`${path}${url.search}${url.hash}`)
  }
  onMounted(() => document.addEventListener('click', follow))
  onBeforeUnmount(() => document.removeEventListener('click', follow))
}
