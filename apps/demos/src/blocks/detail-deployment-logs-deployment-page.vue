<script setup lang="ts">
  import Alert, { type AlertSeverity } from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import type { LogViewerStep } from '@aziontech/ui/log-viewer'
  import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

  import DeploymentDetailsCard, {
    type DeploymentTarget,
    type DeploymentTargetLink
  } from './detail-deployment-logs-deployment-details-card.vue'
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
    /** Their photo URL; empty shows the initials. */
    authorAvatar?: string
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
    /** The storage version the assets were uploaded under, with the route that opens the bucket at that version. */
    storageVersion: DeploymentTargetLink
    /** Where the deployment went and what it was built from. */
    target: DeploymentTarget
    /** The steps of the run; left empty, the log has no lines yet. */
    steps?: LogViewerStep[]
    /** The run waits for a runner, so the empty log shows its loading state. */
    queued?: boolean
  }

  withDefaults(defineProps<DeploymentPageProps>(), {
    redeployable: false,
    live: false,
    authorAvatar: '',
    duration: '',
    steps: () => [],
    queued: false
  })

  const emit = defineEmits<{
    redeploy: [event: MouseEvent]
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()
</script>

<template>
  <div class="layout-boundary flex min-h-0 w-full flex-1 flex-col">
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
              label="Redeploy"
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
        :author-avatar="authorAvatar"
        :created-on="createdOn"
        :status="status"
        :duration="duration"
        :environment="environment"
        :trigger="trigger"
        :storage-version="storageVersion"
        :target="target"
        @select="(event, value) => emit('select', event, value)"
      />

      <DeploymentLogsCard
        :status="status"
        :duration="duration"
        :steps="steps"
        :queued="queued"
      />
    </section>
  </div>
</template>
