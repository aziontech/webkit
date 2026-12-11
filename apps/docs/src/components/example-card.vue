<script setup lang="ts">
  import CodeBlock from '@aziontech/ui/code-block'
  import DocProse from '@aziontech/ui/doc-prose'
  import { type Component, computed, nextTick, onMounted, onScopeDispose, ref, watch } from 'vue'

  import { centerChildren } from '../lib/center-preview'
  import { scheduleMount } from '../lib/mount-queue'
  import { cached, keys } from '../lib/route-data'
  import type { Highlighted } from '../lib/types'
  import { sentenceTitle } from '../lib/words'
  import RawHtml from './raw-html.vue'

  const props = withDefaults(
    defineProps<{
      dir: string
      example: { name: string; summary: string; file: string; json?: string }
      anchor: string
      headingLevel?: 2 | 3
      deferCode?: boolean
    }>(),
    { headingLevel: 3, deferCode: false }
  )

  const live = computed(() => cached<Component>(keys.example(props.dir, props.example.file)))
  const source = computed(() =>
    cached<Highlighted>(keys.exampleSource(props.dir, props.example.file))
  )
  const data = computed(() =>
    props.example.json
      ? cached<Highlighted>(keys.exampleSource(props.dir, props.example.json))
      : undefined
  )
  const stageEl = ref<HTMLElement | null>(null)
  const frameEl = ref<HTMLElement | null>(null)
  const centered = ref(false)
  const shown = ref(false)
  const near = ref(!props.deferCode)
  let observer: IntersectionObserver | null = null
  let cancel: (() => void) | null = null
  let frame = 0

  const sourceTabs = computed(() =>
    source.value
      ? [
          {
            label: props.example.file,
            value: 'source',
            code: source.value.code,
            language: 'vue',
            fileName: `examples/${props.dir}/${props.example.file}`,
            fileIcon: 'az-color az-vue'
          }
        ]
      : []
  )

  const dataTabs = computed(() =>
    data.value && props.example.json
      ? [
          {
            label: props.example.json,
            value: 'data',
            code: data.value.code,
            language: 'json',
            fileName: `examples/${props.dir}/${props.example.json}`
          }
        ]
      : []
  )

  watch(
    () => Boolean(live.value && shown.value),
    async (ready) => {
      if (!ready || centered.value) return
      await nextTick()
      frame = requestAnimationFrame(() => {
        if (!frameEl.value) return
        centerChildren(frameEl.value)
        centered.value = true
      })
    }
  )

  onMounted(() => {
    if (!stageEl.value || typeof IntersectionObserver !== 'function') {
      shown.value = true
      near.value = true
      return
    }
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || cancel) return
        observer?.disconnect()
        observer = null
        // The example and its code mount in separate idle slots, never in the
        // scroll frame that brought them near nor in one frame together (A6-278).
        const cancelExample = scheduleMount(() => {
          shown.value = true
          return nextTick()
        })
        const cancelCode = near.value
          ? () => {}
          : scheduleMount(() => {
              near.value = true
              return nextTick()
            })
        cancel = () => {
          cancelExample()
          cancelCode()
        }
      },
      { rootMargin: '800px 0px' }
    )
    observer.observe(stageEl.value)
  })

  onScopeDispose(() => {
    observer?.disconnect()
    cancel?.()
    cancelAnimationFrame(frame)
  })

  const title = computed(() => sentenceTitle(props.example.name))
</script>

<template>
  <section
    :id="anchor"
    class="flex scroll-mt-20 flex-col gap-(--spacing-sm)"
    :aria-labelledby="`${anchor}-title`"
  >
    <div class="flex flex-col gap-(--spacing-2xs)">
      <component
        :is="`h${headingLevel}`"
        :id="`${anchor}-title`"
        :data-level="headingLevel"
        class="text-heading-sm data-[level=2]:text-heading-md"
        data-docs-example-title
      >
        {{ title }}
      </component>
      <DocProse
        v-if="example.summary"
        class="[&_p]:text-body-sm!"
        data-docs-example-summary
      >
        <RawHtml
          tag="p"
          :html="example.summary"
        />
      </DocProse>
    </div>
    <div class="flex flex-col gap-(--spacing-sm)">
      <div
        ref="stageEl"
        class="flex min-h-40 min-w-0 items-center-safe justify-center-safe overflow-auto rounded-(--shape-card) [--layout-sticky-top:0px] border border-(--border-default) bg-(--bg-canvas) p-(--spacing-md) [contain-intrinsic-size:auto_10rem] [content-visibility:auto]"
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
      <CodeBlock
        v-if="sourceTabs.length && near"
        :tabs="sourceTabs"
        default-value="source"
      />
      <CodeBlock
        v-if="dataTabs.length && near"
        key="code-block-data"
        :tabs="dataTabs"
        default-value="data"
      />
    </div>
  </section>
</template>
