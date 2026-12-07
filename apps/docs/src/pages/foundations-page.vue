<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import CardIndex from '../components/card-index.vue'
  import { FOUNDATIONS_CONTENT, pathLang } from '../lib/areas'
  import { FOUNDATIONS } from '../lib/foundations'
  import { messages, pageTitle } from '../lib/i18n'
  import { areaCard } from '../lib/nav'
  import { settings } from '../lib/settings'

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
        { title: t.value.icons, to: '/foundations/icons', text: t.value.iconsAssetLead },
        ...FOUNDATIONS_CONTENT.map((to) => ({
          ...areaCard(t.value, to),
          lang: pathLang(to, settings.locale)
        }))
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
