<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import CardIndex from '../components/card-index.vue'
  import { FOUNDATIONS_CONTENT } from '../lib/areas'
  import { FOUNDATIONS } from '../lib/foundations'
  import { messages, pageTitle } from '../lib/i18n'
  import { areaCard } from '../lib/nav'

  const t = messages
  useHead({ title: pageTitle('Foundations') })

  const groups = computed(() => [
    {
      label: t.guides,
      items: [
        ...FOUNDATIONS.map((page) => ({
          title: page.title,
          to: `/foundations/${page.slug}`,
          text: page.summary
        })),
        { title: t.icons, to: '/foundations/icons', text: t.iconsAssetLead },
        ...FOUNDATIONS_CONTENT.map((to) => ({
          ...areaCard(t, to)
        }))
      ]
    }
  ])
</script>

<template>
  <CardIndex
    :title="t.foundations"
    :description="t.foundationsLead"
    :groups="groups"
  />
</template>
