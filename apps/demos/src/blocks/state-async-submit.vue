<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import type { LogViewerStep } from '@aziontech/ui/log-viewer'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { ASYNC_SUBMIT_COPY, type AsyncSubmitCopy } from './state-async-submit.async-submit-copy'
  import { asyncSubmitNaming, type AsyncSubmitService } from './state-async-submit.async-submit-messages'
  import { useStateAsyncSubmit } from './state-async-submit.use-state-async-submit'
  import DeploymentLogsCard from './state-async-submit-deployment-logs-card.vue'

  /** Where the run stands, read from the props. */
  export type AsyncSubmitStatus = 'idle' | 'running' | 'error' | 'success'

  /** A label and color for a status tag. */
  export interface AsyncSubmitTag {
    /** Tag text. */
    label: string
    /** Tag color. */
    severity: TagSeverity
  }

  /** One step of the deployment logs. */
  export interface AsyncSubmitStep extends LogViewerStep {
    /** A tag beside the step name, such as Failed or Skipped. */
    tag?: AsyncSubmitTag
  }

  /** The finished deployment, shown in the success Alert. */
  export interface AsyncSubmitDeployment {
    /** The address the service answers on. */
    domain: string
    /** How many runs it took. */
    attempts: number
  }

  /** Copy that replaces the English defaults, key by key. */
  export type AsyncSubmitLabels = Partial<AsyncSubmitCopy>

  export interface AsyncSubmitProps {
    /** The service the run deploys, named in the heading, the alerts and the toasts; left out, the text says your service. */
    service?: AsyncSubmitService
    /** A run is in flight: the heading reads Deploying and the logs card streams the steps. */
    loading?: boolean
    /** Why the run failed, shown in the danger Alert with Edit and Redeploy. */
    error?: string
    /** One line for the failure toast; left empty, the toast names the failed step. */
    errorSummary?: string
    /** The finished run: the heading reads Deployed and the success Alert names the address. */
    deployment?: AsyncSubmitDeployment
    /** The steps of the current or the failed run, streamed in the logs card. */
    steps?: AsyncSubmitStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: AsyncSubmitLabels
    /** The page raises the run toasts; false leaves them to the run the app starts with useAsyncRun, which outlives the page. */
    showToasts?: boolean
  }

  const props = withDefaults(defineProps<AsyncSubmitProps>(), {
    service: undefined,
    loading: false,
    error: '',
    errorSummary: '',
    deployment: undefined,
    steps: () => [],
    labels: () => ({}),
    showToasts: true
  })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
    redeploy: [event: MouseEvent]
    edit: [event: MouseEvent]
    'open-service': [event: MouseEvent]
  }>()

  const copy = computed<AsyncSubmitCopy>(() => ({ ...ASYNC_SUBMIT_COPY, ...props.labels }))

  const naming = computed(() => asyncSubmitNaming(props.service, copy.value))

  const { status, statusTag, edit, redeploy } = useStateAsyncSubmit(
    props,
    copy,
    {
      edit: (event) => emit('edit', event),
      redeploy: (event) => emit('redeploy', event)
    },
    { toasts: () => props.showToasts }
  )

  const deploy = (event: MouseEvent) => {
    if (props.loading) return
    emit('deploy', event)
  }
</script>

<template>
  <div
    data-block="state/state-async-submit"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column-focused flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="copy.title(naming.name)"
        :description="copy.description(naming.path)"
      >
        <template #meta>
          <StatusIndicator
            :label="statusTag.label"
            :severity="statusTag.severity"
            :loading="status === 'running'"
            data-testid="state-async-submit__status"
          />
        </template>
      </PageHeader>

      <Transition
        mode="out-in"
        enter-active-class="animate-fade-in motion-reduce:animate-none"
        leave-active-class="animate-fade-out motion-reduce:animate-none"
      >
        <div
          v-if="status === 'error'"
          key="status-failed"
          class="layout-section-start"
        >
          <Alert
            severity="danger"
            :label="error"
          >
            <template #actions>
              <div class="flex flex-wrap items-center gap-(--spacing-xs)">
                <Button
                  :label="copy.edit"
                  variant="ghost"
                  size="medium"
                  @click="edit"
                />
                <Button
                  :label="copy.redeploy"
                  variant="secondary"
                  size="medium"
                  icon="az az-refresh"
                  @click="redeploy"
                />
              </div>
            </template>
          </Alert>
        </div>

        <div
          v-else-if="status === 'success' && deployment"
          key="status-live"
          class="layout-section-start"
        >
          <Alert
            severity="success"
            :label="naming.sentence(copy.live(naming.name, deployment.domain, deployment.attempts))"
          >
            <template #actions>
              <div class="flex flex-wrap items-center gap-(--spacing-xs)">
                <Button
                  :label="copy.edit"
                  variant="ghost"
                  size="medium"
                  @click="edit"
                />
                <Button
                  :label="copy.redeploy"
                  variant="ghost"
                  size="medium"
                  icon="az az-refresh"
                  @click="redeploy"
                />
                <Button
                  :label="copy.openService"
                  variant="secondary"
                  size="medium"
                  @click="emit('open-service', $event)"
                />
              </div>
            </template>
          </Alert>
        </div>
      </Transition>

      <div
        v-if="status === 'running' || (status === 'error' && steps.length)"
        class="layout-section-start"
      >
        <DeploymentLogsCard
          :status="status === 'running' ? 'running' : 'error'"
          :steps="steps"
          :labels="labels"
        />
      </div>

      <div
        v-if="status === 'idle'"
        class="layout-section-start flex flex-1 flex-col"
      >
        <EmptyState
          bordered
          class="flex-1"
          icon="az az-cloud-upload"
          :title="copy.emptyTitle"
          :description="copy.emptyDescription(naming.name)"
        >
          <template #actions>
            <Button
              :label="copy.deploy"
              variant="primary"
              size="medium"
              icon="az az-play"
              @click="deploy"
            />
          </template>
        </EmptyState>
      </div>
    </div>
  </div>
</template>
