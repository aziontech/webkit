<script setup lang="ts">
  import ButtonGroup, { type ButtonGroupItem } from '@aziontech/ui/button-group'
  import Link from '@aziontech/ui/link'
  import Select from '@aziontech/ui/select'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, defineAsyncComponent, nextTick, onMounted, ref, useId, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { useInteractive } from '../composables/use-interactive'
  import { format, messages as t } from '../lib/i18n'
  import { resolvedTheme, settings } from '../lib/settings'
  import type { StageItem, StageTheme, StageWidth } from '../lib/stage'
  import type { Highlighted } from '../lib/types'
  import BlockFrame from './block-frame.vue'
  import FramePlaceholder from './frame-placeholder.vue'
  import RawHtml from './raw-html.vue'

  const StageCode = defineAsyncComponent(() => import('./stage-code.vue'))
  const StageFullView = defineAsyncComponent(() => import('./stage-full-view.vue'))

  const props = withDefaults(
    defineProps<{
      name: string
      items: StageItem[]
      anchor: string
      label: string
      folder: string
      load: (item: StageItem) => Promise<Record<string, Highlighted>>
      numbered?: boolean
      app?: boolean
    }>(),
    { numbered: false, app: false }
  )

  const route = useRoute()
  const router = useRouter()
  const { announce } = useAnnouncer()
  const interactive = useInteractive()

  const stageEl = ref<HTMLElement | null>(null)
  const blocksId = useId()
  const picked = ref('')
  const view = ref<'preview' | 'code'>('preview')
  const width = ref<StageWidth>('full')
  const theme = ref<StageTheme | null>(null)
  const turn = ref(0)
  const full = ref(false)

  const at = computed(() =>
    Math.max(
      0,
      props.items.findIndex((item) => item.id === picked.value)
    )
  )
  const current = computed(() => props.items[at.value])
  const options = computed(() => props.items.map((item) => ({ value: item.id, label: item.title })))
  const place = computed(() =>
    format(t.stagePlace, { at: at.value + 1, count: props.items.length })
  )
  const several = computed(() => props.items.length > 1)
  const shownTheme = computed(
    () => theme.value ?? (interactive.value ? resolvedTheme(settings.theme) : 'light')
  )
  const frameKey = computed(() =>
    [current.value?.id, turn.value, ...(props.app ? [shownTheme.value, settings.dir] : [])].join(
      ' '
    )
  )
  const loadCode = () =>
    current.value ? props.load(current.value) : Promise.resolve<Record<string, Highlighted>>({})

  const VIEWS = [
    { label: t.stagePreview, value: 'preview' },
    { label: t.code, value: 'code' }
  ]
  const WIDTHS = [
    { label: t.viewportFull, value: 'full', icon: 'az az-move-horizontal' },
    { label: `${t.viewportDesktop} 1280`, value: '1280', icon: 'az az-desktop' },
    { label: `${t.viewportTablet} 768`, value: '768', icon: 'az az-tablet' },
    { label: `${t.viewportMobile} 375`, value: '375', icon: 'az az-mobile' }
  ]

  const codeTool = computed<ButtonGroupItem>(() => ({
    type: 'toggle',
    id: 'code',
    label: t.code,
    icon: 'az az-code',
    pressed: view.value === 'code'
  }))
  const tools = computed<ButtonGroupItem[]>(() => [
    { id: 'full', label: t.stageFullView, icon: 'az az-maximize' },
    {
      type: 'toggle',
      id: 'dark',
      label: t.stageDark,
      icon: 'az az-moon',
      pressed: shownTheme.value === 'dark'
    },
    { id: 'reload', label: t.stageReload, icon: 'az az-refresh' }
  ])
  const compactTools = computed(() => [codeTool.value, ...tools.value])
  const moves = computed<ButtonGroupItem[]>(() => [
    { id: 'previous', label: t.previous, icon: 'az az-chevron-left' },
    { id: 'next', label: t.next, icon: 'az az-chevron-right' }
  ])

  onMounted(() => follow(route.hash))
  watch(() => route.hash, follow)
  watch(
    () => props.name,
    () => {
      picked.value = ''
      view.value = 'preview'
      width.value = 'full'
      theme.value = null
      full.value = false
    }
  )

  function slugOf(hash: string) {
    return hash.startsWith(`#${props.anchor}-`) ? hash.slice(props.anchor.length + 2) : ''
  }

  function follow(hash: string) {
    const slug = slugOf(hash)
    if (!props.items.some((item) => item.id === slug) || slug === picked.value) return
    picked.value = slug
    void nextTick(() =>
      requestAnimationFrame(() => stageEl.value?.scrollIntoView({ behavior: 'instant' }))
    )
  }

  function pick(id: string) {
    if (id === current.value?.id) return
    picked.value = id
    void router.replace({
      path: route.path,
      query: route.query,
      hash: `#${props.anchor}-${id}`
    })
    announce(`${place.value}: ${current.value?.title}`)
  }

  function move(by: number) {
    const count = props.items.length
    const next = props.items[(at.value + by + count) % count]
    if (next) pick(next.id)
  }

  function onTool(_event: MouseEvent | KeyboardEvent, id: string) {
    if (id === 'full') full.value = true
    else if (id === 'previous') move(-1)
    else if (id === 'next') move(1)
    else if (id === 'reload') {
      view.value = 'preview'
      turn.value += 1
    }
  }

  function onToolToggle(
    _event: MouseEvent | KeyboardEvent,
    detail: { id: string; pressed: boolean }
  ) {
    if (detail.id === 'code') view.value = detail.pressed ? 'code' : 'preview'
    else {
      view.value = 'preview'
      theme.value = detail.pressed ? 'dark' : 'light'
    }
  }
