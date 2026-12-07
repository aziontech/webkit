<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import AreaIndex from '../components/area-index.vue'
  import { pathLang } from '../lib/areas'
  import { messages, pageTitle } from '../lib/i18n'
  import { areaCards } from '../lib/nav'
  import { settings } from '../lib/settings'

  const t = messages
  useHead({
    title: computed(() => pageTitle(t.value.areaMarketing)),
    meta: [{ name: 'description', content: computed(() => t.value.marketingIntro) }]
  })

  const items = computed(() =>
    areaCards(t.value, 'marketing')
      .filter((item) => item.to !== '/marketing')
      .map((item) => ({ ...item, lang: pathLang(item.to, settings.locale) }))
  )
</script>

<template>
  <AreaIndex
    :title="t.areaMarketing"
    :description="t.marketingIntro"
    :items="items"
  />
</template>
