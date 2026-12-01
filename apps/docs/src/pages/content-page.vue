<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import AreaIndex from '../components/area-index.vue'
  import { messages, pageTitle } from '../lib/i18n'
  import { areaCards } from '../lib/nav'
  import VoiceAndTone from './planned/content.vue'

  const t = messages
  const voice = computed(() => t.value.planned.contentVoice)
  useHead({
    title: computed(() => pageTitle(voice.value.title)),
    meta: [{ name: 'description', content: computed(() => t.value.contentIntro) }]
  })

  const items = computed(() =>
    areaCards(t.value, 'content').filter((item) => item.to !== '/content')
  )
</script>

<template>
  <AreaIndex
    :title="voice.title"
    :description="t.contentIntro"
    :breadcrumbs="[{ label: t.areaContent }, { label: voice.title }]"
    :items="items"
  >
    <VoiceAndTone />
  </AreaIndex>
</template>
