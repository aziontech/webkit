<script setup lang="ts">
  import { useIntersectionObserver } from '@vueuse/core'
  import { computed, onMounted, ref, useAttrs, useTemplateRef } from 'vue'

  import { useAutoplayProgress } from '../../../../composables/use-autoplay-progress'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import RegistrationFrame from '../../../layout/registration-frame/registration-frame.vue'
  import FeatureItem from '../../../marketing/feature-item/feature-item.vue'
  import type { NetworkSectionBenefit } from '../network-section.vue'
  import NetworkSectionDottedGlobe from './network-section-dotted-globe.vue'

  defineOptions({ name: 'NetworkSectionGlobeStage', inheritAttrs: false })

  export interface NetworkSectionGlobeStageProps {
    /** The benefits shown one card at a time over the globe, in order. */
    benefits?: NetworkSectionBenefit[]
    /** Milliseconds each card stays before the next one replaces it. */
    autoplayInterval?: number
  }

  const props = withDefaults(defineProps<NetworkSectionGlobeStageProps>(), {
    benefits: () => [],
    autoplayInterval: 4500
  })

  const attrs = useAttrs()
  const testId = computed(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'network-section-globe-stage'
  )
  const stageEl = useTemplateRef<HTMLElement>('stageEl')

  const WIDE_STAGE = 960
  const ENTRANCE_RATIO = 0.2

  const globeRadius = (width: number, height: number) =>
    Math.min(width * (width >= WIDE_STAGE ? 0.32 : 0.42), height * 1.25)
  const globeCenterY = (height: number, radius: number) => height * 0.04 + radius

  const mounted = ref(false)
  const step = ref(0)
  const activeIndex = computed(() =>
    props.benefits.length ? step.value % props.benefits.length : 0
  )
  const active = computed(() => props.benefits[activeIndex.value])

  const {
    autoplayEnabled,
    autoplayRunning,
    paused,
    pauseLabel,
    togglePause,
    enterPointer,
    leavePointer,
    enterFocus,
    leaveFocus
  } = useAutoplayProgress({
    enabled: () => mounted.value && props.benefits.length > 1,
    interval: () => props.autoplayInterval,
    onAdvance: () => {
      step.value = activeIndex.value + 1
    },
    target: stageEl
  })

  const inView = ref(false)
  const { isSupported } = useIntersectionObserver(
    stageEl,
    (entries) => {
      const entry = entries[entries.length - 1]
      if (!entry) return
      if (entry.intersectionRatio >= ENTRANCE_RATIO) inView.value = true
      else if (!entry.isIntersecting) inView.value = false
    },
    { threshold: [0, ENTRANCE_RATIO] }
  )

  onMounted(() => {
    mounted.value = true
    if (!isSupported.value) inView.value = true
  })

  const GLOBE_CLASS =
    'absolute inset-x-0 top-(--spacing-xl) bottom-0 origin-bottom scale-96 opacity-0 mask-b-from-70% transition-[opacity,scale] duration-slow-02 ' +
    'ease-productive-entrance data-[in-view]:scale-100 data-[in-view]:opacity-100 motion-reduce:scale-100 motion-reduce:opacity-100 ' +
    'motion-reduce:transition-none'

  const CARD_CLASS =
    'w-full bg-(--bg-canvas) lg:absolute lg:max-w-sm lg:data-[spot=0]:start-(--layout-boundary-inline) lg:data-[spot=0]:top-(--spacing-xl) ' +
    'lg:data-[spot=1]:end-(--layout-boundary-inline) lg:data-[spot=1]:top-[34%] lg:data-[spot=2]:start-[16%] lg:data-[spot=2]:bottom-(--spacing-xl)'
</script>

<template>
  <div
    v-bind="$attrs"
    ref="stageEl"
    :data-testid="testId"
    data-slot="network-section-globe-stage"
    :data-autoplay="autoplayRunning || null"
    :data-paused="(autoplayEnabled && paused) || null"
    class="relative"
    @pointerenter="enterPointer"
    @pointerleave="leavePointer"
    @focusin="enterFocus"
    @focusout="leaveFocus"
  >
    <div
      aria-hidden="true"
      class="relative h-[clamp(16rem,44dvh,22rem)] overflow-hidden lg:h-[clamp(20rem,60dvh,38rem)]"
    >
      <div
        :data-testid="`${testId}__globe`"
        :data-in-view="inView || null"
        :class="GLOBE_CLASS"
      >
        <NetworkSectionDottedGlobe
          :longitude="-20"
          :roll="-12"
          :duration="40"
          :animated="!paused"
          :radius="globeRadius"
          :center-y="globeCenterY"
        />
      </div>
    </div>

    <div
      v-if="active"
      aria-hidden="true"
      class="px-(--layout-boundary-inline) pb-(--spacing-xl) lg:pointer-events-none lg:absolute lg:inset-0 lg:p-(--spacing-xl)"
    >
      <div class="grid *:col-start-1 *:row-start-1 lg:contents">
        <div
          inert
          class="pointer-events-none invisible grid *:col-start-1 *:row-start-1 lg:hidden"
        >
          <RegistrationFrame
            v-for="benefit in benefits"
            :key="benefit.title"
          >
            <div
              dir="auto"
              class="p-(--spacing-lg)"
            >
              <FeatureItem
                :heading-level="3"
                :icon="benefit.icon"
                :title="benefit.title"
                :description="benefit.description"
              />
            </div>
          </RegistrationFrame>
        </div>

        <Transition
          mode="out-in"
          enter-active-class="animate-fade-in motion-reduce:animate-none"
          leave-active-class="animate-fade-out motion-reduce:animate-none"
        >
          <div
            :key="active.title"
            :data-testid="`${testId}__card`"
            :data-spot="activeIndex % 3"
            :class="CARD_CLASS"
          >
            <RegistrationFrame>
              <div
                dir="auto"
                class="p-(--spacing-lg)"
              >
                <FeatureItem
                  :heading-level="3"
                  :icon="active.icon"
                  :title="active.title"
                  :description="active.description"
                />
              </div>
            </RegistrationFrame>
          </div>
        </Transition>
      </div>
    </div>

    <IconButton
      v-if="autoplayEnabled"
      :icon="paused ? 'az az-play' : 'az az-pause'"
      :aria-label="pauseLabel"
      variant="outline"
      size="small"
      class="absolute end-(--spacing-xs) top-(--spacing-xs) z-20"
      @click="togglePause"
    />

    <ul
      v-if="benefits.length"
      :data-testid="`${testId}__benefits`"
      class="sr-only"
    >
      <li
        v-for="benefit in benefits"
        :key="benefit.title"
        dir="auto"
      >
        <FeatureItem
          :heading-level="3"
          :icon="benefit.icon"
          :title="benefit.title"
          :description="benefit.description"
        />
      </li>
    </ul>
  </div>
</template>
