<script setup lang="ts">
  import SitePage, { type SitePageProps } from '@aziontech/ui/site-page'

  export interface PageProductProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the page is empty. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PageProductProps>(), {
    page: () => ({})
  })
</script>

<template>
  <SitePage
    data-block="page/page-product"
    v-bind="page"
  />
</template>
