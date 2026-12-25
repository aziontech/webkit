<script setup lang="ts">
  import SitePage, { type SitePageProps } from '@aziontech/ui/site-page'

  import { sampleHomePage } from './page-home.sample'

  export interface PageHomeProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample home page renders. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PageHomeProps>(), {
    page: () => sampleHomePage
  })
</script>

<template>
  <SitePage
    data-block="page/page-home"
    v-bind="page"
  />
</template>
