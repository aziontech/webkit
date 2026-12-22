<script setup lang="ts">
  import { computed, inject, provide, useAttrs } from 'vue'

  import { useFieldControl } from '../../../composables/use-field-control'
  import { FieldInjectionKey } from '../field/injection-key'

  defineOptions({ name: 'InputGroup', inheritAttrs: false })

  export type InputGroupSize = 'small' | 'medium' | 'large'

  export interface InputGroupProps {
    /**
     * Size token; affects the root's height and inner addon padding. Heights: small=28px, medium=32px,
     * large=40px. Matches the sibling input primitives — set the same size on child controls to keep them
     * visually aligned.
     */
    size?: InputGroupSize
    /** Renders the error border and marks the controls inside invalid (aria-invalid on InputGroup.Input and the other field controls). */
    invalid?: boolean
    /** Mirrors to data-required on the group and draws no border; the required state itself belongs on the input. */
    required?: boolean
    /**
     * Renders the disabled visual, sets aria-disabled on the root and disables the field controls inside
     * (InputGroup.Input, Input, Select and the other controls that read the Field context). A Button or
     * IconButton inside needs its own disabled.
     */
    disabled?: boolean
  }
  const props = withDefaults(defineProps<InputGroupProps>(), {
    size: 'medium',
    invalid: false,
    required: false,
    disabled: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const {
    invalid: isInvalid,
    disabled: isDisabled,
    required: isRequired
  } = useFieldControl({
    invalid: () => props.invalid,
    disabled: () => props.disabled,
    required: () => props.required
  })

  const parentField = inject(FieldInjectionKey, null)

  provide(FieldInjectionKey, {
    controlId: parentField?.controlId ?? '',
    describedBy: computed(() => parentField?.describedBy.value),
    labelId: computed(() => parentField?.labelId.value),
    labelledBy: computed(() => parentField?.labelledBy.value),
    invalid: isInvalid,
    disabled: isDisabled,
    required: computed(() => Boolean(parentField?.required.value)),
    readonly: computed(() => Boolean(parentField?.readonly?.value)),
    hasError: computed(() => Boolean(parentField?.hasError.value)),
    register: (kind, id) => parentField?.register(kind, id) ?? (() => {})
  })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'input-group'
  })

  const onMousedown = (event: globalThis.MouseEvent) => {
    const layer = event.currentTarget
    if (isDisabled.value || !(layer instanceof globalThis.Element)) return
    const field = layer.parentElement?.querySelector<globalThis.HTMLElement>('input, textarea')
    if (!field) return
    event.preventDefault()
    field.focus()
  }

  const ROOT_CLASS =
    'relative isolate inline-flex items-center w-full rounded-(--shape-control) border border-(--border-input) bg-(--bg-surface) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none ' +
    'data-[size=small]:h-(--height-control-sm) data-[size=medium]:h-(--height-control-md) data-[size=large]:h-(--height-control-lg) [&>*]:max-h-full ' +
    '[&_[role=combobox]]:-my-px [&_[role=combobox]]:bg-clip-padding ' +
    '[&:not(:focus-within):not([data-invalid]):not([data-required]):not([data-disabled])]:hover:border-(--border-strong) ' +
    'has-[:focus-visible:not([data-slot=icon-button])]:outline-none has-[:focus-visible:not([data-slot=icon-button])]:ring-2 has-[:focus-visible:not([data-slot=icon-button])]:ring-(--ring-color) ' +
    'has-[:focus-visible:not([data-slot=icon-button])]:ring-offset-2 has-[:focus-visible:not([data-slot=icon-button])]:ring-offset-(--bg-canvas) ' +
    'data-[invalid]:border-(--danger-border) ' +
    'data-[disabled]:bg-(--bg-disabled) data-[disabled]:text-(--text-disabled) data-[disabled]:cursor-not-allowed data-[disabled]:has-[:focus-visible:not([data-slot=icon-button])]:ring-0 ' +
    'data-[disabled]:has-[:focus-visible:not([data-slot=icon-button])]:ring-offset-0 ' +
    '[&_:not([data-slot=icon-button])]:focus-visible:!ring-0 [&_:not([data-slot=icon-button])]:focus-visible:!ring-offset-0 ' +
    '[&_:not([data-slot=icon-button])]:focus-within:!ring-0 [&_:not([data-slot=icon-button])]:focus-within:!ring-offset-0 [&_input]:!outline-none ' +
    '[&_[data-slot=icon-button]]:focus-visible:ring-inset! [&_[data-slot=icon-button]]:focus-visible:ring-offset-0! ' +
    '[&_button:not([role=switch])]:!border-transparent [&_a]:!border-transparent [&_[role=combobox]]:!border-transparent ' +
    '[&_:where(button:not([role=switch]),a,[role=combobox],[data-slot=input])]:rounded-[inherit]! ' +
    '[&>*_:where(:has(button,a,[role=combobox],[data-slot=input]))]:rounded-[inherit] ' +
    '[&_[data-mode]]:!w-auto ' +
    '[&>:is([data-slot=copy-button],[data-slot=icon-button])]:h-full [&>:is([data-slot=copy-button],[data-slot=icon-button])]:w-auto! ' +
    '[&>:is([data-slot=copy-button],[data-slot=icon-button])]:aspect-square [&>:is([data-slot=copy-button],[data-slot=icon-button])]:shrink-0 ' +
    '[&>[data-slot=copy-button]_:is([data-slot=tooltip],button)]:size-full! ' +
    '[&>*:has(>[data-slot=icon-button]:last-child)]:pe-0 ' +
    '[&>[data-slot=tooltip]:has(>[data-slot=icon-button])]:flex [&>[data-slot=tooltip]:has(>[data-slot=icon-button])]:self-stretch [&>[data-slot=tooltip]:has(>[data-slot=icon-button])]:shrink-0 ' +
    '[&>*>[data-slot=icon-button]]:h-full! [&>*>[data-slot=icon-button]]:w-auto! [&>*>[data-slot=icon-button]]:aspect-square [&>*>[data-slot=icon-button]]:rounded-none! ' +
    '[&>*:nth-last-child(2)>[data-slot=icon-button]:last-child]:rounded-e-[calc(var(--shape-control)-1px)]! ' +
    '[&_:where([data-slot=input])]:border-0! ' +
    '[&>*:not(:nth-last-child(-n+2))]:!border-e [&>*:not(:nth-last-child(-n+2))]:!border-e-(color:--border-default) ' +
    '[&>*:first-child]:rounded-s-[calc(var(--shape-control)-1px)]! [&>*:not(:first-child)]:rounded-s-none! ' +
    '[&>*:nth-last-child(2)]:rounded-e-[calc(var(--shape-control)-1px)]! [&>*:not(:nth-last-child(-n+2))]:rounded-e-none!'
</script>

<template>
  <div
    data-slot="input-group"
    v-bind="$attrs"
    role="group"
    :data-testid="testId"
    :data-size="props.size"
    :data-invalid="isInvalid || null"
    :data-required="isRequired || null"
    :data-disabled="isDisabled || null"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :class="ROOT_CLASS"
  >
    <slot />
    <span
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute -z-1 hidden max-h-none! inset-x-0 inset-y-[min(0rem,calc(50%-22px))] pointer-coarse:block"
      @mousedown="onMousedown"
    />
  </div>
</template>
