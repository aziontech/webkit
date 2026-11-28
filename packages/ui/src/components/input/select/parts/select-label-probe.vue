<script setup lang="ts">
  import { provide } from 'vue'

  import { SelectLabelProbeInjectionKey } from '../injection-key'

  defineOptions({
    name: 'SelectLabelProbe'
  })

  defineSlots<{
    /** The options; only the selected ones mount here, to record their labels. */
    default(): unknown
  }>()

  provide(SelectLabelProbeInjectionKey, true)
</script>

<template>
  <div hidden>
    <slot />
  </div>
</template>
