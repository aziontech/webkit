<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import Subheader from '@aziontech/ui/subheader'
  import { computed } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'

  export interface BillingPlanUpgradeProps {
    /** A request is in flight. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingPlanUpgradeProps>(), { labels: () => ({}) })

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const enterprisePerks = computed(() => [
    { icon: 'az az-chart-line', label: copy.value.perkOnDemand },
    { icon: 'az az-arrow-down', label: copy.value.perkCommitments },
    { icon: 'az az-calendar', label: copy.value.perkSavingsPlan },
    { icon: 'az az-headphones', label: copy.value.perkSupport },
    { icon: 'az az-gauge', label: copy.value.perkLimits },
    { icon: 'az az-users', label: copy.value.perkAccountTeam }
  ])
  const PERK_CLASS =
    'flex min-w-0 items-center gap-(--spacing-sm) px-(--spacing-sm) py-(--spacing-xs) ' +
    'border-(--border-default) border-b-(length:--border-width-default) last:border-b-0 ' +
    '[&:nth-child(4n)]:bg-(--bg-canvas) @max-xl/plan:[&:nth-child(4n+2)]:bg-(--bg-canvas) ' +
    '@xl/plan:[&:nth-child(4n+3)]:bg-(--bg-canvas) @xl/plan:even:border-s-(length:--border-width-default) ' +
    '@xl/plan:[&:nth-last-child(2):nth-child(odd)]:border-b-0'
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    :aria-label="copy.upgradeTitle"
    data-testid="billing-plan-cards__upgrade"
  >
    <Subheader
      :title="copy.upgradeTitle"
      :description="copy.upgradeDescription"
    />

    <Card
      :padded="false"
      class="w-full"
    >
      <template #default>
        <div class="@container/plan p-(--spacing-md)">
          <ul
            class="grid min-w-0 grid-cols-1 overflow-hidden rounded-(--shape-card) border-(length:--border-width-default) border-(--border-default) @xl/plan:grid-cols-2"
            data-testid="billing-plan-cards__perks"
          >
            <li
              v-for="perk in enterprisePerks"
              :key="perk.label"
              :class="PERK_CLASS"
            >
              <i
                :class="perk.icon"
                class="shrink-0 text-body-sm text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="min-w-0 flex-1 text-body-sm text-(--text-default)">{{
                perk.label
              }}</span>
              <i
                class="az az-check shrink-0 text-body-sm text-(--info-mark)"
                aria-hidden="true"
              />
            </li>
          </ul>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full min-w-0 flex-wrap items-center justify-between gap-(--spacing-md)">
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.learnMoreAbout }}
            <Link
              href="https://example.com/pricing"
              target="_blank"
              inline
              :label="copy.pricingAndPlans"
            />
          </p>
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
  </section>
</template>
