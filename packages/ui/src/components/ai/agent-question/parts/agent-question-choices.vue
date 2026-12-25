<script setup lang="ts">
  import { useEventListener } from '@vueuse/core'
  import { ref } from 'vue'

  import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
  import Kbd from '../../../content/kbd/kbd.vue'
  import Checkbox from '../../../input/checkbox/checkbox.vue'
  import Field from '../../../input/field/field.vue'
  import FieldContent from '../../../input/field/field-content/field-content.vue'
  import FieldDescription from '../../../input/field/field-description/field-description.vue'
  import FieldGroup from '../../../input/field/field-group/field-group.vue'
  import FieldLabel from '../../../input/field/field-label/field-label.vue'
  import FieldTitle from '../../../input/field/field-title/field-title.vue'
  import RadioGroup from '../../../input/radio-group/radio-group.vue'

  defineOptions({ name: 'AgentQuestionChoices' })

  interface Choice {
    value: string
    label: string
    description?: string
    disabled?: boolean
  }

  interface Props {
    /** Test id of the card; the options take it as their prefix. */
    testId: string
    /** Name shared by the controls, unique on the page. */
    name: string
    /** The answers to pick from, lettered A, B, C in order. */
    options: Choice[]
    /** Id of the question heading that names the group. */
    labelledBy: string
    /** Ids of the text that describes the group, such as the error. */
    describedBy?: string
    /** Every option is inert while the answer is sent. */
    disabled?: boolean
    /** The last answer was not accepted. */
    invalid?: boolean
    /** More than one option may be picked: checkboxes instead of radios. */
    multiple?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    describedBy: '',
    disabled: false,
    invalid: false,
    multiple: false
  })

  /** The picked option's value, or the picked values in option order when `multiple`. */
  const model = defineModel<string | string[]>({ default: '' })

  const { enabled } = useShortcutsEnabled()

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

  function letterOf(index: number): string {
    return LETTERS[index] ?? ''
  }

  function picked(): string[] {
    return Array.isArray(model.value) ? model.value : []
  }

  function single(): string {
    return Array.isArray(model.value) ? '' : model.value
  }

  function setPicked(next: unknown): void {
    const values = new Set(Array.isArray(next) ? next : [])
    model.value = props.options.map((option) => option.value).filter((value) => values.has(value))
  }

  function setSingle(next: unknown): void {
    model.value = typeof next === 'string' ? next : ''
  }

  function letterIndex(event: KeyboardEvent): number {
    if (!enabled.value || props.disabled) return -1
    if (event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1) return -1
    const index = LETTERS.indexOf(event.key.toUpperCase())
    const option = props.options[index]
    return option && !option.disabled ? index : -1
  }

  function toggle(value: string): void {
    const values = picked()
    setPicked(values.includes(value) ? values.filter((item) => item !== value) : [...values, value])
  }

  function onKeydown(event: KeyboardEvent): void {
    const index = letterIndex(event)
    const option = props.options[index]
    if (!option) return
    event.preventDefault()
    if (props.multiple) toggle(option.value)
    else model.value = option.value
    optionsEl.value?.querySelectorAll<HTMLInputElement>('input')[index]?.focus()
  }

  const optionsEl = ref<HTMLElement | null>(null)
  useEventListener(optionsEl, 'keydown', onKeydown)
</script>

<template>
  <div
    :data-testid="`${testId}__options`"
    ref="optionsEl"
    class="flex flex-col"
  >
    <FieldGroup
      v-if="multiple"
      role="group"
      :aria-labelledby="labelledBy"
      :aria-describedby="describedBy || undefined"
      class="gap-(--spacing-xs)"
    >
      <FieldLabel
        v-for="(option, index) in options"
        :key="option.value"
        :for="`${name}-${index}-control`"
        :data-testid="`${testId}__option`"
      >
        <Field
          orientation="horizontal"
          :disabled="disabled || option.disabled"
          :invalid="invalid"
        >
          <Checkbox
            :id="`${name}-${index}-control`"
            :model-value="picked()"
            :value="option.value"
            :name="name"
            :aria-labelledby="`${name}-${index}-title`"
            :aria-describedby="option.description ? `${name}-${index}-description` : undefined"
            :aria-keyshortcuts="enabled && letterOf(index) ? letterOf(index) : undefined"
            @update:model-value="setPicked"
          />
          <FieldContent class="pe-(--spacing-xl)">
            <FieldTitle :id="`${name}-${index}-title`">
              <bdi>{{ option.label }}</bdi>
            </FieldTitle>
            <FieldDescription
              v-if="option.description"
              :id="`${name}-${index}-description`"
            >
              {{ option.description }}
            </FieldDescription>
          </FieldContent>
        </Field>
        <span
          v-if="letterOf(index)"
          aria-hidden="true"
          :data-testid="`${testId}__key`"
          class="absolute end-(--spacing-sm) top-(--spacing-sm) pointer-coarse:hidden"
        >
          <Kbd size="small">{{ letterOf(index) }}</Kbd>
        </span>
      </FieldLabel>
    </FieldGroup>
    <RadioGroup
      v-else
      :model-value="single()"
      variant="card"
      :name="name"
      :options="options"
      :disabled="disabled"
      :invalid="invalid"
      :aria-labelledby="labelledBy"
      :aria-describedby="describedBy || undefined"
      @update:model-value="setSingle"
    >
      <template #option="{ option }">
        <span class="block me-(--spacing-xl)"><bdi>{{ option.label }}</bdi></span>
        <span
          v-if="letterOf(options.indexOf(option))"
          aria-hidden="true"
          :data-testid="`${testId}__key`"
          class="absolute end-(--spacing-sm) top-(--spacing-sm) pointer-coarse:hidden"
        >
          <Kbd size="small">{{ letterOf(options.indexOf(option)) }}</Kbd>
        </span>
      </template>
    </RadioGroup>
  </div>
</template>
