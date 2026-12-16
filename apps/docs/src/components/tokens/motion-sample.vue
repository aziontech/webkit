<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import { computed, onScopeDispose, ref } from 'vue'

  import { format, messages } from '../../lib/i18n'
  import InteractiveOnly from '../interactive-only.vue'

  const props = defineProps<{
    name: string
    value: string
    sample: 'ease' | 'animation'
  }>()

  const END_HOLD = 600

  const t = messages
  const playing = ref(false)
  const run = ref(0)
  let reset: ReturnType<typeof setTimeout> | undefined

  const looping = computed(() => /\binfinite\b/.test(props.value))
  const shape = computed(() => {
    const bare = props.name.replace(/^animate-/, '')
    if (bare.startsWith('progress-')) return 'progress'
    if (bare === 'autoplay-progress') return 'autoplay'
    if (bare.startsWith('flow-dash')) return 'line'
    if (bare.startsWith('texture-wave')) return 'texture'
    if (bare.startsWith('blink')) return 'caret'
    if (bare.endsWith('-start')) return 'panel-start'
    if (bare.endsWith('-end')) return 'panel-end'
    if (bare === 'brand-marquee') return 'marquee'
    if (bare === 'shimmer') return 'shimmer'
    if (/^(popup|page|content|fade)-/.test(bare)) return 'card'
    return 'box'
  })
  const motion = computed(() => (playing.value ? props.name : ''))

  const stoppable = computed(() => playing.value && props.sample === 'animation' && looping.value)
  const label = computed(() =>
    format(stoppable.value ? t.stopMotion : t.playMotion, { name: props.name })
  )

  function onClick() {
    clearTimeout(reset)
    if (props.sample === 'ease' || stoppable.value) {
      playing.value = !playing.value
      return
    }
    run.value += 1
    playing.value = true
  }

  function onAnimationend() {
    reset = setTimeout(() => (playing.value = false), END_HOLD)
  }

  onScopeDispose(() => clearTimeout(reset))
</script>

<template>
  <span class="flex min-w-0 items-center gap-(--spacing-xs)">
    <span
      :data-motion-sample="name"
      class="flex items-center gap-(--spacing-xs) motion-reduce:hidden"
    >
      <InteractiveOnly
        ><IconButton
          :icon="stoppable ? 'az az-stop' : 'az az-play'"
          :aria-label="label"
          variant="ghost"
          size="small"
          :data-playing="playing || null"
          @click="onClick" /><template #placeholder><div class="size-7" /></template
      ></InteractiveOnly>
      <span
        v-if="sample === 'ease'"
        class="relative block h-8 w-24 shrink-0 rounded-(--shape-control) border border-(--border-muted) bg-(--bg-canvas)"
        aria-hidden="true"
      >
        <span
          :data-playing="playing || null"
          class="absolute inset-y-0 start-0 m-auto block size-3 translate-x-1 rounded-full bg-(--primary) transition-[translate] duration-slow-03 motion-reduce:transition-none data-[playing]:translate-x-20 rtl:-translate-x-1 rtl:data-[playing]:-translate-x-20"
          :style="{ transitionTimingFunction: `var(${name})` }"
        />
      </span>
      <span
        v-else
        :key="run"
        class="relative flex h-10 w-24 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border border-(--border-muted) bg-(--bg-canvas)"
        aria-hidden="true"
        @animationend="onAnimationend"
      >
        <span
          v-if="shape === 'progress' || shape === 'autoplay'"
          class="relative block h-1.5 w-20 overflow-hidden rounded-full bg-(--bg-hover)"
        >
          <span
            :class="motion"
            :data-full="shape === 'autoplay' || null"
            class="absolute inset-y-0 start-0 end-full block origin-left rounded-full bg-(--primary) data-[full]:end-0 motion-reduce:animate-none rtl:origin-right"
          />
        </span>
        <svg
          v-else-if="shape === 'line'"
          viewBox="0 0 80 8"
          class="h-2 w-20"
        >
          <line
            x1="0"
            y1="4"
            x2="80"
            y2="4"
            stroke="var(--primary)"
            stroke-width="2"
            stroke-dasharray="6 6"
            :class="motion"
            class="motion-reduce:animate-none"
          />
        </svg>
        <span
          v-else-if="shape === 'texture'"
          :class="motion"
          class="absolute inset-y-0 -inset-x-24 block bg-[repeating-linear-gradient(90deg,var(--primary)_0_4px,transparent_4px_16px)] [--texture-wave-shift:var(--container-3xs)] motion-reduce:animate-none"
        />
        <span
          v-else-if="shape === 'marquee'"
          :class="motion"
          class="absolute inset-y-0 start-0 flex w-48 items-center motion-reduce:animate-none"
          :style="{ animationDuration: '4s' }"
        >
          <span
            v-for="mark in 8"
            :key="mark"
            class="flex w-6 shrink-0 justify-center"
          >
            <span
              :data-odd="mark % 2 || null"
              class="size-3 bg-(--primary) data-[odd]:rounded-full"
            />
          </span>
        </span>
        <span
          v-else-if="shape === 'shimmer'"
          :class="motion"
          class="block h-4 w-20 rounded-(--shape-control) bg-[linear-gradient(90deg,var(--bg-surface)_25%,var(--border-default)_50%,var(--bg-surface)_75%)] bg-size-[200%_100%] motion-reduce:animate-none"
        />
        <span
          v-else-if="shape === 'caret'"
          class="flex items-center text-label-sm text-(--text-default)"
          >Aa<span
            :class="motion"
            class="ms-0.5 block h-4 w-1 bg-(--primary) motion-reduce:animate-none"
        /></span>
        <span
          v-else
          :class="motion"
          :data-shape="shape"
          class="block size-5 rounded-(--shape-control) bg-(--primary) data-[shape=card]:h-6 data-[shape=card]:w-14 data-[shape=panel-end]:absolute data-[shape=panel-end]:inset-y-0 data-[shape=panel-end]:end-0 data-[shape=panel-end]:h-full data-[shape=panel-end]:w-12 data-[shape=panel-end]:rounded-none data-[shape=panel-start]:absolute data-[shape=panel-start]:inset-y-0 data-[shape=panel-start]:start-0 data-[shape=panel-start]:h-full data-[shape=panel-start]:w-12 data-[shape=panel-start]:rounded-none motion-reduce:animate-none"
          :style="{ animationFillMode: 'forwards' }"
        />
      </span>
    </span>
    <span class="hidden text-body-xs text-(--text-muted) motion-reduce:block">{{
      t.reducedMotion
    }}</span>
  </span>
</template>
