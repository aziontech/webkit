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
  import { useId } from 'vue'

  import type {
    BillingPaymentMethod,
    BillingSubscription,
    BillingUsageMetric
  } from '../account-billing.vue'
  import { formatAmount, methodLabel } from '../billing-format'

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
  }

  withDefaults(defineProps<BillingPlanCardsProps>(), {
    subscription: undefined,
    defaultMethod: undefined,
    usage: () => [],
    noSubscription: false
  })

  const emit = defineEmits<{
    'change-plan': [event: MouseEvent]
    'view-usage': [event: MouseEvent]
  }>()

  const { formatDate: formatLocaleDate } = useLocale()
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
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    aria-label="Plan"
  >
    <Subheader
      title="Plan"
      description="Your subscription, what it charges next and the usage it bills."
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
                class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border-(length:--border-width-default) border-(--border-default) bg-(--bg-canvas) text-(--text-muted)"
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
                      {{ noSubscription ? 'No plan yet' : `${subscription?.plan} plan` }}
                    </h3>
                    <Tag
                      v-if="!noSubscription"
                      label="Current plan"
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
                  This account has no subscription yet. Choose a plan to start deploying beyond the
                  free limits.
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
                        :value="formatAmount(subscription.nextChargeAmount)"
                        size="small"
                      />
                      <span class="text-body-sm text-(--text-muted)">on the next invoice</span>
                    </template>
                  </div>
                  <p class="max-w-prose text-body-sm text-(--text-muted)">
                    The plan fee plus the usage above its limits, billed at the start of each month.
                  </p>
                </template>
              </div>
            </div>

            <KeyValueList
              v-if="!noSubscription"
              :loading="loading"
              aria-label="Subscription details"
            >
              <KeyValueList.Item label="Plan start date">
                <template v-if="subscription">{{ formatDate(subscription.startedAt) }}</template>
              </KeyValueList.Item>
              <KeyValueList.Item label="Next charge date">
                <template v-if="subscription">{{ formatDate(subscription.nextChargeAt) }}</template>
              </KeyValueList.Item>
              <KeyValueList.Item label="Payment method">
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
            {{
              noSubscription
                ? 'Plans start with the free limits and bill only what you use above them.'
                : 'Each invoice includes all usage up to the last day of the month.'
            }}
          </p>
          <Button
            :label="noSubscription ? 'Choose a plan' : 'Change plan'"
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
      aria-label="Usage this cycle"
      data-testid="billing-plan-cards__usage"
    >
      <template #default>
        <div class="@container/usage-strip">
          <ul class="grid min-w-0 grid-cols-1 @xl/usage-strip:grid-cols-3">
            <li
              v-for="metric in loading ? loadingMetrics : usage"
              :key="metric.id"
              class="flex min-w-0 flex-col gap-(--spacing-md) border-(--border-default) border-b-(length:--border-width-default) p-(--spacing-md) last:border-b-0 @xl/usage-strip:border-b-0 @xl/usage-strip:not-first:border-s-(length:--border-width-default)"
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
                    class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border-(length:--border-width-default) border-(--border-default) bg-(--bg-canvas) text-(--text-muted)"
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
                <span class="text-amount-sm text-(--text-default)">{{ metric.value }}</span>
              </template>
            </li>
          </ul>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <p class="text-body-sm text-(--text-muted)">
            <template v-if="subscription">
              Usage counters reset on {{ formatDate(subscription.nextChargeAt) }} with the next
              billing cycle.
            </template>
          </p>
          <Button
            label="View usage"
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
