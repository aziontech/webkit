<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

  import { useInteractive } from '../composables/use-interactive'
  import { messages } from '../lib/i18n'
  import { resolvedTheme, settings } from '../lib/settings'
  import InteractiveOnly from './interactive-only.vue'

  const props = defineProps<{ src: string; title: string }>()

  const t = messages
  const viewport = ref('full')
  const frameEl = ref<HTMLIFrameElement | null>(null)
  const boxEl = ref<HTMLElement | null>(null)
  const boxWidth = ref(0)
  let observer: ResizeObserver | null = null

  const VIEWPORTS = computed(() => [
    { value: '375', label: `${t.viewportMobile} 375` },
    { value: '768', label: `${t.viewportTablet} 768` },
    { value: '1280', label: `${t.viewportDesktop} 1280` },
    { value: 'full', label: t.viewportFull }
  ])

  const preset = computed(() => (viewport.value === 'full' ? 0 : Number(viewport.value)))
  const scale = computed(() =>
    preset.value && boxWidth.value && preset.value > boxWidth.value
      ? boxWidth.value / preset.value
      : 1
  )
  const sizerStyle = computed(() =>
    scale.value < 1 ? { height: `calc(var(--block-frame-height) * ${scale.value})` } : undefined
  )
  const frameStyle = computed(() => {
    if (!preset.value) return { width: '100%' }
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

  const query = computed(
    () =>
      `?theme=${resolvedTheme(settings.theme)}&dir=${settings.dir}&shortcuts=${settings.shortcuts ? 'on' : 'off'}`
  )

  const prerendered = !useInteractive().value
  const initialSrc = ref(prerendered ? props.src : props.src + query.value)

  function post() {
    frameEl.value?.contentWindow?.postMessage(
      {
        source: 'azion-ui-docs',
        theme: resolvedTheme(settings.theme),
        dir: settings.dir,
        shortcuts: settings.shortcuts
      },
      location.origin
    )
  }

  watch(() => ({ ...settings }), post)
  watch(
    () => props.src,
    (src) => {
      initialSrc.value = src + query.value
    }
  )
</script>

<template>
  <div
    class="flex flex-col [--block-frame-height:max(20rem,min(42rem,calc(100svh-16rem)))] md:[--block-frame-height:42rem]"
  >
    <div
      class="flex flex-wrap items-center justify-between gap-(--spacing-sm) border-b-(length:--border-width-default) border-(--border-default) p-(--spacing-sm)"
    >
      <InteractiveOnly
        ><ToggleGroup
          v-model="viewport"
          :options="VIEWPORTS"
          :aria-label="t.viewport"
          size="small" />
        <IconButton
          icon="az az-external-link"
          variant="outline"
          size="small"
          :aria-label="t.openInNewTab"
          :href="src"
          target="_blank" /><template #placeholder><div class="h-7" /></template
      ></InteractiveOnly>
    </div>
    <div
      ref="boxEl"
      class="overflow-hidden bg-(--bg-canvas)"
    >
      <div
        class="relative"
        :style="sizerStyle"
      >
        <div
          class="docs-frame mx-auto"
          :style="frameStyle"
        >
          <iframe
            ref="frameEl"
            :src="initialSrc"
            :title="title"
            loading="lazy"
            class="block h-(--block-frame-height) w-full border-0"
            @load="post"
          />
        </div>
      </div>
    </div>
  </div>
</template>
