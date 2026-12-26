<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import LogViewer, {
    type LogViewerStep,
    type LogViewerStepStatus,
    type LogViewerStepsView
  } from '@aziontech/ui/log-viewer'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  import { DEPLOYMENT_LOGS_COPY, type DeploymentLogsCopy } from './detail-deployment-logs.deployment-logs-copy'

  export interface DeploymentLogsCardProps {
    /** The status of the deployment, beside an unfinished log. */
    status: { severity: StatusIndicatorSeverity; label: string }
    /** How long the run took. */
    duration: string
    /** The steps of the run; left empty, the log has no lines yet. */
    steps: LogViewerStep[]
    /** The run waits for a runner, so the empty log shows its loading state. */
    queued?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentLogsCopy>
  }

  const props = withDefaults(defineProps<DeploymentLogsCardProps>(), {
    queued: false,
    labels: () => ({})
  })

  const copy = computed<DeploymentLogsCopy>(() => ({ ...DEPLOYMENT_LOGS_COPY, ...props.labels }))

  const stepTags = computed<
    Partial<Record<LogViewerStepStatus, { label: string; severity: StatusIndicatorSeverity }>>
  >(() => ({
    error: { label: copy.value.stepFailed, severity: 'danger' },
    skipped: { label: copy.value.stepSkipped, severity: 'neutral' }
  }))

  const logViews = computed(() => [
    { label: copy.value.viewPhased, value: 'phased' },
    { label: copy.value.viewComplete, value: 'complete' }
  ])

  const failedStep = computed(() => props.steps.find((step) => step.status === 'error'))
  const running = computed(() => props.steps.some((step) => step.status === 'running'))

  const logViewer = ref<LogViewerStepsView>('phased')
  const openStep = ref((failedStep.value ?? props.steps.at(-1))?.id)
</script>

<template>
  <Card
    :padded="false"
    class="w-full"
  >
    <template #header>
      <div
        class="flex min-w-0 flex-1 flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-xs)"
      >
        <p class="shrink-0 text-title-sm text-(--text-default)">{{ copy.title }}</p>

        <StatusIndicator
          v-if="!steps.length"
          v-bind="status"
          class="ms-auto"
        />
        <div
          v-else
          class="ms-auto flex shrink-0 items-center gap-(--spacing-sm)"
        >
          <StatusIndicator
            v-if="failedStep || !duration"
            v-bind="status"
          />
          <span
            v-else
            class="text-label-sm text-(--text-muted)"
            ><bdi>{{ duration }}</bdi></span
          >
          <ToggleGroup
            v-model="logViewer"
            :options="logViews"
            size="medium"
            :aria-label="copy.logView"
          />
        </div>
      </div>
    </template>

    <template #default>
      <LogViewer
        v-if="!steps.length"
        :lines="[]"
        :bordered="false"
        :copyable="false"
        :loading="queued"
        :loading-label="copy.waitingForRunner"
      >
        <LogViewer.Content />
      </LogViewer>
      <LogViewer.Steps
        v-else
        v-model:view="logViewer"
        v-model:open-step="openStep"
        :steps="steps"
        :view-switch="false"
        :progress="running"
      >
        <template
          v-if="failedStep"
          #step-meta="{ step }"
        >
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
  </Card>
</template>
