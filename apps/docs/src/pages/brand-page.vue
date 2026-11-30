<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import AreaIndex from '../components/area-index.vue'
  import { messages, pageTitle } from '../lib/i18n'

  const t = messages
  useHead({
    title: computed(() => pageTitle(t.value.areaBrand)),
    meta: [{ name: 'description', content: computed(() => t.value.brandIntro) }]
  })

  const items = computed(() => [
    { title: t.value.logo, to: '/brand/logo', text: t.value.brandLead },
    { title: t.value.illustration, to: '/brand/illustration', text: t.value.illustrationsLead }
  ])
</script>

<template>
  <AreaIndex
    :title="t.areaBrand"
    :description="t.brandIntro"
    :items="items"
    :note="t.brandMore"
  />
</template>
