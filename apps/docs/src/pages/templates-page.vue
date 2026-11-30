<script setup lang="ts">
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import EmptyState from '@aziontech/ui/empty-state'
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import { messages, pageTitle } from '../lib/i18n'

  const t = messages
  useHead({
    title: computed(() => pageTitle(t.value.areaTemplates)),
    meta: [
      { name: 'description', content: computed(() => t.value.templatesIntro) },
      { name: 'robots', content: 'noindex, nofollow' }
    ]
  })
</script>

<template>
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
  </div>
</template>
