<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocPager from '@aziontech/ui/doc-pager'
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
  import Link from '@aziontech/ui/link'
  import Tag from '@aziontech/ui/tag'
  import { useHead } from '@unhead/vue'
  import { computed, defineAsyncComponent, hydrateOnIdle, nextTick, onMounted } from 'vue'
  import { useRoute } from 'vue-router'

  import DocHtml from '../components/doc-html.vue'
  import CodeBlock from '../components/docs-code-block.vue'
  import DocPageHeader from '../components/docs-page-header.vue'
  import PreviewNote from '../components/preview-note.vue'
  import PreviewStage from '../components/preview-stage.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { afterIdle } from '../lib/after-idle'
  import { blockApiTables } from '../lib/block-api-tables'
  import { blockInstallTabs } from '../lib/block-install'
  import { blockMarkdown, copyText } from '../lib/copy'
  import { cached, findBlock, index, keys } from '../lib/data'
  import { format, messages, pageTitle } from '../lib/i18n'
  import { blockGroups, groupLabel } from '../lib/nav'
  import { loadBlockSources } from '../lib/route-data'
  import type { StageItem } from '../lib/stage'
  import type { BlockDoc } from '../lib/types'
  import { sentenceTitle } from '../lib/words'
  import NotFound from './not-found-page.vue'

  const ApiTable = defineAsyncComponent({
    loader: afterIdle(() => import('../components/api-table.vue')),
    hydrate: hydrateOnIdle()
  })
  const LaterProse = defineAsyncComponent({
    loader: afterIdle(() => import('@aziontech/ui/doc-prose')),
    hydrate: hydrateOnIdle()
  })
  const AsideTableOfContents = defineAsyncComponent({
    loader: afterIdle(() => import('../components/table-of-contents.vue')),
    hydrate: hydrateOnIdle()
  })

  const route = useRoute()
  const t = messages

  const id = computed(() => {
    const value = route.params.id
    return (Array.isArray(value) ? value.join('/') : String(value ?? '')).replace(/\/+$/, '')
  })
  const block = computed(() => findBlock(id.value))
  const doc = computed(() =>
    block.value ? cached<BlockDoc>(keys.blockDoc(block.value.dir)) : undefined
  )

  useHead({
    title: computed(() => (block.value ? pageTitle(block.value.title) : pageTitle())),
    meta: [{ name: 'description', content: computed(() => doc.value?.lead ?? '') }],
    link: computed(() =>
      block.value?.llms ? [{ rel: 'alternate', type: 'text/markdown', href: block.value.llms }] : []
    )
  })

  const states = computed<StageItem[]>(() =>
    (doc.value?.states ?? []).map((state) => ({
      id: state.slug,
      title: sentenceTitle(state.name),
      text: state.lead,
      src: `/frame/block/${id.value}/${state.slug}/`,
      files: [...new Set([state.file, ...(doc.value?.files ?? [])])]
    }))
  )
  const loadCode = () => loadBlockSources(block.value?.dir ?? '')

  const apiTables = computed(() => blockApiTables(doc.value?.api))

  const related = computed(() =>
    (doc.value?.related ?? []).flatMap((href) => {
      const title = href.startsWith('/blocks/')
        ? index.blocks.find((entry) => `/blocks/${entry.id}` === href)?.title
        : index.components.find((entry) => `/components/${entry.name}` === href)?.title
      return title ? [{ href, title }] : []
    })
  )

  const toc = computed(() => {
    const items = [{ id: 'states', text: t.states, depth: 2 }]
    if (apiTables.value.length) items.push({ id: 'api', text: t.api, depth: 2 })
    if (related.value.length) items.push({ id: 'related', text: t.related, depth: 2 })
    return items
  })

  const neighbours = computed(() => {
    const flat = blockGroups().flatMap((group) => group.items)
    const at = flat.findIndex((entry) => entry.to === `/blocks/${id.value}`)
    const link = (entry: (typeof flat)[number] | undefined) =>
      entry?.to ? { label: entry.label, href: entry.to } : null
    return at === -1
      ? { previous: null, next: null }
      : { previous: link(flat[at - 1]), next: link(flat[at + 1]) }
  })

  const openHref = computed(() => {
    const [first] = states.value
    if (block.value?.demo) return block.value.demo
    return first?.src ?? ''
  })

  const metaActions = computed(() => [
    { value: 'copy', label: t.copyForAi, icon: 'az az-copy', tip: t.copyBlockTip },
    ...(block.value?.llms
      ? [
          {
            value: 'markdown',
            label: t.viewFullMarkdown,
            icon: 'az az-file',
            href: block.value.llms,
            target: '_blank' as const
          }
        ]
      : [])
  ])

  async function onMetaAction(_event: MouseEvent, action: { value?: string }) {
    const item = block.value
    if (action.value !== 'copy' || !item) return
    await copyText(
      async () => blockMarkdown(item, item.summary, await loadBlockSources(item.dir)),
      item.llms
    )
  }

  onMounted(async () => {
    if (!route.hash) return
    await nextTick()
    requestAnimationFrame(() => document.querySelector(route.hash)?.scrollIntoView())
  })
