<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import { methodLabel } from './account-billing.billing-format'
  import {
    sampleInvoices,
    samplePaymentInformation,
    samplePaymentMethods,
    sampleSubscription,
    sampleUpdatedAt
  } from './account-billing.sample'
  import BillingInvoices from './account-billing-billing-invoices.vue'
  import BillingPaymentDetails from './account-billing-billing-payment-details.vue'
  import BillingPaymentMethods from './account-billing-billing-payment-methods.vue'
  import BillingPlanCards from './account-billing-billing-plan-cards.vue'

  /** The page's tabs. */
  export type BillingTab = 'bills' | 'payment-methods'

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

  export interface BillingProps {
    /** The invoices; filtered, sorted and paged in the browser. Left out, the sample renders. */
    invoices?: BillingInvoice[]
    /** The cards on file. Left out, the sample renders. */
    paymentMethods?: BillingPaymentMethod[]
    /** The current plan. Left out, the sample renders. */
    subscription?: BillingSubscription
    /** Where invoices go. Left out, the sample renders. */
    paymentInformation?: BillingPaymentInformation
    /** When the data was fetched. Left out, the sample time renders. */
    updatedAt?: Date
    /** The filter the invoices open with. */
    defaultQuery?: PropertyFilterQuery
    /** A request is in flight: skeletons and loading rows. */
    loading?: boolean
    /** Why the billing data could not load; a danger alert with Retry replaces the tab. */
    error?: string
    /** The app is carrying out the last Set as default or Remove; its toast waits for it. */
    pending?: boolean
    /** Why that change failed, shown in a danger toast with Retry. */
    actionError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: BillingLabels
  }

  const props = withDefaults(defineProps<BillingProps>(), {
    invoices: undefined,
    paymentMethods: undefined,
    subscription: undefined,
    paymentInformation: undefined,
    updatedAt: undefined,
    defaultQuery: () => ({ tokens: [], operation: 'and' }),
    loading: false,
    error: '',
    pending: false,
    actionError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'set-default': [event: Event, method: BillingPaymentMethod]
    remove: [event: Event, method: BillingPaymentMethod]
    'change-plan': [event: MouseEvent]
    'add-payment-method': [event: MouseEvent]
  }>()

  const activeTab = defineModel<BillingTab>('tab', { default: 'bills' })

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const { formatDate: formatLocaleDate } = useLocale()

  const updatedFormat = (value: Date | number | string) =>
    formatLocaleDate(value, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
      timeZoneName: 'short'
    })

  const blocked = computed(() => props.loading || props.error !== '')
  const updatedAt = computed(() => props.updatedAt ?? sampleUpdatedAt)
  const subscription = computed(
    () => props.subscription ?? (blocked.value ? undefined : sampleSubscription)
  )
  const paymentInformation = computed(
    () => props.paymentInformation ?? (blocked.value ? undefined : samplePaymentInformation)
  )
  const invoiceSource = computed<BillingInvoice[]>(
    () => props.invoices ?? (blocked.value ? [] : sampleInvoices)
  )
  const methodSource = computed<BillingPaymentMethod[]>(
    () => props.paymentMethods ?? (blocked.value ? [] : samplePaymentMethods)
  )

  const tabs = computed<{ value: BillingTab; label: string }[]>(() => [
    { value: 'bills', label: copy.value.tabBills },
    { value: 'payment-methods', label: copy.value.tabPaymentMethods }
  ])

  const defaultMethod = computed(() => methodSource.value.find((method) => method.default))

  const pendingRemoval = ref<BillingPaymentMethod | null>(null)
  const removeOpen = ref(false)

  type MethodAction = { type: 'set-default' | 'remove'; method: BillingPaymentMethod }
  const lastAction = ref<MethodAction | null>(null)

  const sendAction = (event: Event, action: MethodAction) => {
    lastAction.value = action
    if (action.type === 'set-default') emit('set-default', event, action.method)
    else emit('remove', event, action.method)
  }

  watch(
    () => props.pending,
    (now, before) => {
      const action = lastAction.value
      if (!before || now || !action) return
      const label = methodLabel(action.method)
      if (props.actionError) {
        toast.error(copy.value.methodActionFailed(label), {
          description: props.actionError,
          action: {
            label: copy.value.retry,
            onClick: (event: MouseEvent) => sendAction(event, action)
          }
        })
        return
      }
      lastAction.value = null
      if (action.type === 'set-default')
        toast.success(copy.value.defaultSet(label), {
          description: copy.value.defaultSetDescription
        })
      else toast.success(copy.value.methodRemoved(label))
    }
  )

  const onMethodAction = (
    event: Event,
    value: DropdownMenuItemValue,
    method: BillingPaymentMethod
  ) => {
    if (value === 'default') {
      sendAction(event, { type: 'set-default', method })
      return
    }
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
    sendAction(event, { type: 'remove', method })
  }
</script>

<template>
  <div
    data-block="account/account-billing"
    class="layout-boundary"
  >
    <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <span
            v-if="!blocked"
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

      <PageTabs v-model="activeTab">
        <Tabs.Trigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
        />
      </PageTabs>

      <section
        class="@container/bands flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-boundary-end)"
      >
        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <Alert
            v-if="error"
            severity="danger"
          >
            {{ error }}
            <template #actions>
              <Button
                :label="copy.retry"
                variant="secondary"
                size="small"
                @click="emit('retry', $event)"
              />
            </template>
          </Alert>

          <div
            v-else-if="activeTab === 'bills'"
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
          >
            <BillingPlanCards
              :subscription="subscription"
              :default-method="defaultMethod"
              :loading="loading"
              :labels="labels"
              @change-plan="(event) => emit('change-plan', event)"
            />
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
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
          >
            <BillingPaymentDetails
              :payment-information="paymentInformation"
              :loading="loading"
              :labels="labels"
            />
            <BillingPaymentMethods
              :methods="methodSource"
              :loading="loading"
              :labels="labels"
              @action="onMethodAction"
              @row-remove="onMethodRemove"
              @add-payment-method="(event) => emit('add-payment-method', event)"
            />
          </div>
        </Transition>
      </section>
    </div>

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
