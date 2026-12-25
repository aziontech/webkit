<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  defineOptions({
    name: 'ToastDescription',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'toast-description')
</script>

<template>
  <p
    data-slot="toast-description"
    v-bind="$attrs"
    :data-testid="testId"
    class="text-body-xs text-(--text-muted)"
  >
    <slot />
  </p>
</template>
