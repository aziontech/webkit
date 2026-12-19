<script setup lang="ts">
  import SitePage, { type SitePageProps } from '@aziontech/ui/site-page'

  import { sampleProductPage } from './page-product.sample'

  export interface PageProductProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample product page renders. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PageProductProps>(), {
    page: () => sampleProductPage
  })
</script>

<template>
  <SitePage
    data-block="page/page-product"
    v-bind="page"
  />
</template>
