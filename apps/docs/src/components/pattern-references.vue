<script setup lang="ts">
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import { useId } from 'vue'

  import { pathLang } from '../lib/areas'
  import { messages } from '../lib/i18n'
  import { settings } from '../lib/settings'

  defineProps<{
    items: { slug: string; title: string; summary: string; href: string }[]
  }>()

  const t = messages
  const headingId = useId()
</script>

<template>
  <section
    class="flex max-w-4xl flex-col gap-(--spacing-md)"
    :aria-labelledby="headingId"
    data-pattern-references
  >
    <h2
      :id="headingId"
      class="text-heading-md"
    >
      {{ t.referenceFiles }}
    </h2>
    <p class="text-body-md text-(--text-muted)">{{ t.referenceFilesLead }}</p>
    <DocCardGroup :columns="2">
      <DocCard
        v-for="item in items"
        :key="item.slug"
        :title="item.title"
        :href="item.href"
        :lang="pathLang(item.href, settings.locale)"
      >
        {{ item.summary }}
      </DocCard>
    </DocCardGroup>
  </section>
</template>
