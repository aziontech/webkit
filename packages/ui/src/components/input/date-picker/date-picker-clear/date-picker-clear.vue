<script setup lang="ts">
  import { computed, inject, useAttrs } from 'vue'

  import Button from '../../../action/button/button.vue'
  import { DatePickerInjectionKey } from '../injection-key'

  defineOptions({
    name: 'DatePickerClear',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = inject(DatePickerInjectionKey, null)

  const testId = computed<string>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'date-picker-clear'
  })

  const size = computed(() => ctx?.size.value ?? 'medium')

  const disabled = computed<boolean>(
    () => (ctx?.disabled.value ?? false) || !(ctx?.hasSelection.value ?? false)
  )

  const onClick = () => {
    if (disabled.value) {
      return
    }

    ctx?.clear()
  }
</script>

<template>
  <Button
    data-slot="date-picker-clear"
    v-bind="$attrs"
    variant="ghost"
    :size="size"
    :disabled="disabled"
    :data-testid="testId"
    @click="onClick"
  >
    <slot />
  </Button>
</template>
