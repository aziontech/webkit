<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import ComponentGrid from '../components/component-grid.vue'
  import {
    WEBSITE_INDEX_CATEGORIES,
    WEBSITE_INDEX_LABEL,
    WEBSITE_INDEX_LEAD,
    type WebsiteIndex
  } from '../lib/areas'
  import { messages, pageTitle } from '../lib/i18n'
  import { componentGroups, websiteBlocks, websiteComponents } from '../lib/nav'

  const route = useRoute()
  const t = messages

  const view = computed(() => route.meta.websiteIndex as WebsiteIndex)
  const title = computed(() => t.value[WEBSITE_INDEX_LABEL[view.value]])

  const breadcrumbs = computed(() => [
    { label: t.value.areaMarketing, href: '/marketing' },
    ...(view.value === 'docs' ? [] : [{ label: t.value.areaWebsite, href: '/marketing/website' }]),
    { label: title.value }
  ])

  const groups = computed(() =>
    view.value === 'frame'
      ? [{ id: 'frame', label: title.value, items: websiteComponents('frame') }]
      : componentGroups('website').filter((group) =>
          WEBSITE_INDEX_CATEGORIES[view.value].includes(group.id ?? '')
        )
  )

  useHead({
    title: computed(() => pageTitle(title.value)),
    meta: [
      { name: 'description', content: computed(() => t.value[WEBSITE_INDEX_LEAD[view.value]]) }
    ]
  })
</script>

<template>
  <ComponentGrid
    :key="view"
    :title="title"
    :description="t[WEBSITE_INDEX_LEAD[view]]"
    :breadcrumbs="breadcrumbs"
    :groups="groups"
    :blocks="websiteBlocks(view)"
  />
</template>
