import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import { FORM_COPY, type FormCopy } from '../form-copy'

export function useFormCopy(
  labels: MaybeRefOrGetter<Partial<FormCopy> | undefined>
): ComputedRef<FormCopy> {
  return computed<FormCopy>(() => ({ ...FORM_COPY, ...toValue(labels) }))
}
