<script setup lang="ts">
  import { computed } from 'vue'

  import IconButton from '../../components/action/icon-button/icon-button.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { formatSampleDate } from '../../components/content/console-mockup/lib/sample-time'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import EventsSearchBar from '../../components/content/console-mockup/parts/events-search-bar.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import { useTranslate } from '../../composables/use-translate'
  import type { MessageKey } from '../../i18n/types'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'RealTimeEventsLogFragment' })

  const { t, locale } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; an event row is opened and the log downloaded as CSV while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  type EventLevel = 'error' | 'warning' | 'info' | 'debug'

  const LEVEL_SEVERITY: Record<EventLevel, 'danger' | 'warning' | 'info' | 'neutral'> = {
    error: 'danger',
    warning: 'warning',
    info: 'info',
    debug: 'neutral'
  }

  type SampleEvent = { at: number; level: EventLevel; source: MessageKey } & (
    | { message: MessageKey }
    | { text: string }
  )

  const SAMPLE_EVENTS: SampleEvent[] = [
    {
      at: Date.UTC(2026, 9, 16, 14, 21, 7),
      level: 'error',
      source: 'consoleMockup.waf',
      message: 'consoleMockup.blockedSqlInjection'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 20, 52),
      level: 'warning',
      source: 'consoleMockup.httpRequests',
      message: 'consoleMockup.originResponded502'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 20, 41),
      level: 'info',
      source: 'consoleMockup.functions',
      text: 'auth-handler completed in 12ms'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 20, 33),
      level: 'warning',
      source: 'consoleMockup.firewall',
      message: 'consoleMockup.rateLimitReached'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 20, 19),
      level: 'error',
      source: 'consoleMockup.waf',
      message: 'consoleMockup.blockedXss'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 20, 6),
      level: 'debug',
      source: 'consoleMockup.functions',
      text: 'geo-router resolved region sa-east-1'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 19, 58),
      level: 'info',
      source: 'consoleMockup.httpRequests',
      message: 'consoleMockup.deliveredFromCache'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 19, 44),
      level: 'error',
      source: 'consoleMockup.firewall',
      message: 'consoleMockup.networkListDenied'
    }
  ]

  const EVENTS = computed(() =>
    SAMPLE_EVENTS.map((event) => ({
      time: formatSampleDate(locale.value, event.at, 'clock'),
      level: t(`consoleMockup.${event.level}`),
      severity: LEVEL_SEVERITY[event.level],
      source: t(event.source),
      message: 'text' in event ? event.text : t(event.message)
    }))
  )

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    selected: boolean
    exporting: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'row-0', x: 8, y: 4.3 }
  const ROW: MockupCursorTarget = { key: 'row-0', x: 0.45, y: 0.55 }
  const DOWNLOAD: MockupCursorTarget = { key: 'download', x: 0.55, y: 0.6 }

  const REST = { cursor: IDLE, press: false, selected: false, exporting: false }
  const OPENED = { ...REST, selected: true }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: ROW, forward: 160, back: 420 },
    { ...REST, cursor: ROW, press: true, forward: 460, back: 120 },
    { ...OPENED, cursor: ROW, press: true, forward: 120, back: 220 },
    { ...OPENED, cursor: ROW, forward: 160, back: 300 },
    { ...OPENED, cursor: DOWNLOAD, forward: 520, back: 420 },
    { ...OPENED, cursor: DOWNLOAD, press: true, forward: 480, back: 120 },
    { ...OPENED, cursor: DOWNLOAD, press: true, exporting: true, forward: 120, back: 220 },
    { ...OPENED, cursor: DOWNLOAD, exporting: true, forward: 200, back: 160 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const COLUMNS = computed(() => [
    { id: 'expand', width: 40, resizable: false },
    { accessorKey: 'time', header: t('consoleMockup.time'), minWidth: 136, resizable: false },
    { accessorKey: 'level', header: t('consoleMockup.level'), resizable: false },
    { accessorKey: 'source', header: t('consoleMockup.source'), resizable: false },
    { accessorKey: 'message', header: t('consoleMockup.event'), principal: true, resizable: false }
  ])

  const selectedKeys = computed(() => (frame.value.selected ? [EVENTS.value[0].time] : []))

  const BUTTON_RING_CLASS =
    'inline-flex shrink-0 rounded-(--shape-button) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-pressed:ring-2 data-pressed:ring-offset-2 ' +
    'motion-reduce:transition-none'

  const EXPAND_CHEVRON_CLASS =
    'az az-chevron-right text-(--text-muted) transition-transform duration-fast-02 ease-productive-entrance ' +
    'data-[state=open]:rotate-90 data-[state=open]:text-(--primary) ' +
    'motion-reduce:transition-none rtl:-scale-x-100 rtl:data-[state=open]:-rotate-90'
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:70%]"
    :active="active"
    :width="480"
    :mobile-width="420"
    stage-class="flex flex-col gap-(--spacing-sm) py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Jordan"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem :order="0">
      <EventsSearchBar
        :filter-label="t('consoleMockup.filter')"
        :placeholder="t('consoleMockup.searchEventsPlaceholder')"
        :aria-label="t('consoleMockup.searchEvents')"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :ariaLabel="t('consoleMockup.refresh')"
        />
        <span
          data-cursor="download"
          :data-pressed="frame.exporting || null"
          :class="BUTTON_RING_CLASS"
        >
          <IconButton
            icon="az az-download"
            variant="outline"
            size="medium"
            :ariaLabel="t('consoleMockup.downloadCsv')"
          />
        </span>
      </EventsSearchBar>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="1">
      <DataTable
        :data="EVENTS"
        :columns="COLUMNS"
        :selected-keys="selectedKeys"
        row-key="time"
      >
        <template #header-expand>
          <span class="sr-only">{{ t('consoleMockup.openEventDocument') }}</span>
        </template>
        <template #cell-expand="{ row }">
          <span
            :data-cursor="`row-${EVENTS.indexOf(row)}`"
            class="flex w-full justify-center"
          >
            <i
              :data-state="selectedKeys.includes(row.time) ? 'open' : 'closed'"
              :class="EXPAND_CHEVRON_CLASS"
              aria-hidden="true"
            />
          </span>
        </template>
        <template #cell-time="{ value }">
          <span class="text-label-code-sm tabular-nums text-(--text-muted)"
            ><bdi>{{ value }}</bdi></span
          >
        </template>
        <template #cell-level="{ row }">
          <Tag
            :label="row.level"
            :severity="row.severity"
            size="medium"
          />
        </template>
      </DataTable>
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
