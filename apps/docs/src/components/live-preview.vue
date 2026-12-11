<script setup lang="ts">
  import Skeleton from '@aziontech/ui/skeleton'
  import { type Component, nextTick, onMounted, onScopeDispose, ref, shallowRef } from 'vue'

  import { centerChildren, isolateTarget } from '../lib/center-preview'
  import { scheduleMount } from '../lib/mount-queue'
  import { loadExample } from '../lib/route-data'

  const props = withDefaults(defineProps<{ dir: string; file: string; focus?: string }>(), {
    focus: ''
  })

  const stageEl = ref<HTMLElement | null>(null)
  const frameEl = ref<HTMLElement | null>(null)
  const live = shallowRef<Component | null>(null)
  const centered = ref(false)
  let observer: IntersectionObserver | null = null
  let cancel: (() => void) | null = null
  let disposed = false
  let frame = 0

  function isolate(attempt = 0) {
    const root = frameEl.value
    if (!root) {
      if (attempt < 20) frame = requestAnimationFrame(() => isolate(attempt + 1))
      return
    }
    if (!isolateTarget(root, props.focus)) {
      if (props.focus && attempt < 20) {
        frame = requestAnimationFrame(() => isolate(attempt + 1))
        return
      }
      centerChildren(root)
    }
    centered.value = true
  }

  // Loading the module and mounting it take separate idle slots: the import
  // resolves outside the queue, so mounting on resolve would skip its scroll
  // and idle checks (A6-278).
  async function load() {
    const component = (await loadExample(props.dir, props.file)) ?? null
    if (disposed) return
    cancel = scheduleMount(async () => {
      live.value = component
      await nextTick()
      frame = requestAnimationFrame(() => isolate())
    })
  }

  onMounted(() => {
    if (!stageEl.value) return
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || cancel) return
        observer?.disconnect()
        observer = null
        cancel = scheduleMount(load)
      },
      { rootMargin: '400px 0px' }
    )
    observer.observe(stageEl.value)
  })

  onScopeDispose(() => {
    disposed = true
    observer?.disconnect()
    cancel?.()
    cancelAnimationFrame(frame)
  })
</script>

<template>
  <div
    ref="stageEl"
    :data-example="`${dir}/${file}`"
    class="flex h-full w-full items-center-safe justify-center-safe [contain-intrinsic-size:auto_13rem] [content-visibility:auto]"
  >
    <Transition
      mode="out-in"
      enter-active-class="animate-fade-in motion-reduce:animate-none"
    >
      <div
        v-if="live"
        ref="frameEl"
        :data-centered="centered || null"
        class="w-full min-w-0 data-centered:grid data-centered:place-items-center"
      >
        <component :is="live" />
      </div>
      <div
        v-else
        class="flex w-full max-w-60 flex-col gap-(--spacing-xs)"
        aria-hidden="true"
      >
        <Skeleton height="2rem" />
        <Skeleton
          width="70%"
          height="1rem"
        />
      </div>
    </Transition>
  </div>
</template>
