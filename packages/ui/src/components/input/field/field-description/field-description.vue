<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, useAttrs, useId } from 'vue'

  import { FieldInjectionKey, FieldSetInjectionKey } from '../injection-key'

  defineOptions({
    name: 'FieldDescription',
    inheritAttrs: false
  })

  type FieldDescriptionTone = 'helper' | 'invalid' | 'disabled' | 'readonly'

  defineSlots<{
    default(): unknown
  }>()

  const field = inject(FieldInjectionKey, null)
  const attrs = useAttrs()
  const generatedId = `field-description-${useId()}`

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'field-description'
  })
  const id = computed(() => (attrs['id'] as string | undefined) ?? generatedId)

  const type = computed<FieldDescriptionTone>(() => {
    if (!field) return 'helper'
    if (field.readonly?.value) return 'readonly'
    if (field.disabled.value) return 'disabled'
    if (field.invalid.value && !field.hasError.value) return 'invalid'
    return 'helper'
  })

  const fieldSet = field ? null : inject(FieldSetInjectionKey, null)
  if (field) onBeforeUnmount(field.register('description', id.value))
  else if (fieldSet) onBeforeUnmount(fieldSet.register('description', id.value))

  const ROOT_CLASS =
    'inline-flex items-start text-label-sm ' +
    'data-[type=helper]:text-(--text-muted) data-[type=disabled]:text-(--text-muted) data-[type=readonly]:text-(--text-muted) data-[type=invalid]:text-(--text-danger) ' +
    '[&_a]:relative data-[type=readonly]:gap-(--spacing-2xs)'
</script>

<template>
  <p
    v-bind="$attrs"
    :id="id"
    data-slot="field-description"
    :data-type="type"
    :data-testid="testId"
    :class="ROOT_CLASS"
  >
    <span
      v-if="type === 'readonly'"
      class="flex h-lh shrink-0 items-center"
      aria-hidden="true"
    >
      <i
        class="az az-lock"
        aria-hidden="true"
        :data-testid="`${testId}__icon`"
      />
    </span>
    <span :data-testid="`${testId}__text`"><slot /></span>
  </p>
</template>
