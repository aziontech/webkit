<script setup lang="ts">
  import CodeBlock from '@aziontech/ui/code-block'
  import CopyText from '@aziontech/ui/copy-text'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import Link from '@aziontech/ui/link'
  import Tag from '@aziontech/ui/tag'
  import { useHead } from '@unhead/vue'
  import { type Component, computed, defineAsyncComponent, hydrateOnIdle } from 'vue'
  import { useRoute } from 'vue-router'

  import ExampleCard from '../components/example-card.vue'
  import PreviewNote from '../components/preview-note.vue'
  import RawHtml from '../components/raw-html.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { afterIdle } from '../lib/after-idle'
  import { bodyLang } from '../lib/areas'
  import { componentMarkdown, copyText } from '../lib/copy'
  import { cached, index, keys } from '../lib/data'
  import { type Messages, messages, pageTitle } from '../lib/i18n'
  import { categoryLabel } from '../lib/nav'
  import { settings } from '../lib/settings'
  import type { ComponentChannel, ComponentDoc } from '../lib/types'
  import { spacedTitle } from '../lib/words'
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
  const LaterExampleCard = defineAsyncComponent({
    loader: afterIdle(() => import('../components/example-card.vue')),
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
  const styles = computed(() =>
    doc.value?.exampleDir
      ? cached<Component>(keys.frameStyles(`examples/${doc.value.exampleDir}`))
      : undefined
  )

  useHead({
    title: computed(() => (item.value ? pageTitle(item.value.title) : pageTitle())),
    meta: [{ name: 'description', content: computed(() => item.value?.purpose ?? '') }]
  })

  const WAY_LABEL = {
    app: 'waysInApp',
    docs: 'waysInDocs',
    site: 'waysInSite',
    chat: 'waysInChat',
    agent: 'waysInAgent'
  } as const satisfies Record<ComponentChannel, keyof Messages>

  const ways = computed(() =>
    (doc.value?.channels ?? ['app', 'agent']).map((way) => ({
      way,
      label: t.value[WAY_LABEL[way]]
    }))
  )

  const anchor = (value: string) => `example-${value.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}`

  const importTabs = computed(() => [
    {
      label: t.value.importTab,
      value: 'import',
      language: 'javascript',
      code: `import ${item.value?.title ?? ''} from '${doc.value?.import ?? ''}'`
    }
  ])

  const accessibility = computed(() => doc.value?.spec['Accessibility (WCAG 2.1 AA)'] ?? '')
  const rtl = computed(() => doc.value?.spec['Right-to-left'] ?? '')

  const firstExample = computed(() => doc.value?.examples[0])
  const moreExamples = computed(() => doc.value?.examples.slice(1) ?? [])

  const toc = computed(() => {
    if (!doc.value) return []
    const items: { id: string; text: string; depth: number }[] = []
    if (firstExample.value && doc.value.exampleDir)
      items.push({
        id: anchor(firstExample.value.name),
        text: spacedTitle(firstExample.value.name),
        depth: 2
      })
    items.push({ id: 'usage', text: t.value.usage, depth: 2 })
    if (moreExamples.value.length && doc.value.exampleDir) {
      items.push({ id: 'examples', text: t.value.moreExamples, depth: 2 })
      for (const example of moreExamples.value)
        items.push({ id: anchor(example.name), text: spacedTitle(example.name), depth: 3 })
    }
    const { props: apiProps, events: apiEvents, slots: apiSlots } = doc.value
    if (apiProps.length || apiEvents.length || apiSlots.length)
      items.push({ id: 'api', text: t.value.api, depth: 2 })
    if (doc.value.bestPractices.length || doc.value.avoidPractices.length)
      items.push({
        id: 'do-dont',
        text: `${t.value.do} / ${t.value.dont}`,
        depth: 2
      })
    if (doc.value.purposeRest)
      items.push({ id: 'how-it-is-built', text: t.value.howItIsBuilt, depth: 2 })
    if (accessibility.value)
      items.push({ id: 'accessibility', text: t.value.accessibility, depth: 2 })
    if (rtl.value) items.push({ id: 'rtl', text: t.value.rightToLeftSection, depth: 2 })
    return items
  })

  const metaActions = computed(() => [
    {
      value: 'copy',
      label: t.value.copyForAi,
      icon: 'az az-copy',
      tip: t.value.copyPageTip
    },
    ...(item.value?.llms
      ? [
          {
            value: 'markdown',
            label: t.value.viewMarkdown,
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
</script>

<template>
  <NotFound v-if="!item || !doc" />
  <div
    v-else
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <component
      :is="styles"
      v-if="styles"
    />
    <article
      class="flex min-w-0 flex-1 flex-col gap-(--spacing-xl) 2xl:max-w-[calc(100%-var(--container-3xs)-var(--spacing-xl))]"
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
        <template #details>
          <div class="flex flex-col gap-(--spacing-xs)">
            <div class="flex flex-wrap items-center gap-(--spacing-xs)">
              <Tag
                v-if="item.stability === 'preview'"
                key="stability"
                :label="t.stabilityPreview"
                severity="info"
                size="small"
              />
              <Tag
                :label="item.surface"
                severity="neutral"
                size="small"
              />
              <Tag
                v-if="doc.structure"
                key="structure"
                :label="doc.structure"
                severity="neutral"
                size="small"
              />
            </div>
            <div
              class="flex flex-wrap items-center gap-(--spacing-xs)"
              data-docs-ways-in
            >
              <Link
                id="ways-in-label"
                href="/product-ui/ways-to-use"
                :label="t.waysIn"
                inline
              />
              <ul
                class="m-0 flex list-none flex-wrap items-center gap-(--spacing-xs) p-0"
                aria-labelledby="ways-in-label"
              >
                <li
                  v-for="entry in ways"
                  :key="entry.way"
                >
                  <Tag
                    :label="entry.label"
                    severity="neutral"
                    size="small"
                  />
                </li>
              </ul>
            </div>
            <PreviewNote v-if="item.stability === 'preview'" />
          </div>
        </template>
      </DocPageHeader>

      <div class="max-w-3xl">
        <CodeBlock
          :tabs="importTabs"
          default-value="import"
        />
      </div>

      <TableOfContents
        :items="toc"
        compact
      />

      <ExampleCard
        v-if="firstExample && doc.exampleDir"
        :dir="doc.exampleDir"
        :example="firstExample"
        :anchor="anchor(firstExample.name)"
        :heading-level="2"
      />

      <section
        id="usage"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <h2 class="text-heading-md">{{ t.usage }}</h2>
        <DoDont
          type="usage"
          :level="3"
          do-id="usage-do"
          dont-id="usage-dont"
          :do-items="doc.useWhen"
          :dont-items="doc.avoidWhen"
          :body-lang="bodyLang(settings.locale)"
        />
        <div
          v-if="doc.related.length"
          class="flex flex-col gap-(--spacing-xs)"
        >
          <h3 class="text-heading-sm">{{ t.related }}</h3>
          <LaterProse :lang="bodyLang(settings.locale)">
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
        v-if="moreExamples.length && doc.exampleDir"
        id="examples"
        class="flex scroll-mt-20 flex-col gap-(--spacing-xl)"
      >
        <h2 class="text-heading-md">{{ t.moreExamples }}</h2>
        <LaterExampleCard
          v-for="(example, position) in moreExamples"
          :key="example.file"
          :dir="doc.exampleDir"
          :example="example"
          :anchor="anchor(example.name)"
          :defer-code="position > 0"
        />
      </section>

      <section
        v-if="doc.props.length || doc.events.length || doc.slots.length"
        id="api"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <h2 class="text-heading-md">{{ t.api }}</h2>
        <template v-if="doc.props.length">
          <h3 class="text-heading-sm">{{ t.props }}</h3>
          <ApiTable
            :caption="`${item.title} ${t.props}`"
            :rows="doc.props"
            :text-lang="bodyLang(settings.locale)"
            :columns="[
              { key: 'name', label: t.name, code: true },
              { key: 'type', label: t.type, code: true },
              { key: 'default', label: t.default, code: true },
              { key: 'doc', label: t.description, html: true }
            ]"
          />
        </template>
        <template v-if="doc.events.length">
          <h3 class="text-heading-sm">{{ t.events }}</h3>
          <ApiTable
            :caption="`${item.title} ${t.events}`"
            :rows="doc.events"
            :text-lang="bodyLang(settings.locale)"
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
            :text-lang="bodyLang(settings.locale)"
            :columns="[
              { key: 'name', label: t.name, code: true },
              { key: 'scope', label: t.scope, code: true },
              { key: 'notes', label: t.description, html: true }
            ]"
          />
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
        v-if="doc.bestPractices.length || doc.avoidPractices.length"
        id="do-dont"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <h2 class="text-heading-md">{{ t.do }} / {{ t.dont }}</h2>
        <DoDont
          :level="3"
          do-id="do-dont-do"
          dont-id="do-dont-dont"
          :do-items="doc.bestPractices"
          :dont-items="doc.avoidPractices"
          :body-lang="bodyLang(settings.locale)"
        />
      </section>

      <section
        v-if="doc.purposeRest"
        id="how-it-is-built"
        class="scroll-mt-20"
      >
        <details class="group flex flex-col gap-(--spacing-sm)">
          <summary
            class="flex cursor-pointer list-none items-center gap-(--spacing-xs) rounded-(--shape-button) text-heading-md focus-ring [&::-webkit-details-marker]:hidden"
          >
            <i
              class="az az-chevron-down -rotate-90 text-label-md text-(--text-muted) transition-[rotate] duration-fast-02 ease-productive-entrance group-open:rotate-0 motion-reduce:transition-none rtl:rotate-90 rtl:group-open:rotate-0"
              aria-hidden="true"
            />
            <h2 class="text-heading-md">{{ t.howItIsBuilt }}</h2>
          </summary>
          <LaterProse
            :lang="bodyLang(settings.locale)"
            class="pt-(--spacing-sm)"
          >
            <RawHtml :html="doc.purposeRest" />
          </LaterProse>
        </details>
      </section>

      <section
        v-if="accessibility"
        id="accessibility"
        class="flex scroll-mt-20 flex-col gap-(--spacing-sm)"
      >
        <h2 class="text-heading-md">{{ t.accessibility }}</h2>
        <LaterProse :lang="bodyLang(settings.locale)">
          <RawHtml :html="accessibility" />
        </LaterProse>
      </section>

      <section
        v-if="rtl"
        id="rtl"
        class="flex scroll-mt-20 flex-col gap-(--spacing-sm)"
      >
        <h2 class="text-heading-md">{{ t.rightToLeftSection }}</h2>
        <LaterProse :lang="bodyLang(settings.locale)">
          <RawHtml :html="rtl" />
        </LaterProse>
      </section>
    </article>
    <AsideTableOfContents :items="toc" />
  </div>
</template>
