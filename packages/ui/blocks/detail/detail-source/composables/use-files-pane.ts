import {
  computed,
  onMounted,
  onScopeDispose,
  readonly,
  type Ref,
  ref,
  type WritableComputedRef
} from 'vue'

export interface UseFilesPaneReturn {
  open: WritableComputedRef<boolean>
  compact: Readonly<Ref<boolean>>
  onFilePick: (folder: boolean) => void
}

export function useFilesPane(query = '(max-width: 767px)'): UseFilesPaneReturn {
  const shown = ref(true)
  const open = computed({ get: () => shown.value, set: (value: boolean) => (shown.value = value) })
  const compact = ref(false)
  let media: MediaQueryList | null = null
  const sync = () => {
    compact.value = Boolean(media?.matches)
    shown.value = !compact.value
  }
  onMounted(() => {
    media = globalThis.matchMedia?.(query) ?? null
    sync()
    media?.addEventListener('change', sync)
  })
  onScopeDispose(() => media?.removeEventListener('change', sync))
  const onFilePick = (folder: boolean) => {
    if (compact.value && !folder) shown.value = false
  }
  return { open, compact: readonly(compact), onFilePick }
}
