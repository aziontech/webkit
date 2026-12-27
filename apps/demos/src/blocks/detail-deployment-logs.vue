<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import LogViewer, { type LogViewerStep, type LogViewerStepsView } from '@aziontech/ui/log-viewer'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { DEPLOYMENT_LOGS_COPY, type DeploymentLogsCopy } from './detail-deployment-logs.deployment-logs-copy'

  /** One step of the run with its own log lines; a step with status error is where the run failed. */
  export type DeploymentLogsStep = LogViewerStep

  /** Phased shows one log per step; complete shows every line as one log. */
  export type DeploymentLogsView = LogViewerStepsView

  export type DeploymentLogsLabels = Partial<DeploymentLogsCopy>

  export interface DeploymentLogsProps {
    /** The steps of the run, in order. Left out or empty, the log says it has no lines yet. */
    steps?: DeploymentLogsStep[]
    /** How long the settled run took, shown beside its outcome. */
    duration?: string
    /** The steps are loading: skeleton lines stand in for the log. */
    loading?: boolean
    /** Why the steps could not load, shown in a danger alert with Try again. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeploymentLogsLabels
  }

  const props = withDefaults(defineProps<DeploymentLogsProps>(), {
    steps: () => [],
    duration: '',
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const view = defineModel<DeploymentLogsView>('view', { default: 'phased' })
  const openStepModel = defineModel<string | undefined>('openStep', { default: undefined })

  const copy = computed<DeploymentLogsCopy>(() => ({ ...DEPLOYMENT_LOGS_COPY, ...props.labels }))

  const blocked = computed(() => props.loading || props.error !== '')
  const steps = computed<DeploymentLogsStep[]>(() => props.steps)

  const settled = computed(
    () =>
      steps.value.length > 0 &&
      !steps.value.some((step) => step.status === 'running' || step.status === 'pending')
  )
  const failedStep = computed(() => steps.value.find((step) => step.status === 'error'))

  const openStep = computed({
    get: () =>
      openStepModel.value ??
      (
        steps.value.find((step) => step.status === 'running') ??
        failedStep.value ??
        steps.value.at(-1)
      )?.id,
    set: (next) => {
      openStepModel.value = next
    }
  })

  const doneCount = computed(() => steps.value.filter((step) => step.status === 'success').length)
  const currentStep = computed(
    () =>
      steps.value.find((step) => step.status === 'running' || step.status === 'error')?.title ?? ''
  )

  const stepTags = computed<
    Partial<Record<DeploymentLogsStep['status'], { label: string; severity: TagSeverity }>>
  >(() => ({
    error: { label: copy.value.stepFailed, severity: 'danger' },
    skipped: { label: copy.value.stepSkipped, severity: 'neutral' }
  }))
</script>

<template>
  <div
    v-if="blocked || !steps.length"
    data-block="detail/detail-deployment-logs"
    :aria-busy="loading || undefined"
    class="flex w-full min-w-0 flex-col"
  >
    <div class="flex bar-md items-center border-b border-(--border-default) px-(--spacing-md)">
      <h2 class="m-0 text-title-sm text-(--text-default)">{{ copy.title }}</h2>
    </div>
    <LogViewer
      v-if="!blocked"
      :lines="[]"
      :bordered="false"
      :copyable="false"
      data-testid="detail-deployment-logs__empty"
    >
      <template #empty>{{ copy.noLines }}</template>
      <LogViewer.Content />
    </LogViewer>
    <div
      v-else
      class="p-(--spacing-md)"
    >
      <Alert
        v-if="error"
        severity="danger"
        size="small"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="detail-deployment-logs__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <div
        v-else
        class="flex flex-col gap-(--spacing-sm)"
        data-testid="detail-deployment-logs__loading"
      >
        <Skeleton
          v-for="row in 5"
          :key="row"
          width="100%"
          height="1.5rem"
        />
      </div>
    </div>
  </div>
  <LogViewer.Steps
    v-else
    data-block="detail/detail-deployment-logs"
    v-model:view="view"
    v-model:open-step="openStep"
    :steps="steps"
    :copyable="settled"
    :view-switch="settled"
    :progress="!settled"
  >
    <template #header>
      <h2 class="m-0 shrink-0 text-title-sm text-(--text-default)">{{ copy.title }}</h2>
      <div
        role="status"
        class="ms-auto flex min-w-0 items-center"
      >
        <div
          v-if="!settled"
          class="flex min-w-0 items-center gap-(--spacing-sm)"
        >
          <span class="shrink-0 text-label-sm text-(--text-default)">{{
            copy.stepsProgress(doneCount, steps.length)
          }}</span>
          <span class="truncate text-label-sm text-(--text-muted)">{{ currentStep }}</span>
        </div>
        <div
          v-else
          class="flex flex-wrap items-center gap-(--spacing-sm)"
        >
          <span class="flex shrink-0 whitespace-nowrap">
            <StatusIndicator
              :label="failedStep ? copy.failedAt(failedStep.title) : copy.completed"
              :severity="failedStep ? 'danger' : 'success'"
            />
          </span>
          <span
            v-if="duration"
            class="whitespace-nowrap text-label-sm text-(--text-muted)"
            >{{ failedStep ? copy.failedAfter(duration) : copy.deployedIn(duration) }}</span
          >
        </div>
      </div>
    </template>
    <template #step-meta="{ step }">
      <StatusIndicator
        v-if="stepTags[step.status]"
        v-bind="stepTags[step.status]"
      />
    </template>
    <template
      v-if="failedStep"
      #step-empty="{ step }"
    >
      {{ step.status === 'skipped' ? copy.neverRan(failedStep.title) : copy.noLines }}
    </template>
  </LogViewer.Steps>
</template>
