<script setup lang="ts">
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import { useHead } from '@unhead/vue'
  import { type Component, computed } from 'vue'
  import { useRoute } from 'vue-router'

  import EnglishOnly from '../components/english-only.vue'
  import { AREA_LABEL, AREAS, isEnglishOnly, PLANNED_PAGES, plannedBody } from '../lib/areas'
  import { pageMessages, pageTitle } from '../lib/i18n'
  import NotFound from './not-found-page.vue'

  const BODIES = import.meta.glob<Component>('./planned/*.vue', {
    eager: true,
    import: 'default'
  })

  const route = useRoute()

  const page = computed(() => PLANNED_PAGES.find((item) => item.path === route.meta.plannedPage))
  const english = computed(() => isEnglishOnly(page.value?.area))
  const t = pageMessages(() => english.value)
  const copy = computed(() => (page.value ? t.value.planned[page.value.key] : undefined))
  const body = computed(() =>
    page.value ? BODIES[`./planned/${plannedBody(page.value.path)}`] : undefined
  )

  const breadcrumbs = computed(() => {
    const current = page.value
    const area = AREAS.find((item) => item.id === current?.area)
    if (!current || !area || !copy.value) return []
    return [{ label: t.value[AREA_LABEL[area.id]], href: area.to }, { label: copy.value.title }]
  })

  useHead({
    title: computed(() => pageTitle(copy.value?.title)),
    meta: computed(() => [
      { name: 'description', content: copy.value?.summary ?? '' },
      ...(page.value?.area === 'templates'
        ? [{ name: 'robots', content: 'noindex, nofollow' }]
        : [])
    ])
  })
</script>

<template>
  <EnglishOnly :active="english">
    <NotFound v-if="!page || !copy" />
    <div
      v-else
      class="flex w-full flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
      :data-docs-planned-page="page.key"
    >
      <DocPageHeader
        :title="copy.title"
        :description="copy.summary"
        :breadcrumbs="breadcrumbs"
      />
      <component
        :is="body"
        v-if="body"
      />
    </div>
  </EnglishOnly>
</template>
