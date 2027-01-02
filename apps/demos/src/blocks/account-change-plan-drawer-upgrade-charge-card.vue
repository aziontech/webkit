<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Separator from '@aziontech/ui/separator'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'
  import type {
    ChangePlanDrawerCharges,
    ChangePlanDrawerPeriod
  } from './account-change-plan-drawer.vue'

  export interface UpgradeChargeCardProps {
    /** The charge card per billing period. */
    chargeCards?: Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges>
    /** The billing periods of the switch. */
    billingPeriods: { value: ChangePlanDrawerPeriod; label: string }[]
    /** Checkout step: the card adds Due today. */
    terms: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeChargeCardProps>(), {
    chargeCards: undefined,
    labels: () => ({})
  })

  const upgradePeriod = defineModel<ChangePlanDrawerPeriod>('period', { required: true })

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const charge = computed(() => props.chargeCards?.[upgradePeriod.value])
</script>

<template>
  <Card :padded="false">
    <template #header>
      <h2 class="text-title-sm text-(--text-default)">{{ copy.summary }}</h2>
      <ToggleGroup
        v-model="upgradePeriod"
        :options="billingPeriods"
        :aria-label="copy.billingPeriod"
      />
    </template>
    <template #default>
      <p
        v-if="!charge"
        class="px-(--spacing-md) py-(--spacing-lg) text-body-sm text-(--text-muted)"
      >
        {{ copy.noCharges }}
      </p>
      <div
        v-else
        class="flex flex-col"
      >
        <template v-if="terms">
          <div class="flex flex-col gap-(--spacing-2xs) px-(--spacing-md) py-(--spacing-md)">
            <div class="flex flex-wrap items-baseline justify-between gap-(--spacing-sm)">
              <span class="text-label-md text-(--text-default)">{{ copy.dueToday }}</span>
              <span class="text-label-md text-(--text-default)"
                ><bdi>{{ charge.dueToday }}</bdi></span
              >
            </div>
            <p class="text-body-xs text-(--text-muted)">
              {{ copy.renewalNote(upgradePeriod === 'yearly') }}
            </p>
          </div>
          <Separator />
        </template>
        <div class="flex flex-col gap-(--spacing-md) px-(--spacing-md) py-(--spacing-lg)">
          <div
            v-for="row in charge.rows"
            :key="row.label"
            class="flex flex-wrap items-baseline justify-between gap-(--spacing-sm)"
          >
            <span class="text-body-sm text-(--text-muted)">{{ row.label }}</span>
            <span class="flex items-baseline gap-(--spacing-xs)">
              <span class="text-label-md text-(--text-default)"><bdi>{{ row.value }}</bdi></span>
              <span
                v-if="row.suffix"
                class="text-body-sm text-(--text-muted)"
                >{{ row.suffix }}</span
              >
            </span>
          </div>
        </div>
        <Separator />
        <div
          class="flex flex-wrap items-baseline justify-between gap-(--spacing-sm) px-(--spacing-md) py-(--spacing-lg)"
        >
          <span class="text-title-sm text-(--text-default)">{{ copy.total }}</span>
          <span class="flex items-baseline gap-(--spacing-xs)">
            <span class="text-heading-xs text-(--text-default)"
              ><bdi>{{ charge.total.value }}</bdi></span
            >
            <span class="text-body-sm text-(--text-muted)">{{ charge.total.suffix }}</span>
          </span>
        </div>
      </div>
    </template>
  </Card>
</template>
