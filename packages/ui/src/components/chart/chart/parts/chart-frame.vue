<script setup lang="ts">
  import { computed, watch } from 'vue'

  import { useAnnouncer } from '../../../../composables/use-announcer/use-announcer'
  import { useHasListener } from '../../../../composables/use-has-listener'
  import ChartPlaceholder, { type ChartPlaceholderShape } from './chart-placeholder.vue'

  defineOptions({ name: 'ChartFrame' })

  interface Props {
    /** Shows the loading slot and marks the figure busy. */
    loading: boolean
    /** Holds the previous render at reduced opacity while new data loads. */
    refetching: boolean
    /** Error message; when set, the failed placeholder replaces the plot. */
    error: string
    /** Title of the failed placeholder. */
    errorTitle: string
    /** Shape of the gray placeholder drawn behind the empty and failed labels. */
    shape: ChartPlaceholderShape
    /** There is a value to draw; when false the empty state replaces the plot. */
    drawable: boolean
    /** Shows the table slot in place of the plot. */
    tableView: boolean
    /** Title of the empty state. */
    emptyTitle: string
    /** Supporting line under the empty title. */
    emptyDescription: string
    /** Classes of the box that holds the error or the empty state. */
    stateClass: string
    /** Inline style of the state box, such as the aspect ratio of the loaded content. */
    stateStyle?: Record<string, string>
    /** Size of the chart, mirrored on the state box for its size variants. */
    stateSize?: string
    /** Id of the screen-reader summary. */
    summaryId: string
    /** Screen-reader summary of the data. */
    summary: string
    /** Id of the live region; empty leaves it without one. */
    /** Text the live region announces. */
    announcement: string
    /** Test id of the chart, the prefix of the inner ids. */
    testId: string
  }

  const props = withDefaults(defineProps<Props>(), {
    stateSize: '',
    stateStyle: () => ({})
  })

  const emit = defineEmits<{
    /** The Try again button of the failed placeholder was pressed. */
    retry: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The plot, shown when there is data and no other state. */
    default(): unknown
    /** Placeholder while loading. */
    loading(): unknown
    /** The visible data table. */
    table(): unknown
    /** The screen-reader copy of the data next to the plot. */
    twin(): unknown
    /** Replaces the label card of the failed placeholder. */
    error(): unknown
    /** Replaces the label card of the empty placeholder. */
    empty(): unknown
    /** Actions on the label card of the empty placeholder. */
    'empty-actions'(): unknown
  }>()

  const rootListens = useHasListener({ parent: true })
  const { announce } = useAnnouncer()
  const hasError = computed(() => !props.loading && props.error.length > 0)
  const isEmpty = computed(() => !props.loading && !hasError.value && !props.drawable)
  const showPlot = computed(
    () => !props.loading && !hasError.value && !isEmpty.value && !props.tableView
  )

  watch(
    () => props.announcement,
    (text) => announce(text)
  )
</script>

<template>
  <figure
    data-plain-ground
    :data-loading="loading || null"
    :data-error="hasError || null"
    :data-empty="isEmpty || null"
    :data-refetching="refetching || null"
    :data-table-view="tableView || null"
    :aria-busy="loading || refetching || undefined"
    class="m-0 min-w-0"
  >
    <slot
      v-if="loading"
      name="loading"
    />
    <div
      v-else-if="hasError || isEmpty"
      :data-error="hasError || null"
      :data-size="stateSize || null"
      :class="stateClass"
      :style="stateStyle"
      class="flex items-stretch"
    >
      <ChartPlaceholder
        v-if="hasError"
        key="chart-placeholder-1"
        type="error"
        :shape="shape"
        :title="errorTitle"
        :description="error"
        :retryable="rootListens('retry')"
        :test-id="testId"
        @retry="emit('retry', $event)"
      >
        <template
          v-if="$slots['error']"
          #default
        >
          <slot name="error" />
        </template>
      </ChartPlaceholder>
      <ChartPlaceholder
        v-else
        key="chart-placeholder-2"
        type="empty"
        :shape="shape"
        :title="emptyTitle"
        :description="emptyDescription"
        :test-id="testId"
      >
        <template
          v-if="$slots['empty']"
          #default
        >
          <slot name="empty" />
        </template>
        <template
          v-if="$slots['empty-actions']"
          #actions
        >
          <slot name="empty-actions" />
        </template>
      </ChartPlaceholder>
    </div>
    <slot
      v-else-if="tableView"
      name="table"
    />
    <slot v-else />

    <p
      :id="summaryId"
      class="sr-only"
    >
      {{ summary }}
    </p>
    <div
      v-if="showPlot"
      class="sr-only"
    >
      <slot name="twin" />
    </div>
  </figure>
</template>
