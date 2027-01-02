<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import AreaIndex from '../components/area-index.vue'
  import { BRAND_CONTENT } from '../lib/areas'
  import { messages, pageTitle } from '../lib/i18n'
  import { areaCards } from '../lib/nav'
  import VoiceAndTone from './planned/brand-voice.vue'

  const t = messages
  const voice = computed(() => t.planned.contentVoice)
  useHead({
    title: computed(() => pageTitle(voice.value.title)),
    meta: [{ name: 'description', content: computed(() => t.contentIntro) }]
  })

  const items = computed(() =>
    areaCards(t, 'brand').filter(
      (item) => BRAND_CONTENT.includes(item.to) && item.to !== '/brand/voice-and-tone'
    )
  )
</script>

<template>
  <AreaIndex
    :title="voice.title"
    :description="t.contentIntro"
    :breadcrumbs="[{ label: t.areaBrand, href: '/brand' }, { label: voice.title }]"
    :items="items"
  >
    <VoiceAndTone />
  </AreaIndex>
</template>
