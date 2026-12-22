<script setup lang="ts">
  import CopyText from '@aziontech/ui/copy-text'

  defineOptions({ inheritAttrs: false })

  defineProps<{ value: string }>()
</script>

<template>
  <CopyText
    :value="value"
    v-bind="$attrs"
  />
</template>
