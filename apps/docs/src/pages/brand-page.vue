<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import AreaIndex from '../components/area-index.vue'
  import { messages, pageTitle } from '../lib/i18n'
  import { areaCards } from '../lib/nav'
  import BrandOverview from './planned/brand.vue'

  const t = messages
  useHead({
    title: computed(() => pageTitle(t.areaBrand)),
    meta: [{ name: 'description', content: computed(() => t.brandIntro) }]
  })

  const items = computed(() => areaCards(t, 'brand').filter((item) => item.to !== '/brand'))
</script>

<template>
  <AreaIndex
    :title="t.areaBrand"
    :description="t.brandIntro"
    :items="items"
  >
    <BrandOverview />
  </AreaIndex>
</template>
