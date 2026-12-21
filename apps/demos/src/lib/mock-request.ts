import { onScopeDispose, readonly, type Ref, ref } from 'vue'

export interface MockRequest {
  loading: Readonly<Ref<boolean>>
  run: (done?: () => void) => void
}

export function useMockRequest(ms = 700): MockRequest {
  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const run = (done?: () => void) => {
    if (loading.value) return
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
      done?.()
    }, ms)
  }
  onScopeDispose(() => clearTimeout(timer))
  return { loading: readonly(loading), run }
}

export function useMockSave(ms = 700): MockRequest {
  const loading = ref(false)
  const run = (done?: () => void) => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
      done?.()
    }, ms)
  }
  return { loading: readonly(loading), run }
}
