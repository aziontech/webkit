<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CodeBlock from '@aziontech/ui/code-block'
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocProse from '@aziontech/ui/doc-prose'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useHead } from '@unhead/vue'
  import { computed, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import BlockFrame from '../components/block-frame.vue'
  import DoDont from '../components/do-dont.vue'
  import DocHtml from '../components/doc-html.vue'
  import MarkdownParts from '../components/markdown-parts.vue'
  import PreviewNote from '../components/preview-note.vue'
  import RawHtml from '../components/raw-html.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { bodyLang } from '../lib/areas'
  import { blockMarkdown, copyText } from '../lib/copy'
  import { cached, findBlock, index, keys } from '../lib/data'
  import { format, messages, pageTitle } from '../lib/i18n'
  import { groupLabel } from '../lib/nav'
  import { settings } from '../lib/settings'
  import type { GuidelinesDoc, Highlighted } from '../lib/types'
  import { sentenceTitle } from '../lib/words'
  import NotFound from './not-found-page.vue'

  const route = useRoute()
  const t = messages

  const id = computed(() => {
    const value = route.params.id
    return (Array.isArray(value) ? value.join('/') : String(value ?? '')).replace(/\/+$/, '')
  })
  const block = computed(() => findBlock(id.value))
  const manifest = computed(() =>
    block.value
      ? cached<{
          summary?: string
          primary?: { file: string }
          variants?: { file: string; summary?: string }[]
        }>(keys.blockManifest(block.value.dir))
      : undefined
  )
  const guidelines = computed(() =>
    block.value ? cached<GuidelinesDoc>(keys.blockGuidelines(block.value.dir)) : undefined
  )

  const KNOWN = [
    'When to use',
    'When not to use',
    'Building blocks',
    'Do',
    "Don't",
    'Copy',
    'States',
    'Accessibility',
    'Related'
  ]
  const section = (heading: string) =>
    guidelines.value?.sections.find((entry) => entry.heading === heading)?.html ?? ''
  const slug = (value: string) => value.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()
  const extra = computed(() =>
    (guidelines.value?.sections ?? [])
      .filter((entry) => !KNOWN.includes(entry.heading))
      .map((entry) => ({ ...entry, id: `guide-${slug(entry.heading)}` }))
  )
  const useWhen = computed(() => section('When to use'))
  const avoidWhen = computed(() => section('When not to use'))
  const related = computed(() => section('Related'))
  const anatomy = computed(() => section('Building blocks'))
  const doList = computed(() => section('Do'))
  const dontList = computed(() => section("Don't"))
  const writing = computed(() => section('Copy'))
  const statesGuide = computed(() => section('States'))
  const accessibility = computed(() => section('Accessibility'))

  const stateSlug = ref('')
  watch(
    block,
    (value) => {
      stateSlug.value = value?.states[0]?.slug ?? ''
    },
    { immediate: true }
  )
  const state = computed(() => block.value?.states.find((entry) => entry.slug === stateSlug.value))
  const stateSummary = computed(() =>
    state.value && state.value.file !== manifest.value?.primary?.file
      ? (manifest.value?.variants?.find((entry) => entry.file === state.value?.file)?.summary ?? '')
      : ''
  )
  const source = computed(() =>
    block.value && state.value
      ? cached<Highlighted>(keys.blockSource(block.value.dir, state.value.file))
      : undefined
  )

  const uses = computed(() =>
    (block.value?.uses ?? []).map((name) => ({
      name,
      title: index.components.find((item) => item.name === name)?.title ?? name,
      linked: index.components.some((item) => item.name === name)
    }))
  )

  const installTabs = computed(() => [
    {
      label: 'CLI',
      value: 'cli',
      language: 'bash',
      code: `npx @aziontech/ui add ${block.value?.id ?? ''}`
    }
  ])

  useHead({
    title: computed(() => (block.value ? pageTitle(block.value.title) : pageTitle())),
    meta: [{ name: 'description', content: computed(() => block.value?.summary ?? '') }]
  })

  const toc = computed(() => {
    const items = [{ id: 'preview', text: t.value.preview, depth: 2 }]
    items.push({ id: 'usage', text: t.value.usage, depth: 2 })
    items.push({ id: 'code', text: t.value.code, depth: 2 })
    if (uses.value.length || anatomy.value)
      items.push({ id: 'anatomy', text: t.value.anatomy, depth: 2 })
    for (const entry of extra.value) items.push({ id: entry.id, text: entry.heading, depth: 2 })
    if (doList.value || dontList.value)
      items.push({
        id: 'do-dont',
        text: `${t.value.do} / ${t.value.dont}`,
        depth: 2
      })
    if (writing.value) items.push({ id: 'writing', text: t.value.writing, depth: 2 })
    if (statesGuide.value) items.push({ id: 'states', text: t.value.states, depth: 2 })
    if (accessibility.value)
      items.push({ id: 'accessibility', text: t.value.accessibility, depth: 2 })
    return items
  })

  const metaActions = computed(() => [
    {
      value: 'copy',
      label: t.value.copyForAi,
      icon: 'az az-copy',
      tip: t.value.copyBlockTip
    },
    ...(block.value?.llms
      ? [
          {
            value: 'markdown',
            label: t.value.viewMarkdown,
            icon: 'az az-file',
            href: block.value.llms,
            target: '_blank' as const
          }
        ]
      : [])
  ])

  async function onMetaAction(_event: MouseEvent, action: { value?: string }) {
    if (action.value !== 'copy' || !block.value) return
    await copyText(blockMarkdown(block.value, manifest.value?.summary ?? ''), block.value.llms)
  }
</script>

<template>
  <NotFound v-if="!block" />
  <div
    v-else
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) max-xl:pb-[calc(var(--spacing-lg)+var(--size-14))] lg:px-(--spacing-xl)"
  >
    <article
      class="flex min-w-0 flex-1 flex-col gap-(--spacing-xl) xl:max-w-[calc(100%-var(--docs-toc-width)-var(--spacing-xl))]"
    >
      <DocPageHeader
        :title="block.title"
        :description="guidelines?.lead || block.summary"
        :breadcrumbs="[{ label: t.blocks, href: '/blocks' }, { label: groupLabel(block.group) }]"
        :meta-actions="metaActions"
        @action-click="onMetaAction"
      >
        <template #details>
          <div class="flex flex-col gap-(--spacing-xs)">
            <div class="flex flex-wrap items-center gap-(--spacing-xs)">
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
              <Tag
                :label="
                  format(block.states.length === 1 ? t.stateCountOne : t.stateCount, {
                    count: block.states.length
                  })
                "
                severity="neutral"
                size="small"
              />
            </div>
            <PreviewNote v-if="block.stability === 'preview'" />
          </div>
        </template>
      </DocPageHeader>

      <div class="max-w-3xl">
        <CodeBlock
          :tabs="installTabs"
          default-value="cli"
        />
      </div>

      <TableOfContents
        :items="toc"
        compact
      />

      <section class="flex scroll-mt-20 flex-col gap-(--spacing-md)">
        <DocHeading
          anchor="preview"
          class="text-heading-md"
          >{{ t.preview }}</DocHeading
        >
        <div
          v-if="block.states.length > 5"
          class="flex max-w-full items-center gap-(--spacing-xs)"
        >
          <span
            aria-hidden="true"
            class="shrink-0 text-label-sm text-(--text-muted)"
            >{{ t.states }}</span
          >
          <Select
            v-model="stateSlug"
            :aria-label="t.states"
            size="medium"
            class="w-full max-w-(--container-3xs)"
          >
            <Select.Trigger />
            <Select.Content>
              <Select.Item
                v-for="entry in block.states"
                :key="entry.slug"
                :value="entry.slug"
                >{{ sentenceTitle(entry.name) }}</Select.Item
              >
            </Select.Content>
          </Select>
        </div>
        <div
          v-else-if="block.states.length > 1"
          class="max-w-full overflow-x-auto"
        >
          <ToggleGroup
            v-model="stateSlug"
            :options="
              block.states.map((entry) => ({ label: sentenceTitle(entry.name), value: entry.slug }))
            "
            :aria-label="t.states"
            size="small"
          />
        </div>
        <RawHtml
          v-if="stateSummary"
          tag="p"
          :html="stateSummary"
          :lang="bodyLang(settings.locale)"
          class="text-body-sm text-(--text-muted)"
        />
        <BlockFrame
          v-if="state"
          :src="`/frame/block/${block.id}/${state.slug}/`"
          :title="`${block.title}: ${sentenceTitle(state.name)}`"
        />
      </section>

      <section class="flex scroll-mt-20 flex-col gap-(--spacing-md)">
        <DocHeading
          anchor="usage"
          class="text-heading-md"
          >{{ t.usage }}</DocHeading
        >
        <DocProse
          v-if="guidelines?.intro"
          :lang="bodyLang(settings.locale)"
        >
          <DocHtml :html="guidelines.intro" />
        </DocProse>
        <DoDont
          type="usage"
          :level="3"
          do-id="usage-do"
          dont-id="usage-dont"
          :do-html="useWhen"
          :dont-html="avoidWhen"
          :body-lang="bodyLang(settings.locale)"
        />
        <div
          v-if="related"
          class="flex flex-col gap-(--spacing-xs)"
        >
          <h3 class="text-heading-sm">{{ t.related }}</h3>
          <DocProse :lang="bodyLang(settings.locale)">
            <DocHtml :html="related" />
          </DocProse>
        </div>
      </section>

      <section class="flex scroll-mt-20 flex-col gap-(--spacing-md)">
        <DocHeading
          anchor="code"
          class="text-heading-md"
          >{{ t.code }}</DocHeading
        >
        <CodeBlock
          v-if="source && state"
          :tabs="[
            {
              label: state.file,
              value: 'source',
              code: source.code,
              language: 'vue',
              fileName: `blocks/${block.dir}/${state.file}`,
              fileIcon: 'az-color az-vue'
            }
          ]"
          default-value="source"
          class="[--code-block-max-height:40rem]"
        />
      </section>

      <section
        v-if="uses.length || anatomy"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <DocHeading
          anchor="anatomy"
          class="text-heading-md"
          >{{ t.anatomy }}</DocHeading
        >
        <template v-if="uses.length">
          <h3 class="text-heading-sm">{{ t.usedComponents }}</h3>
          <ul class="flex flex-wrap items-center gap-(--spacing-xs)">
            <li
              v-for="item in uses"
              :key="item.name"
            >
              <Button
                v-if="item.linked"
                :href="`/components/${item.name}`"
                :label="item.title"
                variant="outline"
                size="small"
              />
              <Tag
                v-else
                :label="item.title"
                severity="neutral"
              />
            </li>
          </ul>
        </template>
        <DocProse
          v-if="anatomy"
          :lang="bodyLang(settings.locale)"
        >
          <DocHtml :html="anatomy" />
        </DocProse>
      </section>

      <section
        v-for="entry in extra"
        :key="entry.id"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <DocHeading
          :anchor="entry.id"
          class="text-heading-md"
          >{{ entry.heading }}</DocHeading
        >
        <MarkdownParts :parts="entry.parts" />
      </section>

      <section
        v-if="doList || dontList"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <DocHeading
          anchor="do-dont"
          class="text-heading-md"
          >{{ t.do }} / {{ t.dont }}</DocHeading
        >
        <DoDont
          :level="3"
          do-id="do-dont-do"
          dont-id="do-dont-dont"
          :do-html="doList"
          :dont-html="dontList"
          :body-lang="bodyLang(settings.locale)"
        />
      </section>

      <section
        v-if="writing"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <DocHeading
          anchor="writing"
          class="text-heading-md"
          >{{ t.writing }}</DocHeading
        >
        <DocProse :lang="bodyLang(settings.locale)">
          <DocHtml :html="writing" />
        </DocProse>
      </section>

      <section
        v-if="statesGuide"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <DocHeading
          anchor="states"
          class="text-heading-md"
          >{{ t.states }}</DocHeading
        >
        <DocProse :lang="bodyLang(settings.locale)">
          <DocHtml :html="statesGuide" />
        </DocProse>
      </section>

      <section
        v-if="accessibility"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
      >
        <DocHeading
          anchor="accessibility"
          class="text-heading-md"
          >{{ t.accessibility }}</DocHeading
        >
        <DocProse :lang="bodyLang(settings.locale)">
          <DocHtml :html="accessibility" />
        </DocProse>
      </section>
    </article>
    <TableOfContents :items="toc" />
  </div>
</template>
