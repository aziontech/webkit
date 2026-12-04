<script setup lang="ts">
  import Skeleton from '@aziontech/ui/skeleton'
  import { type Component, nextTick, onMounted, onScopeDispose, ref, shallowRef } from 'vue'

  import { scheduleMount } from '../lib/mount-queue'
  import { loadExample } from '../lib/route-data'

  const props = defineProps<{ dir: string; file: string }>()

  const stageEl = ref<HTMLElement | null>(null)
  const live = shallowRef<Component | null>(null)
  let observer: IntersectionObserver | null = null
  let cancel: (() => void) | null = null
  let disposed = false

  // Loading the module and mounting it take separate idle slots: the import
  // resolves outside the queue, so mounting on resolve would skip its scroll
  // and idle checks (A6-278).
  async function load() {
    const component = (await loadExample(props.dir, props.file)) ?? null
    if (disposed) return
    cancel = scheduleMount(() => {
      live.value = component
      return nextTick()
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
  })
</script>

<template>
  <div
    ref="stageEl"
    :data-example="`${dir}/${file}`"
    class="flex h-full w-full items-center justify-center [contain-intrinsic-size:auto_13rem] [content-visibility:auto]"
  >
    <Transition
      mode="out-in"
      enter-active-class="animate-fade-in motion-reduce:animate-none"
    >
      <div
        v-if="live"
        class="w-full min-w-0"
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
