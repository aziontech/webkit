<script setup lang="ts">
  import SitePage, { type SitePageProps, type SitePageSubmit } from '@aziontech/ui/site-page'

  import { sampleBlogPage } from './page-blog.sample'

  export interface PageBlogProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample blog list renders. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PageBlogProps>(), {
    page: () => sampleBlogPage
  })

  const emit = defineEmits<{
    /** The newsletter form passed its own validation; the payload carries the entry and the values. */
    submit: [event: SubmitEvent, payload: SitePageSubmit]
  }>()
</script>

<template>
  <SitePage
    data-block="page/page-blog"
    v-bind="page"
    @submit="(event, payload) => emit('submit', event, payload)"
  />
</template>
