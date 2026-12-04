<script setup lang="ts">
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import { useHead } from '@unhead/vue'
  import { computed, defineAsyncComponent } from 'vue'

  import SourceDoc from '../components/source-doc.vue'
  import { messages, pageTitle } from '../lib/i18n'

  const IconsView = defineAsyncComponent(() => import('../components/icons-view.vue'))

  const t = messages

  useHead({
    title: pageTitle('Icons'),
    meta: [{ name: 'description', content: computed(() => t.value.iconsLead) }]
  })
</script>

<template>
  <div
    class="flex w-full flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <DocPageHeader
      :title="t.icons"
      :description="t.iconsLead"
      :breadcrumbs="[{ label: t.foundations, href: '/foundations' }, { label: t.icons }]"
    />
    <IconsView />
    <SourceDoc route="icons" />
  </div>
</template>
