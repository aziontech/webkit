<script setup>
  import Button from '@aziontech/ui/button'
  import PlanFeatureList from '@aziontech/ui/plan-feature-list'
  import PricingCard from '@aziontech/ui/pricing-card'

  const features = [
    { label: 'Unlimited rules engine' },
    { label: 'Global edge deployment' },
    { label: 'Advanced observability' },
    { label: '24/7 support' }
  ]
</script>

<template>
  <PricingCard
    title="Pro"
    pricing-details="Billed annually or $25/mo billed monthly."
    actions-position="middle"
    variant="contained"
    show-tag
    tag-label="Popular"
    value="20"
    prefix="$"
    suffix="/ month"
  >
    <PlanFeatureList
      :items="features"
      aria-label="Pro plan features"
    />
    <template #actions>
      <Button
        label="Start with Pro"
        variant="primary"
        size="large"
        class="w-full"
      />
    </template>
  </PricingCard>
</template>
