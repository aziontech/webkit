import { getCurrentInstance, onMounted, readonly, type Ref, ref } from 'vue'

export function useInteractive(): Readonly<Ref<boolean>> {
  const prerendered = import.meta.env.SSR || Boolean(getCurrentInstance()?.vnode.el)
  const interactive = ref(!prerendered)
  onMounted(() => {
    interactive.value = true
  })
  return readonly(interactive)
}
