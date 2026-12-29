import { toast } from '@aziontech/ui/toast'
import { computed, type Ref, ref, watch, type WritableComputedRef } from 'vue'

import type { BillingCopy } from './account-billing.billing-copy'
import { methodLabel } from './account-billing.billing-format'
import type { BillingPaymentMethod } from './account-billing.vue'

export interface UseBillingMethodActionsOptions {
  /** The cards the app lists. */
  methods: () => BillingPaymentMethod[]
  /** The app is carrying out the last Set as default. */
  pending: () => boolean
  /** Why the last Set as default failed. */
  actionError: () => string
  /** The app is carrying out the removal. */
  deleting: () => boolean
  /** Why the removal was refused. */
  deleteError: () => string
  /** The page copy. */
  copy: () => BillingCopy
  /** Emits Set as default. */
  sendDefault: (event: Event, method: BillingPaymentMethod) => void
  /** Emits a confirmed removal. */
  sendRemove: (event: Event, method: BillingPaymentMethod) => void
}

export interface UseBillingMethodActionsReturn {
  /** Makes a card the default one. */
  setDefault: (event: Event, method: BillingPaymentMethod) => void
  /** Opens the remove dialog on a card. */
  askRemoval: (method: BillingPaymentMethod) => void
  /** Sends the removal the dialog confirmed. */
  remove: (event: Event) => void
  /** The remove dialog is open. */
  removeOpen: WritableComputedRef<boolean>
  /** Why the last removal was refused, for the dialog; empty again when the dialog opens. */
  removeFailure: Readonly<Ref<string>>
  /** The card the dialog asks about, by name. */
  removeLabel: Readonly<Ref<string>>
}

const useDefaultMethod = (options: UseBillingMethodActionsOptions) => {
  const last = ref<BillingPaymentMethod | null>(null)

  const setDefault = (event: Event, method: BillingPaymentMethod) => {
    last.value = method
    options.sendDefault(event, method)
  }

  watch(options.pending, (now, before) => {
    const method = last.value
    if (!before || now || !method) return
    last.value = null
    const copy = options.copy()
    const label = methodLabel(method)
    const error = options.actionError()
    if (error)
      toast.error(copy.methodActionFailed(label), {
        description: error,
        action: { label: copy.retry, onClick: (event: MouseEvent) => setDefault(event, method) }
      })
    else toast.success(copy.defaultSet(label), { description: copy.defaultSetDescription })
  })

  return setDefault
}

export function useBillingMethodActions(
  options: UseBillingMethodActionsOptions
): UseBillingMethodActionsReturn {
  const setDefault = useDefaultMethod(options)

  const target = ref<BillingPaymentMethod | null>(null)
  const dialogOpen = ref(false)
  const removeOpen = computed({
    get: () => dialogOpen.value,
    set: (open: boolean) => {
      dialogOpen.value = open
    }
  })
  const failure = ref('')
  const removeLabel = computed(() => (target.value ? methodLabel(target.value) : ''))
  const gone = computed(
    () =>
      target.value !== null && !options.methods().some((method) => method.id === target.value?.id)
  )

  watch(gone, (isGone) => {
    if (isGone) dialogOpen.value = false
  })
  watch([options.deleting, options.deleteError], ([busy, message], [wasBusy]) => {
    failure.value = busy || !dialogOpen.value ? '' : message
    if (!wasBusy || busy || message) return
    dialogOpen.value = false
    if (target.value) toast.success(options.copy().methodRemoved(removeLabel.value))
  })

  const askRemoval = (method: BillingPaymentMethod) => {
    target.value = method
    failure.value = ''
    dialogOpen.value = true
  }

  const remove = (event: Event) => {
    if (target.value && !options.deleting()) options.sendRemove(event, target.value)
  }

  return {
    setDefault,
    askRemoval,
    remove,
    removeOpen,
    removeFailure: computed(() => failure.value),
    removeLabel
  }
}
