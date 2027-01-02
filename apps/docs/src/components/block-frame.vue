<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

  import { useInteractive } from '../composables/use-interactive'
  import { listenFrameEscape } from '../lib/frame-escape'
  import { resolvedTheme, settings } from '../lib/settings'
  import type { StageTheme, StageWidth } from '../lib/stage'
  import FramePlaceholder from './frame-placeholder.vue'

  const props = withDefaults(
    defineProps<{
      src: string
      title: string
      theme?: StageTheme | null
      width?: StageWidth
      fill?: boolean
    }>(),
    { theme: null, width: 'full', fill: false }
  )

  const emit = defineEmits<{ escape: [] }>()

  const frameEl = ref<HTMLIFrameElement | null>(null)
  const boxEl = ref<HTMLElement | null>(null)
  const boxWidth = ref(0)
  let observer: ResizeObserver | null = null

  const preset = computed(() => (props.width === 'full' ? 0 : Number(props.width)))
  const scale = computed(() =>
    preset.value && boxWidth.value && preset.value > boxWidth.value
      ? boxWidth.value / preset.value
      : 1
  )
  const sizerStyle = computed(() =>
    scale.value < 1 ? { height: `calc(var(--block-frame-height) * ${scale.value})` } : undefined
  )
  const frameStyle = computed(() => {
    if (!preset.value) return { width: '100%', ...(props.fill ? { resize: 'none' as const } : {}) }
    if (scale.value === 1) return { width: `${preset.value}px` }
    return {
      position: 'absolute' as const,
      top: '0',
      left: '0',
      width: `${preset.value}px`,
      maxWidth: 'none',
      resize: 'none' as const,
      transform: `scale(${scale.value})`,
      transformOrigin: 'top left'
    }
  })

  onMounted(() => {
    const box = boxEl.value
    if (!box || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver((entries) => {
      boxWidth.value = entries[0]?.contentRect.width ?? 0
    })
    observer.observe(box)
  })

  onBeforeUnmount(() => observer?.disconnect())

  const theme = computed(() => props.theme ?? resolvedTheme(settings.theme))
  const query = computed(
    () => `?theme=${theme.value}&dir=${settings.dir}&shortcuts=${settings.shortcuts ? 'on' : 'off'}`
  )

  const prerendered = !useInteractive().value
  const initialSrc = prerendered ? props.src : props.src + query.value

  const loaded = ref(prerendered)

  function post() {
    frameEl.value?.contentWindow?.postMessage(
      {
        source: 'azion-ui-docs',
        theme: theme.value,
        dir: settings.dir,
        shortcuts: settings.shortcuts
      },
      location.origin
    )
  }

  watch(query, post)

  function onLoad() {
    loaded.value = true
    post()
    const view = frameEl.value?.contentWindow
    if (props.fill && view) listenFrameEscape(view, () => emit('escape'))
  }
</script>

<template>
  <div
    ref="boxEl"
    :data-fill="fill || null"
    class="relative overflow-hidden bg-(--bg-canvas) [--block-frame-height:max(20rem,min(42rem,calc(100svh-16rem)))] data-fill:h-full data-fill:[--block-frame-height:100%]"
  >
    <div
      class="relative in-data-fill:h-full"
      :style="sizerStyle"
    >
      <div
        class="docs-frame mx-auto in-data-fill:h-full"
        :style="frameStyle"
      >
        <iframe
          ref="frameEl"
          :src="initialSrc"
          :title="title"
          loading="lazy"
          class="block h-(--block-frame-height) w-full border-0"
          @load="onLoad"
        />
      </div>
    </div>
    <div
      v-if="!loaded"
      class="absolute inset-0 flex items-center bg-(--bg-canvas)"
    >
      <FramePlaceholder />
    </div>
  </div>
</template>
