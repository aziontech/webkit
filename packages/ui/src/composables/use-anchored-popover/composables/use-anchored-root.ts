import { computed, type ComputedRef, useAttrs, useId } from 'vue'

export interface UseAnchoredRootReturn {
  /** The attributes the consumer set on the component. */
  attrs: Readonly<Record<string, unknown>>
  /** The id its parts derive theirs from. */
  uid: string
  /** The consumer's `data-testid`, or the component's own name. */
  testId: ComputedRef<string>
}

export function useAnchoredRoot(name: string): UseAnchoredRootReturn {
  const attrs = useAttrs()
  const uid = useId()
  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : name
  })
  return { attrs, uid, testId }
}
