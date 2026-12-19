import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onMounted,
  ref,
  toValue,
  watch
} from 'vue'

export interface UseFilePreviewRemoteReturn {
  host: ComputedRef<string>
  held: ComputedRef<boolean>
  load: () => void
}

export function useFilePreviewRemote(
  src: MaybeRefOrGetter<string>,
  defer: MaybeRefOrGetter<boolean>
): UseFilePreviewRemoteReturn {
  const pageOrigin = ref('')
  const loaded = ref(false)

  onMounted(() => {
    pageOrigin.value = globalThis.location?.origin ?? ''
  })

  watch(
    () => toValue(src),
    () => {
      loaded.value = false
    }
  )

  const host = computed(() => {
    const value = toValue(src)
    if (!/^https?:\/\//i.test(value)) return ''
    try {
      const url = new URL(value)
      return url.origin === pageOrigin.value ? '' : url.host
    } catch {
      return ''
    }
  })

  const held = computed(() => toValue(defer) && !loaded.value && host.value !== '')

  return {
    host,
    held,
    load: () => {
      loaded.value = true
    }
  }
}
