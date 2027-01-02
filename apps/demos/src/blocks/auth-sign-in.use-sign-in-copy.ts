import { useLocale } from '@aziontech/ui/use-locale'
import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import { resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'

export function useSignInCopy(
  labels: MaybeRefOrGetter<Partial<SignInCopy> | undefined>
): ComputedRef<SignInCopy> {
  const { locale } = useLocale()
  return computed(() => ({ ...resolveSignInCopy(locale.value), ...toValue(labels) }))
}
