<script setup lang="ts">
  import { computed } from 'vue'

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
    /** Shows the built-in Try again button on the failed placeholder. */
    retryable?: boolean
    /** There are values, but too few to draw; the not-enough-data placeholder replaces the plot. */
    sparse?: boolean
    /** Title of the not-enough-data placeholder. */
    sparseTitle?: string
    /** Shape of the gray placeholder drawn behind the empty, sparse and failed labels. */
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
    /** Size of the chart, mirrored on the state box for its size variants. */
    stateSize?: string
    /** Id of the screen-reader summary. */
    summaryId: string
    /** Screen-reader summary of the data. */
    summary: string
    /** Id of the live region; empty leaves it without one. */
    liveId?: string
    /** Text the live region announces. */
    announcement: string
    /** Test id of the chart, the prefix of the inner ids. */
    testId: string
  }

  const props = withDefaults(defineProps<Props>(), {
    stateSize: '',
    liveId: '',
    retryable: false,
    sparse: false,
    sparseTitle: ''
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
    /** Replaces the default failed placeholder. */
    error(): unknown
    /** Replaces the default empty placeholder. */
    empty(): unknown
    /** Actions under the default empty placeholder. */
    'empty-actions'(): unknown
  }>()

  const hasError = computed(() => !props.loading && props.error.length > 0)
  const isEmpty = computed(() => !props.loading && !hasError.value && !props.drawable)
  const isSparse = computed(
    () => !props.loading && !hasError.value && !isEmpty.value && props.sparse
  )
  const showPlot = computed(
    () => !props.loading && !hasError.value && !isEmpty.value && !isSparse.value && !props.tableView
  )
</script>

<template>
  <figure
    data-plain-ground
    :data-loading="loading || null"
    :data-error="hasError || null"
    :data-empty="isEmpty || null"
    :data-sparse="isSparse || null"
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
      v-else-if="hasError || isEmpty || isSparse"
      :data-error="hasError || null"
      :data-size="stateSize || null"
      :class="stateClass"
      class="flex items-stretch"
    >
      <slot
        v-if="hasError"
        name="error"
      >
        <ChartPlaceholder
          kind="error"
          :shape="shape"
          :title="errorTitle"
          :description="error"
          :retryable="retryable"
          :test-id="testId"
          @retry="emit('retry', $event)"
        />
      </slot>
      <ChartPlaceholder
        v-else-if="isSparse"
        kind="not-enough-data"
        :shape="shape"
        :title="sparseTitle"
        :test-id="testId"
      />
      <slot
        v-else
        name="empty"
      >
        <ChartPlaceholder
          kind="empty"
          :shape="shape"
          :title="emptyTitle"
          :description="emptyDescription"
          :test-id="testId"
        >
          <template
            v-if="$slots['empty-actions']"
            #actions
          >
            <slot name="empty-actions" />
          </template>
        </ChartPlaceholder>
      </slot>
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
    <p
      :id="liveId || undefined"
      aria-live="polite"
      class="sr-only"
      :data-testid="`${testId}__live`"
    >
      {{ announcement }}
    </p>
    <div
      v-if="showPlot"
      class="sr-only"
    >
      <slot name="twin" />
    </div>
  </figure>
</template>
