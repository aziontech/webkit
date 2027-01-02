<script setup lang="ts">
  import { computed, ref, shallowRef } from 'vue'

  import {
    type HandleMenuItem,
    useHandleMenu,
    useHandleMenuTrigger
  } from '../../../../composables/use-handle-menu'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { LazyHandleMenu } from '../../../navigation/dropdown-menu/lib/lazy-handle-menu'
  import { useScrollRegionTabStop } from '../composables/use-scroll-region-tab-stop'

  defineOptions({ name: 'AppLayoutSplitPanel' })

  interface Props {
    /** Whether the panel sits beside the content instead of under it. */
    side: boolean
    /** Height (under) or width (beside) in pixels. */
    size: number
    /** Smallest size the separator allows. */
    minSize: number
    /** Largest size the separator allows. */
    maxSize: number
    /** Whether the separator is being dragged. */
    resizing: boolean
    /** Whether the layout is compact; hides the position toggle. */
    compact: boolean
    /** Heading of the panel. */
    title: string
    /** Id of the panel. */
    panelId: string
    /** Id of the heading. */
    titleId: string
    /** Test id of the layout that owns the panel. */
    layoutTestId: string
    /** Receives the separator element. */
    separatorRef: (el: unknown) => void
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    /** The separator was pressed to start a resize. */
    resize: [event: PointerEvent]
    /** A step of the separator's menu was picked, in pixels. */
    step: [delta: number]
    /** The position toggle was pressed. */
    'toggle-position': [event: MouseEvent]
    /** The close control was pressed. */
    close: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The panel's body. */
    default(): unknown
  }>()

  const { t } = useTranslate({ appLayout: en.appLayout })
  const menu = useHandleMenu()
  const handleEl = shallowRef<HTMLElement | null>(null)
  const setHandle = (el: unknown): void => {
    handleEl.value = el instanceof HTMLElement ? el : null
    props.separatorRef(el)
  }
  useHandleMenuTrigger(handleEl, (event) => menu.onClick(event))

  const STEP = 48

  const menuItems = computed<HandleMenuItem[]>(() => [
    { value: props.side ? 'wider' : 'taller', disabled: props.size >= props.maxSize },
    { value: props.side ? 'narrower' : 'shorter', disabled: props.size <= props.minSize }
  ])

  const onPointerdown = (event: PointerEvent): void => {
    menu.onPointerdown(event)
    emit('resize', event)
  }

  const bodyEl = ref<globalThis.HTMLElement | null>(null)
  const tabStop = useScrollRegionTabStop(bodyEl)

  const SEPARATOR_ROW_CLASS =
    'absolute inset-x-0 top-0 z-10 h-(--spacing-2xs) touch-none cursor-row-resize bg-transparent outline-none ' +
    'transition-colors duration-fast-02 ease-productive-entrance pointer-coarse:before:-inset-y-5 ' +
    "before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] hover:bg-(--border-strong) focus-visible:bg-(--accent) focus-ring " +
    'data-[resizing]:bg-(--accent) ' +
    'motion-reduce:transition-none'

  const SEPARATOR_COLUMN_CLASS =
    'absolute inset-y-0 start-0 z-10 w-(--spacing-2xs) touch-none cursor-col-resize bg-transparent outline-none ' +
    'transition-colors duration-fast-02 ease-productive-entrance pointer-coarse:before:-inset-x-5 ' +
    "before:absolute before:inset-y-0 before:-inset-x-2 before:content-[''] hover:bg-(--border-strong) focus-visible:bg-(--accent) focus-ring " +
    'data-[resizing]:bg-(--accent) ' +
    'motion-reduce:transition-none'
</script>

<template>
  <section
    :id="panelId"
    :aria-labelledby="titleId"
    :data-testid="`${layoutTestId}__split-panel`"
    :class="
      side
        ? 'relative flex h-full min-h-0 shrink-0 flex-col border-s border-(--border-default) bg-(--bg-surface)'
        : 'relative flex min-h-0 shrink-0 flex-col border-t border-(--border-default) bg-(--bg-surface)'
    "
    :style="side ? { width: `${size}px` } : { height: `${size}px` }"
  >
    <div
      :ref="setHandle"
      role="separator"
      tabindex="0"
      :aria-orientation="side ? 'vertical' : 'horizontal'"
      :aria-label="t('appLayout.resizeSplitPanel')"
      :aria-controls="panelId"
      :aria-valuenow="size"
      :aria-valuemin="minSize"
      :aria-valuemax="maxSize"
      :data-testid="`${layoutTestId}__split-separator`"
      :data-resizing="resizing || null"
      :class="side ? SEPARATOR_COLUMN_CLASS : SEPARATOR_ROW_CLASS"
      @pointerdown="onPointerdown"
    />
    <LazyHandleMenu
      v-if="menu.used.value"
      :menu="menu"
      :items="menuItems"
      :aria-label="t('appLayout.resizeSplitPanel')"
      :pixels="size"
      :test-id="`${layoutTestId}__split-menu`"
      @select="
        (_event, action) => emit('step', action === 'wider' || action === 'taller' ? STEP : -STEP)
      "
    />
    <div
      class="flex h-(--height-bar-lg) shrink-0 items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) pointer-coarse:gap-(--spacing-md)"
    >
      <h2
        :id="titleId"
        class="m-0 min-w-0 flex-1 truncate text-heading-2xs text-(--text-default)"
      >
        {{ title || t('appLayout.splitPanel') }}
      </h2>
      <IconButton
        v-if="side || !compact"
        :icon="side ? 'az az-window-minimize' : 'az az-app-window'"
        :aria-label="side ? t('appLayout.showAtBottom') : t('appLayout.showAtSide')"
        variant="ghost"
        size="small"
        class="z-11"
        :data-testid="`${layoutTestId}__split-position`"
        @click="emit('toggle-position', $event)"
      />
      <IconButton
        icon="az az-x"
        :aria-label="t('appLayout.closeSplitPanel')"
        variant="ghost"
        size="small"
        class="z-11"
        :data-testid="`${layoutTestId}__split-close`"
        @click="emit('close', $event)"
      />
    </div>
    <div
      ref="bodyEl"
      :tabindex="tabStop"
      role="group"
      :aria-labelledby="titleId"
      class="min-h-0 flex-1 overflow-auto p-(--spacing-md) outline-none focus-ring-inset"
    >
      <slot />
    </div>
  </section>
</template>
