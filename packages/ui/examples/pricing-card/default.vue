<script setup>
  import PricingCard from '@aziontech/ui/pricing-card'
</script>

<template>
  <PricingCard
    class="max-w-(--container-xs)"
    title="Pro"
    pricing-details="Billed annually or $25/mo billed monthly."
    actions-position="bottom"
    variant="contained"
    value="20"
    prefix="$"
    suffix="/ month"
    action-label="Start with Pro"
  />
</template>
