<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import AreaIndex from '../components/area-index.vue'
  import { messages, pageTitle } from '../lib/i18n'
  import { areaCards } from '../lib/nav'

  const t = messages
  useHead({
    title: computed(() => pageTitle(t.areaMarketing)),
    meta: [{ name: 'description', content: computed(() => t.marketingIntro) }]
  })

  const items = computed(() =>
    areaCards(t, 'marketing')
      .filter((item) => item.to !== '/marketing')
      .map((item) => ({ ...item }))
  )
</script>

<template>
  <AreaIndex
    :title="t.areaMarketing"
    :description="t.marketingIntro"
    :items="items"
  />
</template>