</script>

<template>
  <NotFound v-if="!block || !doc" />
  <div
    v-else
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <article
      class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) xl:max-w-[calc(100%-var(--docs-toc-width)-var(--spacing-xl))]"
    >
      <DocPageHeader
        :title="block.title"
        :description="doc.lead"
        :breadcrumbs="[{ label: t.blocks, href: '/blocks' }, { label: groupLabel(block.group) }]"
        :meta-actions="metaActions"
        @action-click="onMetaAction"
      >
        <template #title-trailing>
          <span class="flex flex-wrap items-center gap-(--spacing-xs)">
            <Tag
              v-if="block.stability === 'preview'"
              :label="t.stabilityPreview"
              severity="info"
              size="small"
            />
            <Tag
              :label="block.surface"
              severity="neutral"
              size="small"
            />
          </span>
        </template>
        <template #actions>
          <DocPager
            :previous="neighbours.previous"
            :next="neighbours.next"
          />
        </template>
        <template #details>
          <div class="flex flex-col gap-(--spacing-xs)">
            <p
              v-if="block.llms"
              class="text-body-sm text-(--text-muted)"
            >
              {{ t.blockGuidance }}
            </p>
            <PreviewNote v-if="block.stability === 'preview'" />
          </div>
        </template>
      </DocPageHeader>

      <TableOfContents
        :items="toc"
        compact
      />

      <div class="max-w-3xl">
        <CodeBlock
          :tabs="blockInstallTabs(block.id)"
          default-value="cli"
        />
      </div>

      <section
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--layout-group-gap)"
        aria-labelledby="states"
      >
        <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <DocHeading anchor="states">{{
            format(block.states.length === 1 ? t.stateCountOne : t.stateCount, {
              count: block.states.length
            })
          }}</DocHeading>
          <Button
            v-if="openHref"
            :href="openHref"
            :label="block.demo ? t.openDemo : t.openBlock"
            :aria-label="`${block.demo ? t.openDemo : t.openBlock}: ${block.title} ${t.newTab}`"
            target="_blank"
            icon="az az-arrow-up-right"
            icon-position="trailing"
            variant="outline"
            size="medium"
          />
        </div>
        <PreviewStage
          :name="block.title"
          :items="states"
          :label="t.states"
          :folder="`blocks/${block.dir}`"
          :load="loadCode"
          anchor="state"
        />
        <template v-if="doc.notes">
          <h3 class="text-title-sm">{{ t.stateNotes }}</h3>
          <LaterProse class="max-w-3xl">
            <DocHtml :html="doc.notes" />
          </LaterProse>
        </template>
      </section>

      <section
        v-if="apiTables.length"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="api"
      >
        <DocHeading anchor="api">{{ t.api }}</DocHeading>
        <template
          v-for="table in apiTables"
          :key="table.title"
        >
          <h3 class="text-title-sm">{{ table.title }}</h3>
          <ApiTable
            :caption="`${block.title} ${table.title}`"
            :rows="table.rows"
            :columns="table.columns"
          />
        </template>
      </section>

      <section
        v-if="related.length"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="related"
      >
        <DocHeading anchor="related">{{ t.related }}</DocHeading>
        <ul class="flex flex-wrap gap-x-(--spacing-md)">
          <li
            v-for="entry in related"
            :key="entry.href"
          >
            <Link
              :href="entry.href"
              :label="entry.title"
            />
          </li>
        </ul>
      </section>

      <DocPreviousNext
        :previous="neighbours.previous"
        :next="neighbours.next"
      />
    </article>
    <AsideTableOfContents :items="toc" />
  </div>
</template>
