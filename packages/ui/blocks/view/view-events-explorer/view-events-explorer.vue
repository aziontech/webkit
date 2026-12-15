<script setup lang="ts">
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import type { FilterMenuModel, FilterMenuValue } from '@aziontech/ui/filter-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Resizable from '@aziontech/ui/resizable'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { TraceSpan, TraceView } from '@aziontech/ui/trace'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref } from 'vue'

  import { useEventsExplorerColumns } from './composables/use-events-explorer-columns'
  import { useEventsExplorerDocument } from './composables/use-events-explorer-document'
  import { useEventsExplorerFilter } from './composables/use-events-explorer-filter'
  import { useEventsExplorerFormat } from './composables/use-events-explorer-format'
  import {
    defaultFieldsWidth,
    useEventsExplorerLayout
  } from './composables/use-events-explorer-layout'
  import { useEventsExplorerLog } from './composables/use-events-explorer-log'
  import { useEventsExplorerSelection } from './composables/use-events-explorer-selection'
  import { useEventsExplorerVolume } from './composables/use-events-explorer-volume'
  import { useFieldsFold } from './composables/use-fields-fold'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './lib/events-explorer-copy'
  import EventDocument from './parts/event-document.vue'
  import EventsError from './parts/events-error.vue'
  import EventsTable from './parts/events-table.vue'
  import EventsToolbar from './parts/events-toolbar.vue'
  import FieldsPanel from './parts/fields-panel.vue'
  import LogSummary from './parts/log-summary.vue'

  /** Severity of an event; it colors the level tag and stacks the volume chart. */
  export type EventsExplorerEventLevel = 'Error' | 'Warning' | 'Info' | 'Debug'

  /** One event of the log. */
  export interface EventsExplorerEvent {
    /** Stable key of the event. */
    id: string
    /** When the event happened; the Time column, the period filter and the chart read it. */
    at: Date
    /** Source key: http, security, services or access (any other key shows as written). */
    source: string
    /** Severity of the event. */
    level: EventsExplorerEventLevel
    /** One-line description, the Event column and the heading of the document. */
    message: string
    /** Spans of the request the event records; when set, the document shows its trace. */
    spans?: TraceSpan[]
    /** Every other value, keyed by the id of a field in fields. */
    [field: string]: unknown
  }

  /** How a field value is written: a locale number, or a number of milliseconds. */
  export type EventsExplorerFieldFormat = 'number' | 'milliseconds'

  /** One field of the events: a table column, a row of the fields panel and a key of the document. */
  export interface EventsExplorerField {
    /** Key of the value on each event; time and sourceLabel are derived from at and source. */
    id: string
    /** Column header and fields panel label. */
    label: string
    /** Always shown and locked in the fields panel. */
    core?: boolean
    /** The principal column of the table. */
    principal?: boolean
    /** Id of the category that groups the field in the fields panel while it is hidden. */
    category?: string
    /** Share of the spare width the column takes. */
    grow?: TableColumn['grow']
    /** Narrowest width of the column, in pixels. */
    minWidth?: number
    /** Alignment of the column; end for numbers. */
    align?: TableColumn['align']
    /** Writes the value in the code font. */
    mono?: boolean
    /** How the value is written. */
    format?: EventsExplorerFieldFormat
  }

  /** A group of hidden fields in the fields panel. */
  export interface EventsExplorerFieldCategory {
    /** Key the fields name in their category. */
    id: string
    /** Heading of the group. */
    label: string
  }

  /** One bar of the volume chart. */
  export interface EventsExplorerBucket {
    /** Start of the bar. */
    at: Date
    /** End of the bar. */
    end: Date
    /** Events in the bar. */
    total: number
    /** Events in the bar per level. */
    levels: Record<string, number>
  }

  /** The numbers above the chart. */
  export interface EventsExplorerSummary {
    /** Events that match. */
    total: number
    /** Of them, events at the Error level. */
    errors: number
    /** Mean request time in milliseconds, or null when no event has one. */
    avgRequestTimeMs: number | null
  }

  /** How the log reaches older events: numbered pages, or one growing list that loads more at its end. */
  export type EventsExplorerPaging = 'pages' | 'more'

  /** Applied values per filter field; period holds the time range. */
  export type EventsExplorerFilters = FilterMenuModel

  /** One field of the open event, as the document lists it. */
  export interface EventsExplorerDocumentField {
    /** Id of the field. */
    id: string
    /** Label of the field. */
    label: string
    /** The value as written in the document. */
    value: string
    /** The value as the event holds it, the one a filter applies. */
    raw: FilterMenuValue
    /** The log can be filtered by this field. */
    filterable: boolean
  }

  /** Copy that replaces the English defaults, key by key. */
  export type EventsExplorerLabels = Partial<EventsExplorerCopy>

  export interface EventsExplorerProps {
    /** The events. Left out, the sample loads and renders. Filtered, searched and paged in the browser unless total is set. */
    events?: EventsExplorerEvent[]
    /** The fields of the events, in order; the columns, the fields panel and the document follow them. Left out, the sample fields load. */
    fields?: EventsExplorerField[]
    /** The categories of the fields panel, in order. Left out, derived from the fields. */
    categories?: EventsExplorerFieldCategory[]
    /** The volume chart bars. Left out, counted from the events in the period. */
    buckets?: EventsExplorerBucket[]
    /** The numbers above the chart. Left out, counted from the events that match. */
    summary?: EventsExplorerSummary
    /** Every event that matches on the server: events is then one page the server already filtered, and the pages follow page and pageSize. */
    total?: number
    /** The moment relative periods end at. Left out, the real time, or the sample clock with the sample events. */
    now?: Date
    /** How the log reaches older events: `pages` shows the pagination footer (page and pageSize), `more` one growing list that emits load-more at its end (moreRows and loadingMore). Never both. */
    paging?: EventsExplorerPaging
    /** With paging more: more events exist after the last one; the table offers to load more. */
    moreRows?: boolean
    /** With paging more: the next events are loading. */
    loadingMore?: boolean
    /** A request is in flight: skeletons hold the numbers and the chart, and the table shows its loading rows. */
    loading?: boolean
    /** Why the events could not load, a message or a typed API error: 401/403 shows a permission state, 404 a not-found state, anything else a danger alert with Retry in place of the log. */
    error?: ResourceErrorInput
    /** IANA time zone the times, the chart and the period are written in. */
    timeZone?: string
    /** An extra test every event must pass besides the filters, such as a typed query. */
    match?: (event: EventsExplorerEvent) => boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: EventsExplorerLabels
  }

  const props = withDefaults(defineProps<EventsExplorerProps>(), {
    events: undefined,
    fields: undefined,
    categories: undefined,
    buckets: undefined,
    summary: undefined,
    total: undefined,
    now: undefined,
    paging: 'pages',
    moreRows: false,
    loadingMore: false,
    loading: false,
    error: undefined,
    timeZone: 'UTC',
    match: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    select: [event: MouseEvent | KeyboardEvent, record: EventsExplorerEvent]
    'load-more': [event: Event]
  }>()

  const filters = defineModel<EventsExplorerFilters>('filters', {
    default: () => ({ period: ['24h'] })
  })
  const search = defineModel<string>('search', { default: '' })
  const page = defineModel<number>('page', { default: 1 })
  const pageSize = defineModel<number>('pageSize', { default: 25 })
  const selectedKey = defineModel<string>('selectedKey', { default: '' })
  const exclusions = defineModel<EventsExplorerFilters>('exclusions', {
    default: () => ({})
  })

  defineSlots<{
    /** Replaces the controls row and the filter chips; exportCsv downloads the log shown. */
    toolbar?(props: { exportCsv: () => void; exportDisabled: boolean }): unknown
    /** Replaces the fields of the open event in its document. */
    'document-fields'?(props: {
      event: EventsExplorerEvent
      fields: EventsExplorerDocumentField[]
    }): unknown
  }>()

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))
  const readCopy = () => copy.value

  const format = useEventsExplorerFormat(() => props.timeZone, readCopy)
  const log = useEventsExplorerLog(props, { filters, exclusions, search, page }, format, readCopy)
  const { matchedEvents, eventFields, eventFieldCategories } = log
  const {
    query: filterQuery,
    properties: filterProperties,
    filtered: filterActive,
    clear: clearFilters
  } = useEventsExplorerFilter(
    { filters, exclusions, search },
    eventFields,
    log.sourceEvents,
    format,
    readCopy
  )
  const customPeriodLabel = computed(() => {
    const [period] = filters.value.period ?? []
    return period && typeof period === 'object' ? format.formatPeriod(period) : ''
  })
  const volume = useEventsExplorerVolume(props, filters, log, format, readCopy)
  const busy = computed(() => props.loading || log.samplePending.value)

  const fieldsOpen = ref(true)
  const fieldsWidth = ref(defaultFieldsWidth)
  const documentWidth = ref(400)
  const explorerEl = ref<HTMLElement | null>(null)
  const { showFieldsPanel, isWide } = useEventsExplorerLayout({
    fieldsOpen,
    fieldsWidth,
    documentWidth,
    explorerEl
  })
  const compactLog = computed(() => !isWide.value)

  const { shownColumns, toggleColumn, columns, genericColumns } = useEventsExplorerColumns(
    log,
    compactLog
  )

  const selection = useEventsExplorerSelection(selectedKey, matchedEvents, isWide, (event, row) =>
    emit('select', event, log.sourceEvents.value.find((record) => record.id === row.id) ?? row)
  )
  const { documentEvent, documentDrawerOpen, documentPaneExpanded, closeDocument } = selection

  useFieldsFold(documentPaneExpanded, explorerEl, fieldsOpen)
  const { documentFields, documentRows, documentTabs } = useEventsExplorerDocument(
    log,
    selection.selectedEvent,
    documentEvent,
    format,
    readCopy
  )
  const traceView = ref<TraceView>('waterfall')

  const tableEl = ref<InstanceType<typeof EventsTable> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv()

  const noTraffic = computed(() => !log.serverMode.value && !log.sourceEvents.value.length)
