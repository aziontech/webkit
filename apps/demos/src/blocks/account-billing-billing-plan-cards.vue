<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CurrencyAmount from '@aziontech/ui/currency-amount'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import { formatAmount, methodLabel } from './account-billing.billing-format'
  import type { BillingPaymentMethod, BillingSubscription } from './account-billing.vue'

  export interface BillingPlanCardsProps {
    /** The current plan; left out while loading or after an error. */
    subscription?: BillingSubscription
    /** The card invoices are charged to. */
    defaultMethod?: BillingPaymentMethod
    /** A request is in flight. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingPlanCardsProps>(), {
    subscription: undefined,
    defaultMethod: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'change-plan': [event: MouseEvent]
  }>()

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const { formatDate: formatLocaleDate, formatNumber } = useLocale()
  const formatDate = (value: Date): string =>
    formatLocaleDate(value, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

  const enterprisePerks = computed(() => [
    { icon: 'az az-chart-line', label: copy.value.perkOnDemand },
    { icon: 'az az-arrow-down', label: copy.value.perkCommitments },
    { icon: 'az az-calendar', label: copy.value.perkSavingsPlan },
    { icon: 'az az-headphones', label: copy.value.perkSupport }
  ])
</script>

<template>
  <div class="flex min-w-0 flex-col items-stretch gap-(--layout-group-gap) @4xl/bands:flex-row">
    <div class="flex min-w-0 @4xl/bands:w-[45%]">
      <Card class="w-full">
        <template #header>
          <div class="flex w-full min-w-0 items-center justify-between gap-(--spacing-md)">
            <h2 class="text-title-sm text-(--text-default)">{{ copy.subscriptionPlan }}</h2>
            <Button
              :label="copy.changePlan"
              variant="outline"
              size="medium"
              :disabled="loading"
              @click="emit('change-plan', $event)"
            />
          </div>
        </template>
        <template #default>
          <div class="flex min-w-0 flex-col gap-(--spacing-md)">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Skeleton
                v-if="loading"
                width="8rem"
                height="1.25rem"
              />
              <template v-else>
                <span class="truncate text-label-lg text-(--text-default)">{{
                  subscription?.plan
                }}</span>
                <Tag
                  :label="copy.currentPlan"
                  severity="neutral"
                  size="small"
                />
              </template>
            </div>
            <KeyValueList
              variant="split"
              :loading="loading"
              :aria-label="copy.subscriptionDetailsAriaLabel"
            >
              <KeyValueList.Item :label="copy.planStartDate">
                <template v-if="subscription">{{ formatDate(subscription.startedAt) }}</template>
              </KeyValueList.Item>
              <KeyValueList.Item :label="copy.nextChargeDate">
                <template v-if="subscription">{{ formatDate(subscription.nextChargeAt) }}</template>
              </KeyValueList.Item>
              <KeyValueList.Item :label="copy.nextChargeValue">
                <CurrencyAmount
                  v-if="subscription"
                  :value="formatAmount(formatNumber, subscription.nextChargeAmount)"
                  size="small"
                />
              </KeyValueList.Item>
              <KeyValueList.Item :label="copy.paymentMethod">
                <template v-if="defaultMethod">
                  <PaymentBrand
                    :brand="defaultMethod.brand"
                    size="small"
                    decorative
                  />
                  <span>{{ methodLabel(defaultMethod) }}</span>
                </template>
              </KeyValueList.Item>
            </KeyValueList>
          </div>
        </template>
        <template #footer>
          <p class="text-body-xs text-(--text-muted)">
            {{ copy.invoiceUsageNote }}
          </p>
        </template>
      </Card>
    </div>

    <div class="@container/plan flex min-w-0 flex-1">
      <Card class="w-full">
        <template #header>
          <h2 class="text-title-sm text-(--text-default)">{{ copy.upgradeTitle }}</h2>
        </template>
        <template #default>
          <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.upgradeDescription }}
            </p>
            <ul class="grid min-w-0 grid-cols-1 gap-(--spacing-sm) @md/plan:grid-cols-2">
              <li
                v-for="perk in enterprisePerks"
                :key="perk.label"
                class="flex min-w-0 items-center gap-(--spacing-xs)"
              >
                <i
                  :class="perk.icon"
                  class="shrink-0 text-body-sm text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="min-w-0 text-body-sm text-(--text-default)">{{ perk.label }}</span>
              </li>
            </ul>
          </div>
        </template>
        <template #footer>
          <div
            class="flex w-full min-w-0 flex-wrap items-center justify-between gap-(--spacing-md)"
          >
            <Link
              href="https://example.com/pricing"
              target="_blank"
              size="small"
              :label="copy.pricingAndPlans"
            />
            <Button
              :label="copy.contactSales"
              :aria-label="copy.contactSalesAriaLabel"
              variant="primary"
              size="medium"
              href="https://example.com/contact-sales"
              target="_blank"
              :disabled="loading"
            />
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
