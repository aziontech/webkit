<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import LogViewer, {
    type LogViewerStep,
    type LogViewerStepStatus,
    type LogViewerStepsView
  } from '@aziontech/ui/log-viewer'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import CloningWire from './detail-deployment-logs-cloning-wire.vue'

  export interface CreateFlowCardProps {
    /** The card title: Deployment, or Provisioning when the flow provisions. */
    title?: string
    /** The steps of the run, in order; until one starts, the card shows the clone splash or the pending steps. */
    steps?: LogViewerStep[]
    /** The flow clones a repository first: the card opens on the cloning splash until a step starts. */
    cloneStep?: boolean
    /** The repository being cloned, as owner and name. */
    repository?: string
    /** The account the repository is cloned into. */
    destination?: string
    /** Status word while the steps run, e.g. Building or Creating. */
    runningLabel?: string
    /** A failed run ends with Edit and Redeploy in the card footer; false leaves the footer out. */
    footerActions?: boolean
    /** Where Edit goes, back to the form with its values kept; empty makes Edit a button that emits `edit`. */
    editHref?: string
    /** A redeploy is in flight: Redeploy loads and the header reads Redeploying. */
    redeploying?: boolean
  }

  const props = withDefaults(defineProps<CreateFlowCardProps>(), {
    title: 'Deployment',
    steps: () => [],
    cloneStep: true,
    repository: '',
    destination: '',
    runningLabel: 'Building',
    footerActions: true,
    editHref: '',
    redeploying: false
  })

  const emit = defineEmits<{
    /** Edit was pressed with no `editHref`; the page returns to the form. */
    edit: [event: MouseEvent]
    /** Redeploy was pressed after a failure. */
    redeploy: [event: MouseEvent]
  }>()

  defineSlots<{
    /** Replaces the Edit and Redeploy footer of a failed run. */
    footer?: (props: { failed: boolean }) => unknown
  }>()

  const view = defineModel<LogViewerStepsView>('view', { default: 'phased' })
  const openStepModel = defineModel<string | undefined>('openStep', { default: undefined })

  const started = computed(() => props.steps.some((step) => step.status !== 'pending'))
  const splash = computed(() => props.cloneStep && !started.value)
  const settled = computed(
    () =>
      props.steps.length > 0 &&
      !props.steps.some((step) => step.status === 'running' || step.status === 'pending')
  )
  const failedStep = computed(() => props.steps.find((step) => step.status === 'error'))

  const openStep = computed({
    get: () =>
      openStepModel.value ??
      (
        props.steps.find((step) => step.status === 'running') ??
        failedStep.value ??
        props.steps.at(-1)
      )?.id,
    set: (next) => {
      openStepModel.value = next
    }
  })

  const indicator = computed(() => {
    if (props.redeploying) return 'Redeploying'
    if (splash.value) return 'Cloning'
    return settled.value ? '' : props.runningLabel
  })

  const stepTags: Partial<Record<LogViewerStepStatus, { label: string; severity: TagSeverity }>> = {
    error: { label: 'Failed', severity: 'danger' },
    skipped: { label: 'Skipped', severity: 'neutral' }
  }

  const logViews = [
    { label: 'Phased', value: 'phased' },
    { label: 'Complete', value: 'complete' }
  ]
</script>

<template>
  <Card
    :padded="false"
    class="w-full"
  >
    <template #header>
      <p class="truncate text-title-sm text-(--text-default)">{{ title }}</p>
      <StatusIndicator
        v-if="indicator"
        loading
        severity="info"
        :label="indicator"
      />
      <ToggleGroup
        v-else
        v-model="view"
        :options="logViews"
        class="shrink-0"
        aria-label="Log view"
      />
    </template>

    <template #default>
      <CloningWire
        v-if="splash"
        :repository="repository"
        :destination="destination"
      />
      <LogViewer.Steps
        v-else
        v-model:view="view"
        v-model:open-step="openStep"
        :steps="steps"
        :view-switch="false"
        :copyable="settled"
        :progress="!settled"
      >
        <template #header>
          <p class="shrink-0 text-heading-2xs text-(--text-default)">Logs</p>
          <div class="ms-auto flex items-center gap-(--spacing-sm)">
            <span
              v-if="settled"
              class="flex shrink-0 whitespace-nowrap"
            >
              <StatusIndicator
                :label="failedStep ? `Failed: ${failedStep.title}` : 'Completed'"
                :severity="failedStep ? 'danger' : 'success'"
              />
            </span>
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
          {{
            step.status === 'skipped'
              ? `Never ran. The deployment stopped at ${failedStep.title}.`
              : 'No log lines yet.'
          }}
        </template>
      </LogViewer.Steps>
    </template>

    <template
      v-if="$slots.footer || (footerActions && failedStep)"
      #footer
    >
      <slot
        name="footer"
        :failed="Boolean(failedStep)"
      >
        <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
          <Button
            label="Edit"
            variant="outline"
            size="medium"
            :href="editHref || undefined"
            :disabled="redeploying"
            @click="(event: MouseEvent) => !editHref && emit('edit', event)"
          />
          <Button
            label="Redeploy"
            variant="secondary"
            size="medium"
            icon="az az-refresh"
            :loading="redeploying"
            @click="(event: MouseEvent) => emit('redeploy', event)"
          />
        </div>
      </slot>
    </template>
  </Card>
</template>
