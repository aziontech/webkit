<script setup lang="ts">
  import { computed, inject, useAttrs } from 'vue'

  import { useDialogTrigger } from '../../../composables/use-dialog-trigger'
  import { TriggerHost } from '../parts/trigger-host'
  import { DialogInjectionKey } from './injection-key'

  defineOptions({
    name: 'DialogTrigger',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = inject(DialogInjectionKey)
  const testId = computed(() => String(attrs['data-testid'] ?? 'dialog-trigger'))

  const { aria, activate, onKeydown, onControl } = useDialogTrigger(ctx)
</script>

<template>
  <TriggerHost
    data-slot="dialog-trigger"
    :aria="aria"
    as-button
    :class="attrs.class"
    :data-testid="testId"
    @click="activate"
    @keydown="onKeydown"
    @control="onControl"
  >
    <slot />
  </TriggerHost>
</template>
