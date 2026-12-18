<script setup lang="ts">
  import { useMutationObserver, useResizeObserver } from '@vueuse/core'
  import { computed, inject, ref, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'
  import { useScrollFade } from '../../layout/scroll-area/composables/use-scroll-fade'
  import ScrollArea from '../../layout/scroll-area/scroll-area.vue'
  import { DrawerPanelScrollInjectionKey } from '../drawer/injection-key'
  import { attrsWithoutClass } from '../parts/attrs-without-class'

  defineOptions({
    name: 'PanelBody',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const drawerScrollHost = inject(DrawerPanelScrollInjectionKey, false)

  const CONTENT_CLASS =
    '@container/panel min-h-24 p-(--spacing-lg) text-body-sm text-(--text-default)'

  const SCROLL_CONTENT_CLASS =
    CONTENT_CLASS +
    ' flex-1 overflow-y-auto focus-ring-inset ' +
    'data-[fade]:[mask-mode:alpha] data-[fade]:[scroll-padding:var(--scroll-area-fade-size)] ' +
    'data-[fade]:[mask-image:linear-gradient(to_bottom,transparent_0,black_var(--scroll-area-fade-top),black_calc(100%-var(--scroll-area-fade-bottom)),transparent_100%)]'

  const FOCUSABLE =
    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

  const contentEl = ref<HTMLElement | null>(null)
  const needsFocus = ref(true)
  const measure = () => {
    const el = contentEl.value
    if (!el) return
    needsFocus.value = el.scrollHeight > el.clientHeight + 1 && !el.querySelector(FOCUSABLE)
  }
  useResizeObserver(contentEl, measure)
  useMutationObserver(contentEl, measure, { childList: true, subtree: true })

  const { fading, fadeStyle } = useScrollFade({
    target: contentEl,
    enabled: () => !drawerScrollHost,
    vertical: true,
    horizontal: false
  })

  const testId = computed(() => String(attrs['data-testid'] ?? 'panel-body'))
</script>

<template>
  <ScrollArea
    data-slot="panel-body"
    v-if="drawerScrollHost"
    v-bind="attrsWithoutClass(attrs)"
    :class="cn('min-h-0 min-w-0 flex-1', attrs.class as string | undefined)"
    :data-testid="testId"
    fade
  >
    <div
      :class="CONTENT_CLASS"
      :data-testid="`${testId}__content`"
    >
      <slot />
    </div>
  </ScrollArea>
  <div
    data-slot="panel-body"
    v-else
    v-bind="attrsWithoutClass(attrs)"
    ref="contentEl"
    :tabindex="needsFocus ? 0 : undefined"
    :class="cn(SCROLL_CONTENT_CLASS, attrs.class as string | undefined)"
    :data-fade="fading || null"
    :style="fadeStyle"
    :data-testid="testId"
  >
    <slot />
  </div>
</template>
