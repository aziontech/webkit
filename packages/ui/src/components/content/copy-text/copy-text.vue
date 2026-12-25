<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import CopyButton from '../../action/copy-button/copy-button.vue'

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
    /** Size token; sets the code typography and the size of the copy button (28 px or 32 px). */
    size?: CopyTextSize
    /** Wraps a long value onto more lines, breaking anywhere, instead of truncating it in the middle. */
    wrapLines?: boolean
  }

  const props = withDefaults(defineProps<CopyTextProps>(), {
    ariaLabel: '',
    size: 'medium',
    wrapLines: false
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

  const line = computed(() => props.value.replace(/\r\n?|\n/g, ' '))
  const splitAt = computed(
    () => line.value.length - Math.min(12, Math.floor(line.value.length / 3))
  )
  const head = computed(() => line.value.slice(0, splitAt.value))
  const tail = computed(() => line.value.slice(splitAt.value))

  function onCopy(event: MouseEvent, value: string) {
    emit('copy', event, value)
  }

  const ROOT_CLASS =
    'group/copy-text inline-flex w-fit max-w-full min-w-0 items-center gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) ps-(--spacing-xs) ' +
    'align-middle ' +
    'text-(--text-default) data-[wrap]:items-start ' +
    'data-[size=medium]:text-label-code-md data-[size=small]:text-label-code-sm'
</script>

<template>
  <span
    data-slot="copy-text"
    v-bind="$attrs"
    :data-testid="testId"
    :data-size="size"
    :data-wrap="wrapLines || null"
    :class="ROOT_CLASS"
  >
    <span
      v-if="wrapLines"
      dir="ltr"
      class="min-w-0 text-start whitespace-normal wrap-anywhere group-data-[size=medium]/copy-text:py-2.25 group-data-[size=small]/copy-text:py-1 group-data-[size=small]/copy-text:text-body-code-sm"
      :data-testid="`${testId}__value`"
      >{{ value }}</span
    >
    <span
      v-else
      dir="ltr"
      :title="value"
      class="flex min-w-0 whitespace-pre text-start"
      :data-testid="`${testId}__value`"
      ><span class="min-w-0 overflow-hidden text-ellipsis py-0.5">{{ head }}</span
      ><span
        v-if="tail"
        class="shrink-0 py-0.5"
        >{{ tail }}</span
      ></span
    >
    <CopyButton
      :value="value"
      :aria-label="copyLabel"
      :size="size"
      variant="ghost"
      class="shrink-0"
      :data-testid="`${testId}__copy`"
      @copy="onCopy"
    />
  </span>
</template>
