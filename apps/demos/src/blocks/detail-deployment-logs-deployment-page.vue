<script setup lang="ts">
  import Alert, { type AlertSeverity } from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import type { LogViewerStep } from '@aziontech/ui/log-viewer'
  import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import type { DeploymentDetailsLink } from './detail-deployment-logs.deployment-details'
  import { DEPLOYMENT_LOGS_COPY, type DeploymentLogsCopy } from './detail-deployment-logs.deployment-logs-copy'
  import DeploymentDetailsCard from './detail-deployment-logs-deployment-details-card.vue'
  import DeploymentLogsCard from './detail-deployment-logs-deployment-logs-card.vue'

  export interface DeploymentPageProps {
    /** Color of the banner over the page. */
    severity: AlertSeverity
    /** Text of the banner over the page. */
    message: string
    /** The run failed and can be started again from the banner. */
    redeployable?: boolean
    /** The deployment serves traffic, so Visit opens its address. */
    live?: boolean
    /** Who started the deployment. */
    author: string
    /** The full date and time the deployment was created at. */
    createdAt: string
    /** When the deployment was created, as an ISO date; the page shows it as a relative time. */
    createdOn: string
    /** The status of the deployment, in the details and beside an unfinished log. */
    status: { severity: StatusIndicatorSeverity; label: string }
    /** How long the run took; left empty, it reads Not started. */
    duration?: string
    /** The environment the deployment targets. */
    environment: string
    /** What started the deployment: its name, its icon and the command behind it. */
    trigger: { label: string; icon: string; command: string }
    /** The storage prefix the assets were uploaded under. */
    storagePrefix: string
    /** The service the deployment serves, linked to its page; left out, the sample's. */
    service?: DeploymentDetailsLink
    /** The resource the deployment was built from, linked to its page; left out, the sample's. */
    resource?: DeploymentDetailsLink
    /** Where the Deployment Settings band links; left out, the sample's. */
    settingsHref?: string
    /** The steps of the run; left empty, the logs card reads not started. */
    steps?: LogViewerStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentLogsCopy>
  }

  const props = withDefaults(defineProps<DeploymentPageProps>(), {
    redeployable: false,
    live: false,
    duration: '',
    service: undefined,
    resource: undefined,
    settingsHref: undefined,
    steps: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Redeploy was pressed on the failed deployment. */
    redeploy: [event: MouseEvent]
  }>()

  const copy = computed<DeploymentLogsCopy>(() => ({ ...DEPLOYMENT_LOGS_COPY, ...props.labels }))
</script>

<template>
  <div
    data-block="detail/detail-deployment-logs"
    class="layout-boundary flex min-h-0 w-full flex-1 flex-col"
  >
    <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
      <div class="animate-fade-in motion-reduce:animate-none">
        <Alert
          :severity="severity"
          size="small"
          :label="message"
        >
          <template
            v-if="redeployable"
            #actions
          >
            <Button
              :label="copy.redeploy"
              variant="secondary"
              size="medium"
              icon="az az-refresh"
              @click="(event: MouseEvent) => emit('redeploy', event)"
            />
          </template>
        </Alert>
      </div>

      <DeploymentDetailsCard
        :live="live"
        :author="author"
        :created-at="createdAt"
        :created-on="createdOn"
        :status="status"
        :duration="duration"
        :environment="environment"
        :trigger="trigger"
        :storage-prefix="storagePrefix"
        :service="service"
        :resource="resource"
        :settings-href="settingsHref"
        :labels="labels"
      />

      <DeploymentLogsCard
        :status="status"
        :duration="duration"
        :steps="steps"
        :labels="labels"
      />
    </section>
  </div>
</template>
