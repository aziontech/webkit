<script setup lang="ts">
  import SitePage, { type SitePageProps } from '@aziontech/ui/site-page'

  export interface PagePricingProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the page is empty. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PagePricingProps>(), {
    page: () => ({})
  })
</script>

<template>
  <SitePage
    data-block="page/page-pricing"
    v-bind="page"
  />
</template>
