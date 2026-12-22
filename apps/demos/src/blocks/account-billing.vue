<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import { type PaymentCardFormValue } from '@aziontech/ui/payment-card-form'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import { methodFromCard } from './account-billing.billing-card'
  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import { formatUpdatedAt, methodLabel } from './account-billing.billing-format'
  import {
    sampleInvoices,
    samplePaymentInformation,
    samplePaymentMethods,
    sampleSubscription,
    sampleUpdatedAt,
    sampleUsage
  } from './account-billing.sample'
  import { useBillingMethodActions } from './account-billing.use-billing-method-actions'
  import { useCloseWhenSaved } from './account-billing.use-close-when-saved'
  import BillingCardDrawer from './account-billing-billing-card-drawer.vue'
  import BillingInformationDrawer from './account-billing-billing-information-drawer.vue'
  import BillingInvoices from './account-billing-billing-invoices.vue'
  import BillingLoadError from './account-billing-billing-load-error.vue'
  import BillingPaymentDetails from './account-billing-billing-payment-details.vue'
  import BillingPaymentMethods from './account-billing-billing-payment-methods.vue'
  import BillingPlanCards from './account-billing-billing-plan-cards.vue'
  import BillingPlanUpgrade from './account-billing-billing-plan-upgrade.vue'

  /** The page's tabs. */
  export type BillingTab = 'plan' | 'invoices' | 'payment-methods'

  /** How an invoice was settled; the table shows it in the reader's language. */
  export type BillingInvoiceStatus = 'paid' | 'refunded' | 'overdue'

  /** How often the plan bills; the table shows it in the reader's language. */
  export type BillingCycle = 'monthly' | 'yearly'

  /** One row of the invoices table. */
  export interface BillingInvoice {
    /** Invoice ID, the row key and the PDF name. */
    id: string
    /** Sequential invoice number. */
    number: number
    /** Plan billed. */
    plan: string
    /** Billing cycle. */
    cycle: BillingCycle
    /** Seats billed. */
    seats: number
    /** When the invoice was issued. */
    billedAt: Date
    /** Amount charged, in the account currency. */
    amount: number
    /** Brand of the card charged, for its plate. */
    brand: string
    /** The card charged, as brand and last four. */
    paymentMethod: string
    /** How it was settled. */
    status: BillingInvoiceStatus
    /** Where the invoice PDF downloads from; empty shows no download button. */
    pdfHref?: string
  }

  /** One card on file. */
  export interface BillingPaymentMethod {
    /** Stable key. */
    id: string
    /** Name on the card. */
    holder: string
    /** Card brand. */
    brand: string
    /** Last four digits. */
    last4: string
    /** Expiration, as month and year. */
    expires: string
    /** Whether invoices are charged to it. */
    default: boolean
  }

  /** The current plan and its next charge. */
  export interface BillingSubscription {
    /** Plan name. */
    plan: string
    /** When the plan started. */
    startedAt: Date
    /** When the next charge runs. */
    nextChargeAt: Date
    /** What the next charge bills. */
    nextChargeAmount: number
  }

  /** One counter the plan bills this cycle, shown in the usage strip of the Plan tab. */
  export interface BillingUsageMetric {
    /** Stable id. */
    id: string
    /** What is counted. */
    label: string
    /** The window or scope of the count. */
    description: string
    /** The count, already formatted. */
    value: string
    /** Glyph of the product it counts. */
    icon: string
  }

  /** Where invoices go and whether the plan renews. */
  export interface BillingPaymentInformation {
    /** Email invoices are sent to. */
    email: string
    /** Whether the plan renews on its own. */
    autoRenewal: boolean
    /** Billing address, on one line. */
    address: string
    /** Tax ID; empty shows the empty-value marker. */
    taxId: string
  }

  /** The page's own copy; any key replaces the English default. */
  export type BillingLabels = Partial<BillingCopy>
  /** A new card, as typed in Add payment method: the `PaymentCardForm` value and the default flag. */
  export interface BillingCardValues extends PaymentCardFormValue {
    /** Whether invoices are charged to it from now on. */
    default: boolean
  }

  export interface BillingProps {
    /** The invoices; filtered, sorted and paged in the browser. Left out, the sample renders. */
    invoices?: BillingInvoice[]
    /** The cards on file. Left out, the sample renders. */
    paymentMethods?: BillingPaymentMethod[]
    /** The current plan; `null` when the account has no subscription, which shows Choose a plan. Left out with no other data, the sample renders. */
    subscription?: BillingSubscription | null
    /** The counters the plan bills this cycle; empty hides the usage strip. Left out, the sample renders. */
    usage?: BillingUsageMetric[]
    /** Where invoices go. Left out, the sample renders. */
    paymentInformation?: BillingPaymentInformation
    /** When the data was fetched. Left out, the sample time renders with the sample and nothing with your data. */
    updatedAt?: Date
    /** The filter the invoices open with. */
    defaultQuery?: PropertyFilterQuery
    /** A request is in flight: skeletons and loading rows. */
    loading?: boolean
    /** Why the billing data could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Try again. */
    error?: ResourceErrorInput
    /** The app is carrying out the last Set as default or Remove; its toast waits for it. */
    pending?: boolean
    /** Why that change failed, shown in a danger toast with Try again. */
    actionError?: string
    /** A drawer's save is in flight: its fields lock and its submit spins; the drawer closes when it ends with no `saveError`. */
    saving?: boolean
    /** Why the save failed; a danger alert in the open drawer, which stays open with the entries kept. */
    saveError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: BillingLabels
  }

  const props = withDefaults(defineProps<BillingProps>(), {
    invoices: undefined,
    paymentMethods: undefined,
    subscription: undefined,
    usage: undefined,
    paymentInformation: undefined,
    updatedAt: undefined,
    defaultQuery: () => ({ tokens: [], operation: 'and' }),
    loading: false,
    error: '',
    pending: false,
    actionError: '',
    saving: false,
    saveError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'set-default': [event: Event, method: BillingPaymentMethod]
    remove: [event: Event, method: BillingPaymentMethod]
    'change-plan': [event: MouseEvent]
    'view-usage': [event: MouseEvent]
    'add-payment-method': [event: Event, values: BillingCardValues]
    'update-payment-information': [event: Event, values: BillingPaymentInformation]
  }>()

  const activeTab = defineModel<BillingTab>('tab', { default: 'plan' })

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const { formatDate: formatLocaleDate } = useLocale()

  const updatedFormat = (value: Date) => formatUpdatedAt(formatLocaleDate, value)

  const blocked = computed(() => props.loading || Boolean(props.error))
  const dataMode = computed(
    () =>
      props.invoices !== undefined ||
      props.paymentMethods !== undefined ||
      props.subscription !== undefined ||
      props.paymentInformation !== undefined
  )
  const sampled = computed(() => !dataMode.value && !blocked.value)
  const updatedAt = computed(() => props.updatedAt ?? (sampled.value ? sampleUpdatedAt : undefined))
  const subscription = computed(
    () => props.subscription ?? (sampled.value ? sampleSubscription : undefined)
  )
  const usage = computed(() => props.usage ?? (sampled.value ? sampleUsage : []))
  const noSubscription = computed(() => !blocked.value && dataMode.value && !subscription.value)
  const savedInformation = ref<BillingPaymentInformation | null>(null)
  const paymentInformation = computed(
    () =>
      props.paymentInformation ??
      (sampled.value ? (savedInformation.value ?? samplePaymentInformation) : undefined)
  )
  const invoiceSource = computed<BillingInvoice[]>(
    () => props.invoices ?? (sampled.value ? sampleInvoices : [])
  )
  const methodSource = computed<BillingPaymentMethod[]>(
    () => props.paymentMethods ?? (sampled.value ? samplePaymentMethods : [])
  )
  const notify = (...args: Parameters<typeof toast.success>) => {
    if (!dataMode.value) toast.success(...args)
  }

  const tabs = computed<{ value: BillingTab; label: string }[]>(() => [
    { value: 'plan', label: copy.value.tabPlan },
    { value: 'invoices', label: copy.value.tabInvoices },
    { value: 'payment-methods', label: copy.value.tabPaymentMethods }
  ])
  const { enterFrom } = useEnterFrom(['plan', 'invoices', 'payment-methods'], activeTab)

  const methodRows = ref<BillingPaymentMethod[]>([])
  watch(
    methodSource,
    (next) => {
      methodRows.value = [...next]
    },
    { immediate: true }
  )

  const defaultMethod = computed(() => methodRows.value.find((method) => method.default))

  const pendingRemoval = ref<BillingPaymentMethod | null>(null)
  const removeOpen = ref(false)

  const methodActions = useBillingMethodActions({
    rows: methodRows,
    dataMode: () => dataMode.value,
    pending: () => props.pending,
    actionError: () => props.actionError,
    copy: () => copy.value,
    send: (type, event, method) =>
      type === 'set-default' ? emit('set-default', event, method) : emit('remove', event, method)
  })

  const onMethodAction = (
    event: Event,
    value: DropdownMenuItemValue,
    method: BillingPaymentMethod
  ) => {
    if (value === 'default') methodActions.setDefault(event, method)
    if (value === 'remove') {
      pendingRemoval.value = method
      removeOpen.value = true
    }
  }

  const onMethodRemove = (event: KeyboardEvent, method: BillingPaymentMethod) => {
    if (!method.default) onMethodAction(event, 'remove', method)
  }

  const removeMethod = (event: Event) => {
    const method = pendingRemoval.value
    if (!method) return
    removeOpen.value = false
    methodActions.remove(event, method)
  }

  const informationOpen = ref(false)
  const cardOpen = ref(false)
  const savingDrawer = ref<'information' | 'card' | null>(null)
  watch([informationOpen, cardOpen], (open) => {
    if (open.includes(true) && !props.saving) savingDrawer.value = null
  })
  const closeWhenSaved = useCloseWhenSaved({
    dataMode: () => dataMode.value,
    saving: () => props.saving,
    saveError: () => props.saveError
  })

  const saveInformation = (event: Event, values: BillingPaymentInformation) => {
    savingDrawer.value = 'information'
    emit('update-payment-information', event, values)
    closeWhenSaved(() => {
      informationOpen.value = false
      if (dataMode.value) return
      savedInformation.value = values
      notify(copy.value.informationUpdated)
    })
  }

  const addCard = (event: Event, values: BillingCardValues) => {
    savingDrawer.value = 'card'
    emit('add-payment-method', event, values)
    closeWhenSaved(() => {
      cardOpen.value = false
      if (dataMode.value) return
      const method = methodFromCard(values, `pm-${Date.now()}`)
      const kept = values.default
        ? methodRows.value.map((item) => ({ ...item, default: false }))
        : methodRows.value
      methodRows.value = [...kept, method]
      notify(copy.value.methodAdded(methodLabel(method)), {
        description: method.default ? copy.value.defaultSetDescription : undefined
      })
    })
  }
</script>

<template>
  <div
    data-block="account/account-billing"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
  >
    <div
      class="layout-column layout-boundary-inline min-w-0 pt-(--layout-boundary-start) pb-(--layout-group-gap)"
    >
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <div class="flex items-center justify-between gap-(--spacing-sm)">
            <span
              v-if="!blocked && updatedAt"
              class="text-body-sm text-(--text-muted)"
              >{{ copy.updatedAt(updatedFormat(updatedAt)) }}</span
            >
            <Tooltip
              :content="copy.refresh"
              class="shrink-0"
            >
              <IconButton
                icon="az az-refresh"
                variant="outline"
                size="medium"
                :loading="loading"
                :aria-label="copy.refreshAriaLabel"
                @click="emit('refresh', $event)"
              />
            </Tooltip>
          </div>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/billing"
            target="_blank"
          />
        </template>
      </PageHeader>
    </div>

    <div class="sticky top-0 z-10 bg-(--bg-canvas)">
      <PageTabs
        v-model="activeTab"
        column="data"
      >
        <Tabs.Trigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
        />
      </PageTabs>
    </div>

    <section
      class="layout-column layout-boundary @container/bands flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
    >
      <Transition
        mode="out-in"
        enter-active-class="
            data-[enter-from=end]:animate-content-enter-from-end
            data-[enter-from=start]:animate-content-enter-from-start
            not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
          "
      >
        <BillingLoadError
          v-if="error"
          :data-enter-from="enterFrom ?? undefined"
          :error="error"
          :labels="labels"
          @retry="(event: MouseEvent) => emit('retry', event)"
        />

        <div
          v-else-if="activeTab === 'plan'"
          :data-enter-from="enterFrom ?? undefined"
          class="layout-column-form flex min-w-0 flex-col gap-(--layout-section-gap)"
        >
          <BillingPlanCards
            :subscription="subscription"
            :default-method="defaultMethod"
            :usage="usage"
            :loading="loading"
            :no-subscription="noSubscription"
            :labels="labels"
            @change-plan="(event) => emit('change-plan', event)"
            @view-usage="(event) => emit('view-usage', event)"
          />
          <BillingPlanUpgrade
            v-if="!noSubscription && (loading || subscription?.plan !== 'Enterprise')"
            :loading="loading"
            :labels="labels"
          />
        </div>

        <div
          v-else-if="activeTab === 'invoices'"
          :data-enter-from="enterFrom ?? undefined"
          class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
        >
          <BillingInvoices
            :invoices="invoiceSource"
            :default-query="defaultQuery"
            :loading="loading"
            :labels="labels"
            @refresh="(event) => emit('refresh', event)"
          />
        </div>

        <div
          v-else
          :data-enter-from="enterFrom ?? undefined"
          class="flex min-w-0 flex-col gap-(--layout-section-gap)"
        >
          <BillingPaymentDetails
            :payment-information="paymentInformation"
            :loading="loading"
            :labels="labels"
            @update-payment-information="informationOpen = true"
          />
          <BillingPaymentMethods
            :methods="methodRows"
            :loading="loading"
            :labels="labels"
            @action="onMethodAction"
            @row-remove="onMethodRemove"
            @add-payment-method="cardOpen = true"
          />
        </div>
      </Transition>
    </section>

    <BillingInformationDrawer
      v-model:open="informationOpen"
      :information="paymentInformation"
      :submitting="saving"
      :error="savingDrawer === 'information' ? saveError : ''"
      :labels="labels"
      @submit="saveInformation"
    />
    <BillingCardDrawer
      v-model:open="cardOpen"
      :submitting="saving"
      :error="savingDrawer === 'card' ? saveError : ''"
      :labels="labels"
      @submit="addCard"
    />

    <ConfirmDialog
      v-model:open="removeOpen"
      :title="copy.removeMethodTitle"
      :description="copy.removeMethodDescription(pendingRemoval ? methodLabel(pendingRemoval) : '')"
      :confirm-label="copy.removeMethodConfirm"
      size="small"
      @confirm="removeMethod"
    />
  </div>
</template>
