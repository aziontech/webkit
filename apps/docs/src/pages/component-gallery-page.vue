<script setup lang="ts">
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocPager from '@aziontech/ui/doc-pager'
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useHead } from '@unhead/vue'
  import {
    computed,
    defineAsyncComponent,
    hydrateOnIdle,
    nextTick,
    onMounted,
    onScopeDispose,
    ref,
    watch
  } from 'vue'
  import { useRoute } from 'vue-router'

  import AvailableIn from '../components/available-in.vue'
  import DocHtml from '../components/doc-html.vue'
  import CopyText from '../components/docs-copy-text.vue'
  import DocPageHeader from '../components/docs-page-header.vue'
  import GalleryExampleCard from '../components/gallery-example-card.vue'
  import PreviewNote from '../components/preview-note.vue'
  import RawHtml from '../components/raw-html.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { afterIdle } from '../lib/after-idle'
  import { componentMarkdown, copyPage } from '../lib/copy'
  import { cached, index, keys } from '../lib/data'
  import { format, messages, pageTitle } from '../lib/i18n'
  import { componentCrumbs, componentGroups } from '../lib/nav'
  import { restorePackageManager, syncPackageManager } from '../lib/settings'
  import type { ComponentDoc } from '../lib/types'
  import { exampleStem } from '../lib/usage-example'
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
  const LaterGalleryExampleCard = defineAsyncComponent({
    loader: afterIdle(async () => GalleryExampleCard),
    hydrate: hydrateOnIdle()
  })
  const ExampleCodeDrawer = defineAsyncComponent({
    loader: afterIdle(() => import('../components/example-code-drawer.vue')),
    hydrate: hydrateOnIdle()
  })

  const route = useRoute()
  const t = messages

  const name = computed(() => {
    const value = route.params.name
    return (Array.isArray(value) ? value.join('/') : String(value ?? '')).replace(/\/+$/, '')
  })
  const item = computed(() => index.components.find((entry) => entry.name === name.value))
  const doc = computed(() => cached<ComponentDoc>(keys.component(name.value)))
  const isPageSection = computed(() => item.value?.category === 'section')

  useHead({
    title: computed(() => (item.value ? pageTitle(item.value.title) : pageTitle())),
    meta: [{ name: 'description', content: computed(() => item.value?.purpose ?? '') }],
    link: computed(() =>
      item.value?.llms ? [{ rel: 'alternate', type: 'text/markdown', href: item.value.llms }] : []
    )
  })

  const codeOpen = ref(false)
  const codeFile = ref('')
  const defaultColumns = (): 'two' | 'one' => (item.value?.surface === 'site' ? 'one' : 'two')
  const columns = ref<'two' | 'one'>(defaultColumns())
  watch(name, () => {
    columns.value = defaultColumns()
    codeOpen.value = false
    codeFile.value = ''
  })
  const columnOptions = [
    { label: t.galleryTwoColumns, value: 'two', icon: 'az az-layout-grid' },
    { label: t.galleryOneColumn, value: 'one', icon: 'az az-list' }
  ]

  const examples = computed(() => (doc.value?.exampleDir ? doc.value.examples : []))
  const groups = computed(() => {
    const out = new Map<string, typeof examples.value>()
    for (const example of examples.value) {
      const label = example.group ?? ''
      out.set(label, [...(out.get(label) ?? []), example])
    }
    return [...out].map(([label, list]) => ({ label, examples: list }))
  })

  const codeExample = computed(
    () => examples.value.find((example) => example.file === codeFile.value) ?? null
  )

  function onViewCode(_event: MouseEvent, file: string) {
    codeFile.value = file
    codeOpen.value = true
  }

  const metaActions = computed(() => [
    { value: 'copy', label: t.copyForAi, icon: 'az az-copy', tip: t.copyPageTip },
    ...(item.value?.llms
      ? [
          {
            value: 'markdown',
            label: t.viewFullMarkdown,
            icon: 'az az-file',
            href: item.value.llms,
            target: '_blank' as const
          }
        ]
      : [])
  ])

  async function onMetaAction(_event: MouseEvent, action: { value?: string }) {
    if (action.value !== 'copy' || !item.value || !doc.value) return
    await copyPage(componentMarkdown(item.value, doc.value), item.value.llms)
  }

  const isPreview = computed(() => item.value?.stability === 'preview')

  const groupAnchor = (label: string) => `examples-${label.toLowerCase()}`
  const exampleAnchor = (file: string) => `example-${exampleStem(file)}`

  const propColumns = computed(() => [
    { key: 'name', label: t.name, code: true },
    { key: 'type', label: t.type, code: true },
    { key: 'default', label: t.default, code: true },
    { key: 'doc', label: t.description, html: true }
  ])

  const usesIcons = computed(() => doc.value?.props.some((row) => row.name === 'icon') ?? false)
  const hasApi = computed(() => {
    if (!doc.value) return false
    const { props: apiProps, events: apiEvents, slots: apiSlots, subcomponents } = doc.value
    return Boolean(
      apiProps.length ||
      apiEvents.length ||
      apiSlots.length ||
      subcomponents.length ||
      doc.value.schemaMapping
    )
  })

  const toc = computed(() => {
    if (!doc.value) return []
    const items: { id: string; text: string; depth: number }[] = []
    if (examples.value.length) {
      items.push({ id: 'examples', text: t.examples, depth: 2 })
      for (const group of groups.value)
        if (group.label) items.push({ id: groupAnchor(group.label), text: group.label, depth: 3 })
    }
    if (hasApi.value) items.push({ id: 'api', text: t.api, depth: 2 })
    if (doc.value.states) items.push({ id: 'states', text: t.states, depth: 2 })
    return items
  })

  const neighbours = computed(() => {
    const path = `/components/${name.value}`
    const flat =
      (['product-ui', 'website'] as const)
        .map((scope) => componentGroups(scope).flatMap((group) => group.items))
        .find((list) => list.some((entry) => entry.to === path)) ?? []
    const at = flat.findIndex((entry) => entry.to === path)
    const link = (entry: (typeof flat)[number] | undefined) =>
      entry?.to ? { label: entry.label, href: entry.to } : null
    return at === -1
      ? { previous: null, next: null }
      : { previous: link(flat[at - 1]), next: link(flat[at + 1]) }
  })

  let stopSync = () => {}
  onScopeDispose(() => stopSync())

  onMounted(async () => {
    restorePackageManager()
    stopSync = syncPackageManager()
    if (!route.hash) return
    await nextTick()
    requestAnimationFrame(() => document.querySelector(route.hash)?.scrollIntoView())
  })
