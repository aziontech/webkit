<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CurrencyAmount from '@aziontech/ui/currency-amount'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import Skeleton from '@aziontech/ui/skeleton'
  import Subheader from '@aziontech/ui/subheader'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, useId } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import { formatAmount, methodLabel } from './account-billing.billing-format'
  import type {
    BillingPaymentMethod,
    BillingSubscription,
    BillingUsageMetric
  } from './account-billing.vue'

  export interface BillingPlanCardsProps {
    /** The current plan; left out while loading or after an error. */
    subscription?: BillingSubscription
    /** The card invoices are charged to. */
    defaultMethod?: BillingPaymentMethod
    /** The counters the plan bills this cycle; empty hides the usage strip. */
    usage?: BillingUsageMetric[]
    /** A request is in flight. */
    loading: boolean
    /** The account has no subscription: the card offers Choose a plan instead of the plan details. */
    noSubscription?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingPlanCardsProps>(), {
    subscription: undefined,
    defaultMethod: undefined,
    usage: () => [],
    noSubscription: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'change-plan': [event: MouseEvent]
    'view-usage': [event: MouseEvent]
  }>()

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const { formatDate: formatLocaleDate, formatNumber } = useLocale()
  const formatDate = (value: Date): string =>
    formatLocaleDate(value, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

  const headingId = useId()
  const loadingMetrics: BillingUsageMetric[] = ['first', 'second', 'third'].map((id) => ({
    id,
    label: '',
    description: '',
    value: '',
    icon: ''
  }))
  const PLAN_MARK_CLASS =
    'flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) ' +
    'border-(length:--border-width-default) border-(--border-default) bg-(--bg-canvas) ' +
    'text-(--text-muted)'
  const METRIC_CLASS =
    'flex min-w-0 flex-col gap-(--spacing-md) p-(--spacing-md) border-(--border-default) ' +
    'border-b-(length:--border-width-default) last:border-b-0 @xl/usage-strip:border-b-0 ' +
    '@xl/usage-strip:not-first:border-s-(length:--border-width-default)'
  const METRIC_MARK_CLASS =
    'flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) ' +
    'border-(length:--border-width-default) border-(--border-default) bg-(--bg-canvas) ' +
    'text-(--text-muted)'
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    :aria-label="copy.tabPlan"
  >
    <Subheader
      :title="copy.tabPlan"
      :description="copy.planDescription"
    />

    <Card
      :padded="false"
      class="w-full"
      :aria-labelledby="headingId"
      data-testid="billing-plan-cards"
    >
      <template #default>
        <div class="@container/plan-card">
          <div
            class="grid min-w-0 grid-cols-1 gap-(--spacing-lg) p-(--spacing-md) @2xl/plan-card:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]"
          >
            <div class="flex min-w-0 items-start gap-(--spacing-sm)">
              <span
                :class="PLAN_MARK_CLASS"
                aria-hidden="true"
              >
                <i class="az az-credit-card text-body-md" />
              </span>
              <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
                  <Skeleton
                    v-if="loading"
                    width="8rem"
                    height="1.25rem"
                  />
                  <template v-else>
                    <h3
                      :id="headingId"
                      class="truncate text-title-sm text-(--text-default)"
                    >
                      {{
                        noSubscription ? copy.noPlanYet : copy.planName(subscription?.plan ?? '')
                      }}
                    </h3>
                    <Tag
                      v-if="!noSubscription"
                      :label="copy.currentPlan"
                      severity="neutral"
                      size="small"
                    />
                  </template>
                </div>
                <p
                  v-if="noSubscription"
                  class="text-body-sm text-(--text-muted)"
                  data-testid="billing-plan-cards__no-subscription"
                >
                  {{ copy.noSubscriptionDescription }}
                </p>
                <template v-else>
                  <div class="flex min-w-0 flex-wrap items-baseline gap-(--spacing-2xs)">
                    <Skeleton
                      v-if="loading"
                      width="6rem"
                      height="1rem"
                    />
                    <template v-else-if="subscription">
                      <CurrencyAmount
                        :value="formatAmount(formatNumber, subscription.nextChargeAmount)"
                        size="small"
                      />
                      <span class="text-body-sm text-(--text-muted)">{{ copy.onNextInvoice }}</span>
                    </template>
                  </div>
                  <p class="max-w-prose text-body-sm text-(--text-muted)">
                    {{ copy.planFeeNote }}
                  </p>
                </template>
              </div>
            </div>

            <KeyValueList
              v-if="!noSubscription"
              :loading="loading"
              :aria-label="copy.subscriptionDetailsAriaLabel"
            >
              <KeyValueList.Item :label="copy.planStartDate">
                <template v-if="subscription">{{ formatDate(subscription.startedAt) }}</template>
              </KeyValueList.Item>
              <KeyValueList.Item :label="copy.nextChargeDate">
                <template v-if="subscription">{{ formatDate(subscription.nextChargeAt) }}</template>
              </KeyValueList.Item>
              <KeyValueList.Item :label="copy.paymentMethod">
                <span
                  v-if="defaultMethod"
                  class="inline-flex min-w-0 items-center gap-(--spacing-xs)"
                >
                  <PaymentBrand
                    :brand="defaultMethod.brand"
                    size="small"
                    decorative
                  />
                  <span class="truncate">{{ methodLabel(defaultMethod) }}</span>
                </span>
              </KeyValueList.Item>
            </KeyValueList>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <p
            class="text-body-sm text-(--text-muted)"
            data-testid="billing-plan-cards__note"
          >
            {{ noSubscription ? copy.noSubscriptionNote : copy.invoiceUsageNote }}
          </p>
          <Button
            :label="noSubscription ? copy.choosePlan : copy.changePlan"
            :variant="noSubscription ? 'primary' : 'outline'"
            size="medium"
            :disabled="loading"
            @click="(event: MouseEvent) => emit('change-plan', event)"
          />
        </div>
      </template>
    </Card>

    <Card
      v-if="!noSubscription && (loading || usage.length > 0)"
      :padded="false"
      class="w-full"
      :aria-label="copy.usageThisCycle"
      data-testid="billing-plan-cards__usage"
    >
      <template #default>
        <div class="@container/usage-strip">
          <ul class="grid min-w-0 grid-cols-1 @xl/usage-strip:grid-cols-3">
            <li
              v-for="metric in loading ? loadingMetrics : usage"
              :key="metric.id"
              :class="METRIC_CLASS"
              data-testid="billing-plan-cards__metric"
            >
              <template v-if="loading">
                <Skeleton
                  width="60%"
                  height="1rem"
                />
                <Skeleton
                  width="40%"
                  height="1.5rem"
                />
              </template>
              <template v-else>
                <div class="flex min-w-0 items-start gap-(--spacing-sm)">
                  <span
                    :class="METRIC_MARK_CLASS"
                    aria-hidden="true"
                  >
                    <i
                      :class="metric.icon"
                      class="text-body-sm"
                    />
                  </span>
                  <div class="flex min-w-0 flex-col">
                    <span class="truncate text-label-md text-(--text-default)">{{
                      metric.label
                    }}</span>
                    <span class="truncate text-body-sm text-(--text-muted)">
                      {{ metric.description }}
                    </span>
                  </div>
                </div>
                <span class="text-label-lg tabular-nums text-(--text-default)">
                  <bdi>{{ metric.value }}</bdi>
                </span>
              </template>
            </li>
          </ul>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <p class="text-body-sm text-(--text-muted)">
            <template v-if="subscription">
              {{ copy.usageResets(formatDate(subscription.nextChargeAt)) }}
            </template>
          </p>
          <Button
            :label="copy.viewUsage"
            variant="outline"
            size="medium"
            :disabled="loading"
            @click="(event: MouseEvent) => emit('view-usage', event)"
          />
        </div>
      </template>
    </Card>
  </section>
</template>
