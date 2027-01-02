<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import DocPageHeader from '../components/docs-page-header.vue'
  import SourceDoc from '../components/source-doc.vue'
  import { messages, pageTitle } from '../lib/i18n'

  const t = messages
  useHead({
    title: pageTitle('Foundations'),
    meta: [{ name: 'description', content: computed(() => t.foundationsLead) }]
  })
</script>

<template>
  <div
    class="flex w-full flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <DocPageHeader
      :title="t.foundations"
      :description="t.foundationsLead"
    />
    <SourceDoc route="foundations" />
  </div>
</template>
