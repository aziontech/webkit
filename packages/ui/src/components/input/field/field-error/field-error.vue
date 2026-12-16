<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, useAttrs, useId } from 'vue'

  import { FieldInjectionKey, FieldSetInjectionKey } from '../injection-key'

  defineOptions({
    name: 'FieldError',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const field = inject(FieldInjectionKey, null)
  const attrs = useAttrs()
  const generatedId = `field-error-${useId()}`

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'field-error'
  })
  const id = computed(() => (attrs['id'] as string | undefined) ?? generatedId)

  const fieldSet = field ? null : inject(FieldSetInjectionKey, null)
  if (field) onBeforeUnmount(field.register('error', id.value))
  else if (fieldSet) onBeforeUnmount(fieldSet.register('error', id.value))
</script>

<template>
  <p
    v-bind="$attrs"
    :id="id"
    role="alert"
    data-slot="field-error"
    data-type="invalid"
    :data-testid="testId"
    class="inline-flex items-start gap-(--spacing-2xs) text-label-sm text-(--text-danger)"
  >
    <span
      class="flex h-lh shrink-0 items-center"
      aria-hidden="true"
    >
      <i
        class="az az-circle-alert"
        aria-hidden="true"
        :data-testid="`${testId}__icon`"
      />
    </span>
    <span :data-testid="`${testId}__text`"><slot /></span>
  </p>
</template>
