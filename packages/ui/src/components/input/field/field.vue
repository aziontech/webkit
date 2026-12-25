<script setup lang="ts">
  import { computed, provide, ref, useAttrs, useId } from 'vue'

  import { FieldInjectionKey, type FieldOrientation, type FieldPartType } from './injection-key'

  defineOptions({
    name: 'Field',
    inheritAttrs: false
  })

  export interface FieldProps {
    /** Layout axis: label above the control, beside it, or beside it once the enclosing container (a FieldGroup, Card, drawer or dialog body) is wide enough. */
    orientation?: FieldOrientation
    /** Marks the field invalid: the control sets aria-invalid and FieldDescription switches to the invalid tone. */
    invalid?: boolean
    /** Disables the wrapped control and dims the field. */
    disabled?: boolean
    /** Shows the Required marker on FieldLabel and sets required on the wrapped control. */
    required?: boolean
    /** Marks a value that can never be edited here: FieldDescription shows the lock glyph; set readonly on the control as well. */
    readonly?: boolean
  }
  const props = withDefaults(defineProps<FieldProps>(), {
    orientation: 'vertical',
    invalid: false,
    disabled: false,
    required: false,
    readonly: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'field'
  })
  const requiredId = `field-required-${useId()}`

  const descriptions = ref<string[]>([])
  const errors = ref<string[]>([])
  const titles = ref<string[]>([])
  const labels = ref<string[]>([])
  const requiredTexts = ref<string[]>([])

  const register = (kind: FieldPartType, id: string) => {
    const list = {
      description: descriptions,
      error: errors,
      label: labels,
      required: requiredTexts,
      title: titles
    }[kind]
    list.value = [...list.value, id]
    return () => {
      list.value = list.value.filter((entry) => entry !== id)
    }
  }

  const invalid = computed(() => props.invalid || errors.value.length > 0)

  provide(FieldInjectionKey, {
    controlId: `field-${useId()}`,
    describedBy: computed(() => [...descriptions.value, ...errors.value].join(' ') || undefined),
    labelId: computed(() => labels.value[0]),
    labelledBy: computed(() => titles.value.join(' ') || undefined),
    invalid,
    disabled: computed(() => props.disabled),
    required: computed(() => props.required),
    readonly: computed(() => props.readonly),
    requiredId,
    requiredTextId: computed(() =>
      props.required && requiredTexts.value.length > 0 ? requiredId : undefined
    ),
    hasError: computed(() => errors.value.length > 0),
    register
  })

  const ROOT_CLASS =
    'group/field flex w-full gap-(--spacing-xs) ' +
    'data-[orientation=vertical]:flex-col data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:items-center ' +
    'data-[orientation=horizontal]:has-[>[data-slot=field-content]]:items-start data-[orientation=horizontal]:[&>[data-slot=field-label]]:flex-auto ' +
    'data-[orientation=horizontal]:[&>[data-slot=field-label-row]]:flex-auto ' +
    'data-[orientation=responsive]:flex-col ' +
    '@md:data-[orientation=responsive]:flex-row @md:data-[orientation=responsive]:items-center ' +
    '@md:data-[orientation=responsive]:[&>[data-slot^=field-label]]:max-w-1/2 @md:data-[orientation=responsive]:[&>[data-slot^=field-label]]:shrink-0 ' +
    'data-[disabled]:cursor-not-allowed'
</script>

<template>
  <div
    v-bind="$attrs"
    role="group"
    data-slot="field"
    :data-testid="testId"
    :data-orientation="orientation"
    :data-invalid="invalid || null"
    :data-disabled="disabled || null"
    :data-required="required || null"
    :data-readonly="readonly || null"
    :class="ROOT_CLASS"
  >
    <slot />
  </div>
</template>
