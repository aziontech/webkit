<script setup lang="ts">
  import { nextTick, onMounted, onScopeDispose, ref } from 'vue'

  import { scheduleMount } from '../lib/mount-queue'

  defineOptions({ inheritAttrs: false })

  const props = withDefaults(
    defineProps<{
      /** Renders the content at once, on the server too, with no placeholder. */
      eager?: boolean
      /** How near the viewport the placeholder gets before the content renders. */
      rootMargin?: string
    }>(),
    { eager: false, rootMargin: '600px 0px' }
  )

  defineSlots<{ default(): unknown; placeholder(): unknown }>()

  const placeholderEl = ref<HTMLElement | null>(null)
  const shown = ref(props.eager)
  let observer: IntersectionObserver | null = null
  let cancel: (() => void) | null = null

  function show() {
    observer?.disconnect()
    observer = null
    cancel?.()
    cancel = null
    shown.value = true
    document.removeEventListener('keydown', onKeydown, true)
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Tab') show()
  }

  onMounted(() => {
    if (shown.value) return
    if (!placeholderEl.value || typeof IntersectionObserver !== 'function') {
      shown.value = true
      return
    }
    document.addEventListener('keydown', onKeydown, true)
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || cancel) return
        observer?.disconnect()
        observer = null
        cancel = scheduleMount(() => {
          show()
          return nextTick()
        })
      },
      { rootMargin: props.rootMargin }
    )
    observer.observe(placeholderEl.value)
  })

  onScopeDispose(() => {
    observer?.disconnect()
    cancel?.()
    document.removeEventListener('keydown', onKeydown, true)
  })
</script>

<template>
  <slot v-if="shown" />
  <div
    v-else
    ref="placeholderEl"
    v-bind="$attrs"
    data-deferred
    aria-hidden="true"
  >
    <slot name="placeholder" />
  </div>
</template>
