<script setup lang="ts">
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import MarkdownParts from '../components/markdown-parts.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { cached, index, keys } from '../lib/data'
  import { messages, pageTitle } from '../lib/i18n'
  import { PATTERNS } from '../lib/patterns'
  import type { MarkdownDoc } from '../lib/types'
  import NotFound from './not-found-page.vue'

  const route = useRoute()
  const t = messages

  const page = computed(() => PATTERNS.find((item) => item.slug === route.params.slug))
  const doc = computed(() =>
    page.value ? cached<MarkdownDoc>(keys.markdown(page.value.markdown)) : undefined
  )

  const toc = computed(() => doc.value?.toc ?? [])

  const llms = computed(() => (page.value ? index.patternLlms[page.value.slug] : undefined))
  const metaActions = computed(() =>
    llms.value
      ? [
          {
            value: 'markdown',
            label: t.value.viewMarkdown,
            icon: 'az az-file',
            href: llms.value,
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
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) max-xl:pb-[calc(var(--spacing-lg)+var(--size-14))] lg:px-(--spacing-xl)"
  >
    <article class="flex min-w-0 flex-1 flex-col gap-(--spacing-xl)">
      <DocPageHeader
        :title="page.title"
        :description="page.summary"
        :breadcrumbs="[{ label: t.patterns, href: '/patterns' }, { label: page.title }]"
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
