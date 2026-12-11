<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import Subheader from '@aziontech/ui/subheader'

  export interface BillingPlanUpgradeProps {
    /** A request is in flight. */
    loading: boolean
  }

  defineProps<BillingPlanUpgradeProps>()

  const enterprisePerks = [
    { icon: 'az az-chart-line', label: 'On-demand pricing' },
    { icon: 'az az-arrow-down', label: 'Cut costs with commitments' },
    { icon: 'az az-calendar', label: 'Savings Plan available' },
    { icon: 'az az-headphones', label: 'Advanced support available' },
    { icon: 'az az-gauge', label: 'Higher limits on every product' },
    { icon: 'az az-users', label: 'A named account team' }
  ]
</script>

<template>
  <section
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    aria-label="Upgrade to Enterprise"
    data-testid="billing-plan-cards__upgrade"
  >
    <Subheader
      title="Upgrade to Enterprise"
      description="Higher limits, commitments that lower the price and a support team for workloads that run at scale."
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
              class="flex min-w-0 items-center gap-(--spacing-sm) border-(--border-default) border-b-(length:--border-width-default) px-(--spacing-sm) py-(--spacing-xs) last:border-b-0 [&:nth-child(4n)]:bg-(--bg-canvas) @max-xl/plan:[&:nth-child(4n+2)]:bg-(--bg-canvas) @xl/plan:[&:nth-child(4n+3)]:bg-(--bg-canvas) @xl/plan:even:border-s-(length:--border-width-default) @xl/plan:[&:nth-last-child(2):nth-child(odd)]:border-b-0"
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
            Learn more about
            <Link
              href="https://example.com/pricing"
              target="_blank"
              inline
              label="Pricing and plans"
            />
          </p>
          <Button
            label="Contact sales"
            aria-label="Contact sales (opens in a new tab)"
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
