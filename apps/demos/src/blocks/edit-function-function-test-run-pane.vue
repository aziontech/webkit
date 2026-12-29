<script setup lang="ts">
  import CopyText from '@aziontech/ui/copy-text'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import LogViewerContent from '@aziontech/ui/log-viewer-content'
  import LogViewer, { type LogViewerLine } from '@aziontech/ui/log-viewer-root'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Trace, { type TraceSpan } from '@aziontech/ui/trace'
  import { computed } from 'vue'

  import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'

  /** One finished test run. */
  export interface FunctionTestRun {
    /** The run ID, copied from the pane. */
    id: string
    /** The request that triggered the run, e.g. GET /img/hero.jpg. */
    request: string
    /** The status code and what happened, in one line. */
    result: string
    /** When and where the run ran and what it used. */
    details: FunctionTestRunDetail[]
    /** The spans of the trace, on the run's own clock. */
    spans: TraceSpan[]
    /** What the function printed, on the same clock. */
    lines: LogViewerLine[]
  }

  /** One fact of a test run. */
  export interface FunctionTestRunDetail {
    /** What the fact is, e.g. Duration. */
    label: string
    /** The value as it reads, e.g. 412 ms. */
    value: string
  }

  export interface FunctionTestRunPaneProps {
    /** The test run is in flight. */
    running: boolean
    /** The last test run; left out, the pane says no test has run yet. */
    run?: FunctionTestRun
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FunctionCopy>
  }

  const props = withDefaults(defineProps<FunctionTestRunPaneProps>(), {
    run: undefined,
    labels: () => ({})
  })

  const basis = defineModel<number>('basis', { required: true })
  const open = defineModel<boolean>('open', { required: true })
  const selectedSpan = defineModel<string>('selectedKey', { required: true })

  const copy = computed<FunctionCopy>(() => ({ ...FUNCTION_COPY, ...props.labels }))
</script>

<template>
  <ResizablePane
    v-model:basis="basis"
    v-model:open="open"
    collapsible
    :min="200"
    :max="720"
    :aria-label="copy.testRun"
  >
    <section
      aria-labelledby="test-run-title"
      class="flex min-h-0 w-full flex-1 flex-col gap-(--spacing-md) overflow-auto border-t border-(--border-default) bg-(--bg-surface) px-(--layout-boundary-inline) py-(--spacing-md)"
    >
      <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
        <h2
          id="test-run-title"
          class="text-label-md text-(--text-default)"
        >
          {{ copy.testRun }}
        </h2>
        <StatusIndicator
          v-if="run || running"
          :severity="running ? 'info' : 'success'"
          :label="running ? copy.running : copy.completed"
          :loading="running"
        />
        <template v-if="run">
          <span class="flex min-w-0 text-body-code-sm text-(--text-muted)">
            <CopyText
              :value="run.id"
              :aria-label="copy.copyRunId"
              size="small"
              :bordered="false"
            />
          </span>
        </template>
      </div>

      <p
        v-if="!run && !running"
        class="text-body-sm text-(--text-muted)"
        data-testid="edit-function__no-run"
      >
        {{ copy.noRun }}
      </p>

      <template v-else>
        <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
          <i
            class="az az-arrow-right shrink-0 text-(--text-muted) rtl:-scale-x-100"
            aria-hidden="true"
          />
          <span
            v-if="run"
            class="truncate text-body-code-sm text-(--text-default)"
            >{{ run.request }}</span
          >
          <span class="text-body-sm text-(--text-muted)">
            {{ running ? copy.waiting : run?.result }}
          </span>
        </div>

        <KeyValueList
          :columns="4"
          :loading="running"
          :aria-label="copy.runDetails"
        >
          <KeyValueList.Item
            v-for="detail in run?.details ?? []"
            :key="detail.label"
            :label="detail.label"
          >
            {{ detail.value }}
          </KeyValueList.Item>
        </KeyValueList>

        <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
          <h3 class="text-label-sm text-(--text-default)">{{ copy.trace }}</h3>
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.traceHint }}
          </p>
          <Trace
            v-if="!running"
            v-model:selected-key="selectedSpan"
            :spans="run?.spans ?? []"
            :aria-label="copy.traceLabel"
          />
          <p
            v-else
            role="status"
            class="rounded-(--shape-card) border border-(--border-default) p-(--spacing-md) text-body-sm text-(--text-muted)"
          >
            {{ copy.tracePending }}
          </p>
        </div>

        <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
          <h3 class="text-label-sm text-(--text-default)">{{ copy.logs }}</h3>
          <LogViewer
            :lines="run?.lines ?? []"
            :loading="running"
            :loading-label="copy.runningTest"
            copyable
          >
            <LogViewerContent>
              <template #empty>{{ copy.noLogs }}</template>
            </LogViewerContent>
          </LogViewer>
        </div>
      </template>
    </section>
  </ResizablePane>
</template>
