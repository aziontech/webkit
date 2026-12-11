<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import type { LogViewerStep } from '@aziontech/ui/log-viewer'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import AsyncSubmitDeploymentLogsCard from './async-submit-deployment-logs-card.vue'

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

  export interface AsyncSubmitProps {
    /** The service the run deploys, named in the heading and the result. */
    name?: string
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
  }

  const props = withDefaults(defineProps<AsyncSubmitProps>(), {
    name: 'web-app',
    loading: false,
    error: '',
    errorSummary: '',
    deployment: undefined,
    steps: () => []
  })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
    redeploy: [event: MouseEvent]
    edit: [event: MouseEvent]
    'open-service': [event: MouseEvent]
  }>()

  const REPO = computed(() => ({ name: props.name, scope: 'acme' }))

  const status = computed<AsyncSubmitStatus>(() => {
    if (props.loading) return 'running'
    if (props.error) return 'error'
    if (props.deployment) return 'success'
    return 'idle'
  })

  const statusTag = computed<AsyncSubmitTag>(() => {
    if (status.value === 'running') return { label: 'Deploying', severity: 'info' }
    if (status.value === 'error') return { label: 'Failed', severity: 'danger' }
    if (status.value === 'success') return { label: 'Deployed', severity: 'success' }
    return { label: 'Idle', severity: 'neutral' }
  })

  const edit = (event: MouseEvent) => emit('edit', event)

  const redeploy = (event: MouseEvent) => emit('redeploy', event)

  const deploy = (event: MouseEvent) => {
    if (props.loading) return
    emit('deploy', event)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column-focused flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="`Deploy ${REPO.name}`"
        :description="`Builds ${REPO.scope}/${REPO.name} and publishes it to production.`"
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
              <div class="flex items-center gap-(--spacing-xs)">
                <Button
                  label="Edit"
                  variant="ghost"
                  size="medium"
                  @click="edit"
                />
                <Button
                  label="Redeploy"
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
            :label="`${REPO.name} is live at ${deployment.domain}. It took ${deployment.attempts} attempt${deployment.attempts > 1 ? 's' : ''}.`"
          >
            <template #actions>
              <div class="flex items-center gap-(--spacing-xs)">
                <Button
                  label="Edit"
                  variant="ghost"
                  size="medium"
                  @click="edit"
                />
                <Button
                  label="Redeploy"
                  variant="ghost"
                  size="medium"
                  icon="az az-refresh"
                  @click="redeploy"
                />
                <Button
                  label="Open service"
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
        <AsyncSubmitDeploymentLogsCard
          :status="status === 'running' ? 'running' : 'error'"
          :steps="steps"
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
          title="No deployment running"
          :description="`Deploy ${REPO.name} to build it and publish it to production. It takes about half a minute, and you can leave this page while it runs.`"
        >
          <template #actions>
            <Button
              label="Deploy"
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
