<script setup lang="ts">
  import { LazyCodeBlock } from '../lib/lazy-code-block'
  import StreamingResponsePendingCode from './streaming-response-pending-code.vue'

  defineOptions({ name: 'StreamingResponseCode', inheritAttrs: false })

  export interface StreamingResponseCodeProps {
    /** The code of the fence. */
    code: string
    /** Language of the fence, named in the header. */
    language: string
    /** The fence is still open while tokens arrive: the code stays plain text. */
    pending?: boolean
    /** Test id of the response, the prefix of the open fence's own. */
    testId: string
  }

  withDefaults(defineProps<StreamingResponseCodeProps>(), { pending: false })
</script>

<template>
  <StreamingResponsePendingCode
    v-if="pending"
    v-bind="$attrs"
    :code="code"
    :language="language"
    :data-testid="`${testId}__pending-code`"
    data-doc-chrome
  />
  <LazyCodeBlock
    v-else
    v-bind="$attrs"
    :code="code"
    :language="language"
    :show-line-numbers="false"
    size="medium"
    show-label
    dir="ltr"
    data-doc-chrome
    class="[--code-block-max-height:none]"
  />
</template>
