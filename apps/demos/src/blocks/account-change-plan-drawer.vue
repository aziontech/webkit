<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import type { PaymentBrandId } from '@aziontech/ui/payment-brand'
  import type {
    PaymentCardFormSummary,
    PaymentCardFormValue
  } from '@aziontech/ui/payment-card-form'
  import { toast } from '@aziontech/ui/toast'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, onMounted, reactive, ref, useId, useTemplateRef, watch } from 'vue'

  import {
    addressOptionsOf,
    billingPeriodsOf,
    blankAddress,
    blankCard,
    cardFormIdsOf
  } from './account-change-plan-drawer.change-plan-card'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'
  import { useUpgradeCard } from './account-change-plan-drawer.use-upgrade-card'
  import ChangePlanCompare from './account-change-plan-drawer-change-plan-compare.vue'
  import UpgradeAddressCard from './account-change-plan-drawer-upgrade-address-card.vue'
  import UpgradeChargeCard from './account-change-plan-drawer-upgrade-charge-card.vue'
  import UpgradeFooter from './account-change-plan-drawer-upgrade-footer.vue'
  import UpgradeIncluded from './account-change-plan-drawer-upgrade-included.vue'
  import UpgradeLeaveDialog from './account-change-plan-drawer-upgrade-leave-dialog.vue'
  import UpgradePaymentCard from './account-change-plan-drawer-upgrade-payment-card.vue'
  import UpgradeTermsField from './account-change-plan-drawer-upgrade-terms-field.vue'

  /** How often the plan bills. */
  export type ChangePlanDrawerPeriod = 'monthly' | 'yearly'

  /** What a plan's button does. */
  export type ChangePlanDrawerPlanAction = 'current' | 'upgrade' | 'contact'

  /** One line of a feature list. */
  export interface ChangePlanDrawerFeature {
    /** What is included. */
    label: string
    /** The overage price or a detail, under the label. */
    description?: string
  }

  /** A plan's price for one billing period. */
  export interface ChangePlanDrawerPrice {
    /** The amount, or a word such as Free or Custom. */
    value: string
    /** Currency symbol before the amount. */
    prefix: string
    /** Unit after the amount. */
    suffix: string
    /** Whether the currency symbol shows. */
    showPrefix: boolean
    /** Whether the unit shows. */
    showSuffix: boolean
    /** One line under the price. */
    details: string
  }

  /** One tier in the plan drawer. */
  export interface ChangePlanDrawerPlan {
    /** Stable key. */
    id: string
    /** Tier name. */
    name: string
    /** Whether the account is on it. */
    current: boolean
    /** What its button does. */
    action: ChangePlanDrawerPlanAction
    /** Its button label. */
    actionLabel: string
    /** The line over its features. */
    featuresTitle: string
    /** What it includes. */
    features: ChangePlanDrawerFeature[]
    /** Its price per billing period. */
    card: Record<ChangePlanDrawerPeriod, ChangePlanDrawerPrice>
  }

  /** One line of the charge card. */
  export interface ChangePlanDrawerChargeRow {
    /** What is charged. */
    label: string
    /** The formatted amount. */
    value: string
    /** Unit after the amount, or empty. */
    suffix: string
  }

  /** The charge card for one billing period. */
  export interface ChangePlanDrawerCharges {
    /** The lines over the total. */
    rows: ChangePlanDrawerChargeRow[]
    /** The total and its unit. */
    total: { value: string; suffix: string }
    /** What the checkout charges today. */
    dueToday: string
  }

  /** A billing address. */
  export interface ChangePlanDrawerAddress {
    /** Country, or none chosen. */
    country: string | undefined
    /** Postal code. */
    postalCode: string
    /** State, or none chosen. */
    state: string | undefined
    /** City, or none chosen. */
    city: string | undefined
    /** Street and number. */
    line1: string
    /** Suite, floor or unit. */
    line2: string
  }

  /** A new card typed in the upgrade drawer: number and code in digits, expiry as MM/YY, country as an ISO code. */
  export type ChangePlanDrawerCard = PaymentCardFormValue

  /** What Upgrade submits. */
  export interface ChangePlanDrawerUpgrade {
    /** The billing period chosen. */
    period: ChangePlanDrawerPeriod
    /** The new card, typed or kept with Update, or null to charge the card on file. */
    card: ChangePlanDrawerCard | null
    /** The billing address. */
    address: ChangePlanDrawerAddress
  }

  /** The drawers' own copy; any key replaces the English default. */
  export type ChangePlanDrawerLabels = Partial<ChangePlanDrawerCopy>

  export interface ChangePlanDrawerProps {
    /** The tiers to compare. Left out, the plan drawer shows its empty state. */
    plans?: ChangePlanDrawerPlan[]
    /** What the upgrade includes. Left out, the list is hidden. */
    upgradeFeatures?: ChangePlanDrawerFeature[]
    /** The charge card per billing period. Left out, the Summary card says that there is no price yet. */
    charges?: Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges>
    /** The account address the billing address starts from. Left out, the address starts blank. */
    accountAddress?: ChangePlanDrawerAddress
    /** Last four digits of the card on file. Left out, the row says No card on file and Upgrade asks for a card. */
    cardLast4?: string
    /** Brand of the card on file, drawn by PaymentBrand. */
    cardBrand?: PaymentBrandId
    /** Checkout step: the charge card adds Due today and Upgrade requires the terms. */
    terms?: boolean
    /** The upgrade request is in flight; when it ends with no error or decline, both drawers close. */
    loading?: boolean
    /** The card was declined; the card fields open under the declined alert, with focus on the number. */
    declined?: boolean
    /** Why the upgrade failed; shown in an error toast with Try again. */
    error?: string
    /** Shows the block's own Change plan button; hide it when the page opens the drawer from its own control through v-model:open. */
    showTrigger?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: ChangePlanDrawerLabels
  }

  const props = withDefaults(defineProps<ChangePlanDrawerProps>(), {
    plans: () => [],
    upgradeFeatures: () => [],
    charges: undefined,
    accountAddress: undefined,
    cardLast4: '',
    cardBrand: 'visa',
    terms: false,
    loading: false,
    declined: false,
    error: '',
    showTrigger: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'plan-select': [event: MouseEvent, plan: ChangePlanDrawerPlan]
    upgrade: [event: Event, values: ChangePlanDrawerUpgrade]
  }>()

  defineSlots<{
    /** Replaces the Change plan button; `open` opens the plan drawer. */
    trigger?(props: { open: () => void }): unknown
  }>()

  const changePlanOpen = defineModel<boolean>('open', { default: false })
  const upgradeOpen = defineModel<boolean>('upgradeOpen', { default: false })

  const upgradeFormEl = ref<HTMLFormElement | null>(null)

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const startAddress = computed(() => props.accountAddress ?? blankAddress())
  const submitting = computed(() => props.loading)
  const chosenPlan = ref<ChangePlanDrawerPlan | null>(null)
  const currentPlanName = computed(() => props.plans.find((plan) => plan.current)?.name ?? '')
  const targetPlanName = computed(
    () => (chosenPlan.value ?? props.plans.find((plan) => plan.action === 'upgrade'))?.name ?? ''
  )

  const changePlanPeriod = ref<ChangePlanDrawerPeriod>('yearly')
  watch(changePlanOpen, (isOpen) => {
    if (isOpen) changePlanPeriod.value = 'yearly'
  })
  const choosePlan = (event: MouseEvent, plan: ChangePlanDrawerPlan) => {
    emit('plan-select', event, plan)
    if (plan.action === 'upgrade') {
      chosenPlan.value = plan
      upgradeOpen.value = true
    } else if (plan.action === 'contact') changePlanOpen.value = false
  }

  const upgradePeriod = ref<ChangePlanDrawerPeriod>('yearly')
  const termsAccepted = ref(false)
  const termsError = ref('')
  const billingPeriods = computed(() => billingPeriodsOf(copy.value))
  const addressOptions = computed(() => addressOptionsOf(copy.value))

  const editingCard = ref(false)
  const cardForm = ref<ChangePlanDrawerCard>(blankCard())
  const cardSummary = ref<PaymentCardFormSummary | null>(null)
  const cardDeclined = ref(false)
  const paymentCardEl = useTemplateRef<InstanceType<typeof UpgradePaymentCard>>('paymentCardEl')

  const ids = cardFormIdsOf(useId())
  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())
  const {
    shown: shownCard,
    newCard,
    validateCard,
    startEditingCard,
    cancelEditingCard,
    updateCard,
    resetCard,
    declineCard,
    commitCard
  } = useUpgradeCard(
    { editing: editingCard, form: cardForm, summary: cardSummary, declined: cardDeclined },
    {
      last4: () => props.cardLast4,
      brand: () => props.cardBrand,
      card: () => paymentCardEl.value,
      changeId: ids.change
    }
  )

  const address = reactive({ useAccountInformation: true, ...startAddress.value })
  watch(
    () => address.useAccountInformation,
    (useAccount) => Object.assign(address, useAccount ? startAddress.value : blankAddress())
  )
  const leaveGuard = useLeaveGuard(
    () => [upgradePeriod.value, address, newCard.value, termsAccepted.value],
    { enabled: () => upgradeOpen.value && !submitting.value }
  )
  const requestUpgradeOpen = async (next: boolean) => {
    if (next) upgradeOpen.value = true
    else if (await leaveGuard.confirmLeave()) upgradeOpen.value = false
  }
  watch(upgradeOpen, (isOpen) => {
    if (!isOpen) return
    upgradePeriod.value = 'yearly'
    address.useAccountInformation = true
    Object.assign(address, startAddress.value)
    termsAccepted.value = false
    termsError.value = ''
    resetCard()
    leaveGuard.commit()
  })

  const UPGRADE_TOAST = 'upgrade-result'

  const submitUpgrade = (event: Event) => {
    if (submitting.value) return
    cardDeclined.value = false
    if (!newCard.value && !shownCard.value.last4) {
      startEditingCard()
      return
    }
    if (editingCard.value && !validateCard()) return
    if (props.terms && !termsAccepted.value) {
      termsError.value = copy.value.termsRequired
      focusById(ids.terms)
      return
    }
    toast.dismiss(UPGRADE_TOAST)
    emit('upgrade', event, {
      period: upgradePeriod.value,
      card: newCard.value ? { ...newCard.value } : null,
      address: {
        country: address.country,
        postalCode: address.postalCode,
        state: address.state,
        city: address.city,
        line1: address.line1,
        line2: address.line2
      }
    })
  }

  const showFailure = (message: string) =>
    toast.error(copy.value.upgradeFailed(currentPlanName.value), {
      id: UPGRADE_TOAST,
      description: message,
      action: {
        label: copy.value.retry,
        onClick: (event: MouseEvent) => submitUpgrade(event)
      }
    })

  watch(
    () => props.declined,
    (declined) => {
      if (declined) declineCard()
    }
  )

  watch(
    () => props.error,
    (message) => {
      if (message) showFailure(message)
    }
  )

  onMounted(() => {
    if (props.declined) declineCard()
    if (props.error) showFailure(props.error)
  })

  watch(
    () => props.loading,
    (now, before) => {
      if (now || !before || props.error || props.declined) return
      commitCard()
      upgradeOpen.value = false
      changePlanOpen.value = false
      toast.success(copy.value.upgraded(targetPlanName.value), { id: UPGRADE_TOAST })
    }
  )

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.upgrade,
    group: copy.value.shortcutGroup,
    element: upgradeFormEl,
    when: () => upgradeOpen.value && !submitting.value,
    handler: () => upgradeFormEl.value?.requestSubmit()
  })
