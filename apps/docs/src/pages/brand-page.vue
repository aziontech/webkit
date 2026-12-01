<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import AreaIndex from '../components/area-index.vue'
  import EnglishOnly from '../components/english-only.vue'
  import { pageMessages, pageTitle } from '../lib/i18n'
  import { areaCards } from '../lib/nav'
  import BrandOverview from './planned/brand.vue'

  const t = pageMessages(() => true)
  useHead({
    title: computed(() => pageTitle(t.value.areaBrand)),
    meta: [{ name: 'description', content: computed(() => t.value.brandIntro) }]
  })

  const items = computed(() => areaCards(t.value, 'brand').filter((item) => item.to !== '/brand'))
</script>

<template>
  <EnglishOnly>
    <AreaIndex
      :title="t.areaBrand"
      :description="t.brandIntro"
      :items="items"
    >
      <BrandOverview />
    </AreaIndex>
  </EnglishOnly>
</template>
