<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import CardIndex from '../components/card-index.vue'
  import { FOUNDATIONS } from '../lib/foundations'
  import { messages, pageTitle } from '../lib/i18n'

  const t = messages
  useHead({ title: pageTitle('Foundations') })

  const groups = computed(() => [
    {
      label: t.value.guides,
      items: [
        ...FOUNDATIONS.map((page) => ({
          title: page.title,
          to: `/foundations/${page.slug}`,
          text: page.summary
        })),
        { title: t.value.icons, to: '/foundations/icons', text: t.value.iconsAssetLead }
      ]
    }
  ])
</script>

<template>
  <CardIndex
    :title="t.foundations"
    description="Tokens, languages, direction, layout and accessibility: what every component is built on."
    :groups="groups"
  />
</template>
