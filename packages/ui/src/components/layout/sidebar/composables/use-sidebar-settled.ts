import { onMounted, readonly, type Ref, ref } from 'vue'

export interface UseSidebarSettledReturn {
  hydrated: Readonly<Ref<boolean>>
  settled: Readonly<Ref<boolean>>
}

export function useSidebarSettled(): UseSidebarSettledReturn {
  const hydrated = ref(false)
  const settled = ref(false)

  const settle = () => {
    settled.value = true
  }

  onMounted(() => {
    hydrated.value = true
    const raf = globalThis.requestAnimationFrame
    if (typeof raf === 'function') raf(() => raf(settle))
    else settle()
  })

  return { hydrated: readonly(hydrated), settled: readonly(settled) }
}
