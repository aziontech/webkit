<script setup lang="ts">
  import { computed, normalizeClass, provide, ref, useAttrs, useId, watch } from 'vue'

  import { useMediaQuery } from '../../../composables/use-media-query'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import Drawer from '../../overlay/drawer/drawer.vue'
  import DrawerContent from '../../overlay/drawer/drawer-content.vue'
  import DrawerTitle from '../../overlay/drawer/drawer-title.vue'
  import { PanelInjectionKey } from '../../overlay/panel/injection-key'
  import ResizableHandle from '../resizable/resizable-handle/resizable-handle.vue'
  import { useDockedPanelContent } from './composables/use-docked-panel-content'
  import { useDockedPanelEntry, useDockedPanelLayout } from './composables/use-docked-panel-entry'
  import { useDockedPanelEscape } from './composables/use-docked-panel-escape'
  import { useDockedPanelFocus } from './composables/use-docked-panel-focus'
  import { useDockedPanelSize } from './composables/use-docked-panel-size'
  import type { DockedPanelDock, DockedPanelSide, DockedPanelSizes } from './injection-key'
  import { maxSize, sideOf } from './lib/docked-panels'
  import DockedPanelHeader from './parts/docked-panel-header.vue'

  defineOptions({
    name: 'DockedPanel',
    inheritAttrs: false
  })

  export type { DockedPanelDock, DockedPanelSide, DockedPanelSizes }

  export interface DockedPanelProps {
    /** Heading of the panel; it also names the panel, its controls and its separator. */
    title: string
    /** Smallest length in pixels the content works at, at each side. It raises the 360 of the width and the 240 of the height, never past the layout. */
    minSizes?: DockedPanelSizes
  }

  const props = withDefaults(defineProps<DockedPanelProps>(), {
    minSizes: () => ({})
  })

  /** Whether the panel is open. Closing hides the content and keeps it mounted. It stays true while a narrow layout hides a pinned panel. Use with `v-model:open`. */
  const open = defineModel<boolean>('open', { default: false })

  /** Whether the page reflows beside the panel. False floats it over the page, and a page change closes it. Use with `v-model:pinned`. */
  const pinned = defineModel<boolean>('pinned', { default: false })

  /** Edge of the layout the panel sits at. Use with `v-model:side`. */
  const sideModel = defineModel<DockedPanelSide>('side', { default: 'end' })

  /** Length in pixels at each side, held to what the layout can give: the width at `end` (400), the height at `bottom` (360). Use with `v-model:sizes`. */
  const sizes = defineModel<DockedPanelSizes>('sizes', { default: () => ({}) })

  /** Whether the panel covers the whole layout. A page change ends it. Use with `v-model:full-screen`. */
  const fullScreen = defineModel<boolean>('fullScreen', { default: false })

  defineSlots<{
    /** The content, in a column that fills the height under the header. */
    default(): unknown
    /** A short mark after the title, such as a Preview tag. */
    'title-trailing'?(): unknown
    /** The content's own controls, before the panel's. */
    'header-actions'?(): unknown
  }>()

  const side = computed({
    get: () => sideOf(sideModel.value),
    set: (next) => (sideModel.value = next)
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ dockedPanel: en.dockedPanel })
  const uid = useId()
  const titleId = `${uid}-title`

  const testId = computed(() => String(attrs['data-testid'] ?? 'docked-panel'))

  provide(PanelInjectionKey, { testId: testId.value })

  const panelEl = ref<HTMLElement | null>(null)
  const columnEl = ref<HTMLElement | null>(null)
  const drawerEl = ref<HTMLElement | null>(null)

  const layout = useDockedPanelLayout()
  const { docked, mode } = layout

  const size = useDockedPanelSize({
    docked,
    side,
    sizes,
    minSizes: () => props.minSizes,
    columnEl,
    columnId: `${uid}-column`,
    testId
  })

  const { shown, covered, endInset } = useDockedPanelEntry(layout, {
    open,
    pinned,
    side,
    fullScreen,
    size: () => size.value
  })

  const roomy = useMediaQuery('(min-width: 40rem)', true)
  const covers = computed(() => fullScreen.value && roomy.value)

  const close = () => {
    shown.value = false
  }

  useDockedPanelEscape({ panelEl, drawerEl, covers, fullScreen, pinned, close })
  useDockedPanelFocus({ open, shown, panelEl, covers, contentId: () => docked.contentId.value })
  const contentHost = useDockedPanelContent([drawerEl, columnEl])

  const mounted = ref(open.value)
  watch(open, (value) => {
    if (value) mounted.value = true
  })

  const box = computed(() => {
    if (fullScreen.value) return undefined
    return side.value === 'end'
      ? { width: `${size.value}px` }
      : { height: `${size.value}px`, marginInlineEnd: `${endInset.value}px` }
  })

  const ROOT_CLASS =
    'flex min-h-0 min-w-0 bg-(--bg-surface) text-(--text-default) outline-none focus-ring-inset ' +
    'border-(--border-default) data-[side=end]:border-s data-[side=bottom]:border-t data-[side=bottom]:flex-col ' +
    'data-[side=end]:col-start-3 data-[side=end]:row-span-full data-[side=bottom]:col-start-2 data-[side=bottom]:col-end-3 data-[side=bottom]:row-start-2 ' +
    'not-data-pinned:absolute not-data-pinned:z-100 not-data-pinned:shadow-(--shadow-2xl) ' +
    'not-data-pinned:data-[side=end]:inset-y-0 not-data-pinned:data-[side=end]:end-0 ' +
    'not-data-pinned:data-[side=bottom]:row-span-full not-data-pinned:data-[side=bottom]:inset-x-0 not-data-pinned:data-[side=bottom]:bottom-0 ' +
    'data-full-screen:absolute! data-full-screen:inset-0! data-full-screen:z-101! data-full-screen:col-span-full! data-full-screen:row-span-full! ' +
    'data-full-screen:border-0! data-full-screen:shadow-none!'

  defineExpose({
    /** Largest length the layout leaves at the current side, in pixels; null while the panel is a drawer. */
    maxSize: () => (mode.value === 'docked' ? maxSize(side.value, docked, props.minSizes) : null),
    /** Whether the reader sees the panel: open, and not hidden by a narrow layout. */
    shown: () => shown.value && mode.value !== 'pending',
    /** Closes the panel when it shows; otherwise opens it, also when a narrow layout hides it. */
    toggle: () => {
      shown.value = !shown.value
    }
  })
