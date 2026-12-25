<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Textarea from '@aziontech/ui/textarea'
  import { computed } from 'vue'

  import { VARIABLES_COPY, type VariablesCopy } from './edit-variables.variables-copy'

  export interface PastePanelProps {
    /** The id of the text field; the panel and its report derive theirs from it. */
    id: string
    /** The label of the text field. */
    label: string
    /** The rows of the text field. */
    rows: number
    /** The text of the apply button. */
    applyLabel: string
    /** The test id of the apply button. */
    applyTestid: string
    /** True when the text holds nothing to apply. */
    applyDisabled?: boolean
    /** True when the text holds lines that will be skipped. */
    invalid?: boolean
    /** Writes the text in the code font through the Textarea monospace look. */
    monospace?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<PastePanelProps>(), {
    applyDisabled: false,
    invalid: false,
    monospace: false,
    labels: () => ({})
  })

  const text = defineModel<string>({ default: '' })

  const emit = defineEmits<{
    apply: [event: MouseEvent]
    cancel: [event: MouseEvent]
  }>()

  defineSlots<{
    /** What the text holds, read with the field. */
    report(): unknown
  }>()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
</script>

<template>
  <div
    :id="`${id}-panel`"
    class="flex min-w-0 flex-col gap-(--spacing-xs) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-md)"
  >
    <Field>
      <Field.Label :for="id">{{ label }}</Field.Label>
      <Textarea
        :id="id"
        v-model="text"
        :rows="rows"
        :monospace="monospace"
        spellcheck="false"
        :invalid="invalid"
        :aria-describedby="`${id}-report`"
      />
    </Field>
    <div
      :id="`${id}-report`"
      class="flex flex-col gap-(--spacing-2xs)"
    >
      <slot name="report" />
    </div>
    <div class="flex flex-wrap items-center gap-(--spacing-xs)">
      <Button
        :label="applyLabel"
        variant="primary"
        size="medium"
        :disabled="applyDisabled"
        :data-testid="applyTestid"
        @click="(event) => emit('apply', event)"
      />
      <Button
        :label="copy.cancel"
        variant="ghost"
        size="medium"
        @click="(event) => emit('cancel', event)"
      />
    </div>
  </div>
</template>
