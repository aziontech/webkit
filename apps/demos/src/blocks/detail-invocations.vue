<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import LogViewerContent from '@aziontech/ui/log-viewer-content'
  import LogViewer, { type LogViewerLine } from '@aziontech/ui/log-viewer-root'
  import PageHeader from '@aziontech/ui/page-header'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import Trace, { type TraceSpan } from '@aziontech/ui/trace'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, ref } from 'vue'

  import { INVOCATIONS_COPY, type InvocationsCopy } from './detail-invocations.invocations-copy'
  import { formatInvocationDuration, formatInvocationTime } from './detail-invocations.invocations-format'
  import { invocationPath } from './detail-invocations.invocations-path'
  import InvocationRequestPath from './detail-invocations-invocation-request-path.vue'
  import InvocationSummaryCard from './detail-invocations-invocation-summary-card.vue'

  /** How an invocation ended, or that it is still running. */
  export type InvocationsStatus = 'Completed' | 'Failed' | 'Running'

  /** The level of a log line. */
  export type InvocationsLogLevel = 'debug' | 'info' | 'warn' | 'error'

  /** One line the function printed. */
  export interface InvocationsLog {
    /** Milliseconds since the invocation started. */
    at: number
    /** The log level, printed before the message. */
    level: InvocationsLogLevel
    /** What was printed. */
    message: string
  }

  /** One run of the function. */
  export interface InvocationsInvocation {
    /** The invocation ID, shown in the subject band and the Recent menu. */
    id: string
    /** How it ended, or Running. */
    status: InvocationsStatus
    /** When it started. */
    startedAt: Date
    /** When it ended; null while it runs. */
    completedAt: Date | null
    /** Milliseconds it took, or has taken so far. */
    duration: number
    /** Where it ran, e.g. a city and country. */
    location: string
    /** The request that triggered it, method and URL. */
    trigger: string
    /** One sentence on what it answered. */
    outcome: string
    /** What the function printed, in order. */
    logs: InvocationsLog[]
    /** The trace spans; the root span is the function, origin the origin fetch. */
    spans: TraceSpan[]
  }

  /** The function and the path its requests take. */
  export interface InvocationsFunction {
    /** The function ID, used in its link. */
    id: string
    /** The function name. */
    name: string
    /** Its runtime, e.g. JavaScript. */
    runtime: string
    /** The service that received the request. */
    service: string
    /** The address the service answers on. */
    serviceAddress: string
    /** The resource whose rule ran the function. */
    resource: string
    /** The rule that matched. */
    rule: string
    /** The phase the rule runs in. */
    phase: string
    /** The origin the function fetches from. */
    origin: string
    /** The origin host. */
    originHost: string
  }

  export type InvocationsLabels = Partial<InvocationsCopy>

  export interface InvocationsProps {
    /** The function and its request path. Left out, the page shows its empty state. */
    functionDetail?: InvocationsFunction
    /** Recent invocations, newest first; the Recent menu lists them. Left out or empty, the page shows its empty state. */
    invocations?: InvocationsInvocation[]
    /** The invocations are loading: the page holds skeletons. */
    loading?: boolean
    /** Why the invocations could not load, shown in a danger alert with Try again. */
    error?: string
    /** Address of the Events page filtered to this invocation; left out, View logs is hidden. */
    logsHref?: string
    /** Address of the Metrics page filtered to this invocation; left out, View metrics is hidden. */
    metricsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: InvocationsLabels
  }

  const props = withDefaults(defineProps<InvocationsProps>(), {
    functionDetail: undefined,
    invocations: () => [],
    loading: false,
    error: '',
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    replay: [event: MouseEvent, invocation: InvocationsInvocation]
    retry: [event: MouseEvent]
    'invocation-action': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
  }>()

  const invocationId = defineModel<string>('invocation', { default: '' })
  const selectedSpan = defineModel<string>('span', { default: '' })

  const copy = computed<InvocationsCopy>(() => ({ ...INVOCATIONS_COPY, ...props.labels }))

  const severities: Record<InvocationsStatus, StatusIndicatorSeverity> = {
    Completed: 'success',
    Failed: 'danger',
    Running: 'warning'
  }

  const { formatDate, formatNumber } = useLocale()
  const formatTime = (value: Date) => formatInvocationTime(formatDate, value)
  const formatDuration = (ms: number) => formatInvocationDuration(formatNumber, ms)

  const run = computed<InvocationsInvocation | undefined>(
    () => props.invocations.find((entry) => entry.id === invocationId.value) ?? props.invocations[0]
  )
  const severity = computed(() => severities[run.value?.status ?? 'Running'])
  const running = computed(() => run.value?.status === 'Running')
  const facts = computed(() =>
    run.value
      ? [
          { label: copy.value.factStarted, value: formatTime(run.value.startedAt) },
          {
            label: copy.value.factCompleted,
            value: run.value.completedAt ? formatTime(run.value.completedAt) : copy.value.factNotYet
          },
          { label: copy.value.factDuration, value: formatDuration(run.value.duration) },
          { label: copy.value.factLocation, value: run.value.location }
        ]
      : []
  )

  const path = computed(() =>
    run.value && props.functionDetail
      ? invocationPath(copy.value, props.functionDetail, run.value, formatDuration)
      : []
  )

  const lines = computed<LogViewerLine[]>(() => {
    const current = run.value
    if (!current) return []
    return current.logs.map((entry, index) => ({
      id: `${current.id}-${index}`,
      time: `+${formatDuration(entry.at)}`,
      type:
        index === current.logs.length - 1 && current.status === 'Completed' ? 'success' : 'text',
      level: entry.level,
      message: entry.message
    }))
  })

  const traceEl = ref<HTMLElement | null>(null)
  const showSpan = async (spanId: string) => {
    selectedSpan.value = spanId
    await nextTick()
    const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    traceEl.value?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
  }

  const pickRun = (id: string) => {
    invocationId.value = id
    selectedSpan.value = ''
  }

  const replay = (event: MouseEvent) => {
    if (run.value) emit('replay', event, run.value)
  }
</script>

<template>
  <div
    data-block="detail/detail-invocations"
    class="layout-boundary flex min-h-0 w-full flex-1 flex-col"
  >
    <div class="layout-column flex min-w-0 flex-1 flex-col pb-(--layout-section-gap)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
        size="medium"
      />

      <div class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <Alert
          v-if="error"
          severity="danger"
          :label="copy.loadError(error)"
          :action-label="copy.retry"
          data-testid="detail-invocations__error"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <div
          v-else-if="loading"
          class="flex min-w-0 flex-col gap-(--layout-section-gap)"
          aria-busy="true"
          data-testid="detail-invocations__loading"
        >
          <Skeleton
            width="100%"
            height="10rem"
          />
          <Skeleton
            width="100%"
            height="8rem"
          />
          <Skeleton
            width="100%"
            height="12rem"
          />
        </div>
        <EmptyState
          v-else-if="!run || !functionDetail"
          bordered
          icon="az az-functions"
          :title="copy.emptyTitle"
          :description="copy.emptyDescription"
          class="flex-1"
          data-testid="detail-invocations__empty"
        />
        <template v-else>
          <InvocationSummaryCard
            :run="run"
            :fn="functionDetail"
            :runs="invocations"
            :severity="severity"
            :running="running"
            :facts="facts"
            :logs-href="logsHref"
            :metrics-href="metricsHref"
            :labels="labels"
            @replay="replay"
            @pick="pickRun"
            @invocation-action="(event, value) => emit('invocation-action', event, value)"
          />

          <InvocationRequestPath
            :path="path"
            :labels="labels"
            @show-span="showSpan"
          />

          <section
            ref="traceEl"
            :aria-label="copy.traceTitle"
            class="flex min-w-0 scroll-mt-(--spacing-lg) flex-col gap-(--layout-group-gap)"
          >
            <Subheader
              :title="copy.traceTitle"
              :description="copy.traceDescription"
            />
            <Trace
              :key="run.id"
              v-model:selected-key="selectedSpan"
              :spans="run.spans"
              :aria-label="copy.traceOf(run.id)"
            />
          </section>

          <section
            :aria-label="copy.logsTitle"
            class="flex min-w-0 flex-col gap-(--layout-group-gap)"
          >
            <Subheader
              :title="copy.logsTitle"
              :description="copy.logsDescription"
            >
              <template
                v-if="running"
                #actions
              >
                <StatusIndicator
                  severity="warning"
                  live
                  :label="copy.streaming"
                />
              </template>
            </Subheader>
            <LogViewer
              :lines="lines"
              :loading="running && !lines.length"
              :loading-label="copy.logsLoading"
              copyable
            >
              <LogViewerContent>
                <template #empty>{{ copy.logsEmpty }}</template>
              </LogViewerContent>
            </LogViewer>
          </section>
        </template>
      </div>
    </div>
  </div>
</template>
