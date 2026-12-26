<script setup lang="ts">
  import { computed, provide, useAttrs } from 'vue'

  import {
    type KeyValueListColumns,
    KeyValueListInjectionKey,
    type KeyValueListVariant
  } from './injection-key'

  defineOptions({
    name: 'KeyValueList',
    inheritAttrs: false
  })

  export type { KeyValueListColumns, KeyValueListVariant }

  export interface KeyValueListProps {
    /** How each pair is laid out: `stacked` puts the label over the value, `split` puts the label at the start and the value at the end of one row. */
    variant?: KeyValueListVariant
    /** Most columns the list shows: two from 288 px, three from 816 px, four from 1,096 px, one below. */
    columns?: KeyValueListColumns
    /** Replaces every value with a skeleton while the data loads; labels stay visible. */
    loading?: boolean
    /** Accessible name of the list when no visible heading names it. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<KeyValueListProps>(), {
    variant: 'stacked',
    columns: 2,
    loading: false,
    ariaLabel: ''
  })

  defineSlots<{
    /** KeyValueList.Item children, or KeyValueList.Group children, one shape per instance. */
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'key-value-list'
  )

  provide(KeyValueListInjectionKey, {
    testId,
    loading: computed(() => props.loading),
    variant: computed(() => props.variant),
    columns: computed(() => props.columns)
  })

  const ROOT_CLASS =
    '@container/facts flex w-full flex-wrap gap-x-(--spacing-lg) gap-y-(--spacing-md) data-[variant=split]:gap-y-(--spacing-sm)'
</script>

<template>
  <dl
    data-slot="key-value-list"
    v-bind="$attrs"
    :data-testid="testId"
    :data-variant="variant"
    :data-columns="columns"
    :data-loading="loading || null"
    :aria-busy="loading ? 'true' : undefined"
    :aria-label="ariaLabel || undefined"
    :class="ROOT_CLASS"
  >
    <slot />
  </dl>
</template>