</script>

<template>
  <div
    data-block="view/view-events-explorer"
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <header
      class="flex shrink-0 flex-col gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-lg) py-(--spacing-sm)"
    >
      <slot
        name="toolbar"
        :export-csv="exportCsv"
        :export-disabled="!tableEl"
      >
        <EventsToolbar
          v-model:filters="filters"
          v-model:query="filterQuery"
          :properties="filterProperties"
          :custom-period-label="customPeriodLabel"
          :time-zone="timeZone"
          :loading="busy"
          :export-disabled="!tableEl"
          :disabled="!!error"
          :labels="labels"
          @refresh="(event: MouseEvent) => emit('refresh', event)"
          @export="exportCsv"
        />
      </slot>
    </header>

    <section
      ref="explorerEl"
      class="relative flex min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      <Resizable
        orientation="horizontal"
        :aria-label="copy.explorerAriaLabel"
        class="min-h-0 min-w-0 flex-1"
      >
        <Resizable.Pane
          v-if="showFieldsPanel"
          v-model:basis="fieldsWidth"
          v-model:open="fieldsOpen"
          collapsible
          :min="200"
          :max="480"
          :aria-label="copy.fieldsAriaLabel"
        >
          <FieldsPanel
            v-model:filters="filters"
            v-model:open="fieldsOpen"
            :fields="eventFields"
            :categories="eventFieldCategories"
            :events="matchedEvents"
            :shown-columns="shownColumns"
            :count-state="busy ? 'loading' : error ? 'unknown' : 'ready'"
            :labels="labels"
            @toggle-column="toggleColumn"
          />
        </Resizable.Pane>
        <Resizable.Handle
          v-if="showFieldsPanel && fieldsOpen"
          key="fields-handle"
          :aria-label="copy.resizeFieldsAriaLabel"
        />
        <Resizable.Pane :aria-label="copy.eventsPaneAriaLabel">
          <div class="flex h-full min-h-0 min-w-0 flex-1">
            <div
              v-if="error"
              class="flex min-w-0 flex-1 flex-col overflow-hidden p-(--spacing-md)"
            >
              <Tooltip
                v-if="showFieldsPanel && !fieldsOpen"
                :content="copy.showFieldsAriaLabel"
                class="mb-(--spacing-sm) self-start"
              >
                <IconButton
                  icon="az az-panel-left-open"
                  variant="ghost"
                  size="small"
                  :aria-label="copy.showFieldsAriaLabel"
                  @click="fieldsOpen = true"
                />
              </Tooltip>
              <EventsError
                :error="error"
                :labels="labels"
                @retry="(event: MouseEvent) => emit('retry', event)"
              />
            </div>
            <div
              v-else
              class="flex min-w-0 flex-1 flex-col overflow-hidden"
            >
              <LogSummary
                :loading="busy"
                :summary="volume.summary.value"
                :error-share-label="volume.errorShareLabel.value"
                :series="volume.volumeSeries.value"
                :periods="volume.volumeLabels.value"
                :labels="labels"
                :format-label="format.formatEventClock"
                :chart-label="volume.chartLabel.value"
                @select-range="volume.selectVolume"
              >
                <template
                  v-if="showFieldsPanel"
                  #leading
                >
                  <Tooltip
                    :content="fieldsOpen ? copy.hideFieldsAriaLabel : copy.showFieldsAriaLabel"
                  >
                    <IconButton
                      :icon="fieldsOpen ? 'az az-panel-left-close' : 'az az-panel-left-open'"
                      variant="ghost"
                      size="small"
                      :aria-label="fieldsOpen ? copy.hideFieldsAriaLabel : copy.showFieldsAriaLabel"
                      :aria-pressed="fieldsOpen"
                      @click="fieldsOpen = !fieldsOpen"
                    />
                  </Tooltip>
                </template>
              </LogSummary>

              <EventsTable
                ref="tableEl"
                v-model:page="page"
                v-model:page-size="pageSize"
                :events="matchedEvents"
                :columns="columns"
                :generic-columns="genericColumns"
                :status-field="log.eventField('status')"
                :selected-key="selectedKey"
                :compact="compactLog"
                :total="total"
                :paging="paging"
                :more-rows="moreRows"
                :loading-more="loadingMore"
                :loading="busy"
                :no-traffic="noTraffic"
                :filtered="filterActive"
                :format-clock="format.formatEventClockSeconds"
                :labels="labels"
                @open="selection.openDocument"
                @load-more="(event: Event) => emit('load-more', event)"
                @clear-filters="clearFilters"
              />
            </div>
          </div>
        </Resizable.Pane>
        <Resizable.Handle
          v-if="documentPaneExpanded"
          key="document-handle"
          :aria-label="copy.resizeDocumentAriaLabel"
        />
        <Resizable.Pane
          v-model:basis="documentWidth"
          v-model:open="documentPaneExpanded"
          collapsible
          :min="320"
          :max="512"
          :aria-label="copy.documentPaneAriaLabel"
        >
          <aside
            :inert="!documentPaneExpanded"
            aria-labelledby="event-document-title"
            class="flex h-full min-h-0 min-w-0 flex-col border-s border-(--border-default) bg-(--bg-surface)"
          >
            <div
              class="flex items-center justify-between gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
            >
              <h2
                id="event-document-title"
                class="min-w-0 truncate text-title-sm text-(--text-default)"
              >
                {{ copy.documentTitle }}
              </h2>
              <Tooltip :content="copy.close">
                <IconButton
                  icon="az az-x"
                  variant="ghost"
                  size="small"
                  :aria-label="copy.closeDocumentAriaLabel"
                  @click="closeDocument"
                />
              </Tooltip>
            </div>
            <div class="min-h-0 flex-1 overflow-y-auto">
              <div
                v-if="documentEvent"
                class="min-w-0"
              >
                <EventDocument
                  v-model:trace-view="traceView"
                  :event="documentEvent"
                  :fields="documentFields"
                  :rows="documentRows"
                  :tabs="documentTabs"
                  :labels="labels"
                >
                  <template
                    v-if="$slots['document-fields']"
                    #document-fields="fieldsSlot"
                  >
                    <slot
                      name="document-fields"
                      v-bind="fieldsSlot"
                    />
                  </template>
                </EventDocument>
              </div>
            </div>
          </aside>
        </Resizable.Pane>
      </Resizable>
    </section>

    <Drawer
      v-model:open="documentDrawerOpen"
      size="large"
      side="end"
    >
      <DrawerContent>
        <PanelHeader class="w-full">
          <DrawerTitle>{{ copy.documentTitle }}</DrawerTitle>
        </PanelHeader>
        <div
          class="min-h-0 flex-1 overflow-auto outline-none"
          tabindex="-1"
          data-autofocus
        >
          <EventDocument
            v-if="documentEvent"
            v-model:trace-view="traceView"
            :event="documentEvent"
            :fields="documentFields"
            :rows="documentRows"
            :tabs="documentTabs"
            :labels="labels"
          >
            <template
              v-if="$slots['document-fields']"
              #document-fields="fieldsSlot"
            >
              <slot
                name="document-fields"
                v-bind="fieldsSlot"
              />
            </template>
          </EventDocument>
        </div>
      </DrawerContent>
    </Drawer>
  </div>
</template>
