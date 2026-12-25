<script setup lang="ts">
  import CopyButton from '@aziontech/ui/copy-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import LogViewerContent from '@aziontech/ui/log-viewer-content'
  import LogViewer from '@aziontech/ui/log-viewer-root'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Trace from '@aziontech/ui/trace'
  import { computed } from 'vue'

  import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'
  import {
    sampleRunDetails,
    sampleRunId,
    sampleRunLines,
    sampleRunRequest,
    sampleRunSpans
  } from './edit-function.sample'

  export interface FunctionTestRunPaneProps {
    /** The test run is in flight. */
    running: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FunctionCopy>
  }

  const props = withDefaults(defineProps<FunctionTestRunPaneProps>(), { labels: () => ({}) })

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
          :severity="running ? 'info' : 'success'"
          :label="running ? copy.running : copy.completed"
          :loading="running"
        />
        <span class="truncate text-body-code-sm text-(--text-muted)">{{ sampleRunId }}</span>
        <CopyButton
          :value="sampleRunId"
          :aria-label="copy.copyRunId"
          variant="outline"
          size="small"
        />
      </div>

      <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
        <i
          class="az az-arrow-right shrink-0 text-(--text-muted) rtl:-scale-x-100"
          aria-hidden="true"
        />
        <span class="truncate text-body-code-sm text-(--text-default)">{{ sampleRunRequest }}</span>
        <span class="text-body-sm text-(--text-muted)">
          {{ running ? copy.waiting : copy.runResult }}
        </span>
      </div>

      <KeyValueList
        :columns="4"
        :loading="running"
        :aria-label="copy.runDetails"
      >
        <KeyValueList.Item
          v-for="detail in sampleRunDetails"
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
          :spans="sampleRunSpans"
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
          :lines="sampleRunLines"
          :loading="running"
          :loading-label="copy.runningTest"
          copyable
        >
          <LogViewerContent>
            <template #empty>{{ copy.noLogs }}</template>
          </LogViewerContent>
        </LogViewer>
      </div>
    </section>
  </ResizablePane>
</template>
