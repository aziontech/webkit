<script setup lang="ts">
  import Link from '@aziontech/ui/link'
  import PlanFeatureList from '@aziontech/ui/plan-feature-list'
  import Separator from '@aziontech/ui/separator'
  import { computed } from 'vue'

  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'
  import type { ChangePlanDrawerFeature } from './account-change-plan-drawer.vue'

  export interface UpgradeIncludedProps {
    /** What the upgrade includes. */
    includedFeatures: ChangePlanDrawerFeature[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeIncludedProps>(), {
    labels: () => ({})
  })

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const pricingLinks = computed(() => [
    { label: copy.value.learnPricing, href: 'https://example.com/pricing' },
    { label: copy.value.comparePlans, href: 'https://example.com/pricing#comparison' }
  ])
</script>

<template>
  <aside class="flex flex-col gap-(--spacing-md)">
    <div class="flex flex-col gap-(--spacing-xs)">
      <h3
        class="flex shrink-0 items-center px-(--spacing-xs) text-label-lg text-(--text-default) @3xl:py-(--spacing-sm)"
      >
        {{ copy.included }}
      </h3>
      <div class="px-(--spacing-xs)">
        <PlanFeatureList :items="includedFeatures" />
      </div>
    </div>
    <div class="flex flex-col gap-(--spacing-xs) pointer-coarse:gap-(--spacing-md)">
      <Separator />
      <div
        v-for="link in pricingLinks"
        :key="link.href"
        class="ms-(--spacing-xs) w-fit"
      >
        <Link
          :label="link.label"
          :href="link.href"
          target="_blank"
          size="small"
          class="w-full"
        />
      </div>
    </div>
  </aside>
</template>
