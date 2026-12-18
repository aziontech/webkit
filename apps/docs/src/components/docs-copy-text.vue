<script setup lang="ts">
  import CopyText from '@aziontech/ui/copy-text'

  import InteractiveOnly from './interactive-only.vue'

  defineOptions({ inheritAttrs: false })

  defineProps<{ value: string }>()
</script>

<template>
  <InteractiveOnly>
    <CopyText
      :value="value"
      v-bind="$attrs"
    />
    <template #placeholder>
      <span
        dir="ltr"
        class="inline-flex min-h-7 max-w-full items-center text-start text-label-code-sm wrap-break-word"
        >{{ value }}</span
      >
    </template>
  </InteractiveOnly>
</template>
