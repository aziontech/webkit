<script setup lang="ts">
  import Drawer from '@aziontech/ui/drawer'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    sampleInvoices,
    samplePaymentInformation,
    samplePaymentMethods,
    sampleSubscription,
    sampleUpdatedAt
  } from '../blocks/account-billing.sample'
  import AccountBilling, {
    type BillingPaymentMethod,
    type BillingSubscription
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
  import AccountPaymentMethodCard, {
    type PaymentMethodCardValues
  } from '../blocks/account-payment-method-card.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: requesting, run } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || requesting.value)
  const error = computed(() =>
    state.value === 'error' && !requesting.value ? 'The server did not answer.' : ''
  )

  const freeSubscription: BillingSubscription = {
    ...sampleSubscription,
    plan: 'Free',
    nextChargeAmount: 0
  }
  const withoutRecords = (name: string) => ['loading', 'empty', 'error'].includes(name)
  const subscriptionOf = (name: string): BillingSubscription | null =>
    withoutRecords(name) ? null : { ...freeSubscription }
  const methodsOf = (name: string): BillingPaymentMethod[] =>
    withoutRecords(name) ? [] : samplePaymentMethods.map((method) => ({ ...method }))

  const subscription = ref<BillingSubscription | null>(subscriptionOf(state.value))
  const methods = ref<BillingPaymentMethod[]>(methodsOf(state.value))
  const invoices = computed(() => (withoutRecords(state.value) ? [] : sampleInvoices))
  const updatedAt = ref(sampleUpdatedAt)

  watch(state, (name) => {
    subscription.value = subscriptionOf(name)
    methods.value = methodsOf(name)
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

  const ADD_CARD_LABELS = {
    title: 'New card',
    formLabel: 'Add payment method',
    update: 'Add card'
  }

  const changePlanOpen = ref(false)
  const addCardOpen = ref(false)
  const addCardEditing = ref(false)
  const addingCard = ref(false)
  const upgrading = ref(false)
  const chosenPlan = ref('')

  const router = useRouter()

  const onRefresh = () =>
    run(() => {
      updatedAt.value = new Date()
      if (state.value === 'error') clear()
    })

  const methodPending = ref(false)
  const changeMethods = (change: (list: BillingPaymentMethod[]) => BillingPaymentMethod[]) => {
    methodPending.value = true
    setTimeout(() => {
      methods.value = change(methods.value)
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
      `Sales will email ${samplePaymentInformation.email} about the ${plan.name} plan.`,
      {
        closable: true
      }
    )
  }

  const openAddCard = () => {
    addCardEditing.value = true
    addCardOpen.value = true
  }

  watch(addCardEditing, (editing) => {
    if (!editing) addCardOpen.value = false
  })

  const brandOf = (number: string) => {
    const digits = number.replace(/\D/g, '')
    if (digits.startsWith('4')) return 'Visa'
    if (/^5[1-5]/.test(digits)) return 'Mastercard'
    if (/^3[47]/.test(digits)) return 'American Express'
    return 'Card'
  }

  const expiresOf = (expiry: string) => {
    const [month = '', year = ''] = expiry.split('/').map((part) => part.trim())
    return `${month} / ${year.length === 2 ? `20${year}` : year}`
  }

  const onUpgrade = (_event: Event, values: ChangePlanDrawerUpgrade) => {
    upgrading.value = true
    setTimeout(() => {
      if (values.card) {
        const brand = brandOf(values.card.number)
        methods.value = [
          ...methods.value.map((method) => ({ ...method, default: false })),
          {
            id: `pm-${Date.now().toString(36)}`,
            holder: values.card.holder,
            brand,
            last4: values.card.number.replace(/\D/g, '').slice(-4),
            expires: expiresOf(values.card.expiry),
            default: true
          }
        ]
      }
      if (chosenPlan.value) {
        const plan = samplePlans.find((item) => item.name === chosenPlan.value)
        const monthly = Number(plan?.card[values.period].value)
        const base = subscription.value ?? freeSubscription
        subscription.value = {
          ...base,
          plan: chosenPlan.value,
          nextChargeAmount: Number.isFinite(monthly)
            ? monthly * (values.period === 'yearly' ? 12 : 1)
            : base.nextChargeAmount
        }
      }
      upgrading.value = false
    }, 700)
  }

  const onAddCard = (_event: Event, values: PaymentMethodCardValues) => {
    addingCard.value = true
    setTimeout(() => {
      const last4 = values.number.replace(/\D/g, '').slice(-4)
      const brand = brandOf(values.number)
      methods.value = [
        ...methods.value,
        {
          id: `pm-${Date.now().toString(36)}`,
          holder: values.holder,
          brand,
          last4,
          expires: expiresOf(values.expiry),
          default: false
        }
      ]
      addingCard.value = false
      addCardOpen.value = false
      toast.success(`${brand} ending in ${last4} added.`, { closable: true })
    }, 700)
  }
</script>

<template>
  <AccountBilling
    :invoices="invoices"
    :payment-methods="methods"
    :subscription="subscription"
    :payment-information="samplePaymentInformation"
    :updated-at="updatedAt"
    :loading="loading"
    :error="error"
    :pending="methodPending"
    @refresh="onRefresh"
    @retry="onRefresh"
    @view-usage="router.push('/console/settings/usage')"
    @set-default="onSetDefault"
    @remove="onRemove"
    @change-plan="changePlanOpen = true"
    @add-payment-method="openAddCard"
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
  <Drawer
    v-model:open="addCardOpen"
    dismissible
    side="end"
    size="medium"
  >
    <Drawer.Content>
      <Drawer.Header>
        <Drawer.Title>Add payment method</Drawer.Title>
      </Drawer.Header>
      <Drawer.Body>
        <AccountPaymentMethodCard
          v-model:editing="addCardEditing"
          :card="
            defaultMethod ? { brand: defaultMethod.brand, last4: defaultMethod.last4 } : undefined
          "
          :loading="addingCard"
          :labels="ADD_CARD_LABELS"
          @submit="onAddCard"
        />
      </Drawer.Body>
    </Drawer.Content>
  </Drawer>
</template>
