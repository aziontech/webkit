import { computed, type ComputedRef } from 'vue'

import type { UseFieldControlReturn } from '../../../../composables/use-field-control'

/** Ids that describe a date trigger. */
export interface TriggerDescription {
  /** Id for the shown value while only the Field label names the trigger, so the value is not part of its name. */
  valueId: ComputedRef<string | undefined>
  /** Ids for the aria-describedby of the trigger. */
  describedBy: ComputedRef<string | undefined>
}

export const describeTrigger = (
  { field, controlId, describedBy }: UseFieldControlReturn,
  ariaLabel: () => string
): TriggerDescription => {
  const valueId = computed(() =>
    field?.labelId.value && !ariaLabel() ? `${controlId.value}-value` : undefined
  )
  return {
    valueId,
    describedBy: computed(
      () =>
        [valueId.value, describedBy.value, field?.requiredTextId?.value]
          .filter(Boolean)
          .join(' ') || undefined
    )
  }
}
