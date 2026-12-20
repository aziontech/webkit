<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocPager from '@aziontech/ui/doc-pager'
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
  import DocProse from '@aziontech/ui/doc-prose'
  import DocSteps from '@aziontech/ui/doc-steps'
  import Link from '@aziontech/ui/link'
  import { useHead } from '@unhead/vue'
  import { computed, nextTick, onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import BlockFrame from '../components/block-frame.vue'
  import DoDont from '../components/do-dont.vue'
  import CodeBlock from '../components/docs-code-block.vue'
  import DocPageHeader from '../components/docs-page-header.vue'
  import RawHtml from '../components/raw-html.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { AREA_LABEL, areaHome, demoPagePath, DEMOS_PATH } from '../lib/areas'
  import { blockInstallTabs } from '../lib/block-install'
  import { copyText } from '../lib/copy'
  import { findBlock } from '../lib/data'
  import {
    demoFlows,
    demoHref,
    demoMarkdown,
    demoOpens,
    demoSteps,
    demoSurface,
    findDemoFlow,
    inlineCode
  } from '../lib/demos'
  import { format, messages, pageTitle } from '../lib/i18n'
  import { resolvedTheme, settings } from '../lib/settings'
  import NotFound from './not-found-page.vue'

  const route = useRoute()
  const t = messages

  const name = computed(() => String(route.params.flow ?? '').replace(/\/+$/, ''))
  const flow = computed(() => findDemoFlow(name.value))
  const guide = computed(() => flow.value?.guide)
  const steps = computed(() => (flow.value ? demoSteps(flow.value) : []))

  const live = ref(false)
  watch(name, () => {
    live.value = false
  })
  const frameKey = computed(() => `${resolvedTheme(settings.theme)}-${settings.dir}`)

  const blockTitle = (id: string) => findBlock(id)?.title ?? id

  const blocks = computed(() =>
    (flow.value?.blocks ?? []).map((id) => {
      const drawn = steps.value.flatMap((step, at) => (step.blocks.includes(id) ? [at + 1] : []))
      return {
        id,
        title: blockTitle(id),
        summary: findBlock(id)?.summary ?? '',
        steps: format(drawn.length === 1 ? t.demoBlockStepOne : t.demoBlockSteps, {
          steps: drawn.join(', ')
        })
      }
    })
  )

  const breadcrumbs = computed(() => [
    { label: t[AREA_LABEL['product-ui']], href: areaHome('product-ui') },
    { label: t.planned.productUiDemos.title, href: DEMOS_PATH },
    { label: flow.value?.title ?? '' }
  ])

  const neighbours = computed(() => {
    const surface = demoSurface(name.value)
    const group = demoFlows.filter((entry) => entry.guide && demoSurface(entry.name) === surface)
    const at = group.findIndex((entry) => entry.name === name.value)
    const link = (entry: (typeof group)[number] | undefined) =>
      entry ? { label: entry.title, href: demoPagePath(entry.name) } : null
    return { previous: link(group[at - 1]), next: link(group[at + 1]) }
  })

  const toc = computed(() => [
    { id: 'install', text: t.demoInstall, depth: 2 },
    { id: 'steps', text: t.demoStepsHeading, depth: 2 },
    { id: 'states', text: t.demoStates, depth: 2 },
    { id: 'when-to-use', text: t.whenToUse, depth: 2 },
    { id: 'when-not-to-use', text: t.whenNotToUse, depth: 2 },
    { id: 'adapt', text: t.demoAdapt, depth: 2 },
    { id: 'blocks', text: t.demoBlocks, depth: 2 }
  ])

  const openHref = computed(() => (flow.value ? demoOpens(flow.value) : ''))

  const metaActions = computed(() => [
    { value: 'copy', label: t.copyForAi, icon: 'az az-copy', tip: t.demoCopyTip },
    {
      value: 'markdown',
      label: t.viewMarkdown,
      icon: 'az az-file',
      href: demoMarkdown(name.value),
      target: '_blank' as const
    }
  ])

  async function onMetaAction(_event: MouseEvent, action: { value?: string }) {
    if (action.value !== 'copy' || !guide.value) return
    await copyText(guide.value.purpose, demoMarkdown(name.value))
  }

  useHead({
    title: computed(() => pageTitle(flow.value?.title)),
    meta: [{ name: 'description', content: computed(() => guide.value?.purpose ?? '') }],
    link: computed(() =>
      guide.value
        ? [{ rel: 'alternate', type: 'text/markdown', href: demoMarkdown(name.value) }]
        : []
    )
  })

  onMounted(async () => {
    if (!route.hash) return
    await nextTick()
    requestAnimationFrame(() => document.querySelector(route.hash)?.scrollIntoView())
  })
</script>

<template>
  <NotFound v-if="!flow || !guide" />
  <div
    v-else
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
    data-docs-demo
  >
    <article
      class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) xl:max-w-[calc(100%-var(--docs-toc-width)-var(--spacing-xl))]"
    >
      <DocPageHeader
        :title="flow.title"
        :description="guide.purpose"
        :breadcrumbs="breadcrumbs"
        :meta-actions="metaActions"
        @action-click="onMetaAction"
      >
        <template
          v-if="neighbours.previous || neighbours.next"
          #actions
        >
          <DocPager
            :previous="neighbours.previous"
            :next="neighbours.next"
          />
        </template>
      </DocPageHeader>

      <TableOfContents
        :items="toc"
        compact
      />

      <section
        class="flex min-w-0 flex-col gap-(--spacing-md)"
        aria-labelledby="install"
      >
        <DocHeading anchor="install">{{ t.demoInstall }}</DocHeading>
        <div class="max-w-3xl">
          <CodeBlock
            :tabs="blockInstallTabs(`flow/${flow.name}`)"
            default-value="cli"
          />
        </div>
        <p
          v-if="flow.fileCount"
          class="max-w-3xl text-body-sm text-(--text-muted)"
        >
          {{ format(t.demoInstallFiles, { count: flow.fileCount }) }}
        </p>
      </section>

      <section
        class="flex min-w-0 flex-col gap-(--spacing-md)"
        aria-labelledby="steps"
      >
        <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <DocHeading anchor="steps">{{ t.demoStepsHeading }}</DocHeading>
          <Button
            v-if="openHref"
            :href="openHref"
            :label="t.openDemo"
            :aria-label="`${t.openDemo}: ${flow.title} ${t.newTab}`"
            target="_blank"
            icon="az az-arrow-up-right"
            icon-position="trailing"
            variant="outline"
            size="medium"
          />
        </div>
        <DocSteps>
          <DocSteps.Step
            v-for="(step, at) in steps"
            :key="step.path"
            :title="step.title"
          >
            <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
              <DocProse class="max-w-3xl">
                <RawHtml
                  tag="p"
                  :html="inlineCode(step.text)"
                />
              </DocProse>
              <p class="flex flex-wrap gap-x-(--spacing-xs) text-body-sm text-(--text-muted)">
                {{ t.demoAddress }}
                <code
                  dir="ltr"
                  class="min-w-0 text-body-code-sm [overflow-wrap:anywhere] text-(--text-default)"
                  >{{ step.path }}</code
                >
              </p>
              <div
                class="flex flex-wrap gap-x-(--spacing-xs) gap-y-(--spacing-2xs) text-body-sm text-(--text-muted)"
              >
                {{ t.blocks }}
                <Link
                  v-for="id in step.blocks"
                  :key="id"
                  :href="`/blocks/${id}`"
                  :label="blockTitle(id)"
                  inline
                />
              </div>
              <div class="flex flex-wrap items-center gap-(--spacing-xs)">
                <Button
                  v-if="step.href && step.href !== openHref"
                  :href="step.href"
                  :label="t.demoOpenStep"
                  :aria-label="`${t.demoOpenStep}: ${step.title} ${t.newTab}`"
                  target="_blank"
                  icon="az az-arrow-up-right"
                  icon-position="trailing"
                  variant="outline"
                  size="small"
                />
                <Button
                  key="button-2"
                  v-if="at === 0"
                  :label="live ? t.demoHideLive : t.demoShowLive"
                  :icon="live ? 'az az-eye-off' : 'az az-play'"
                  :aria-expanded="live"
                  variant="outline"
                  size="small"
                  data-demo-live
                  @click="live = !live"
                />
              </div>
              <div
                v-if="at === 0 && live"
                class="min-w-0 overflow-hidden rounded-(--shape-card) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface)"
              >
                <BlockFrame
                  :key="frameKey"
                  :src="step.href"
                  :title="`${flow.title}: ${step.title}`"
                />
              </div>
            </div>
          </DocSteps.Step>
        </DocSteps>
      </section>

      <section
        v-if="guide.states.length"
        class="flex min-w-0 flex-col gap-(--spacing-md)"
        aria-labelledby="states"
      >
        <DocHeading anchor="states">{{ t.demoStates }}</DocHeading>
        <DocCardGroup :columns="2">
          <DocCard
            v-for="state in guide.states"
            :key="state.address"
            :title="state.name"
            :href="demoHref(state.address)"
            target="_blank"
            :link-label="t.demoOpenState"
          >
            <RawHtml
              tag="span"
              :html="inlineCode(state.text)"
            />
          </DocCard>
        </DocCardGroup>
      </section>

      <DoDont
        type="usage"
        compact
        do-id="when-to-use"
        dont-id="when-not-to-use"
        :do-items="guide.whenToUse.map(inlineCode)"
        :dont-items="guide.whenNotToUse.map(inlineCode)"
      />

      <section
        class="flex min-w-0 flex-col gap-(--spacing-md)"
        aria-labelledby="adapt"
      >
        <DocHeading anchor="adapt">{{ t.demoAdapt }}</DocHeading>
        <DocProse class="max-w-3xl">
          <ul>
            <RawHtml
              v-for="line in guide.adapt"
              :key="line"
              tag="li"
              :html="inlineCode(line)"
            />
          </ul>
        </DocProse>
        <h3 class="text-title-sm">{{ t.demoPageFiles }}</h3>
        <DocProse class="max-w-3xl">
          <ul>
            <li
              v-for="file in flow.pages"
              :key="file"
            >
              <code>{{ file }}</code>
            </li>
          </ul>
        </DocProse>
      </section>

      <section
        class="flex min-w-0 flex-col gap-(--spacing-md)"
        aria-labelledby="blocks"
      >
        <DocHeading anchor="blocks">{{ t.demoBlocks }}</DocHeading>
        <ul class="flex max-w-3xl flex-col">
          <li
            v-for="block in blocks"
            :key="block.id"
            class="flex flex-col gap-(--spacing-2xs) py-(--spacing-sm) not-last:border-b not-last:border-(--border-default) first:pt-0"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-x-(--spacing-md)">
              <Link
                :href="`/blocks/${block.id}`"
                :label="block.title"
              />
              <span class="text-body-sm text-(--text-muted)">{{ block.steps }}</span>
            </div>
            <p class="text-body-sm text-(--text-muted)">{{ block.summary }}</p>
          </li>
        </ul>
      </section>

      <DocPreviousNext
        v-if="neighbours.previous || neighbours.next"
        :previous="neighbours.previous"
        :next="neighbours.next"
      />
    </article>
    <TableOfContents :items="toc" />
  </div>
</template>
