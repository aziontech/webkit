<script setup lang="ts">
  import { computed, provide, ref, useAttrs } from 'vue'

  import { FieldSetInjectionKey, type FieldSetPartType } from '../injection-key'

  defineOptions({
    name: 'FieldSet',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'field-set'
  })

  const parts = ref<{ kind: FieldSetPartType; id: string }[]>([])
  const idsOf = (...kinds: FieldSetPartType[]) =>
    parts.value
      .filter((part) => kinds.includes(part.kind))
      .map((part) => part.id)
      .join(' ') || undefined

  const labelledBy = computed(() => idsOf('legend'))
  const ariaLabelledBy = computed(() =>
    typeof attrs['aria-labelledby'] === 'string' ? attrs['aria-labelledby'] : labelledBy.value
  )

  provide(FieldSetInjectionKey, {
    labelledBy,
    describedBy: computed(() => idsOf('description', 'error')),
    register: (kind, id) => {
      parts.value = [...parts.value, { kind, id }]
      return () => {
        parts.value = parts.value.filter((part) => part.id !== id)
      }
    }
  })
</script>

<template>
  <fieldset
    v-bind="$attrs"
    :aria-labelledby="ariaLabelledBy"
    data-slot="field-set"
    :data-testid="testId"
    class="m-0 flex min-w-0 flex-col gap-(--spacing-md) border-0 p-0 has-[>[data-slot=field-legend]+[data-slot=field-description]]:gap-(--spacing-sm)"
  >
    <slot />
  </fieldset>
</template>
