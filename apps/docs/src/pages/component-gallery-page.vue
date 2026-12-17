<script setup lang="ts">
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
  import IconButton from '@aziontech/ui/icon-button'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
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
  import ScrollTitle from '../components/scroll-title.vue'
  import RawHtml from '../components/raw-html.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { afterIdle } from '../lib/after-idle'
  import { componentMarkdown, copyText } from '../lib/copy'
  import { cached, index, keys } from '../lib/data'
  import { format, messages, pageTitle } from '../lib/i18n'
  import { categoryLabel, componentGroups } from '../lib/nav'
  import { restorePackageManager, syncPackageManager } from '../lib/settings'
  import type { ComponentDoc } from '../lib/types'
  import { exampleStem, usageExampleCall } from '../lib/usage-example'
  import NotFound from './not-found-page.vue'

  const ApiTable = defineAsyncComponent({
    loader: afterIdle(() => import('../components/api-table.vue')),
    hydrate: hydrateOnIdle()
  })
  const DoDont = defineAsyncComponent({
    loader: afterIdle(() => import('../components/do-dont.vue')),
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
    loader: afterIdle(() => import('../components/gallery-example-card.vue')),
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

  useHead({
    title: computed(() => (item.value ? pageTitle(item.value.title) : pageTitle())),
    meta: [{ name: 'description', content: computed(() => item.value?.purpose ?? '') }]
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
            label: t.viewMarkdown,
            icon: 'az az-file',
            href: item.value.llms,
            target: '_blank' as const
          }
        ]
      : [])
  ])

  async function onMetaAction(_event: MouseEvent, action: { value?: string }) {
    if (action.value !== 'copy' || !item.value || !doc.value) return
    await copyText(componentMarkdown(item.value, doc.value), item.value.llms)
  }

  const agentRows = computed(() => [
    { label: t.galleryAgentMarkdown, value: item.value?.llms ?? '' },
    { label: t.galleryAgentMcp, value: `get_component({ name: "${name.value}" })` },
    {
      label: t.galleryAgentExample,
      value: examples.value[0] ? usageExampleCall(name.value, examples.value[0].file) : ''
    },
    { label: t.galleryAgentInstall, value: 'npx @aziontech/ui init' }
  ])

  const isPreview = computed(() => item.value?.stability === 'preview')

  const groupAnchor = (label: string) => `examples-${label.toLowerCase()}`
  const exampleAnchor = (file: string) => `example-${exampleStem(file)}`

  const propColumns = computed(() => [
    { key: 'name', label: t.name, code: true },
    { key: 'type', label: t.type, code: true },
    { key: 'default', label: t.default, code: true },
    ...(doc.value?.props.some((row) => 'required' in row)
      ? [{ key: 'required', label: t.galleryRequired }]
      : []),
    { key: 'doc', label: t.description, html: true }
  ])

  const usesIcons = computed(() => doc.value?.props.some((row) => row.name === 'icon') ?? false)
  const hasApi = computed(() => {
    if (!doc.value) return false
    const { props: apiProps, events: apiEvents, slots: apiSlots, subcomponents } = doc.value
    return Boolean(apiProps.length || apiEvents.length || apiSlots.length || subcomponents.length)
  })
  const hasUsage = computed(() =>
    Boolean(
      doc.value &&
      (doc.value.useWhen.length || doc.value.avoidWhen.length || doc.value.related.length)
    )
  )
  const dontItems = computed(() => [...(doc.value?.avoidPractices ?? []), t.galleryTagRule])

  const specBlocks = computed(() =>
    [
      { id: 'v-model', label: t.galleryVModel, key: 'v-model' },
      { id: 'states', label: t.states, key: 'States' },
      { id: 'accessibility', label: t.accessibility, key: 'Accessibility (WCAG 2.1 AA)' },
      { id: 'rtl', label: t.rightToLeftSection, key: 'Right-to-left' },
      {
        id: 'internationalization',
        label: t.galleryInternationalization,
        key: 'Internationalization'
      },
      { id: 'responsive', label: t.galleryResponsive, key: 'Responsive' }
    ]
      .map((block) => ({ ...block, html: doc.value?.spec[block.key] ?? '' }))
      .filter((block) => block.html)
  )

  const toc = computed(() => {
    if (!doc.value) return []
    const items: { id: string; text: string; depth: number }[] = []
    if (examples.value.length) {
      items.push({ id: 'examples', text: t.examples, depth: 2 })
      for (const group of groups.value)
        if (group.label) items.push({ id: groupAnchor(group.label), text: group.label, depth: 3 })
    }
    if (hasUsage.value) items.push({ id: 'usage', text: t.usage, depth: 2 })
    if (hasApi.value) items.push({ id: 'api', text: t.api, depth: 2 })
    items.push({ id: 'do-dont', text: `${t.do} / ${t.dont}`, depth: 2 })
    if (doc.value.purposeRest) items.push({ id: 'how-it-is-built', text: t.howItIsBuilt, depth: 2 })
    for (const block of specBlocks.value) items.push({ id: block.id, text: block.label, depth: 2 })
    items.push({ id: 'for-agents', text: t.galleryForAgents, depth: 2 })
    return items
  })

  const QUICK_NAV_PAGES = new Set(['button', 'avatar'])
  const showQuickNav = computed(() => QUICK_NAV_PAGES.has(name.value))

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

  const quickNav = computed(() =>
    [
      { key: 'previous', icon: 'az az-arrow-left', link: neighbours.value.previous },
      { key: 'next', icon: 'az az-arrow-right', link: neighbours.value.next }
    ].map((entry) => ({
      ...entry,
      label: entry.link
        ? format(entry.key === 'previous' ? t.galleryPreviousPage : t.galleryNextPage, {
            name: entry.link.label
          })
        : entry.key === 'previous'
          ? t.galleryFirstPage
          : t.galleryLastPage
    }))
  )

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
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) max-xl:pb-[calc(var(--spacing-lg)+var(--size-14))] lg:px-(--spacing-xl)"
  >
    <article
      class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) xl:max-w-[calc(100%-var(--docs-toc-width)-var(--spacing-xl))]"
    >
      <DocPageHeader
        :title="item.title"
        :description="item.purpose"
        :breadcrumbs="[
          { label: t.components, href: '/components' },
          { label: categoryLabel(item.category) }
        ]"
        :meta-actions="metaActions"
        @action-click="onMetaAction"
      >
        <template #title>
          <div class="flex w-full min-w-0 items-center gap-(--spacing-sm) sm:flex-1">
            <ScrollTitle>
              <h1 class="m-0 text-heading-2xl text-(--text-default) sm:text-heading-xl">
                {{ item.title }}
              </h1>
              <Tag
                v-if="isPreview"
                :label="t.stabilityPreview"
                severity="info"
                size="small"
              />
            </ScrollTitle>
            <nav
              v-if="showQuickNav"
              :aria-label="t.galleryPageNavigation"
              class="relative flex shrink-0 items-center gap-(--spacing-xs) before:pointer-events-none before:absolute before:inset-y-0 before:end-full before:w-(--spacing-lg) before:bg-linear-to-l before:from-(--bg-canvas) before:to-transparent rtl:before:bg-linear-to-r"
              data-docs-quick-nav
            >
              <template
                v-for="entry in quickNav"
                :key="entry.key"
              >
                <Tooltip
                  v-if="entry.link"
                  :content="entry.link.label"
                >
                  <IconButton
                    :icon="entry.icon"
                    variant="outline"
                    size="medium"
                    :href="entry.link.href"
                    :aria-label="entry.label"
                  />
                </Tooltip>
                <IconButton
                  v-else
                  :icon="entry.icon"
                  variant="outline"
                  size="medium"
                  disabled
                  :disabled-reason="entry.label"
                  :aria-label="entry.label"
                />
              </template>
            </nav>
          </div>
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
      />

      <section
        v-if="examples.length"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--layout-group-gap)"
        aria-labelledby="examples"
      >
        <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <DocHeading anchor="examples">{{
            format(t.galleryExamples, { count: examples.length })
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
              :import-path="doc.import"
              :compact="columns === 'two'"
              @view-code="onViewCode"
            />
          </div>
        </div>
      </section>

      <section
        v-if="hasUsage"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="usage"
      >
        <DocHeading anchor="usage">{{ t.usage }}</DocHeading>
        <DoDont
          v-if="doc.useWhen.length || doc.avoidWhen.length"
          type="usage"
          :level="3"
          do-id="usage-do"
          dont-id="usage-dont"
          :do-items="doc.useWhen"
          :dont-items="doc.avoidWhen"
        />
        <div
          v-if="doc.related.length"
          class="flex flex-col gap-(--spacing-xs)"
        >
          <h3 class="text-heading-sm">{{ t.related }}</h3>
          <LaterProse>
            <ul>
              <RawHtml
                v-for="line in doc.related"
                :key="line"
                tag="li"
                :html="line"
              />
            </ul>
          </LaterProse>
        </div>
      </section>

      <section
        v-if="hasApi"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="api"
      >
        <DocHeading anchor="api">{{ t.api }}</DocHeading>
        <template v-if="doc.props.length">
          <h3 class="text-heading-sm">{{ t.props }}</h3>
          <ApiTable
            :caption="`${item.title} ${t.props}`"
            :rows="doc.props"
            :columns="propColumns"
          />
        </template>
        <template v-if="doc.events.length">
          <h3 class="text-heading-sm">{{ t.events }}</h3>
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
          <h3 class="text-heading-sm">{{ t.slots }}</h3>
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
          <h3 class="text-heading-sm">{{ t.galleryAssets }}</h3>
          <LaterProse class="max-w-3xl">
            <RawHtml
              tag="p"
              :html="t.galleryAssetsIcons"
            />
          </LaterProse>
        </template>
        <template v-if="doc.subcomponents.length">
          <h3 class="text-heading-sm">{{ t.subcomponents }}</h3>
          <ul class="flex flex-wrap gap-(--spacing-xs)">
            <li
              v-for="sub in doc.subcomponents"
              :key="sub.name"
              class="max-w-full min-w-0"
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
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="do-dont"
      >
        <DocHeading anchor="do-dont">{{ t.do }} / {{ t.dont }}</DocHeading>
        <DoDont
          :level="3"
          do-id="do-dont-do"
          dont-id="do-dont-dont"
          :do-items="doc.bestPractices"
          :dont-items="dontItems"
        />
      </section>

      <section
        v-if="doc.purposeRest"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="how-it-is-built"
      >
        <DocHeading anchor="how-it-is-built">{{ t.howItIsBuilt }}</DocHeading>
        <LaterProse class="max-w-3xl">
          <DocHtml :html="doc.purposeRest" />
        </LaterProse>
      </section>

      <section
        v-for="block in specBlocks"
        :key="block.id"
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        :aria-labelledby="block.id"
      >
        <DocHeading :anchor="block.id">{{ block.label }}</DocHeading>
        <LaterProse class="max-w-3xl">
          <DocHtml :html="block.html" />
        </LaterProse>
      </section>

      <section
        class="flex min-w-0 scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="for-agents"
      >
        <DocHeading anchor="for-agents">{{ t.galleryForAgents }}</DocHeading>
        <div
          class="flex max-w-3xl flex-col rounded-(--shape-card) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface)"
        >
          <p class="p-(--spacing-md) text-body-sm text-(--text-muted)">
            {{ t.galleryForAgentsLead }}
          </p>
          <dl class="m-0 flex flex-col">
            <div
              v-for="row in agentRows.filter((entry) => entry.value)"
              :key="row.label"
              class="grid min-w-0 grid-cols-[6rem_minmax(0,1fr)] items-center gap-(--spacing-sm) border-t-(length:--border-width-default) border-(--border-default) px-(--spacing-md) py-(--spacing-xs)"
            >
              <dt class="text-label-sm text-(--text-muted)">{{ row.label }}</dt>
              <dd class="m-0 min-w-0">
                <CopyText
                  :value="row.value"
                  size="small"
                />
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <DocPreviousNext
        :previous="neighbours.previous"
        :next="neighbours.next"
      />
    </article>
    <AsideTableOfContents :items="toc" />

    <ExampleCodeDrawer
      v-if="codeFile"
      v-model:open="codeOpen"
      :doc="doc"
      :component="item.title"
      :example="codeExample"
    />
  </div>
</template>
