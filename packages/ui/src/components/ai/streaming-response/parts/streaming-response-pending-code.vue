<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { languageIcon } from '../../../code/code-block/lib/file-icon'
  import { languageName } from '../../../code/code-block/lib/language-name'

  defineOptions({ name: 'StreamingResponsePendingCode', inheritAttrs: false })

  export interface StreamingResponsePendingCodeProps {
    /** The code of the fence so far. */
    code?: string
    /** Language of the fence, named in the header. */
    language?: string
  }

  const props = withDefaults(defineProps<StreamingResponsePendingCodeProps>(), {
    code: '',
    language: ''
  })

  const attrs = useAttrs()
  const icon = computed<string>(() => languageIcon(props.language) ?? 'az az-code')
  const { t } = useTranslate({ codeBlock: en.codeBlock })
  const testId = computed<string | undefined>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : undefined
  })

  const lines = computed<string[]>(() => props.code.split('\n'))

  const CODE_CLASS =
    'm-0 overflow-x-auto overscroll-x-none py-(--spacing-sm) text-label-code-md text-(--text-default) ' +
    'outline-none focus-ring-inset'
</script>

<template>
  <div
    v-bind="$attrs"
    dir="ltr"
    :data-testid="testId"
    data-slot="streaming-response-pending-code"
    class="@container flex flex-col overflow-clip rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
  >
    <div
      class="flex h-(--height-bar-sm) shrink-0 items-center gap-(--spacing-xs) border-b border-(--border-default) ps-(--spacing-lg) pe-(--spacing-sm) text-(--text-muted)"
    >
      <span class="text-label-code-sm flex size-4 shrink-0 items-center justify-center">
        <i
          :class="icon"
          aria-hidden="true"
        />
      </span>
      <span class="text-body-code-sm min-w-0 flex-1 truncate">{{
        languageName(language, t('codeBlock.plainText'))
      }}</span>
    </div>
    <pre
      tabindex="0"
      :class="CODE_CLASS"
    ><span
      v-for="(line, index) in lines"
      :key="index"
      data-line-code
      class="block px-(--spacing-sm) py-(--spacing-2xs) @sm:px-(--spacing-lg)"
    >{{ line || ' ' }}</span></pre>
  </div>
</template>
