import { computed, type ComputedRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export interface DemoState {
  state: ComputedRef<string>
  clear: () => void
}

export function useDemoState(): DemoState {
  const route = useRoute()
  const router = useRouter()
  const state = computed(() => (typeof route.query.state === 'string' ? route.query.state : ''))
  const clear = () => {
    const { state: _state, ...query } = route.query
    void router.replace({ path: route.path, query, hash: route.hash })
  }
  return { state, clear }
}