</script>

<template>
  <slot
    name="trigger"
    :open="() => (changePlanOpen = true)"
  >
    <Button
      v-if="showTrigger"
      data-block="account/account-change-plan-drawer"
      :label="copy.changePlan"
      variant="outline"
      size="medium"
      @click="changePlanOpen = true"
    />
  </slot>

  <ChangePlanCompare
    data-block="account/account-change-plan-drawer"
    v-model:open="changePlanOpen"
    v-model:period="changePlanPeriod"
    :plans="plans"
    :periods="billingPeriods"
    :labels="labels"
    @choose="choosePlan"
  />

  <Drawer
    data-block="account/account-change-plan-drawer"
    :open="upgradeOpen"
    size="large"
    side="end"
    @update:open="requestUpgradeOpen"
  >
    <DrawerContent>
      <form
        ref="upgradeFormEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.upgradeTitle(targetPlanName)"
        novalidate
        @submit.prevent="submitUpgrade"
      >
        <PanelHeader class="w-full">
          <DrawerTitle>{{ copy.upgradeTitle(targetPlanName) }}</DrawerTitle>
        </PanelHeader>
        <PanelBody>
          <div
            class="@container w-full scroll-mt-(--spacing-lg) outline-none"
            tabindex="-1"
            data-autofocus
          >
            <div
              class="grid grid-cols-1 gap-(--spacing-lg) @3xl:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] @3xl:gap-(--spacing-xl)"
            >
              <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
                <UpgradeChargeCard
                  v-model:period="upgradePeriod"
                  :charge-cards="charges"
                  :billing-periods="billingPeriods"
                  :terms="terms"
                  :labels="labels"
                />
                <UpgradePaymentCard
                  ref="paymentCardEl"
                  v-model:form="cardForm"
                  :ids="ids"
                  :labels="labels"
                  :editing="editingCard"
                  :card-on-file="shownCard.last4"
                  :card-brand="shownCard.brand"
                  :declined="cardDeclined"
                  :submitting="submitting"
                  :current-plan-name="currentPlanName"
                  @start="startEditingCard"
                  @cancel="cancelEditingCard"
                  @update="updateCard"
                  @card-change="(summary: PaymentCardFormSummary) => (cardSummary = summary)"
                />
                <UpgradeAddressCard
                  :country-options="addressOptions.countries"
                  :state-options="addressOptions.states"
                  :city-options="addressOptions.cities"
                  :labels="labels"
                  :address="address"
                  :account-information="!!accountAddress"
                  :submitting="submitting"
                />
                <UpgradeTermsField
                  v-if="terms"
                  v-model:accepted="termsAccepted"
                  v-model:error="termsError"
                  :ids="ids"
                  :submitting="submitting"
                  :labels="labels"
                />
              </div>
              <UpgradeIncluded
                v-if="upgradeFeatures.length"
                :included-features="upgradeFeatures"
                :labels="labels"
              />
            </div>
          </div>
        </PanelBody>
        <UpgradeFooter
          :submitting="submitting"
          :labels="labels"
          @cancel="requestUpgradeOpen(false)"
        />
      </form>
    </DrawerContent>
  </Drawer>
  <UpgradeLeaveDialog
    data-block="account/account-change-plan-drawer"
    :guard="leaveGuard"
  />
</template>
