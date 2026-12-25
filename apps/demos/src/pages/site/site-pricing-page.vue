<script setup lang="ts">
  import { samplePricingPage } from '../../blocks/page-pricing.sample'
  import PagePricing from '../../blocks/page-pricing.vue'
  import { withSitePaths } from '../../lib/site-links'

  const page = withSitePaths(samplePricingPage)
</script>

<template>
  <PagePricing :page="page" />
</template>
