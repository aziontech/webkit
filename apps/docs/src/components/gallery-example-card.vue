<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { type Component, computed, nextTick, onMounted, onScopeDispose, ref, watch } from 'vue'

  import { centerChildren } from '../lib/center-preview'
  import { format, messages as t } from '../lib/i18n'
  import { scheduleMount } from '../lib/mount-queue'
  import { cached, keys } from '../lib/route-data'
  import type { ComponentExample } from '../lib/types'
  import { sentenceTitle } from '../lib/words'
  import InstallChip from './install-chip.vue'

  const props = defineProps<{
    dir: string
    example: ComponentExample
    anchor: string
    compact: boolean
  }>()

  const emit = defineEmits<{
    'view-code': [event: MouseEvent, file: string]
  }>()

  const live = computed(() => cached<Component>(keys.example(props.dir, props.example.file)))
  const title = computed(() => sentenceTitle(props.example.name))
  const stageEl = ref<HTMLElement | null>(null)
  const frameEl = ref<HTMLElement | null>(null)
  const shown = ref(false)
  const centered = ref(false)
  const tall = ref(false)
  const scrolls = ref(false)
  let observer: IntersectionObserver | null = null
  let cancel: (() => void) | null = null
  let frame = 0
  let growth: ResizeObserver | null = null
  let changes: MutationObserver | null = null
  let pending = 0

  const overflows = (stage: HTMLElement) =>
    stage.scrollHeight > stage.clientHeight + 1 || stage.scrollWidth > stage.clientWidth + 1

  function measure() {
    const stage = stageEl.value
    if (!stage) return
    if (props.compact && !tall.value) tall.value = overflows(stage)
    scrolls.value = overflows(stage)
  }

  watch(
    () => Boolean(live.value && shown.value),
    async (ready) => {
      if (!ready || centered.value) return
      await nextTick()
      frame = requestAnimationFrame(() => {
        if (!frameEl.value) return
        centerChildren(frameEl.value)
        centered.value = true
        measure()
        growth = new ResizeObserver(measure)
        for (const el of [stageEl.value, frameEl.value, ...frameEl.value.children])
          if (el) growth.observe(el)
        changes = new MutationObserver(() => {
          cancelAnimationFrame(pending)
          pending = requestAnimationFrame(measure)
        })
        changes.observe(frameEl.value, { childList: true, subtree: true })
      })
    }
  )

  watch(
    () => props.compact,
    async () => {
      if (!centered.value) return
      tall.value = false
      await nextTick()
      measure()
    }
  )

  onMounted(() => {
    if (!stageEl.value || typeof IntersectionObserver !== 'function') {
      shown.value = true
      return
    }
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || cancel) return
        observer?.disconnect()
        observer = null
        cancel = scheduleMount(() => {
          shown.value = true
          return nextTick()
        })
      },
      { rootMargin: '600px 0px' }
    )
    observer.observe(stageEl.value)
  })

  onScopeDispose(() => {
    observer?.disconnect()
    cancel?.()
    cancelAnimationFrame(frame)
    growth?.disconnect()
    changes?.disconnect()
    cancelAnimationFrame(pending)
  })
</script>

<template>
  <article
    :id="anchor"
    :aria-labelledby="`${anchor}-title`"
    :data-tall="tall || null"
    class="flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-(--shape-card) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface) md:data-tall:col-span-full"
    data-gallery-example
  >
    <div
      ref="stageEl"
      :data-fit="tall ? 'content' : 'fixed'"
      :tabindex="scrolls ? 0 : undefined"
      :role="scrolls ? 'region' : undefined"
      :aria-label="scrolls ? format(t.galleryExamplePreview, { example: title }) : undefined"
      class="focus-ring-inset flex min-h-56 min-w-0 flex-none items-center-safe justify-center-safe overflow-auto bg-(--bg-canvas) p-(--spacing-lg) [--layout-sticky-top:0px] group-data-[columns=two]/gallery:data-[fit=fixed]:h-72"
      :data-example="`${dir}/${example.file}`"
    >
      <div
        ref="frameEl"
        :data-centered="centered || null"
        class="w-full min-w-0 data-centered:grid data-centered:place-items-center"
      >
        <component
          :is="live"
          v-if="live && shown"
        />
      </div>
    </div>
    <div
      class="@container flex min-w-0 flex-1 flex-col gap-(--spacing-xs) border-t-(length:--border-width-default) border-(--border-default) p-(--spacing-sm)"
    >
      <div
        class="flex min-w-0 flex-col items-start gap-(--spacing-xs) @sm:flex-row @sm:items-center @sm:justify-between"
      >
        <h3
          :id="`${anchor}-title`"
          class="min-w-0 text-title-sm"
          data-docs-example-title
        >
          {{ title }}
        </h3>
        <div
          class="flex max-w-full min-w-0 flex-wrap items-center gap-(--spacing-xs) @sm:flex-none"
        >
          <InstallChip />
          <Button
            :label="t.galleryViewCode"
            :aria-label="`${t.galleryViewCode}: ${title}`"
            icon="az az-code"
            variant="outline"
            size="small"
            aria-haspopup="dialog"
            @click="(event: MouseEvent) => emit('view-code', event, example.file)"
          />
        </div>
      </div>
    </div>
  </article>
</template>
