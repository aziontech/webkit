<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { methodFromCard } from '../blocks/account-billing.billing-card'
  import { methodLabel } from '../blocks/account-billing.billing-format'
  import {
    sampleInvoices,
    samplePaymentInformation,
    samplePaymentMethods,
    sampleSubscription,
    sampleUpdatedAt,
    sampleUsage
  } from '../blocks/account-billing.sample'
  import AccountBilling, {
    type BillingCardValues,
    type BillingPaymentInformation,
    type BillingPaymentMethod,
    type BillingTab
  } from '../blocks/account-billing.vue'

  const router = useRouter()
  const tab = ref<BillingTab>('plan')
  const loading = ref(false)
  const saving = ref(false)
  const paymentMethods = ref<BillingPaymentMethod[]>([...samplePaymentMethods])
  const paymentInformation = ref<BillingPaymentInformation>({ ...samplePaymentInformation })
  let refreshTimer: ReturnType<typeof setTimeout> | undefined
  let saveTimer: ReturnType<typeof setTimeout> | undefined

  const save = (apply: () => void) => {
    saving.value = true
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      apply()
      saving.value = false
    }, 600)
  }

  const onAddPaymentMethod = (_event: Event, card: BillingCardValues) => {
    save(() => {
      const method = methodFromCard(card, `pm-${Date.now()}`)
      const kept = method.default
        ? paymentMethods.value.map((item) => ({ ...item, default: false }))
        : paymentMethods.value
      paymentMethods.value = [...kept, method]
      toast.success(`${methodLabel(method)} added.`, { closable: true })
    })
  }

  const onUpdatePaymentInformation = (_event: Event, values: BillingPaymentInformation) => {
    save(() => {
      paymentInformation.value = values
      toast.success('Payment information updated.', { closable: true })
    })
  }

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onSetDefault = (_event: Event, method: BillingPaymentMethod) => {
    toast.success(`${methodLabel(method)} is now the default.`, {
      description: 'The next invoice is charged to this card.',
      closable: true
    })
  }

  const onRemove = (_event: Event, method: BillingPaymentMethod) => {
    toast.success(`${methodLabel(method)} removed.`, { closable: true })
  }
</script>

<template>
  <AccountBilling
    v-model:tab="tab"
    :invoices="sampleInvoices"
    :payment-methods="paymentMethods"
    :subscription="sampleSubscription"
    :usage="sampleUsage"
    :payment-information="paymentInformation"
    :updated-at="sampleUpdatedAt"
    :loading="loading"
    :saving="saving"
    @refresh="refresh"
    @retry="refresh"
    @set-default="onSetDefault"
    @remove="onRemove"
    @change-plan="router.push('/app/account/billing/change-plan')"
    @view-usage="router.push('/app/account/usage')"
    @add-payment-method="onAddPaymentMethod"
    @update-payment-information="onUpdatePaymentInformation"
  />
</template>
