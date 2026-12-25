<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import { methodFromCard } from '../blocks/account-billing.billing-card'
  import { BILLING_COPY } from '../blocks/account-billing.billing-copy'
  import { cycleLabel, methodLabel, statusLabel } from '../blocks/account-billing.billing-format'
  import { sampleInvoices, sampleUpdatedAt } from '../blocks/account-billing.sample'
  import AccountBilling, {
    type BillingCardValues,
    type BillingPaymentInformation,
    type BillingPaymentMethod
  } from '../blocks/account-billing.vue'
  import {
    sampleAccountAddress,
    sampleCharges,
    samplePlans,
    sampleUpgradeFeatures
  } from '../blocks/account-change-plan-drawer.sample'
  import AccountChangePlanDrawer, {
    type ChangePlanDrawerPlan,
    type ChangePlanDrawerUpgrade
  } from '../blocks/account-change-plan-drawer.vue'
  import { billing, type BillingRecords, freeSubscription } from '../lib/account'
  import { useDemoState } from '../lib/demo-state'
  import { pdfHref } from '../lib/download'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: requesting, run } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || requesting.value)
  const error = computed(() =>
    state.value === 'error' && !requesting.value ? 'The server did not answer.' : ''
  )

  const blank = computed(() => ['loading', 'empty', 'error'].includes(state.value))
  const blankRecords = ref<BillingRecords | null>(null)
  const records = computed<BillingRecords>({
    get: () =>
      blank.value
        ? (blankRecords.value ?? { ...billing.value, subscription: null, methods: [] })
        : billing.value,
    set: (next) => {
      if (blank.value) blankRecords.value = next
      else billing.value = next
    }
  })
  const subscription = computed(() => records.value.subscription)
  const methods = computed(() => records.value.methods)
  const change = (patch: Partial<BillingRecords>) => {
    records.value = { ...records.value, ...patch }
  }

  const accountInvoices = sampleInvoices.map((invoice) => ({
    ...invoice,
    pdfHref: pdfHref([
      `Invoice ${invoice.id}`,
      `Billing date: ${invoice.billedAt.toISOString().slice(0, 10)}`,
      `Plan: ${invoice.plan}, ${cycleLabel(BILLING_COPY, invoice.cycle)}`,
      `Seats: ${invoice.seats}`,
      `Amount: $${invoice.amount.toFixed(2)}`,
      `Payment method: ${invoice.brand} ending in ${invoice.paymentMethod.slice(-4)}`,
      `Status: ${statusLabel(BILLING_COPY, invoice.status)}`
    ])
  }))
  const invoices = computed(() => (blank.value ? [] : accountInvoices))
  const updatedAt = ref(sampleUpdatedAt)

  watch(state, () => {
    blankRecords.value = null
  })

  const defaultMethod = computed(() => methods.value.find((method) => method.default))

  const plans = computed<ChangePlanDrawerPlan[]>(() =>
    samplePlans.map((plan) => {
      if (plan.name === (subscription.value?.plan ?? 'Free')) {
        return { ...plan, current: true, action: 'current', actionLabel: 'Current plan' }
      }
      if (plan.action === 'current') {
        return { ...plan, current: false, action: 'contact', actionLabel: 'Contact sales' }
      }
      return { ...plan, current: false }
    })
  )

  const changePlanOpen = ref(false)
  const saving = ref(false)
  const upgrading = ref(false)
  const chosenPlan = ref('')

  const router = useRouter()

  const onRefresh = () =>
    run(() => {
      updatedAt.value = new Date()
      if (state.value === 'error') clear()
    })

  const methodPending = ref(false)
  const changeMethods = (next: (list: BillingPaymentMethod[]) => BillingPaymentMethod[]) => {
    methodPending.value = true
    setTimeout(() => {
      change({ methods: next(methods.value) })
      methodPending.value = false
    }, 600)
  }

  const onSetDefault = (_event: Event, picked: BillingPaymentMethod) =>
    changeMethods((list) => list.map((method) => ({ ...method, default: method.id === picked.id })))

  const onRemove = (_event: Event, removed: BillingPaymentMethod) =>
    changeMethods((list) => list.filter((method) => method.id !== removed.id))

  const onPlanSelect = (_event: MouseEvent, plan: ChangePlanDrawerPlan) => {
    if (plan.action === 'upgrade') chosenPlan.value = plan.name
    if (plan.action !== 'contact') return
    toast.success(
      `Sales will email ${records.value.information.email} about the ${plan.name} plan.`,
      {
        closable: true
      }
    )
  }

  const withCard = (list: BillingPaymentMethod[], card: BillingPaymentMethod) => [
    ...(card.default ? list.map((method) => ({ ...method, default: false })) : list),
    card
  ]

  const cardId = () => `pm-${Date.now().toString(36)}`

  const onUpgrade = (_event: Event, values: ChangePlanDrawerUpgrade) => {
    upgrading.value = true
    setTimeout(() => {
      if (values.card) {
        const card = methodFromCard({ ...values.card, default: true }, cardId())
        change({ methods: withCard(methods.value, card) })
      }
      if (chosenPlan.value) {
        const plan = samplePlans.find((item) => item.name === chosenPlan.value)
        const monthly = Number(plan?.card[values.period].value)
        const base = subscription.value ?? freeSubscription
        change({
          subscription: {
            ...base,
            plan: chosenPlan.value,
            nextChargeAmount: Number.isFinite(monthly)
              ? monthly * (values.period === 'yearly' ? 12 : 1)
              : base.nextChargeAmount
          }
        })
      }
      upgrading.value = false
    }, 700)
  }

  const save = (done: () => void) => {
    saving.value = true
    setTimeout(() => {
      done()
      saving.value = false
    }, 700)
  }

  const onAddCard = (_event: Event, values: BillingCardValues) =>
    save(() => {
      const first = !methods.value.length
      const card = methodFromCard({ ...values, default: values.default || first }, cardId())
      change({ methods: withCard(methods.value, card) })
      toast.success(BILLING_COPY.methodAdded(methodLabel(card)), {
        description: card.default ? BILLING_COPY.defaultSetDescription : undefined,
        closable: true
      })
    })

  const onInformation = (_event: Event, values: BillingPaymentInformation) =>
    save(() => {
      change({ information: { ...values } })
      toast.success(BILLING_COPY.informationUpdated, { closable: true })
    })
</script>

<template>
  <AccountBilling
    :invoices="invoices"
    :payment-methods="methods"
    :subscription="subscription"
    :payment-information="records.information"
    :updated-at="updatedAt"
    :loading="loading"
    :error="error"
    :pending="methodPending"
    :saving="saving"
    @refresh="onRefresh"
    @retry="onRefresh"
    @view-usage="router.push('/console/settings/usage')"
    @set-default="onSetDefault"
    @remove="onRemove"
    @change-plan="changePlanOpen = true"
    @add-payment-method="onAddCard"
    @update-payment-information="onInformation"
  />
  <AccountChangePlanDrawer
    v-model:open="changePlanOpen"
    :show-trigger="false"
    :plans="plans"
    :upgrade-features="sampleUpgradeFeatures"
    :charges="sampleCharges"
    :account-address="sampleAccountAddress"
    :card-last4="defaultMethod?.last4 ?? ''"
    :loading="upgrading"
    @plan-select="onPlanSelect"
    @upgrade="onUpgrade"
  />
</template>
