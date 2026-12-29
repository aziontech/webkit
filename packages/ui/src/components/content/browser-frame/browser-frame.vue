<script setup lang="ts">
  import { useElementSize } from '@vueuse/core'
  import { computed, ref, useAttrs, useId } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import CopyButton from '../../action/copy-button/copy-button.vue'
  import { LazyHandleMenu } from '../../navigation/dropdown-menu/lib/lazy-handle-menu'
  import { useFrameDocument } from './composables/use-frame-document'
  import { useFrameResize } from './composables/use-frame-resize'

  defineOptions({ name: 'BrowserFrame', inheritAttrs: false })

  export interface BrowserFrameProps {
    /** Read-only URL shown in the chrome's address bar; the address bar is not rendered when empty. */
    address?: string
    /** Smallest viewport width the resize handles can reach, in pixels. */
    minWidth?: number
    /** Largest viewport width the resize handles can reach, in pixels; widths wider than the container are scaled down to fit. */
    maxWidth?: number
    /** Smallest viewport height the resize handles can reach, in pixels. */
    minHeight?: number
    /** Largest viewport height the resize handles can reach, in pixels. */
    maxHeight?: number
    /** Accessible name of the viewport; when empty it falls back to `address`, then to `Preview`. */
    ariaLabel?: string
    /** Accessible name of the address bar's copy button. Empty uses the locale catalog (`Copy address`). */
    copyAriaLabel?: string
    /** Accessible name of the right-edge width handle. Empty uses the locale catalog (`Resize preview width`). */
    widthHandleAriaLabel?: string
    /** Accessible name of the bottom-edge height handle. Empty uses the locale catalog (`Resize preview height`). */
    heightHandleAriaLabel?: string
  }

  const props = withDefaults(defineProps<BrowserFrameProps>(), {
    address: '',
    minWidth: 320,
    maxWidth: 1920,
    minHeight: 320,
    maxHeight: 1440,
    ariaLabel: '',
    copyAriaLabel: '',
    widthHandleAriaLabel: '',
    heightHandleAriaLabel: ''
  })

  /** Simulated viewport width in pixels; undefined fills the container. */
  const width = defineModel<number | undefined>('width')

  /** Simulated viewport height in pixels. */
  const height = defineModel<number>('height', { default: 800 })

  defineSlots<{
    /** The live content, teleported into the frame's viewport once it is ready. Renders client-side only. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ browserFrame: en.browserFrame })
  const sizerEl = ref<globalThis.HTMLElement | null>(null)
  const iframeEl = ref<globalThis.HTMLIFrameElement | null>(null)
  const widthHandleEl = ref<globalThis.HTMLElement | null>(null)
  const heightHandleEl = ref<globalThis.HTMLElement | null>(null)
  const { width: containerWidth } = useElementSize(sizerEl)
  const { bodyEl: frameBodyEl } = useFrameDocument(iframeEl)
  const viewportId = useId()

  const focused = ref(false)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'browser-frame'
  )

  const container = computed(() => Math.floor(containerWidth.value))

  const effectiveWidth = computed(() => width.value ?? container.value)

  const scale = computed(() =>
    container.value > 0 && effectiveWidth.value > container.value
      ? container.value / effectiveWidth.value
      : 1
  )

  const scaled = computed(() => scale.value < 1)

  const displayedWidth = computed(() => effectiveWidth.value * scale.value)

  const widthNow = computed(() => Math.round(effectiveWidth.value))

  const heightNow = computed(() => Math.round(height.value))

  const frameTitle = computed(() => props.ariaLabel || props.address || t('browserFrame.preview'))

  const addressHead = computed(() => props.address.slice(0, -12))

  const addressTail = computed(() => props.address.slice(-12))

  const frameStyle = computed(() =>
    width.value === undefined ? undefined : { width: `${displayedWidth.value}px` }
  )

  const clipStyle = computed(() => ({ height: `${Math.ceil(height.value * scale.value)}px` }))

  const viewportStyle = computed(() => ({
    width: effectiveWidth.value > 0 ? `${effectiveWidth.value}px` : undefined,
    height: `${height.value}px`,
    transform: scaled.value ? `scale(${scale.value})` : undefined
  }))

  const {
    resizing,
    widthValueNow,
    heightValueNow,
    startResize,
    moveResize,
    stopResize,
    menu,
    menuAxis,
    menuItems,
    openMenu,
    step
  } = useFrameResize({
    width,
    height,
    container,
    displayedWidth,
    scale,
    widthNow,
    heightNow,
    limits: props,
    widthHandleEl,
    heightHandleEl
  })

  const widthLabel = computed(() => props.widthHandleAriaLabel || t('browserFrame.resizeWidth'))
  const heightLabel = computed(() => props.heightHandleAriaLabel || t('browserFrame.resizeHeight'))
  const widthText = computed(() =>
    t('browserFrame.widthValue', { value: String(widthValueNow.value) })
  )
  const heightText = computed(() =>
    t('browserFrame.heightValue', { value: String(heightValueNow.value) })
  )
  const menuLabel = computed(() =>
    [
      menuAxis.value !== 'height' && widthLabel.value,
      menuAxis.value !== 'width' && heightLabel.value
    ]
      .filter(Boolean)
      .join(', ')
  )

  const FRAME_CLASS =
    'relative mx-auto max-w-full rounded-(--shape-card) bg-(--bg-surface) pb-6 after:pointer-events-none after:absolute after:inset-0 after:rounded-(--shape-card) after:border ' +
    "after:border-(--border-default) after:content-['']"

  const WIDTH_HANDLE_CLASS =
    'group/handle absolute inset-y-0 end-0 flex w-6 cursor-col-resize touch-none items-center justify-center rounded-(--shape-control) outline-none ' +
    "pointer-coarse:before:absolute pointer-coarse:before:end-0 pointer-coarse:before:size-11 pointer-coarse:before:content-[''] " +
    'focus-ring-offset'

  const WIDTH_GRIP_CLASS =
    'h-8 w-1 rounded-(--shape-control) bg-(--border-strong) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'group-hover/handle:bg-(--text-default) group-focus-visible/handle:bg-(--text-default) ' +
    'group-data-[resizing]:bg-(--text-default) ' +
    'motion-reduce:transition-none'

  const HEIGHT_HANDLE_CLASS =
    'group/handle absolute inset-x-0 bottom-0 flex h-6 cursor-row-resize touch-none items-center justify-center rounded-(--shape-control) outline-none ' +
    "pointer-coarse:before:absolute pointer-coarse:before:bottom-0 pointer-coarse:before:size-11 pointer-coarse:before:content-[''] " +
    'focus-ring-offset'

  const HEIGHT_GRIP_CLASS =
    'h-1 w-8 rounded-(--shape-control) bg-(--border-strong) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'group-hover/handle:bg-(--text-default) group-focus-visible/handle:bg-(--text-default) ' +
    'group-data-[resizing]:bg-(--text-default) ' +
    'motion-reduce:transition-none'

  const CORNER_HANDLE_CLASS =
    'group/handle absolute end-0 bottom-0 z-1 flex size-6 cursor-nwse-resize touch-none items-center justify-center rounded-(--shape-control) ' +
    "pointer-coarse:before:absolute pointer-coarse:before:end-0 pointer-coarse:before:bottom-0 pointer-coarse:before:size-11 pointer-coarse:before:content-['']"

  const CORNER_GRIP_CLASS =
    'size-2 rounded-(--shape-control) bg-(--border-strong) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'group-hover/handle:bg-(--text-default) ' +
    'group-data-[resizing]:bg-(--text-default) ' +
    'motion-reduce:transition-none'
</script>

<template>
  <div
    data-slot="browser-frame"
    v-bind="$attrs"
    :data-testid="testId"
    :data-resizing="resizing || null"
    :data-scaled="scaled || null"
    class="group relative w-full min-w-0"
  >
    <div
      ref="sizerEl"
      aria-hidden="true"
      class="h-0 w-full"
    />
    <div
      :class="FRAME_CLASS"
      :style="frameStyle"
    >
      <div
        class="flex h-10 items-center gap-(--spacing-sm) border-b border-(--border-default) px-(--spacing-sm)"
      >
        <span
          aria-hidden="true"
          class="flex flex-1 items-center gap-(--spacing-xs)"
        >
          <span
            v-for="dot in 3"
            :key="dot"
            class="size-2.5 shrink-0 rounded-full bg-(--border-strong)"
          />
        </span>
        <span
          v-if="address"
          :data-testid="`${testId}__address`"
          class="flex h-7 w-full min-w-0 max-w-(--container-xs) items-center rounded-(--radius-full) border border-(--border-default) bg-(--bg-placeholder) ps-(--spacing-sm)"
        >
          <span
            aria-hidden="true"
            dir="ltr"
            class="flex min-w-0 flex-1 items-center justify-center text-body-code-sm text-(--text-muted)"
          >
            <span class="min-w-0 truncate">{{ addressHead }}</span>
            <span class="shrink-0 whitespace-nowrap">{{ addressTail }}</span>
          </span>
          <span class="-my-px -me-px flex shrink-0">
            <CopyButton
              :value="address"
              variant="ghost"
              size="small"
              :aria-label="copyAriaLabel || t('browserFrame.copyAddress')"
              :data-testid="`${testId}__copy`"
            />
          </span>
        </span>
        <span class="flex flex-1 items-center justify-end">
          <span
            v-if="resizing || focused"
            aria-hidden="true"
            class="shrink-0 whitespace-nowrap tabular-nums text-label-sm text-(--text-muted)"
            ><bdi>{{ widthNow }} × {{ heightNow }}</bdi></span
          >
        </span>
      </div>
      <div
        class="overflow-hidden bg-(--bg-canvas)"
        :style="clipStyle"
      >
        <iframe
          :id="viewportId"
          ref="iframeEl"
          srcdoc=""
          :title="frameTitle"
          :data-testid="`${testId}__viewport`"
          class="block w-full max-w-none origin-top-left border-0 rtl:origin-top-right bg-(--bg-canvas) group-data-[resizing]:pointer-events-none"
          :style="viewportStyle"
        />
      </div>
      <div
        role="separator"
        tabindex="0"
        aria-orientation="vertical"
        :aria-valuenow="widthValueNow"
        :aria-valuemin="minWidth"
        :aria-valuemax="maxWidth"
        :aria-valuetext="widthText"
        :aria-controls="viewportId"
        :aria-label="widthLabel"
        ref="widthHandleEl"
        :data-testid="`${testId}__width-handle`"
        :class="WIDTH_HANDLE_CLASS"
        @focus="focused = true"
        @blur="focused = false"
        @pointerdown="startResize($event, 'width')"
        @pointermove="moveResize"
        @pointerup="stopResize"
        @pointercancel="stopResize"
        @lostpointercapture="stopResize"
      >
        <span :class="WIDTH_GRIP_CLASS" />
      </div>
      <div
        role="separator"
        tabindex="0"
        aria-orientation="horizontal"
        :aria-valuenow="heightValueNow"
        :aria-valuemin="minHeight"
        :aria-valuemax="maxHeight"
        :aria-valuetext="heightText"
        :aria-controls="viewportId"
        :aria-label="heightLabel"
        ref="heightHandleEl"
        :data-testid="`${testId}__height-handle`"
        :class="HEIGHT_HANDLE_CLASS"
        @focus="focused = true"
        @blur="focused = false"
        @pointerdown="startResize($event, 'height')"
        @pointermove="moveResize"
        @pointerup="stopResize"
        @pointercancel="stopResize"
        @lostpointercapture="stopResize"
      >
        <span :class="HEIGHT_GRIP_CLASS" />
      </div>
      <div
        aria-hidden="true"
        :data-testid="`${testId}__corner-handle`"
        :class="CORNER_HANDLE_CLASS"
        @pointerdown="startResize($event, 'both')"
        @click="openMenu($event, 'both')"
        @pointermove="moveResize"
        @pointerup="stopResize"
        @pointercancel="stopResize"
        @lostpointercapture="stopResize"
      >
        <span :class="CORNER_GRIP_CLASS" />
      </div>
    </div>
    <LazyHandleMenu
      v-if="menu.used.value"
      :menu="menu"
      :items="menuItems"
      :aria-label="menuLabel"
      :value-text="`${widthText}, ${heightText}`"
      :test-id="`${testId}__resize-menu`"
      @select="(_event, action) => step(action)"
    />
    <Teleport
      v-if="frameBodyEl"
      :to="frameBodyEl"
    >
      <slot />
    </Teleport>
  </div>
</template>