</script>

<template>
  <div
    v-if="current"
    ref="stageEl"
    class="@container/stage min-w-0 scroll-mt-20"
    data-stage
  >
    <div
      class="flex min-w-0 overflow-hidden rounded-(--shape-card) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface)"
    >
      <nav
        v-if="several"
        :aria-label="label"
        class="hidden w-52 shrink-0 border-e-(length:--border-width-default) border-(--border-default) p-(--spacing-xs) @2xl/stage:block"
      >
        <ul class="flex flex-col">
          <SidebarMenuItem
            v-for="(item, position) in items"
            :key="item.id"
            :label="numbered ? `${position + 1}. ${item.title}` : item.title"
            :active="item.id === current.id"
            data-stage-item
            @click="pick(item.id)"
          />
        </ul>
      </nav>
      <div class="flex min-w-0 flex-1 flex-col">
        <div
          class="flex min-w-0 flex-col gap-(--spacing-md) border-b-(length:--border-width-default) border-(--border-default) p-(--spacing-md)"
          data-stage-header
        >
          <div class="flex min-h-8 min-w-0 items-center justify-between gap-(--spacing-sm)">
            <div
              v-if="interactive && several"
              class="-ms-(--spacing-xs) min-w-0 flex-1 @2xl/stage:hidden"
            >
              <Select
                :model-value="current.id"
                :options="options"
                variant="ghost"
                size="medium"
                @update:model-value="(id) => pick(String(id))"
              >
                <Select.Trigger :aria-label="label" />
                <Select.Content />
              </Select>
            </div>
            <div
              class="flex min-w-0 items-baseline gap-(--spacing-xs) data-picker:sr-only @2xl/stage:data-picker:not-sr-only @2xl/stage:data-picker:flex"
              :data-picker="(interactive && several) || null"
            >
              <h3 class="min-w-0 text-title-sm">{{ current.title }}</h3>
              <span
                v-if="several"
                class="shrink-0 text-label-sm text-(--text-muted)"
                ><bdi>{{ place }}</bdi></span
              >
            </div>
            <ButtonGroup
              v-if="several"
              :items="moves"
              variant="outline"
              size="medium"
              :aria-label="label"
              class="shrink-0"
              @click="onTool"
            />
          </div>
          <p
            v-if="current.text"
            class="text-body-sm text-wrap text-(--text-muted) [&_code]:text-body-code-sm [&_code]:text-(--text-default)"
          >
            <RawHtml
              tag="span"
              :html="current.text"
            />
          </p>
        </div>
        <div
          class="flex min-h-12 min-w-0 items-center gap-(--spacing-xs) border-b-(length:--border-width-default) border-(--border-default) px-(--spacing-md) py-(--spacing-xs)"
          data-stage-bar
        >
          <p
            v-if="several"
            class="text-label-sm text-(--text-muted) @2xl/stage:hidden"
          >
            <bdi>{{ place }}</bdi>
          </p>
          <template v-if="interactive">
            <div class="hidden @2xl/stage:pointer-fine:flex">
              <ToggleGroup
                v-model="view"
                :options="VIEWS"
                size="medium"
                :aria-label="t.stageView"
              />
            </div>
            <div
              v-if="view === 'preview'"
              class="ms-auto hidden @lg/stage:pointer-fine:flex"
            >
              <ToggleGroup
                v-model="width"
                :options="WIDTHS"
                :show-labels="false"
                size="medium"
                :aria-label="t.viewport"
              />
            </div>
            <div
              :data-code="view === 'code' || null"
              class="hidden shrink-0 data-code:ms-auto @2xl/stage:pointer-fine:flex"
            >
              <ButtonGroup
                :items="tools"
                variant="outline"
                size="medium"
                :aria-label="t.stageActions"
                @click="onTool"
                @toggle="onToolToggle"
              />
            </div>
            <div class="ms-auto flex shrink-0 @2xl/stage:pointer-fine:hidden">
              <ButtonGroup
                :items="compactTools"
                :visible-count="2"
                variant="outline"
                size="medium"
                :aria-label="t.stageActions"
                @click="onTool"
                @toggle="onToolToggle"
              />
            </div>
          </template>
        </div>
        <StageCode
          v-if="view === 'code'"
          :files="current.files"
          :folder="folder"
          :load="loadCode"
        />
        <FramePlaceholder v-else-if="app && !interactive" />
        <BlockFrame
          v-else
          :key="frameKey"
          :src="current.src"
          :title="`${name}: ${current.title}`"
          :theme="theme"
          :width="width"
        />
        <div
          v-if="current.address || current.blocks?.length"
          class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm) border-t-(length:--border-width-default) border-(--border-default) p-(--spacing-md)"
        >
          <p
            v-if="current.address"
            class="flex flex-wrap gap-x-(--spacing-xs) text-body-sm text-(--text-muted)"
          >
            {{ t.demoAddress }}
            <code
              dir="ltr"
              class="min-w-0 text-body-code-sm [overflow-wrap:anywhere] text-(--text-default)"
              >{{ current.address }}</code
            >
          </p>
          <div
            v-if="current.blocks?.length"
            class="flex min-w-0 items-baseline gap-(--spacing-xs) text-body-sm text-(--text-muted)"
          >
            <span :id="blocksId">{{ t.blocks }}</span>
            <ul
              :aria-labelledby="blocksId"
              class="flex min-w-0 flex-wrap gap-x-(--spacing-md)"
            >
              <li
                v-for="block in current.blocks"
                :key="block.href"
              >
                <Link
                  :href="block.href"
                  :label="block.title"
                />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    <StageFullView
      v-if="interactive"
      v-model:open="full"
      :name="name"
      :item="current"
      :place="several ? place : ''"
      :moves="several ? moves : []"
      :label="label"
      :frame-key="frameKey"
      :theme="theme"
      @move="onTool"
    />
  </div>
</template>
