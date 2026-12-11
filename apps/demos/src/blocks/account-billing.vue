<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, nextTick, ref, watch } from 'vue'

  import { methodFromCard } from './account-billing.billing-card'
  import { methodLabel } from './account-billing.billing-format'
  import {
    sampleInvoices,
    samplePaymentInformation,
    samplePaymentMethods,
    sampleSubscription,
    sampleUpdatedAt,
    sampleUsage
  } from './account-billing.sample'
  import BillingCardDrawer from './account-billing-billing-card-drawer.vue'
  import BillingInformationDrawer from './account-billing-billing-information-drawer.vue'
  import BillingInvoices from './account-billing-billing-invoices.vue'
  import BillingPaymentDetails from './account-billing-billing-payment-details.vue'
  import BillingPaymentMethods from './account-billing-billing-payment-methods.vue'
  import BillingPlanCards from './account-billing-billing-plan-cards.vue'
  import BillingPlanUpgrade from './account-billing-billing-plan-upgrade.vue'

  /** The page's tabs. */
  export type BillingTab = 'plan' | 'invoices' | 'payment-methods'

  /** How an invoice was settled. */
  export type BillingInvoiceStatus = 'Paid' | 'Refunded' | 'Overdue'

  /** How often the plan bills. */
  export type BillingCycle = 'Monthly' | 'Yearly'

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

  /** A new card, as typed in Add payment method. */
  export interface BillingCardValues {
    /** Name on the card. */
    holder: string
    /** Card number, as typed. */
    number: string
    /** Expiration, as MM/YY. */
    expiry: string
    /** Security code. */
    code: string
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
    /** Why the billing data could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
    /** A drawer's save is in flight: its fields lock and its submit spins; the drawer closes when it ends with no `saveError`. */
    saving?: boolean
    /** Why the save failed; a danger alert in the open drawer, which stays open with the entries kept. */
    saveError?: string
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
    saving: false,
    saveError: ''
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

  const blocked = computed(() => props.loading || Boolean(props.error))
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view billing",
          description: 'Ask an account owner for access to billing.'
        }
      : {
          icon: 'az az-search',
          title: 'Billing not found',
          description: 'This account has no billing data. Check the account and try again.'
        }
  )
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

  const tabs: { value: BillingTab; label: string }[] = [
    { value: 'plan', label: 'Plan' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'payment-methods', label: 'Payment methods' }
  ]
  const { enterFrom } = useEnterFrom(
    tabs.map((tab) => tab.value),
    activeTab
  )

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

  const onMethodAction = (
    event: Event,
    value: DropdownMenuItemValue,
    method: BillingPaymentMethod
  ) => {
    if (value === 'default') {
      methodRows.value = methodRows.value.map((item) => ({
        ...item,
        default: item.id === method.id
      }))
      notify(`${methodLabel(method)} is now the default.`, {
        description: 'The next invoice is charged to this card.'
      })
      emit('set-default', event, method)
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
    methodRows.value = methodRows.value.filter((item) => item.id !== method.id)
    removeOpen.value = false
    notify(`${methodLabel(method)} removed.`)
    emit('remove', event, method)
  }

  const informationOpen = ref(false)
  const cardOpen = ref(false)
  let closeOnSaved: (() => void) | null = null

  const closeWhenSaved = (close: () => void) => {
    if (!dataMode.value) {
      close()
      return
    }
    nextTick(() => {
      if (props.saving) closeOnSaved = close
      else if (!props.saveError) close()
    })
  }

  watch(
    () => props.saving,
    (now, was) => {
      if (!was || now || !closeOnSaved) return
      if (!props.saveError) closeOnSaved()
      closeOnSaved = null
    }
  )

  const saveInformation = (event: Event, values: BillingPaymentInformation) => {
    emit('update-payment-information', event, values)
    closeWhenSaved(() => {
      informationOpen.value = false
      if (dataMode.value) return
      savedInformation.value = values
      notify('Payment information updated.')
    })
  }

  const addCard = (event: Event, values: BillingCardValues) => {
    emit('add-payment-method', event, values)
    closeWhenSaved(() => {
      cardOpen.value = false
      if (dataMode.value) return
      const method = methodFromCard(values, `pm-${Date.now()}`)
      const kept = values.default
        ? methodRows.value.map((item) => ({ ...item, default: false }))
        : methodRows.value
      methodRows.value = [...kept, method]
      notify(`${methodLabel(method)} added.`, {
        description: method.default ? 'The next invoice is charged to this card.' : undefined
      })
    })
  }
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <div
      class="layout-column layout-boundary-inline min-w-0 pt-(--layout-boundary-start) pb-(--layout-group-gap)"
    >
      <PageHeader
        title="Billing"
        description="Your plan, your invoices and the cards they are charged to."
      >
        <template #actions>
          <span
            v-if="!blocked && updatedAt"
            class="text-body-sm text-(--text-muted)"
            >Updated {{ updatedFormat(updatedAt) }}</span
          >
          <Tooltip
            content="Refresh"
            class="shrink-0"
          >
            <IconButton
              icon="az az-refresh"
              variant="outline"
              size="medium"
              :loading="loading"
              aria-label="Refresh billing data"
              @click="emit('refresh', $event)"
            />
          </Tooltip>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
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
      class="layout-column layout-boundary @container/bands flex min-w-0 flex-col gap-(--layout-section-gap)"
    >
      <Transition
        mode="out-in"
        enter-active-class="
            data-[enter-from=end]:animate-content-enter-from-end
            data-[enter-from=start]:animate-content-enter-from-start
            not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
          "
      >
        <Alert
          v-if="error && errorKind === 'generic'"
          :data-enter-from="enterFrom ?? undefined"
          severity="danger"
        >
          {{ errorMessage }}
          <template #actions>
            <Button
              label="Retry"
              variant="secondary"
              size="small"
              @click="emit('retry', $event)"
            />
          </template>
        </Alert>
        <Card
          v-else-if="error"
          :data-enter-from="enterFrom ?? undefined"
          :padded="false"
          data-testid="account-billing__blocked"
          :data-type="errorKind"
        >
          <EmptyState
            size="medium"
            :icon="errorState.icon"
            :title="errorState.title"
            :description="errorState.description"
          />
        </Card>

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
            @change-plan="(event) => emit('change-plan', event)"
            @view-usage="(event) => emit('view-usage', event)"
          />
          <BillingPlanUpgrade
            v-if="!noSubscription && (loading || subscription?.plan !== 'Enterprise')"
            :loading="loading"
          />
        </div>

        <div
          v-else-if="activeTab === 'invoices'"
          :data-enter-from="enterFrom ?? undefined"
          class="flex min-w-0 flex-col gap-(--layout-section-gap)"
        >
          <BillingInvoices
            :invoices="invoiceSource"
            :default-query="defaultQuery"
            :loading="loading"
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
            @update-payment-information="informationOpen = true"
          />
          <BillingPaymentMethods
            :methods="methodRows"
            :loading="loading"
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
      :error="saveError"
      @submit="saveInformation"
    />
    <BillingCardDrawer
      v-model:open="cardOpen"
      :submitting="saving"
      :error="saveError"
      @submit="addCard"
    />

    <ConfirmDialog
      v-model:open="removeOpen"
      title="Remove payment method"
      :description="`${pendingRemoval ? methodLabel(pendingRemoval) : ''} is removed from the account. Paid invoices keep showing it.`"
      confirm-label="Remove"
      size="small"
      @confirm="removeMethod"
    />
  </div>
</template>
