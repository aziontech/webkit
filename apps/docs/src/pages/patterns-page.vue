<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import CardIndex from '../components/card-index.vue'
  import { pathLang } from '../lib/areas'
  import { messages, pageTitle } from '../lib/i18n'
  import { PATTERN_GROUPS, patternHref, PRODUCT_PATTERNS } from '../lib/patterns'
  import { settings } from '../lib/settings'

  const t = messages
  useHead({ title: pageTitle('Patterns') })

  const groups = computed(() =>
    PATTERN_GROUPS.map((group) => ({
      label: t.value.patternGroups[group],
      items: PRODUCT_PATTERNS.filter((page) => page.group === group).map((page) => ({
        title: page.title,
        to: patternHref(page.slug),
        text: page.summary,
        lang: pathLang(patternHref(page.slug), settings.locale)
      }))
    }))
  )
</script>

<template>
  <CardIndex
    :title="t.patterns"
    :description="t.patternsLead"
    :groups="groups"
  />
</template>
