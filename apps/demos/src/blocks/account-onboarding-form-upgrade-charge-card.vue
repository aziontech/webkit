<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Separator from '@aziontech/ui/separator'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { periodsOf } from './account-onboarding-form.onboarding-form-data'
  import type {
    OnboardingFormBillingPeriod,
    OnboardingFormCharge
  } from './account-onboarding-form.vue'

  const props = withDefaults(
    defineProps<{
      charge: OnboardingFormCharge | null
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<OnboardingFormCopy>
    }>(),
    { labels: () => ({}) }
  )

  const period = defineModel<OnboardingFormBillingPeriod>('period', { required: true })

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))
  const periods = computed(() => periodsOf(copy.value))
</script>

<template>
  <Card :padded="false">
    <template #header>
      <p class="text-label-lg text-(--text-default)">{{ copy.summary }}</p>
      <ToggleGroup
        v-model="period"
        :options="periods"
        :aria-label="copy.billingPeriod"
      />
    </template>

    <template #default>
      <div
        v-if="charge"
        class="flex flex-col"
      >
        <div class="flex flex-col gap-(--spacing-md) px-(--spacing-lg) py-(--spacing-lg)">
          <div
            v-for="row in charge.rows"
            :key="row.label"
            class="flex flex-wrap items-baseline justify-between gap-(--spacing-sm)"
          >
            <span class="text-body-sm text-(--text-muted)">{{ row.label }}</span>
            <span class="flex items-baseline gap-(--spacing-xs)">
              <span class="text-label-md text-(--text-default)">{{ row.value }}</span>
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
          class="flex flex-wrap items-baseline justify-between gap-(--spacing-sm) px-(--spacing-lg) py-(--spacing-lg)"
        >
          <span class="text-title-sm text-(--text-default)">{{ copy.total }}</span>
          <span class="flex items-baseline gap-(--spacing-xs)">
            <span class="text-heading-xs text-(--text-default)">{{ charge.total.value }}</span>
            <span class="text-body-sm text-(--text-muted)">{{ charge.total.suffix }}</span>
          </span>
        </div>
      </div>
    </template>
  </Card>
</template>