</script>

<template>
  <NotFound v-if="!item || !doc" />
  <div
    v-else
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <article
      :data-full-width="isPageSection || null"
      class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) xl:not-data-full-width:max-w-[calc(100%-var(--docs-toc-width)-var(--spacing-xl))]"
    >
      <DocPageHeader
        :title="item.title"
        :description="item.purpose"
        :breadcrumbs="componentCrumbs(t, item.category, item.title)"
        :meta-actions="metaActions"
        @action-click="onMetaAction"
      >
        <template
          v-if="isPreview"
          #title-trailing
        >
          <Tag
            :label="t.stabilityPreview"
            severity="info"
            size="small"
          />
        </template>
        <template #actions>
          <DocPager
            :previous="neighbours.previous"
            :next="neighbours.next"
          />
        </template>
        <template #details>
          <div class="flex flex-col gap-(--spacing-xs)">
            <AvailableIn
              :component="item.title"
              :channels="doc.channels"
              :generative="doc.generative"
            />
            <PreviewNote v-if="isPreview" />
          </div>
        </template>
      </DocPageHeader>

      <TableOfContents
        :items="toc"
        compact
        :every-width="isPageSection"
      />

      <section
        v-if="examples.length"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--layout-group-gap)"
        aria-labelledby="examples"
      >
        <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <DocHeading anchor="examples">{{
            format(examples.length === 1 ? t.galleryExampleOne : t.galleryExamples, {
              count: examples.length
            })
          }}</DocHeading>
          <div class="max-md:hidden">
            <ToggleGroup
              v-model="columns"
              :options="columnOptions"
              :show-labels="false"
              size="medium"
              :aria-label="t.galleryLayout"
            />
          </div>
        </div>
        <div
          v-for="group in groups"
          :key="group.label"
          class="flex min-w-0 flex-col gap-(--spacing-md)"
        >
          <DocHeading
            v-if="group.label"
            :level="3"
            :anchor="groupAnchor(group.label)"
            >{{ group.label }}</DocHeading
          >
          <div
            :data-columns="columns"
            class="group/gallery grid min-w-0 grid-cols-1 gap-(--layout-group-gap) md:data-[columns=two]:grid-cols-2"
          >
            <component
              :is="example === examples[0] ? GalleryExampleCard : LaterGalleryExampleCard"
              v-for="example in group.examples"
              :key="example.file"
              :dir="doc.exampleDir as string"
              :example="example"
              :anchor="exampleAnchor(example.file)"
              :compact="columns === 'two'"
              @view-code="onViewCode"
            />
          </div>
        </div>
      </section>

      <section
        v-if="hasApi"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="api"
      >
        <DocHeading anchor="api">{{ t.api }}</DocHeading>
        <template v-if="doc.props.length">
          <h3 class="text-title-sm">{{ t.props }}</h3>
          <ApiTable
            :caption="`${item.title} ${t.props}`"
            :rows="doc.props"
            :columns="propColumns"
          />
        </template>
        <template v-if="doc.events.length">
          <h3 class="text-title-sm">{{ t.events }}</h3>
          <ApiTable
            :caption="`${item.title} ${t.events}`"
            :rows="doc.events"
            :columns="[
              { key: 'name', label: t.name, code: true },
              { key: 'payload', label: t.payload, code: true },
              { key: 'notes', label: t.description, html: true }
            ]"
          />
        </template>
        <template v-if="doc.slots.length">
          <h3 class="text-title-sm">{{ t.slots }}</h3>
          <ApiTable
            :caption="`${item.title} ${t.slots}`"
            :rows="doc.slots"
            :columns="[
              { key: 'name', label: t.name, code: true },
              { key: 'scope', label: t.scope, code: true },
              { key: 'notes', label: t.description, html: true }
            ]"
          />
        </template>
        <template v-if="usesIcons">
          <h3 class="text-title-sm">{{ t.galleryAssets }}</h3>
          <LaterProse class="max-w-3xl">
            <RawHtml
              tag="p"
              :html="t.galleryAssetsIcons"
            />
          </LaterProse>
        </template>
        <template v-if="doc.schemaMapping">
          <h3 class="text-title-sm">{{ t.gallerySchemaMapping }}</h3>
          <LaterProse class="max-w-3xl">
            <DocHtml :html="doc.schemaMapping" />
          </LaterProse>
        </template>
        <template v-if="doc.subcomponents.length">
          <h3 class="text-title-sm">{{ t.subcomponents }}</h3>
          <ul class="flex flex-wrap gap-(--spacing-xs) pointer-coarse:gap-y-(--spacing-md)">
            <li
              v-for="sub in doc.subcomponents"
              :id="sub.name"
              :key="sub.name"
              class="max-w-full min-w-0 scroll-mt-20"
            >
              <CopyText
                :value="sub.import"
                size="small"
              />
            </li>
          </ul>
        </template>
      </section>

      <section
        v-if="doc.states"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="states"
      >
        <DocHeading anchor="states">{{ t.states }}</DocHeading>
        <LaterProse class="max-w-3xl">
          <DocHtml :html="doc.states" />
        </LaterProse>
      </section>

      <DocPreviousNext
        :previous="neighbours.previous"
        :next="neighbours.next"
      />
    </article>
    <AsideTableOfContents
      v-if="!isPageSection"
      :items="toc"
    />

    <ExampleCodeDrawer
      v-if="codeFile"
      v-model:open="codeOpen"
      :doc="doc"
      :component="item.title"
      :example="codeExample"
    />
  </div>
</template>
