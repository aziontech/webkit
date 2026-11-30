<script setup lang="ts">
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import MarkdownParts from '../components/markdown-parts.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { AREA_PAGES, AREAS } from '../lib/areas'
  import { cached, keys } from '../lib/data'
  import { messages, pageTitle } from '../lib/i18n'
  import type { MarkdownDoc } from '../lib/types'
  import NotFound from './not-found-page.vue'

  const route = useRoute()
  const t = messages

  const AREA_LABEL = {
    content: 'areaContent',
    'product-ui': 'areaProductUi',
    website: 'areaWebsite'
  } as const

  const page = computed(() => AREA_PAGES.find((item) => item.path === route.meta.areaPage))
  const doc = computed(() =>
    page.value ? cached<MarkdownDoc>(keys.markdown(page.value.markdown)) : undefined
  )
  const toc = computed(() => doc.value?.toc ?? [])

  const breadcrumbs = computed(() => {
    const current = page.value
    if (!current) return []
    const area = AREAS.find((item) => item.id === current.area)
    const label = t.value[AREA_LABEL[current.area as keyof typeof AREA_LABEL]]
    return area && area.to !== current.path
      ? [{ label, href: area.to }, { label: current.title }]
      : [{ label }, { label: current.title }]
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
    title: computed(() => (page.value ? pageTitle(page.value.title) : pageTitle())),
    meta: [{ name: 'description', content: computed(() => page.value?.summary ?? '') }]
  })
</script>

<template>
  <NotFound v-if="!page" />
  <div
    v-else
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <article class="flex min-w-0 flex-1 flex-col gap-(--spacing-xl)">
      <DocPageHeader
        :title="page.title"
        :description="page.summary"
        :breadcrumbs="breadcrumbs"
        :meta-actions="metaActions"
      />
      <TableOfContents
        :items="toc"
        compact
      />
      <section
        v-if="doc"
        class="flex max-w-4xl flex-col gap-(--spacing-sm)"
      >
        <MarkdownParts :parts="doc.parts" />
      </section>
    </article>
    <TableOfContents :items="toc" />
  </div>
</template>
