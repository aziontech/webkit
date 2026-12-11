<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import BrandGlobeScene from '@aziontech/ui/assets/brand-globe-scene'
  import ConsoleApplicationScene from '@aziontech/ui/assets/console-application-scene'
  import ConsoleTraceScene from '@aziontech/ui/assets/console-trace-scene'
  import RuntimeApiScene from '@aziontech/ui/assets/runtime-api-scene'
  import Card from '@aziontech/ui/card'
  import ConsoleMockup from '@aziontech/ui/console-mockup'
  import CopyText from '@aziontech/ui/copy-text'
  import Diagram from '@aziontech/ui/diagram'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import Illustration from '@aziontech/ui/illustration'
  import Link from '@aziontech/ui/link'
  import Marquee from '@aziontech/ui/marquee'
  import NetworkMap from '@aziontech/ui/network-map'
  import Tag from '@aziontech/ui/tag'
  import Texture from '@aziontech/ui/texture'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useHead } from '@unhead/vue'
  import assets from 'virtual:docs-assets'
  import { type Component, computed, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import DeferredRender from '../components/deferred-render.vue'
  import {
    ASSET_KIND_COPY,
    ASSET_KINDS,
    ASSET_LIBRARY,
    ASSET_LIBRARY_LEAD,
    type AssetKind,
    assetKindPath,
    bodyLang,
    pathLang,
    VISUAL_CATEGORIES,
    visualCategoryPath
  } from '../lib/areas'
  import { format, messages, pageTitle } from '../lib/i18n'
  import { settings } from '../lib/settings'
  import type { DocsNamedAsset } from '../lib/types'
  import NotFound from './not-found-page.vue'

  const route = useRoute()
  const t = messages

  const category = computed(() => {
    const param = route.params.category
    if (param === undefined) return null
    return VISUAL_CATEGORIES.find((item) => item.id === String(param)) ?? 'missing'
  })

  const kind = computed(() => {
    if (category.value === 'missing') return 'missing'
    if (category.value) return 'product-visuals'
    const param = route.params.kind
    if (param === undefined) return null
    return (ASSET_KINDS as readonly string[]).includes(String(param))
      ? (String(param) as AssetKind)
      : 'missing'
  })

  const copy = computed(() =>
    kind.value && kind.value !== 'missing' ? ASSET_KIND_COPY[kind.value] : null
  )

  const shownCategory = computed(() =>
    category.value && category.value !== 'missing' ? category.value : null
  )

  const title = computed(() => shownCategory.value?.title ?? copy.value?.title ?? t.value.assets)
  const lead = computed(
    () => shownCategory.value?.summary ?? copy.value?.summary ?? ASSET_LIBRARY_LEAD
  )

  useHead({
    title: computed(() => pageTitle(title.value)),
    meta: [{ name: 'description', content: lead }]
  })

  const breadcrumbs = computed(() => [
    { label: t.value.areaMarketing, href: '/marketing' },
    ...(copy.value
      ? [{ label: t.value.assets, href: ASSET_LIBRARY }, ...kindCrumbs()]
      : [{ label: t.value.assets }])
  ])

  function kindCrumbs() {
    if (!copy.value) return []
    if (!shownCategory.value) return [{ label: copy.value.title }]
    return [
      { label: copy.value.title, href: assetKindPath('product-visuals') },
      { label: shownCategory.value.title }
    ]
  }

  const publicMarks = assets.brandMarks.filter((mark) => !mark.client && !mark.recognition)

  const counts: Record<AssetKind, number> = {
    illustrations: assets.illustrations.length,
    'product-visuals': assets.productVisuals.length,
    scenes: assets.scenes.length,
    diagrams: assets.diagrams.length,
    backdrops: assets.backdrops.length,
    'brand-marks': publicMarks.length
  }

  const overview = ASSET_KINDS.map((item) => ({
    kind: item,
    to: assetKindPath(item),
    count: counts[item],
    ...ASSET_KIND_COPY[item]
  }))

  const visualCategories = VISUAL_CATEGORIES.map((item) => ({
    ...item,
    to: visualCategoryPath(item.id),
    count: assets.productVisuals.filter((visual) => visual.category === item.id).length
  }))

  /** The shown category's product visuals grouped by product, products in alphabetical order. */
  const visualGroups = computed(() => {
    const groups = new Map<string, DocsNamedAsset[]>()
    for (const item of assets.productVisuals) {
      if (item.category !== shownCategory.value?.id) continue
      const key = item.product ?? 'platform'
      groups.set(key, [...(groups.get(key) ?? []), item])
    }
    return [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([product, items]) => ({ product, label: productLabel(product), items }))
  })

  const planned = computed(() =>
    shownCategory.value && 'planned' in shownCategory.value ? shownCategory.value.planned : []
  )

  const motionOptions = computed(() => [
    { label: t.value.motionOn, value: 'on' },
    { label: t.value.motionOff, value: 'off' }
  ])

  const VISUAL_LANGUAGE = '/foundations/visual-language'

  const motion = ref(route.query.motion === 'off' ? 'off' : 'on')
  watch(
    () => route.query.motion,
    (value) => {
      motion.value = value === 'off' ? 'off' : 'on'
    }
  )

  const visualCategoryOf = (name: string) =>
    assets.productVisuals.find((visual) => visual.name === name)?.category
  const replacementPath = (name: string) => {
    const found = VISUAL_CATEGORIES.find((item) => item.id === visualCategoryOf(name))
    return found ? visualCategoryPath(found.id) : assetKindPath('product-visuals')
  }

  function productLabel(product: string) {
    if (product === 'cli') return 'CLI'
    if (product === 'kv-store') return 'KV Store'
    if (product === 'sql-database') return 'SQL Database'
    if (product === 'edge-dns') return 'Edge DNS'
    if (product === 'ai-inference') return 'AI Inference'
    if (product === 'ddos-protection') return 'DDoS Protection'
    return product
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  const SCENES: Record<string, { component: Component; props?: Record<string, unknown> }> = {
    'console-application-scene': {
      component: ConsoleApplicationScene,
      props: { tab: 'rules-engine', active: true, width: 760 }
    },
    'console-trace-scene': { component: ConsoleTraceScene, props: { active: true } },
    'runtime-api-scene': { component: RuntimeApiScene },
    'brand-globe-scene': { component: BrandGlobeScene }
  }

  /** Scenes with a component page of their own (examples, props). */
  const SCENE_PAGES = new Set([
    'console-application-scene',
    'console-trace-scene',
    'runtime-api-scene'
  ])

  const RENDERER_PAGES: Partial<Record<AssetKind, { label: string; to: string }[]>> = {
    illustrations: [{ label: 'Illustration', to: '/components/illustration' }],
    'product-visuals': [{ label: 'ConsoleMockup', to: '/components/console-mockup' }],
    diagrams: [{ label: 'Diagram', to: '/components/diagram' }],
    backdrops: [
      { label: 'Texture', to: '/components/texture' },
      { label: 'NetworkMap', to: '/components/network-map' },
      { label: 'Backdrop', to: '/components/backdrop' }
    ],
    'brand-marks': [{ label: 'Marquee', to: '/components/marquee' }]
  }

  const marqueeMarks = computed(() =>
    publicMarks.filter((mark) => !mark.wordmark).map((mark) => mark.name)
  )
</script>

<template>
  <NotFound v-if="kind === 'missing'" />
  <div
    v-else
    class="flex w-full flex-col gap-(--spacing-2xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <DocPageHeader
      :title="title"
      :description="lead"
      :breadcrumbs="breadcrumbs"
    />

    <!-- Library overview -->
    <template v-if="kind === null">
      <section
        class="flex max-w-3xl flex-col gap-(--spacing-sm)"
        aria-labelledby="assets-standard"
        :lang="bodyLang(settings.locale)"
      >
        <h2
          id="assets-standard"
          class="text-heading-md"
        >
          One standard, one bank
        </h2>
        <p class="text-body-md text-(--text-muted)">
          Every asset here is code, built with an agent from the same tokens and parts. Only the
          output differs: a product visual or a scene is a component, a diagram is data, a backdrop
          is a pattern. Illustrations are deprecated: no new page takes one. The rules they share
          are in
          <Link href="/foundations/visual-language">Foundations › Visual language</Link>; how they
          are added is the <code class="text-code-sm">asset-create</code> skill. Pages take an asset
          only by its registered name.
        </p>
      </section>
      <ul class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3">
        <li
          v-for="item in overview"
          :key="item.kind"
          class="flex"
        >
          <Card
            class="w-full"
            :href="item.to"
          >
            <div class="flex flex-col gap-(--spacing-xs)">
              <div class="flex items-center justify-between gap-(--spacing-xs)">
                <span class="text-heading-sm">{{ item.title }}</span>
                <span class="flex items-center gap-(--spacing-2xs)">
                  <Tag
                    v-if="item.deprecated"
                    :label="t.deprecated"
                    severity="warning"
                    size="small"
                  />
                  <Tag
                    :label="String(item.count)"
                    size="small"
                  />
                </span>
              </div>
              <p class="text-body-sm text-(--text-muted)">{{ item.summary }}</p>
              <p class="text-body-xs text-(--text-muted)">
                <code class="text-code-sm">{{ item.renderer }}</code>
              </p>
            </div>
          </Card>
        </li>
      </ul>
    </template>

    <template v-else-if="copy">
      <p
        v-if="RENDERER_PAGES[kind]"
        class="text-body-sm text-(--text-muted)"
      >
        {{ t.assetsRenderedBy }}
        <template
          v-for="(page, at) in RENDERER_PAGES[kind]"
          :key="page.to"
        >
          <template v-if="at > 0">, </template>
          <Link :href="page.to">{{ page.label }}</Link>
        </template>
        ·
        {{
          format(counts[kind] === 1 ? t.assetsNameCountOne : t.assetsNameCount, {
            count: counts[kind]
          })
        }}
        · {{ t.assetsBuiltTo }}
        <Link
          :href="VISUAL_LANGUAGE"
          :lang="pathLang(VISUAL_LANGUAGE, settings.locale)"
          >Visual language</Link
        >
      </p>

      <!-- Illustrations -->
      <Alert
        v-if="kind === 'illustrations'"
        severity="warning"
        :title="t.illustrationsDeprecated"
      >
        <span :lang="bodyLang(settings.locale)"
          >Do not add illustrations or put them on new pages. Show a screen with a
          <Link :href="assetKindPath('product-visuals')">product visual</Link> and a concept with a
          <Link :href="assetKindPath('diagrams')">diagram</Link>. These names still render so live
          pages keep working, and each one moves to a product visual as it is built.</span
        >
      </Alert>
      <ul
        v-if="kind === 'illustrations'"
        class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3"
      >
        <li
          v-for="{ name, replacedBy } in assets.illustrations"
          :key="name"
          class="flex"
        >
          <Card class="w-full">
            <div class="flex flex-col gap-(--spacing-xs)">
              <div
                class="flex aspect-video items-center justify-center overflow-hidden rounded-(--shape-control) bg-(--bg-canvas)"
              >
                <DeferredRender>
                  <Illustration
                    :name="name"
                    class="max-h-full w-full"
                  />
                </DeferredRender>
              </div>
              <CopyText
                :value="name"
                size="small"
                wrap-lines
              />
              <p class="flex flex-wrap items-center gap-(--spacing-2xs) text-body-sm">
                <Tag
                  :label="t.deprecated"
                  severity="warning"
                  size="small"
                />
                <template v-if="replacedBy">
                  <span class="text-(--text-muted)">{{ t.assetsUse }}</span>
                  <Link :href="replacementPath(replacedBy)">{{ replacedBy }}</Link>
                </template>
              </p>
            </div>
          </Card>
        </li>
      </ul>

      <!-- Product visual categories -->
      <ul
        v-else-if="kind === 'product-visuals' && !shownCategory"
        class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3"
      >
        <li
          v-for="item in visualCategories"
          :key="item.id"
          class="flex"
        >
          <Card
            class="w-full"
            :href="item.to"
          >
            <div class="flex flex-col gap-(--spacing-xs)">
              <div class="flex items-center justify-between gap-(--spacing-xs)">
                <span class="text-heading-sm">{{ item.title }}</span>
                <Tag
                  :label="String(item.count)"
                  size="small"
                />
              </div>
              <p class="text-body-sm text-(--text-muted)">{{ item.summary }}</p>
            </div>
          </Card>
        </li>
      </ul>

      <!-- Product visuals of one category -->
      <template v-else-if="kind === 'product-visuals'">
        <div class="flex flex-wrap items-center justify-between gap-(--spacing-sm)">
          <p
            class="max-w-2xl text-body-sm text-(--text-muted)"
            :lang="bodyLang(settings.locale)"
          >
            Motion on is the default: every visual plays its beat on its own while it is in view, on
            touch screens too. Motion off holds each one on its last beat, the picture for PDF and
            slides (<code class="text-code-sm">motion="still"</code>, or
            <code class="text-code-sm">?motion=off</code> on this page).
          </p>
          <ToggleGroup
            v-model="motion"
            :options="motionOptions"
            :aria-label="t.motion"
            size="small"
          />
        </div>
        <section
          v-for="group in visualGroups"
          :key="group.product"
          class="flex flex-col gap-(--spacing-sm)"
          :aria-labelledby="`visuals-${group.product}`"
        >
          <h2
            :id="`visuals-${group.product}`"
            class="flex items-baseline gap-(--spacing-xs) text-heading-sm"
          >
            {{ group.label }}
            <span class="text-body-sm text-(--text-muted)">{{ group.items.length }}</span>
          </h2>
          <ul class="grid grid-cols-1 gap-(--spacing-sm) md:grid-cols-2 xl:grid-cols-3">
            <li
              v-for="item in group.items"
              :key="item.name"
              class="flex"
            >
              <Card class="w-full">
                <div class="flex flex-col gap-(--spacing-xs)">
                  <div
                    class="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-(--shape-control) bg-(--bg-canvas)"
                  >
                    <DeferredRender>
                      <ConsoleMockup
                        :name="item.name as never"
                        :motion="motion === 'off' ? 'still' : 'play'"
                        class="max-h-full w-full"
                      />
                    </DeferredRender>
                  </div>
                  <div class="flex items-center justify-between gap-(--spacing-xs)">
                    <CopyText
                      :value="item.name"
                      size="small"
                    />
                    <Tag
                      :label="item.type ?? ''"
                      size="small"
                    />
                  </div>
                </div>
              </Card>
            </li>
          </ul>
        </section>
        <section
          v-if="planned.length"
          class="flex flex-col gap-(--spacing-sm)"
          aria-labelledby="visuals-planned"
        >
          <h2
            id="visuals-planned"
            class="text-heading-sm"
          >
            Not built yet
          </h2>
          <ul class="flex flex-wrap gap-(--spacing-xs)">
            <li
              v-for="name in planned"
              :key="name"
            >
              <Tag
                :label="name"
                size="small"
              />
            </li>
          </ul>
        </section>
      </template>

      <!-- Scenes -->
      <ul
        v-else-if="kind === 'scenes'"
        class="grid grid-cols-1 gap-(--spacing-md) xl:grid-cols-2"
      >
        <li
          v-for="item in assets.scenes"
          :key="item.name"
          class="flex"
        >
          <Card class="w-full">
            <div class="flex flex-col gap-(--spacing-xs)">
              <div
                class="relative flex aspect-video items-center justify-center overflow-hidden rounded-(--shape-control) bg-(--bg-canvas)"
              >
                <DeferredRender v-if="SCENES[item.name]">
                  <component
                    :is="SCENES[item.name]!.component"
                    v-bind="SCENES[item.name]!.props"
                    class="size-full"
                  />
                </DeferredRender>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-(--spacing-xs)">
                <CopyText
                  :value="item.name"
                  size="small"
                />
                <Link
                  v-if="SCENE_PAGES.has(item.name)"
                  :href="`/components/assets/${item.name}`"
                >
                  Props and examples
                </Link>
              </div>
              <p class="text-body-sm text-(--text-muted)">{{ item.label }}</p>
            </div>
          </Card>
        </li>
      </ul>

      <!-- Diagrams -->
      <ul
        v-else-if="kind === 'diagrams'"
        class="grid grid-cols-1 gap-(--spacing-sm) lg:grid-cols-2"
      >
        <li
          v-for="item in assets.diagrams"
          :key="item.name"
          class="flex"
        >
          <Card class="w-full">
            <div class="flex flex-col gap-(--spacing-xs)">
              <div
                class="flex aspect-video items-center justify-center overflow-hidden rounded-(--shape-control) bg-(--bg-canvas)"
              >
                <DeferredRender>
                  <Diagram
                    :name="item.name as never"
                    class="max-h-full w-full"
                  />
                </DeferredRender>
              </div>
              <CopyText
                :value="item.name"
                size="small"
              />
              <p class="text-body-sm text-(--text-muted)">{{ item.label }}</p>
            </div>
          </Card>
        </li>
      </ul>

      <!-- Backdrops -->
      <ul
        v-else-if="kind === 'backdrops'"
        class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3"
      >
        <li
          v-for="item in assets.backdrops"
          :key="item.name"
          class="flex"
        >
          <Card class="w-full">
            <div class="flex flex-col gap-(--spacing-xs)">
              <div
                class="relative flex aspect-video items-center justify-center overflow-hidden rounded-(--shape-control) bg-(--bg-canvas)"
              >
                <DeferredRender>
                  <Texture
                    v-if="item.component === 'Texture'"
                    :variant="item.variant as never"
                    class="absolute inset-0"
                  />
                  <NetworkMap
                    v-else-if="item.component === 'NetworkMap'"
                    :projection="item.projection === 'globe' ? 'globe' : 'map'"
                    class="absolute inset-0"
                  />
                </DeferredRender>
              </div>
              <CopyText
                :value="item.name"
                size="small"
              />
              <p class="text-body-sm text-(--text-muted)">
                <code class="text-code-sm">{{ item.component }}</code>
                <template v-if="item.variant">
                  · <code class="text-code-sm">variant="{{ item.variant }}"</code>
                </template>
                <template v-if="item.projection">
                  · <code class="text-code-sm">projection="{{ item.projection }}"</code>
                </template>
                — {{ item.label }}
              </p>
            </div>
          </Card>
        </li>
      </ul>

      <!-- Brand marks -->
      <template v-else-if="kind === 'brand-marks'">
        <DeferredRender>
          <Marquee :marks="marqueeMarks" />
        </DeferredRender>
        <ul class="grid grid-cols-1 gap-(--spacing-xs) sm:grid-cols-2 xl:grid-cols-4">
          <li
            v-for="item in publicMarks"
            :key="item.name"
            class="flex flex-col gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) p-(--spacing-xs)"
          >
            <CopyText
              :value="item.name"
              size="small"
            />
            <span class="text-body-xs text-(--text-muted)">
              {{ item.label }}{{ item.wordmark ? ' · text wordmark' : '' }}
            </span>
          </li>
        </ul>
      </template>
    </template>
  </div>
</template>
