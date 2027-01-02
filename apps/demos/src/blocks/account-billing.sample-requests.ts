import { toast } from '@aziontech/ui/toast'
import { onScopeDispose, reactive } from 'vue'

import { methodFromCard } from './account-billing.billing-card'
import { BILLING_COPY as copy } from './account-billing.billing-copy'
import { methodLabel } from './account-billing.billing-format'
import {
  sampleInvoices,
  samplePaymentInformation,
  samplePaymentMethods,
  sampleSubscription,
  sampleUpdatedAt,
  sampleUsage
} from './account-billing.sample'
import type {
  BillingCardValues,
  BillingPaymentInformation,
  BillingPaymentMethod
} from './account-billing.vue'

export function useSampleBilling() {
  const page = reactive({
    subscription: sampleSubscription,
    invoices: sampleInvoices,
    paymentMethods: samplePaymentMethods,
    paymentInformation: samplePaymentInformation,
    usage: sampleUsage,
    updatedAt: sampleUpdatedAt,
    pending: false,
    deleting: false,
    saving: false
  })
  let timer: ReturnType<typeof setTimeout> | undefined
  const answer = (flag: 'pending' | 'deleting' | 'saving', done: () => void) => {
    page[flag] = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      done()
      page[flag] = false
    }, 700)
  }
  onScopeDispose(() => clearTimeout(timer))

  const setDefault = (_event: Event, method: BillingPaymentMethod) =>
    answer('pending', () => {
      page.paymentMethods = page.paymentMethods.map((item) => ({
        ...item,
        default: item.id === method.id
      }))
    })

  const remove = (_event: Event, method: BillingPaymentMethod) =>
    answer('deleting', () => {
      page.paymentMethods = page.paymentMethods.filter((item) => item.id !== method.id)
    })

  const addCard = (_event: Event, values: BillingCardValues) =>
    answer('saving', () => {
      const method = methodFromCard(values, `pm-${Date.now()}`)
      const kept = page.paymentMethods.map((item) => ({
        ...item,
        default: item.default && !method.default
      }))
      page.paymentMethods = [...kept, method]
      toast.success(copy.methodAdded(methodLabel(method)), {
        description: method.default ? copy.defaultSetDescription : undefined
      })
    })

  const saveInformation = (_event: Event, values: BillingPaymentInformation) =>
    answer('saving', () => {
      page.paymentInformation = values
      toast.success(copy.informationUpdated)
    })

  return {
    page,
    on: {
      'set-default': setDefault,
      remove,
      'add-payment-method': addCard,
      'update-payment-information': saveInformation
    }
  }
}
