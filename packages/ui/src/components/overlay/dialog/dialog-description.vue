<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, onMounted, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'
  import { attrsWithoutClass } from '../parts/attrs-without-class'
  import { DialogInjectionKey } from './injection-key'

  defineOptions({
    name: 'DialogDescription',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = inject(DialogInjectionKey)
  const testId = computed(() => String(attrs['data-testid'] ?? 'dialog-description'))

  onMounted(() => ctx?.registerDescription())
  onBeforeUnmount(() => ctx?.unregisterDescription())
</script>

<template>
  <p
    data-slot="dialog-description"
    v-bind="attrsWithoutClass(attrs)"
    :id="ctx?.descriptionId"
    :class="cn('text-body-sm text-(--text-muted)', attrs.class as string | undefined)"
    :data-testid="testId"
  >
    <slot />
  </p>
</template>
