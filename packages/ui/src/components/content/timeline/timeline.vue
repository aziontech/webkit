<script setup lang="ts">
  import { computed, defineAsyncComponent, provide, useAttrs } from 'vue'

  import { useHasListener } from '../../../composables/use-has-listener'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Skeleton from '../../feedback/skeleton/skeleton.vue'
  import {
    type TimelineHeadingLevel,
    TimelineInjectionKey,
    type TimelineSize,
    type TimelineTimeFormat
  } from './injection-key'

  defineOptions({
    name: 'Timeline',
    inheritAttrs: false
  })

  export type { TimelineHeadingLevel, TimelineSize, TimelineTimeFormat }

  export interface TimelineProps {
    /** Density of every item: `small` for a side panel or drawer, `medium` for a page body. */
    size?: TimelineSize
    /** How every item's `time` reads, passed to `Timestamp` as its `format`. */
    timeFormat?: TimelineTimeFormat
    /** Renders `loadingCount` placeholder items in place of the slot while the history loads; sets `aria-busy`. */
    loading?: boolean
    /** How many placeholder items `loading` draws; match the usual first page so the loaded list does not grow. */
    loadingCount?: number
    /** What a screen reader hears while loading. Empty uses the locale catalog (`Loading activity`). */
    loadingLabel?: string
    /** Accessible name of the list. Empty uses the locale catalog (`Activity`). */
    ariaLabel?: string
    /** Title shown when the slot renders no item. Empty uses the locale catalog (`No activity yet`). */
    emptyTitle?: string
    /** Description under the empty title. Empty uses the locale catalog. */
    emptyDescription?: string
    /** Message of a load that failed. When set, a danger state with this message replaces the items, never the empty state. */
    error?: string
    /** Heading level of the empty and failed state titles: 2 under the page heading, 3 inside a section or card with its own h2. */
    headingLevel?: TimelineHeadingLevel
  }

  const props = withDefaults(defineProps<TimelineProps>(), {
    size: 'medium',
    timeFormat: 'local',
    loading: false,
    loadingCount: 3,
    loadingLabel: '',
    ariaLabel: '',
    emptyTitle: '',
    emptyDescription: '',
    error: '',
    headingLevel: 2
  })

  const emit = defineEmits<{
    /** The Try again action of the failed state was pressed. Listening to it shows the action. */
    retry: [event: MouseEvent]
  }>()

  defineSlots<{
    /** Timeline.Item children, or Timeline.Group children, in display order. Hidden while loading. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const hasListener = useHasListener()
  const EmptyState = defineAsyncComponent(
    () => import('../../feedback/empty-state/empty-state.vue')
  )
  const Button = defineAsyncComponent(() => import('../../action/button/button.vue'))
  const { t } = useTranslate({ timeline: en.timeline })

  provide(TimelineInjectionKey, {
    size: computed(() => props.size),
    timeFormat: computed(() => props.timeFormat)
  })

  const testId = computed(() => String(attrs['data-testid'] ?? 'timeline'))

  const placeholders = computed(() =>
    Array.from({ length: Math.max(1, Math.floor(props.loadingCount)) }, (_, index) => index + 1)
  )
</script>

<template>
  <ol
    v-bind="$attrs"
    :data-testid="testId"
    :data-size="size"
    :data-loading="loading || null"
    :data-error="(!loading && Boolean(error)) || null"
    :aria-busy="loading || undefined"
    :aria-label="ariaLabel || t('timeline.label')"
    data-slot="timeline"
    data-orientation="vertical"
    class="flex w-full min-w-0 flex-col data-[loading]:min-h-60"
  >
    <template v-if="loading">
      <li class="sr-only">{{ loadingLabel || t('timeline.loading') }}</li>
      <li
        v-for="placeholder in placeholders"
        :key="placeholder"
        :data-testid="`${testId}__loading`"
        aria-hidden="true"
        class="group/item flex min-w-0 gap-x-(--spacing-sm) [--timeline-item-gap:var(--spacing-md)] data-[size=small]:gap-x-(--spacing-xs) data-[size=small]:[--timeline-item-gap:var(--spacing-sm)]"
        :data-size="size"
      >
        <span class="flex shrink-0 flex-col items-center">
          <span
            class="flex size-6 shrink-0 items-center justify-center group-data-[size=small]/item:size-5"
          >
            <Skeleton
              variant="circle"
              width="0.625rem"
              height="0.625rem"
            />
          </span>
          <span
            :data-testid="`${testId}__loading-connector`"
            class="mt-(--spacing-2xs) w-px flex-1 bg-(--border-default) group-last/item:hidden"
          />
        </span>
        <span
          class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs) group-not-last/item:pb-(--timeline-item-gap)"
        >
          <span
            class="flex min-h-6 min-w-0 items-center gap-x-(--spacing-xs) group-data-[size=small]/item:min-h-5"
          >
            <Skeleton
              :width="placeholder % 2 ? '35%' : '28%'"
              height="0.875rem"
            />
            <Skeleton
              width="18%"
              height="0.75rem"
            />
          </span>
          <span
            class="flex h-lh items-center text-body-sm group-data-[size=small]/item:text-body-xs"
          >
            <Skeleton
              :width="placeholder % 2 ? '55%' : '45%'"
              height="0.75rem"
            />
          </span>
        </span>
      </li>
    </template>
    <li
      v-else-if="error"
      :data-testid="`${testId}__error`"
      data-slot="timeline-error"
      class="flex min-h-60 flex-col justify-center"
    >
      <EmptyState
        severity="danger"
        icon="az az-circle-alert"
        size="small"
        :heading-level="headingLevel"
        :title="t('timeline.errorTitle')"
        :description="error"
      >
        <template
          v-if="hasListener('retry')"
          #actions
        >
          <Button
            :label="t('timeline.retry')"
            variant="secondary"
            size="small"
            icon="az az-refresh"
            :data-testid="`${testId}__retry`"
            @click="emit('retry', $event)"
          />
        </template>
      </EmptyState>
    </li>
    <template v-else>
      <li
        :data-testid="`${testId}__empty`"
        data-slot="timeline-empty"
        class="hidden min-h-60 flex-col justify-center only:flex"
      >
        <EmptyState
          icon="az az-history"
          size="small"
          :heading-level="headingLevel"
          :title="emptyTitle || t('timeline.emptyTitle')"
          :description="emptyDescription || t('timeline.emptyDescription')"
        />
      </li>
      <slot />
    </template>
  </ol>
</template>
