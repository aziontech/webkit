<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import LogViewer, {
    type LogViewerStep,
    type LogViewerStepStatus,
    type LogViewerStepsView
  } from '@aziontech/ui/log-viewer'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  export interface DeploymentLogsCardProps {
    /** The status of the deployment, beside an unfinished log. */
    status: { severity: StatusIndicatorSeverity; label: string }
    /** How long the run took. */
    duration: string
    /** The steps of the run; left empty, the log has no lines yet. */
    steps: LogViewerStep[]
    /** The run waits for a runner, so the empty log shows its loading state. */
    queued?: boolean
  }

  const props = withDefaults(defineProps<DeploymentLogsCardProps>(), { queued: false })

  const STEP_TAGS: Partial<Record<LogViewerStepStatus, { label: string; severity: TagSeverity }>> =
    {
      error: { label: 'Failed', severity: 'danger' },
      skipped: { label: 'Skipped', severity: 'neutral' }
    }

  const logViews = [
    { label: 'Phased', value: 'phased' },
    { label: 'Complete', value: 'complete' }
  ]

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
        <p class="shrink-0 text-title-sm text-(--text-default)">Deployment logs</p>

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
            >{{ duration }}</span
          >
          <ToggleGroup
            v-model="logViewer"
            :options="logViews"
            size="medium"
            aria-label="Log view"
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
        loading-label="Waiting for a runner…"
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
            v-if="STEP_TAGS[step.status]"
            v-bind="STEP_TAGS[step.status]"
          />
        </template>
        <template
          v-if="failedStep"
          #step-empty="{ step }"
        >
          {{
            step.status === 'skipped'
              ? `Never ran. The deployment stopped at ${failedStep.title}.`
              : 'No log lines yet.'
          }}
        </template>
      </LogViewer.Steps>
    </template>
  </Card>
</template>
