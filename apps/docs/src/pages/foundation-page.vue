<script setup lang="ts">
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import DocPageHeader from '../components/docs-page-header.vue'
  import FoundationDemo from '../components/foundation-demo.vue'
  import MarkdownParts from '../components/markdown-parts.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import TokensView from '../components/tokens-view.vue'
  import { cached, index, keys } from '../lib/data'
  import { FOUNDATIONS } from '../lib/foundations'
  import { messages, pageTitle } from '../lib/i18n'
  import type { MarkdownDoc } from '../lib/types'
  import NotFound from './not-found-page.vue'

  const route = useRoute()
  const t = messages

  const page = computed(() => FOUNDATIONS.find((item) => item.slug === route.params.slug))
  const doc = computed(() =>
    page.value?.markdown ? cached<MarkdownDoc>(keys.markdown(page.value.markdown)) : undefined
  )

  const toc = computed(() => doc.value?.toc ?? [])
  const docTitle = computed(() => {
    const plain = (doc.value?.title ?? '').replace(/^(rule|skill):\s*/i, '')
    return plain.charAt(0).toUpperCase() + plain.slice(1)
  })

  const llms = computed(() => (page.value ? index.foundationLlms[page.value.slug] : undefined))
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
    title: computed(() => (page.value ? pageTitle(page.value.title) : pageTitle())),
    meta: [{ name: 'description', content: computed(() => page.value?.summary ?? '') }],
    link: computed(() =>
      llms.value ? [{ rel: 'alternate', type: 'text/markdown', href: llms.value }] : []
    )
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
        :breadcrumbs="[{ label: t.foundations, href: '/foundations' }, { label: page.title }]"
        :meta-actions="metaActions"
      />
      <TableOfContents
        :items="toc"
        compact
      />
      <FoundationDemo
        v-if="page.demo"
        :kind="page.demo"
      />
      <TokensView
        v-if="page.tokens"
        :kind="page.tokens"
      />
      <section
        v-if="doc"
        class="flex max-w-4xl flex-col gap-(--spacing-sm)"
      >
        <h2
          v-if="page.tokens"
          class="text-heading-md"
        >
          {{ docTitle }}
        </h2>
        <MarkdownParts :parts="doc.parts" />
      </section>
    </article>
    <TableOfContents :items="toc" />
  </div>
</template>
