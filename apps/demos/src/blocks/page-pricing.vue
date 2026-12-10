<script setup lang="ts">
  import SitePage, { type SitePageProps } from '@aziontech/ui/site-page'

  import { samplePricingPage } from './page-pricing.sample'

  export interface PagePricingProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample pricing page renders. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PagePricingProps>(), {
    page: () => samplePricingPage
  })
</script>

<template>
  <SitePage
    data-block="page/page-pricing"
    v-bind="page"
  />
</template>
