<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Progress from '../../feedback/progress/progress.vue'
  import Spinner from '../../feedback/spinner/spinner.vue'

  export type ResponseLoadingVariant = 'inline' | 'bar'

  defineOptions({
    name: 'ResponseLoading',
    inheritAttrs: false
  })

  export interface ResponseLoadingProps {
    /** Visible loading text, `[Generating|Loading] <what>` with no end punctuation. Empty uses the locale catalog (`Generating a response`). */
    label?: string
    /** `inline` spins a spinner beside the text (text responses); `bar` draws a thin indeterminate bar under it, where a table, list or code block is about to appear. */
    variant?: ResponseLoadingVariant
    /** Milliseconds to wait before showing anything, so a fast response never flickers a loading state. */
    delay?: number
  }

  const props = withDefaults(defineProps<ResponseLoadingProps>(), {
    label: '',
    variant: 'inline',
    delay: 1000
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ responseLoading: en.responseLoading })
  const { announce, prepare, withdraw } = useAnnouncer()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'response-loading'
  )
  const text = computed<string>(() => props.label || t('responseLoading.generating'))

  const visible = ref<boolean>(props.delay <= 0)
  let timer: ReturnType<typeof setTimeout> | undefined

  function reveal(): void {
    visible.value = true
    announce(text.value)
  }

  function schedule(): void {
    if (timer) clearTimeout(timer)
    if (props.delay <= 0) {
      reveal()
      return
    }
    visible.value = false
    timer = setTimeout(reveal, props.delay)
  }

  onMounted(() => {
    prepare()
    schedule()
  })
  watch(() => props.delay, schedule)
  onBeforeUnmount(() => {
    if (timer) clearTimeout(timer)
    withdraw(text.value)
  })

  const TEXT_CLASS =
    'text-body-sm text-(--text-muted) ' +
    'motion-safe:bg-[linear-gradient(90deg,var(--text-muted)_0%,var(--text-muted)_35%,var(--text-default)_50%,var(--text-muted)_65%,var(--text-muted)_100%)] ' +
    'motion-safe:bg-[length:200%_100%] motion-safe:bg-clip-text motion-safe:text-transparent motion-safe:animate-shimmer motion-reduce:animate-none'
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="response-loading"
    :data-variant="variant"
    :data-pending="!visible || null"
    class="flex w-full min-w-0 flex-col gap-(--spacing-xs) data-[variant=inline]:flex-row data-[variant=inline]:items-center"
  >
    <template v-if="visible">
      <Spinner
        v-if="variant === 'inline'"
        :data-testid="`${testId}__spinner`"
        class="size-4 text-(--text-muted)"
      />
      <span
        :data-testid="`${testId}__text`"
        :class="TEXT_CLASS"
        >{{ text }}</span
      >
      <Progress
        v-if="variant === 'bar'"
        indeterminate
        variant="rounded"
        size="tiny"
        aria-hidden="true"
        :data-testid="`${testId}__bar`"
        class="max-w-(--container-3xs)"
      />
    </template>
  </div>
</template>
