<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import LogViewer, { type LogViewerStepsView } from '@aziontech/ui/log-viewer'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref, watch } from 'vue'

  import { ASYNC_SUBMIT_COPY, type AsyncSubmitCopy } from './async-submit.async-submit-copy'
  import type { AsyncSubmitStep } from './async-submit.vue'

  export interface DeploymentLogsCardProps {
    /** Whether the run is streaming or stopped on a failed step. */
    status: 'running' | 'error'
    /** The steps of the current or the failed run. */
    steps: AsyncSubmitStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AsyncSubmitCopy>
  }

  const props = withDefaults(defineProps<DeploymentLogsCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<AsyncSubmitCopy>(() => ({ ...ASYNC_SUBMIT_COPY, ...props.labels }))

  const logViews = computed(() => [
    { label: copy.value.phased, value: 'phased' },
    { label: copy.value.complete, value: 'complete' }
  ])

  const runningStep = computed(() => props.steps.find((step) => step.status === 'running'))
  const failedStep = computed(() => props.steps.find((step) => step.status === 'error'))
  const doneCount = computed(() => props.steps.filter((step) => step.status === 'success').length)
  const failedTitle = computed(() => failedStep.value?.title ?? '')

  const logViewer = ref<LogViewerStepsView>('phased')
  const openStep = ref<string | undefined>()
  watch(
    () => (props.status === 'running' ? runningStep.value?.id : failedStep.value?.id),
    (next) => {
      openStep.value = next
    },
    { immediate: true }
  )

  const stepTag = (key: string) => props.steps.find((step) => step.id === key)?.tag
</script>

<template>
  <Card :padded="false">
    <template #header>
      <p class="truncate text-title-sm text-(--text-default)">{{ copy.deployment }}</p>
      <StatusIndicator
        v-if="status === 'running'"
        loading
        severity="info"
        :label="copy.building"
      />
      <ToggleGroup
        v-else
        v-model="logViewer"
        :options="logViews"
        class="shrink-0"
        :aria-label="copy.logView"
      />
    </template>

    <template #default>
      <LogViewer.Steps
        v-model:view="logViewer"
        v-model:open-step="openStep"
        :steps="steps"
        :copyable="status !== 'running'"
        :view-switch="false"
        :progress="status === 'running'"
      >
        <template #header>
          <p class="shrink-0 text-heading-2xs text-(--text-default)">{{ copy.logs }}</p>
          <div class="ms-auto flex min-w-0 items-center gap-(--spacing-sm)">
            <template v-if="status === 'running'">
              <span class="shrink-0 text-label-sm text-(--text-default)">{{
                copy.stepsDone(doneCount, steps.length)
              }}</span>
              <span
                v-if="runningStep"
                class="truncate text-label-sm text-(--text-muted)"
                >{{ runningStep.title }}</span
              >
            </template>
            <Tag
              v-else
              :label="copy.failedStep(failedTitle)"
              severity="danger"
            />
          </div>
        </template>
        <template #step-meta="{ step }">
          <Tag
            v-if="stepTag(step.id)"
            v-bind="stepTag(step.id)"
            size="small"
          />
        </template>
        <template
          v-if="status === 'error'"
          #step-empty="{ step }"
        >
          {{ step.status === 'skipped' ? copy.neverRan(failedTitle) : copy.noLogLines }}
        </template>
      </LogViewer.Steps>
    </template>
  </Card>
</template>
