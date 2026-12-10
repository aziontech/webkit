<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Tag, { type TagSeverity } from '../../../content/tag/tag.vue'
  import Skeleton from '../../../feedback/skeleton/skeleton.vue'

  defineOptions({
    name: 'TableCellStatus',
    inheritAttrs: false
  })

  export interface TableCellStatusProps {
    /** The status text. Empty renders a muted dash. */
    label?: string
    /** Semantic colour of the status; keep it from one shared helper per status set. */
    severity?: TagSeverity
    /** Azion icon class for a leading glyph. */
    icon?: string
    /** Draws a placeholder while the status is still being fetched. */
    loading?: boolean
  }

  withDefaults(defineProps<TableCellStatusProps>(), {
    label: '',
    severity: 'neutral',
    icon: undefined,
    loading: false
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ listState: en.listState })
  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'table-cell-status'
  )
</script>

<template>
  <span
    v-if="loading"
    data-slot="table-cell-status"
    v-bind="$attrs"
    :data-testid="testId"
    data-loading
    aria-busy="true"
    class="inline-flex max-w-full min-w-0 items-center"
  >
    <Skeleton
      variant="rectangle"
      width="var(--size-16)"
      height="var(--size-5)"
    />
    <span class="sr-only">{{ t('listState.loading') }}</span>
  </span>
  <Tag
    v-else-if="label"
    data-slot="table-cell-status"
    v-bind="$attrs"
    :data-testid="testId"
    :severity="severity"
    :icon="icon"
    size="medium"
    class="max-w-full min-w-0"
  >
    <span
      dir="auto"
      class="min-w-0 truncate"
      >{{ label }}</span
    >
  </Tag>
  <span
    v-else
    data-slot="table-cell-status"
    v-bind="$attrs"
    :data-testid="testId"
    class="text-body-sm text-(--text-muted)"
    >—</span
  >
</template>
