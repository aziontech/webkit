import { computed, type ComputedRef, type MaybeRefOrGetter, ref, toValue } from 'vue'

export interface UseGenerativeViewHoldReturn {
  /** The hosts the held sources load from; `''` stands for a path on this site. */
  hosts: ComputedRef<string[]>
  /** A source loads from a host the reader has not let load yet. */
  held: ComputedRef<boolean>
  /** Lets every host shown load. */
  load: () => void
}

function hostOf(source: string): string {
  if (!/^https?:\/\//i.test(source)) return ''
  try {
    return new URL(source).host
  } catch {
    return ''
  }
}

export function useGenerativeViewHold(
  sources: MaybeRefOrGetter<readonly string[]>
): UseGenerativeViewHoldReturn {
  const loaded = ref<string[]>([])

  const hosts = computed(() => [...new Set(toValue(sources).map(hostOf))])

  const held = computed(() => hosts.value.some((host) => !loaded.value.includes(host)))

  return {
    hosts,
    held,
    load: () => {
      loaded.value = [...new Set([...loaded.value, ...hosts.value])]
    }
  }
}
