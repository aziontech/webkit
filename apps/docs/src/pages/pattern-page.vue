<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import DocPageHeader from '../components/docs-page-header.vue'
  import MarkdownParts from '../components/markdown-parts.vue'
  import PatternReferences from '../components/pattern-references.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { cached, index, keys } from '../lib/data'
  import { messages, pageTitle } from '../lib/i18n'
  import { findPattern, patternHref, referenceHref } from '../lib/patterns'
  import type { MarkdownDoc } from '../lib/types'
  import NotFound from './not-found-page.vue'

  const route = useRoute()
  const t = messages

  const found = computed(() => findPattern(route.params.slug, route.params.reference))
  const page = computed(() => found.value.page)
  const reference = computed(() => found.value.reference)
  const shown = computed(() => reference.value ?? page.value)
  const doc = computed(() =>
    shown.value ? cached<MarkdownDoc>(keys.markdown(shown.value.markdown)) : undefined
  )
  const llmsKey = computed(() =>
    page.value && reference.value ? `${page.value.slug}/${reference.value.slug}` : page.value?.slug
  )
  const breadcrumbs = computed(() => {
    if (!page.value) return []
    const root = { label: t.patterns, href: '/patterns' }
    if (!reference.value) return [root, { label: page.value.title }]
    return [
      root,
      { label: page.value.title, href: patternHref(page.value.slug) },
      { label: reference.value.title }
    ]
  })
  const references = computed(() =>
    reference.value || !page.value
      ? []
      : page.value.references.map((item) => ({
          ...item,
          href: referenceHref((page.value as { slug: string }).slug, item.slug)
        }))
  )

  const toc = computed(() => doc.value?.toc ?? [])

  const llms = computed(() => (llmsKey.value ? index.patternLlms[llmsKey.value] : undefined))
  const metaActions = computed(() =>
    llms.value
      ? [
          {
            value: 'markdown',
            label: t.viewMarkdown,
            icon: 'az az-file',
            href: llms.value,
            target: '_blank' as const
          }
        ]
      : []
  )

  useHead({
    title: computed(() => (shown.value ? pageTitle(shown.value.title) : pageTitle())),
    meta: [{ name: 'description', content: computed(() => shown.value?.summary ?? '') }],
    link: computed(() =>
      llms.value ? [{ rel: 'alternate', type: 'text/markdown', href: llms.value }] : []
    )
  })
</script>

<template>
  <NotFound v-if="!page || !shown" />
  <div
    v-else
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) max-xl:pb-[calc(var(--spacing-lg)+var(--size-14))] lg:px-(--spacing-xl)"
  >
    <article class="flex min-w-0 flex-1 flex-col gap-(--spacing-xl)">
      <DocPageHeader
        :title="shown.title"
        :description="shown.summary"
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
      <PatternReferences
        v-if="references.length"
        :items="references"
      />
    </article>
    <TableOfContents :items="toc" />
  </div>
</template>
