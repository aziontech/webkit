import { toast } from '@aziontech/ui/toast'
import { ref, toValue, watch } from 'vue'

import type { BillingCopy } from './account-billing.billing-copy'
import { methodLabel } from './account-billing.billing-format'
import type { BillingPaymentMethod } from './account-billing.vue'

export type BillingMethodActionType = 'set-default' | 'remove'

export interface UseBillingMethodActionsOptions {
  /** The app is carrying out the last action. */
  pending: () => boolean
  /** Why the last action failed. */
  actionError: () => string
  /** The page copy. */
  copy: () => BillingCopy
  /** Emits the action's event. */
  send: (type: BillingMethodActionType, event: Event, method: BillingPaymentMethod) => void
}

export interface UseBillingMethodActionsReturn {
  /** Makes a card the default one. */
  setDefault: (event: Event, method: BillingPaymentMethod) => void
  /** Removes a card, after its confirmation. */
  remove: (event: Event, method: BillingPaymentMethod) => void
}

export function useBillingMethodActions(
  options: UseBillingMethodActionsOptions
): UseBillingMethodActionsReturn {
  const lastAction = ref<{ type: BillingMethodActionType; method: BillingPaymentMethod } | null>(
    null
  )

  const succeed = (type: BillingMethodActionType, method: BillingPaymentMethod) => {
    const copy = toValue(options.copy)
    const label = methodLabel(method)
    if (type === 'set-default')
      toast.success(copy.defaultSet(label), { description: copy.defaultSetDescription })
    else toast.success(copy.methodRemoved(label))
  }

  const sendAndWait = (
    type: BillingMethodActionType,
    event: Event,
    method: BillingPaymentMethod
  ) => {
    lastAction.value = { type, method }
    options.send(type, event, method)
  }

  watch(options.pending, (now, before) => {
    const action = lastAction.value
    if (!before || now || !action) return
    lastAction.value = null
    const copy = options.copy()
    const error = options.actionError()
    if (error) {
      toast.error(copy.methodActionFailed(methodLabel(action.method)), {
        description: error,
        action: {
          label: copy.retry,
          onClick: (event: MouseEvent) => sendAndWait(action.type, event, action.method)
        }
      })
      return
    }
    succeed(action.type, action.method)
  })

  return {
    setDefault: (event, method) => sendAndWait('set-default', event, method),
    remove: (event, method) => sendAndWait('remove', event, method)
  }
}
