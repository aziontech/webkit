<script setup lang="ts">
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import EmptyState from '@aziontech/ui/empty-state'
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import EnglishOnly from '../components/english-only.vue'
  import { pageMessages, pageTitle } from '../lib/i18n'
  import { areaCards } from '../lib/nav'

  const t = pageMessages(() => true)
  useHead({
    title: computed(() => pageTitle(t.value.areaTemplates)),
    meta: [
      { name: 'description', content: computed(() => t.value.templatesIntro) },
      { name: 'robots', content: 'noindex, nofollow' }
    ]
  })

  const kinds = computed(() =>
    areaCards(t.value, 'templates').filter((item) => item.to !== '/templates')
  )
</script>

<template>
  <EnglishOnly>
    <div
      class="flex w-full flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
      data-docs-templates
    >
      <DocPageHeader
        :title="t.areaTemplates"
        :description="t.templatesIntro"
      />
      <EmptyState
        :title="t.templatesComingSoon"
        icon="az az-lock"
        bordered
      />
      <DocCardGroup :columns="3">
        <DocCard
          v-for="item in kinds"
          :key="item.to"
          :title="item.title"
          :href="item.to"
        >
          {{ item.text }}
        </DocCard>
      </DocCardGroup>
    </div>
  </EnglishOnly>
</template>
