<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { useScrollEdges } from '../../../../composables/use-scroll-edges'
  import ToggleGroup from '../../../action/toggle-group/toggle-group.vue'

  defineOptions({ name: 'ArticleIndexSectionCategories' })

  interface Props {
    /** The segments, the show-all one first. */
    options: { label: string; value: string }[]
    /** Accessible name of the picker. */
    label: string
    /** Control size, `large` on a coarse pointer. */
    size: 'medium' | 'large'
  }

  defineProps<Props>()

  const model = defineModel<string>()

  const stripEl = ref<HTMLElement | null>(null)
  const { start, end, measure } = useScrollEdges(stripEl)
  const overflowStart = computed(() => start.value > 0)
  const overflowEnd = computed(() => end.value > 0)

  const STRIP_CLASS =
    'min-w-0 overflow-x-auto data-[overflow-start]:overscroll-x-none data-[overflow-end]:overscroll-x-none ' +
    'max-lg:pe-(--spacing-2xl) max-lg:[mask-image:linear-gradient(to_right,black_calc(100%-var(--spacing-2xl)*2),transparent_calc(100%-var(--spacing-xs)))] ' +
    'max-lg:rtl:[mask-image:linear-gradient(to_left,black_calc(100%-var(--spacing-2xl)*2),transparent_calc(100%-var(--spacing-xs)))] ' +
    '[--article-index-section-fade-start:0%] [--article-index-section-fade-end:0%] ' +
    'data-[overflow-start]:[--article-index-section-fade-start:var(--spacing-2xl)] ' +
    'data-[overflow-end]:[--article-index-section-fade-end:var(--spacing-2xl)] ' +
    'lg:[mask-image:linear-gradient(to_right,transparent,black_var(--article-index-section-fade-start),black_calc(100%-var(--article-index-section-fade-end)),transparent)] ' +
    'lg:rtl:[mask-image:linear-gradient(to_left,transparent,black_var(--article-index-section-fade-start),black_calc(100%-var(--article-index-section-fade-end)),transparent)]'
</script>

<template>
  <div
    ref="stripEl"
    data-slot="article-index-section-categories"
    :data-overflow-start="overflowStart || null"
    :data-overflow-end="overflowEnd || null"
    :class="STRIP_CLASS"
    @scroll.passive="measure"
  >
    <ToggleGroup
      v-model="model"
      :options="options"
      :aria-label="label || undefined"
      :size="size"
      class="w-max max-w-none"
    />
  </div>
</template>
