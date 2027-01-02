<script setup lang="ts">
  import SitePage, { type SitePageProps } from '@aziontech/ui/site-page'

  export interface PageHomeProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the page is empty. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PageHomeProps>(), {
    page: () => ({})
  })
</script>

<template>
  <SitePage
    data-block="page/page-home"
    v-bind="page"
  />
</template>
