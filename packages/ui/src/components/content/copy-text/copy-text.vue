<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import CopyButton from '../../action/copy-button/copy-button.vue'
  import CopyTextValue from './parts/copy-text-value.vue'

  defineOptions({
    name: 'CopyText',
    inheritAttrs: false
  })

  /** Size token of CopyText. */
  export type CopyTextSize = 'small' | 'medium'

  export interface CopyTextProps {
    /** The code value shown and copied to the clipboard. */
    value: string
    /** Accessible name of the copy button. Empty uses the locale catalog (`Copy {value}`). */
    ariaLabel?: string
    /** Accessible name of the copy button while the copied state shows. Empty uses the locale catalog (`Copied`). */
    copiedLabel?: string
    /** Text the copy button copies, when it differs from the text shown (a key grouped in fours); defaults to `value`. */
    copyValue?: string
    /** Size token; sets the code typography and the height of the box and its copy button (28 px or 32 px). */
    size?: CopyTextSize
    /** Draws the box. Turn off for a fact or a line of text: the value takes the type around it and the copy button its own border. */
    bordered?: boolean
  }

  const props = withDefaults(defineProps<CopyTextProps>(), {
    ariaLabel: '',
    copiedLabel: '',
    copyValue: '',
    size: 'medium',
    bordered: true
  })

  const emit = defineEmits<{
    /** Fired after a successful clipboard write; `value` is the copied text. */
    copy: [event: MouseEvent, value: string]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ copyText: en.copyText })

  const testId = computed<string>(() => (attrs['data-testid'] as string | undefined) ?? 'copy-text')

  const copyLabel = computed<string>(
    () => props.ariaLabel || t('copyText.copy', { value: props.value })
  )

  function onCopy(event: MouseEvent, value: string) {
    emit('copy', event, value)
  }

  const ROOT_CLASS =
    'inline-flex w-fit max-w-full min-w-0 items-center align-middle ' +
    'not-data-[bordered]:gap-(--spacing-xs) ' +
    'data-[bordered]:rounded-(--shape-control) data-[bordered]:border data-[bordered]:border-(--border-default) data-[bordered]:bg-(--bg-surface) data-[bordered]:text-(--text-default) ' +
    'data-[bordered]:data-[size=medium]:h-(--height-control-md) data-[bordered]:data-[size=small]:h-(--height-control-sm) ' +
    'data-[bordered]:data-[size=medium]:text-label-code-md data-[bordered]:data-[size=small]:text-label-code-sm'

  const VALUE_CLASS = 'me-auto data-[bordered]:*:px-(--spacing-xs)'

  const COPY_CLASS = 'shrink-0 data-[bordered]:-my-px data-[bordered]:-me-px'
</script>

<template>
  <span
    data-slot="copy-text"
    v-bind="$attrs"
    :data-testid="testId"
    :data-size="size"
    :data-bordered="bordered || null"
    :class="ROOT_CLASS"
  >
    <CopyTextValue
      :value="value"
      :data-bordered="bordered || null"
      :data-testid="`${testId}__value`"
      :class="VALUE_CLASS"
    />
    <CopyButton
      :value="copyValue || value"
      :aria-label="copyLabel"
      :copied-label="copiedLabel"
      :size="size"
      :variant="bordered ? 'ghost' : 'outline'"
      :data-bordered="bordered || null"
      :class="COPY_CLASS"
      :data-testid="`${testId}__copy`"
      @copy="onCopy"
    />
  </span>
</template>
