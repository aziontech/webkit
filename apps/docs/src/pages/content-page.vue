<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import AreaIndex from '../components/area-index.vue'
  import { AREA_PAGES } from '../lib/areas'
  import { messages, pageTitle } from '../lib/i18n'

  const t = messages
  useHead({
    title: computed(() => pageTitle(t.value.areaContent)),
    meta: [{ name: 'description', content: computed(() => t.value.contentIntro) }]
  })

  const items = computed(() => [
    ...AREA_PAGES.filter((page) => page.area === 'content').map((page) => ({
      title: page.title,
      to: page.path,
      text: page.summary
    })),
    { title: t.value.productNames, to: '/content/names', text: t.value.productNamesLead }
  ])
</script>

<template>
  <AreaIndex
    :title="t.areaContent"
    :description="t.contentIntro"
    :items="items"
    :note="t.contentMore"
  />
</template>
