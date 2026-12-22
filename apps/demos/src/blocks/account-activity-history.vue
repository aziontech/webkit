<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import type { DateRangeValue } from '@aziontech/ui/date-range-picker'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { type TableColumn } from '@aziontech/ui/table'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, onMounted, ref, watch } from 'vue'

  import { ACTIVITY_HISTORY_COPY, type ActivityHistoryCopy } from './account-activity-history.activity-history-copy'
  import { sampleEvents, sampleNow } from './account-activity-history.sample'
  import { useAccountActivityHistory } from './account-activity-history.use-account-activity-history'
  import ActivityControls from './account-activity-history-activity-controls.vue'
  import ActivityEmptyPeriod from './account-activity-history-activity-empty-period.vue'
  import ActivityTable from './account-activity-history-activity-table.vue'
  import ActivityTimeline from './account-activity-history-activity-timeline.vue'

  /** What kind of change an event records. */
  export type ActivityHistoryCategory = 'Sign-in' | 'Security' | 'Deploy' | 'Users' | 'Billing'

  /** One entry of the audit log. */
  export interface ActivityHistoryEvent {
    /** Stable key. */
    id: string
    /** A past-tense sentence naming the object. */
    event: string
    /** What kind of change it records. */
    category: ActivityHistoryCategory
    /** Email of the person who did it. */
    user: string
    /** The address it came from. */
    ip: string
    /** When it happened. */
    at: Date
  }

  /** How the events read: a sortable table, or a timeline grouped by day. */
  export type ActivityHistoryView = 'table' | 'timeline'
  /** The page's own copy; any key replaces the English default. */
  export type ActivityHistoryLabels = Partial<ActivityHistoryCopy>

  export interface ActivityHistoryProps {
    /** The events to list; the period, the filter, the sort and the pages run in the browser. Left out, the sample renders. */
    events?: ActivityHistoryEvent[]
    /** The moment relative periods and the relative times count from. Left out, the sample clock with the sample, the real clock with your events. */
    now?: Date
    /** A request is in flight: with no events it is the first load, with events a refresh. */
    loading?: boolean
    /** Why the events could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Try again. */
    error?: ResourceErrorInput
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** How the events read: `table` sorts and pages them, `timeline` groups them by day with Load more. */
    view?: ActivityHistoryView
    /** Copy that replaces the English defaults, key by key. */
    labels?: ActivityHistoryLabels
  }

  const props = withDefaults(defineProps<ActivityHistoryProps>(), {
    events: undefined,
    now: undefined,
    loading: false,
    error: '',
    defaultText: '',
    labels: () => ({}),
    view: 'table'
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const range = defineModel<DateRangeValue>('range', {
    default: () => ({ type: 'relative', amount: 30, unit: 'day', key: 'last-30-days' })
  })

  const copy = computed<ActivityHistoryCopy>(() => ({ ...ACTIVITY_HISTORY_COPY, ...props.labels }))

  const entries = computed<ActivityHistoryEvent[]>(
    () => props.events ?? (props.loading || props.error ? [] : sampleEvents)
  )
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle,
          description: copy.value.permissionDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle,
          description: copy.value.notFoundDescription
        }
  )
  const usesSample = computed(() => !props.events && !props.loading && !props.error)
  const readAt = ref(0)
  onMounted(() => {
    readAt.value = Date.now()
  })
  watch([() => props.events, range], () => {
    readAt.value = Date.now()
  })
  const clock = computed(() => props.now ?? (usesSample.value ? sampleNow : undefined))
  const referenceTime = computed(() => clock.value?.getTime() ?? readAt.value)

  const { relativeOptions, inRange, widenLabel, widenRange } = useAccountActivityHistory({
    range,
    entries,
    referenceTime,
    copy
  })

  const optionsOf = (key: 'category' | 'user') =>
    [...new Set(entries.value.map((entry) => entry[key]))].sort().map((value) => ({ value }))

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'event', label: copy.value.event },
    { key: 'category', label: copy.value.category, options: optionsOf('category') },
    { key: 'user', label: copy.value.user, options: optionsOf('user') },
    { key: 'ip', label: copy.value.ip }
  ])

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'event',
      header: copy.value.event,
      principal: true,
      hideable: false,
      grow: 2
    },
    { accessorKey: 'at', header: copy.value.date, sortable: true, minWidth: 150, narrow: false },
    {
      accessorKey: 'category',
      header: copy.value.category,
      sortable: true,
      minWidth: 120,
      narrow: false
    },
    { accessorKey: 'user', header: copy.value.user, sortable: true, minWidth: 224, narrow: false },
    { accessorKey: 'ip', header: copy.value.ip, minWidth: 176, narrow: false }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters
  } = useCollection({
    items: inRange,
    columns,
    filtering: { fields: ['event', 'category', 'user', 'ip'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    sorting: { defaultState: [{ id: 'at', desc: true }] },
    pagination: { pageSize: 25, pageSizeOptions: [25, 50, 100] },
    preferences: { storageKey: 'activity-history' }
  })

  const activityTableEl = ref<InstanceType<typeof ActivityTable> | null>(null)
  const empty = computed<boolean>(() => !props.loading && status.value === 'no-match')
  const activityTimelineEl = ref<InstanceType<typeof ActivityTimeline> | null>(null)
  const exportCsv = () =>
    props.view === 'timeline'
      ? activityTimelineEl.value?.exportCsv()
      : activityTableEl.value?.exportCsv()
</script>

<template>
  <ConfigProvider
    data-block="account/account-activity-history"
    :now="clock"
    :data-layout-fill="view === 'timeline' ? '' : undefined"
    class="flex h-full flex-1 flex-col"
  >
    <div
      :data-view="view"
      class="group/page layout-boundary flex flex-1 flex-col data-[view=timeline]:h-full data-[view=timeline]:max-h-dvh"
    >
      <div
        class="layout-column flex flex-1 flex-col group-data-[view=timeline]/page:min-h-0 group-data-[view=timeline]/page:flex-1"
      >
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template #actions>
            <Button
              :label="copy.documentation"
              :aria-label="copy.documentationAriaLabel"
              icon="az az-book"
              variant="outline"
              size="medium"
              href="https://example.com/docs/activity-history"
              target="_blank"
            />
          </template>
        </PageHeader>

        <section
          class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap) group-data-[view=timeline]/page:min-h-0 group-data-[view=timeline]/page:flex-1"
        >
          <ActivityControls
            v-model:range="range"
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            :relative-options="relativeOptions"
            :loading="loading"
            :export-disabled="!matchingItems.length"
            :labels="labels"
            :show-preferences="view === 'table'"
            @refresh="emit('refresh', $event)"
            @export="exportCsv"
          />

          <Alert
            v-if="error && errorKind === 'generic'"
            severity="danger"
          >
            {{ errorMessage }}
            <template #actions>
              <Button
                :label="copy.retry"
                variant="secondary"
                size="small"
                @click="emit('retry', $event)"
              />
            </template>
          </Alert>
          <Card
            key="blocked"
            v-else-if="error"
            :padded="false"
            data-testid="account-activity-history__blocked"
            :data-type="errorKind"
          >
            <EmptyState
              size="medium"
              :icon="errorState.icon"
              :title="errorState.title"
              :description="errorState.description"
            />
          </Card>

          <ActivityEmptyPeriod
            key="card-1"
            v-else-if="!loading && status === 'empty'"
            class="flex-1"
            :widen-label="widenLabel"
            :labels="labels"
            @widen="widenRange"
          />

          <ActivityTimeline
            key="card-3"
            v-else-if="view === 'timeline'"
            ref="activityTimelineEl"
            :events="matchingItems"
            :loading="loading"
            :labels="labels"
            @clear="clearFilters"
          />

          <ActivityTable
            key="card-2"
            v-else
            ref="activityTableEl"
            :data-empty="empty || undefined"
            class="data-[empty]:flex-1"
            :table-props="tableProps"
            :pagination-props="paginationProps"
            :loading="loading"
            :labels="labels"
            @clear="clearFilters"
          />
        </section>
      </div>
    </div>
  </ConfigProvider>
</template>
