<script setup lang="ts">
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import { useHead } from '@unhead/vue'
  import { computed, defineAsyncComponent } from 'vue'
  import { useRoute } from 'vue-router'

  import EnglishOnly from '../components/english-only.vue'
  import MarkdownParts from '../components/markdown-parts.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { AREA_LABEL, AREA_PAGES, AREAS, isEnglishOnlyPage } from '../lib/areas'
  import { cached, keys } from '../lib/data'
  import { pageMessages, pageTitle } from '../lib/i18n'
  import type { MarkdownDoc } from '../lib/types'
  import NotFound from './not-found-page.vue'

  const BrandPalette = defineAsyncComponent(() => import('../components/brand-palette.vue'))

  const route = useRoute()

  const page = computed(() => AREA_PAGES.find((item) => item.path === route.meta.areaPage))
  const english = computed(() => isEnglishOnlyPage(page.value))
  const t = pageMessages(() => english.value)
  const doc = computed(() =>
    page.value ? cached<MarkdownDoc>(keys.markdown(page.value.markdown)) : undefined
  )
  const copy = computed(() => (page.value?.copy ? t.value.planned[page.value.copy] : undefined))
  const title = computed(() => copy.value?.title ?? page.value?.title ?? '')
  const summary = computed(() => copy.value?.summary ?? page.value?.summary ?? '')
  const toc = computed(() => [
    ...(page.value?.extra === 'brand-palette'
      ? [
          { id: 'swatches', text: t.value.brandPaletteSwatches, depth: 2 },
          { id: 'checked-pairings', text: t.value.brandPalettePairings, depth: 2 }
        ]
      : []),
    ...(doc.value?.toc ?? [])
  ])

  const breadcrumbs = computed(() => {
    const current = page.value
    if (!current) return []
    const area = AREAS.find((item) => item.id === current.area)
    const label = t.value[AREA_LABEL[current.area]]
    return area && area.to !== current.path
      ? [{ label, href: area.to }, { label: title.value }]
      : [{ label }, { label: title.value }]
  })

  const metaActions = computed(() =>
    page.value?.llms
      ? [
          {
            value: 'markdown',
            label: t.value.viewMarkdown,
            icon: 'az az-file',
            href: page.value.llms,
            target: '_blank' as const
          }
        ]
      : []
  )

  useHead({
    title: computed(() => (page.value ? pageTitle(title.value) : pageTitle())),
    meta: [
      { name: 'description', content: summary },
      ...(page.value?.team ? [{ name: 'robots', content: 'noindex, nofollow' }] : [])
    ]
  })
</script>

<template>
  <EnglishOnly :active="english">
    <NotFound v-if="!page" />
    <div
      v-else
      class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
    >
      <article class="flex min-w-0 flex-1 flex-col gap-(--spacing-xl)">
        <DocPageHeader
          :title="title"
          :description="summary"
          :breadcrumbs="breadcrumbs"
          :meta-actions="metaActions"
        />
        <TableOfContents
          :items="toc"
          compact
        />
        <BrandPalette v-if="page.extra === 'brand-palette'" />
        <section
          v-if="doc"
          class="flex max-w-4xl flex-col gap-(--spacing-sm)"
        >
          <MarkdownParts :parts="doc.parts" />
        </section>
      </article>
      <TableOfContents :items="toc" />
    </div>
  </EnglishOnly>
</template>
