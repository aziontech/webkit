<script setup lang="ts">
  import type { SitePageProps, SitePageSubmit } from '@aziontech/ui/site-page'
  import { shallowRef } from 'vue'

  import { sampleBlogPage } from '../../blocks/page-blog.sample'
  import PageBlog from '../../blocks/page-blog.vue'
  import { withSitePaths } from '../../lib/site-links'

  const SEND_MS = 600

  const page = shallowRef<SitePageProps>(withSitePaths(sampleBlogPage))

  const setNewsletter = (state: Record<string, boolean>) => {
    page.value = {
      ...page.value,
      sections: (page.value.sections ?? []).map((entry) =>
        entry._id === 'newsletter-section'
          ? { ...entry, props: { ...entry.props, ...state } }
          : entry
      )
    }
  }

  const subscribe = (_event: SubmitEvent, { section }: SitePageSubmit) => {
    if (section._id !== 'newsletter-section') return
    setNewsletter({ loading: true, failed: false })
    setTimeout(() => setNewsletter({ loading: false, submitted: true }), SEND_MS)
  }
</script>

<template>
  <PageBlog
    :page="page"
    @submit="subscribe"
  />
</template>
