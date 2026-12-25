<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  defineOptions({ name: 'RecognitionSealScene', inheritAttrs: false })

  export interface RecognitionSealSceneProps {
    /** URL of the badge artwork, such as an analyst report seal. */
    src?: string
    /** What the seal recognizes, read as the picture's alternative text; empty keeps it decorative. */
    alt?: string
  }

  withDefaults(defineProps<RecognitionSealSceneProps>(), {
    src: '',
    alt: ''
  })

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'recognition-seal-scene'
  })
</script>

<template>
  <div
    v-if="src"
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="recognition-seal-scene"
    class="flex aspect-592/300 w-full items-center justify-center"
  >
    <img
      :src="src"
      :alt="alt"
      decoding="async"
      class="block h-3/4 w-auto max-w-full object-contain"
    />
  </div>
</template>
