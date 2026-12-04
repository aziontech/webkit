<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { languageName } from '../../../code/code-block/lib/language-name'

  defineOptions({ name: 'StreamingResponsePendingCode', inheritAttrs: false })

  export interface StreamingResponsePendingCodeProps {
    /** The code of the fence so far. */
    code?: string
    /** Language of the fence, named in the header. */
    language?: string
  }

  withDefaults(defineProps<StreamingResponsePendingCodeProps>(), {
    code: '',
    language: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ codeBlock: en.codeBlock })
  const testId = computed<string | undefined>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : undefined
  })

  const CODE_CLASS =
    'm-0 overflow-x-auto px-(--spacing-lg) pb-(--spacing-sm) text-label-code-md text-(--text-default) ' +
    'focus-visible:outline-none focus-visible:inset-ring-1 focus-visible:inset-ring-(--ring-color)'
</script>

<template>
  <div
    dir="ltr"
    :data-testid="testId"
    class="flex flex-col overflow-clip rounded-(--shape-card) bg-(--bg-surface-raised)"
  >
    <div
      class="flex h-10 shrink-0 items-center gap-(--spacing-xs) ps-(--spacing-lg) pe-(--spacing-sm) text-(--text-muted)"
    >
      <span class="text-label-code-sm flex size-4 shrink-0 items-center justify-center">
        <i
          class="az az-code"
          aria-hidden="true"
        />
      </span>
      <span class="text-label-code-sm min-w-0 flex-1 truncate">{{
        languageName(language, t('codeBlock.plainText'))
      }}</span>
    </div>
    <pre
      tabindex="0"
      :class="CODE_CLASS"
      >{{ code }}</pre>
  </div>
</template>