</script>

<template>
  <Drawer
    v-if="mode === 'drawer'"
    v-model:open="shown"
    side="end"
    size="medium"
    :full-screen="covers"
    :dismissible="!covers"
    v-bind="$attrs"
    :data-testid="testId"
  >
    <DrawerContent :data-testid="`${testId}__drawer`">
      <div
        ref="drawerEl"
        class="flex min-h-0 flex-1 flex-col"
      >
        <DockedPanelHeader
          v-model:pinned="pinned"
          v-model:side="side"
          v-model:full-screen="fullScreen"
          :title="title"
          :docked="false"
          :expandable="roomy"
          :panel-test-id="testId"
        >
          <DrawerTitle class="min-w-0 truncate">{{ title }}</DrawerTitle>
          <slot name="title-trailing" />
          <template #actions>
            <slot name="header-actions" />
          </template>
        </DockedPanelHeader>
      </div>
    </DrawerContent>
  </Drawer>
  <Transition
    v-else-if="mode === 'docked'"
    :css="!pinned"
    :enter-active-class="`${side === 'end' ? 'animate-slide-in-end' : 'animate-fade-in'} motion-reduce:animate-none`"
    :leave-active-class="`${side === 'end' ? 'animate-slide-out-end' : 'animate-fade-out'} motion-reduce:animate-none`"
  >
    <section
      v-if="mounted"
      v-show="open"
      ref="panelEl"
      data-slot="docked-panel"
      v-bind="$attrs"
      :role="fullScreen ? 'dialog' : undefined"
      :aria-modal="fullScreen || undefined"
      :aria-labelledby="titleId"
      tabindex="-1"
      :inert="covered || !open || undefined"
      :data-testid="testId"
      :data-state="open ? 'open' : 'closed'"
      :data-side="side"
      :data-pinned="pinned || null"
      :data-full-screen="fullScreen || null"
      :class="cn(ROOT_CLASS, normalizeClass(attrs.class))"
      :style="box"
    >
      <ResizableHandle
        v-if="!fullScreen"
        :aria-label="t('dockedPanel.resize', { title })"
        :data-testid="`${testId}__separator`"
        :data-side="side"
        class="not-hover:not-focus-visible:not-data-resizing:bg-transparent! data-[side=end]:-me-(--spacing-2xs) data-[side=bottom]:-mb-(--spacing-2xs)"
      />
      <div
        :id="`${uid}-column`"
        ref="columnEl"
        class="flex min-h-0 min-w-0 flex-1 flex-col"
      >
        <DockedPanelHeader
          v-model:pinned="pinned"
          v-model:side="side"
          v-model:full-screen="fullScreen"
          :title="title"
          docked
          expandable
          :panel-test-id="testId"
          @close="close"
        >
          <h2
            :id="titleId"
            class="m-0 min-w-0 truncate text-title-md text-(--text-default)"
          >
            {{ title }}
          </h2>
          <slot name="title-trailing" />
          <template #actions>
            <slot name="header-actions" />
          </template>
        </DockedPanelHeader>
      </div>
    </section>
  </Transition>
  <Teleport
    v-if="contentHost"
    :to="contentHost"
  >
    <slot />
  </Teleport>
</template>
