<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import LogViewer, {
    type LogViewerStep,
    type LogViewerStepStatus,
    type LogViewerStepsView
  } from '@aziontech/ui/log-viewer'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  import { DEPLOYMENT_LOGS_COPY, type DeploymentLogsCopy } from './detail-deployment-logs.deployment-logs-copy'

  export interface DeploymentLogsCardProps {
    /** The status of the deployment, beside an unfinished log. */
    status: { severity: StatusIndicatorSeverity; label: string }
    /** How long the run took. */
    duration: string
    /** The steps of the run; left empty, the card reads not started. */
    steps: LogViewerStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentLogsCopy>
  }

  const props = withDefaults(defineProps<DeploymentLogsCardProps>(), { labels: () => ({}) })

  const copy = computed<DeploymentLogsCopy>(() => ({ ...DEPLOYMENT_LOGS_COPY, ...props.labels }))

  const stepTags = computed<
    Partial<Record<LogViewerStepStatus, { label: string; severity: TagSeverity }>>
  >(() => ({
    error: { label: copy.value.stepFailed, severity: 'danger' },
    skipped: { label: copy.value.stepSkipped, severity: 'neutral' }
  }))

  const logViews = computed(() => [
    { label: copy.value.viewPhased, value: 'phased' },
    { label: copy.value.viewComplete, value: 'complete' }
  ])

  const failedStep = computed(() => props.steps.find((step) => step.status === 'error'))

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
            v-if="failedStep"
            v-bind="status"
          />
          <span
            v-else
            class="text-label-sm text-(--text-muted)"
            >{{ duration }}</span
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
      <div
        v-if="!steps.length"
        class="py-(--spacing-xl)"
      >
        <EmptyState
          icon="az az-clock"
          :title="copy.queuedTitle"
          :description="copy.queuedDescription"
        />
      </div>
      <LogViewer.Steps
        v-else
        v-model:view="logViewer"
        v-model:open-step="openStep"
        :steps="steps"
        :view-switch="false"
      >
        <template
          v-if="failedStep"
          #step-meta="{ step }"
        >
          <Tag
            v-if="stepTags[step.status]"
            v-bind="stepTags[step.status]"
            size="small"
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
