<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { useCarouselContext } from '../composables/use-carousel-context'

  defineOptions({
    name: 'CarouselPrevious',
    inheritAttrs: false
  })

  export interface CarouselPreviousProps {
    /** Accessible name for the control that steps the track back. Empty uses the locale catalog (`Previous slide`). */
    ariaLabel?: string
  }

  withDefaults(defineProps<CarouselPreviousProps>(), {
    ariaLabel: ''
  })

  const context = useCarouselContext()
  const attrs = useAttrs()
  const { t } = useTranslate({ carousel: en.carousel })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'carousel-previous')
</script>

<template>
  <IconButton
    data-slot="carousel-previous"
    v-bind="$attrs"
    class="aria-disabled:invisible"
    variant="outline"
    icon="az az-chevron-left"
    :data-testid="testId"
    :aria-label="ariaLabel || t('carousel.previous')"
    :aria-disabled="!context.canScrollPrev.value || undefined"
    @click="context.scrollPrev()"
  />
</template>
