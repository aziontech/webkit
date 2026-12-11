import type { AlertSeverity } from '@aziontech/ui/alert'
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import {
  sampleDeploymentFailedSteps,
  sampleDeploymentSteps
} from '../blocks/detail-deployment-logs.sample'
import type { DeploymentLogsStep } from '../blocks/detail-deployment-logs.vue'
import type {
  DeploymentTarget,
  DeploymentTargetLink
} from '../blocks/detail-deployment-logs-deployment-details-card.vue'
import type { DeploymentPageProps } from '../blocks/detail-deployment-logs-deployment-page.vue'
import type { DeploymentSettingsBandProps } from '../blocks/detail-deployment-logs-deployment-settings-band.vue'
import { resources } from './store'
import {
  type Workload,
  type WorkloadDeployment,
  workloadDeployments,
  type WorkloadDeploymentSetting,
  workloadDeploymentSetting,
  type WorkloadDeploymentStatus
} from './workloads'

export function deploymentSettingsBand(
  setting: WorkloadDeploymentSetting,
  workloadName: string
): DeploymentSettingsBandProps {
  return {
    name: setting.name,
    to: `/app/workloads/${workloadName}`,
    sharedWith: setting.workloads.filter((name) => name !== workloadName),
    fields: [
      { label: 'Binding policy', value: setting.bindingPolicy },
      { label: 'Deployment policy', value: setting.deploymentPolicy },
      { label: 'Canary', enabled: setting.canary },
      { label: 'Skew protection', enabled: setting.skewProtection }
    ]
  }
}

const STATUS: Record<WorkloadDeploymentStatus, { severity: StatusIndicatorSeverity }> = {
  Ready: { severity: 'success' },
  Building: { severity: 'info' },
  Queued: { severity: 'warning' },
  Error: { severity: 'danger' },
  Draft: { severity: 'neutral' }
}

const TRIGGERS = [
  { label: 'CLI', icon: 'az az-code', command: 'azion deploy --auto --local' },
  { label: 'Console', icon: 'az az-desktop', command: 'Azion Console' },
  { label: 'GitHub', icon: 'az az-github', command: 'Push to main' }
]

const RUNNING_AT = 4

function storageVersion(bucketRoute: string, at: Date): DeploymentTargetLink {
  const version = at.toISOString().replace(/\D/g, '').slice(0, 14)
  return { label: version, to: `${bucketRoute}?version=${version}` }
}

function runningSteps(): DeploymentLogsStep[] {
  return sampleDeploymentSteps.map((step, index) => {
    if (index < RUNNING_AT) return step
    if (index === RUNNING_AT)
      return { ...step, status: 'running', duration: '', lines: step.lines.slice(0, 1) }
    return { ...step, status: 'pending', duration: '', lines: [] }
  })
}

function stepsFor(status: WorkloadDeploymentStatus): DeploymentLogsStep[] {
  if (status === 'Ready') return sampleDeploymentSteps
  if (status === 'Error') return sampleDeploymentFailedSteps
  if (status === 'Building') return runningSteps()
  return []
}

export interface DeploymentSubject {
  name: string
  domain: string
  target: DeploymentTarget
}

function banner(
  workload: Pick<DeploymentSubject, 'name' | 'domain'>,
  deployment: WorkloadDeployment
): { severity: AlertSeverity; message: string } {
  const where = `the ${deployment.environment.toLowerCase()} environment of ${workload.name}`
  if (deployment.status === 'Error')
    return {
      severity: 'danger',
      message: `This deployment failed at Rules. Nothing was deployed, and ${workload.name} keeps serving its previous deployment. Check the Rules step in Deployment logs, then redeploy.`
    }
  if (deployment.status === 'Building')
    return {
      severity: 'info',
      message: `Deploying to ${where}. The previous deployment keeps serving traffic until the run finishes.`
    }
  if (deployment.status === 'Queued')
    return {
      severity: 'info',
      message: `Queued for ${where}. The deployment starts as soon as a runner is free.`
    }
  if (deployment.status === 'Draft')
    return {
      severity: 'warning',
      message: `Draft prepared for ${where} and never deployed.`
    }
  return {
    severity: 'success',
    message: `Deployed to ${where} in ${deployment.duration}. Live at https://${workload.domain}.`
  }
}

function target(workload: Workload, deployment: WorkloadDeployment): DeploymentTarget {
  const band = deploymentSettingsBand(
    workloadDeploymentSetting(workload.name, deployment.environment),
    workload.name
  )
  const resource = resources.value[Number(workload.id) % resources.value.length]
  return {
    domain: workload.domain,
    service: { label: workload.name, to: `/app/workloads/${workload.name}` },
    resource: resource
      ? { label: resource.name, to: `/app/resources/${resource.id}` }
      : { label: workload.name, to: '/app/resources' },
    preset: 'vue',
    bucket: { label: `${workload.name}-assets`, to: `/app/storage/${workload.name}-assets` },
    settings: { label: band.name, to: band.to, fields: band.fields, sharedWith: band.sharedWith }
  }
}

export function findWorkloadDeployment(name: unknown, id: unknown): WorkloadDeployment | undefined {
  return workloadDeployments(String(name)).find((row) => row.id === String(id))
}

export function deploymentPage(
  workload: Workload,
  deployment: WorkloadDeployment
): DeploymentPageProps {
  return deploymentPageOf(
    { name: workload.name, domain: workload.domain, target: target(workload, deployment) },
    deployment,
    workloadDeployments(workload.name).indexOf(deployment)
  )
}

export function deploymentPageOf(
  subject: DeploymentSubject,
  deployment: WorkloadDeployment,
  index: number
): DeploymentPageProps {
  return {
    ...banner(subject, deployment),
    redeployable: deployment.status === 'Error',
    live: deployment.status === 'Ready',
    queued: deployment.status === 'Queued',
    author: deployment.author,
    createdOn: deployment.deployedAt.toISOString(),
    status: { ...STATUS[deployment.status], label: deployment.status },
    duration: deployment.duration || (deployment.status === 'Error' ? '48s' : ''),
    environment: deployment.environment,
    trigger: TRIGGERS[Math.max(index, 0) % TRIGGERS.length],
    storageVersion: storageVersion(subject.target.bucket.to, deployment.deployedAt),
    steps: stepsFor(deployment.status),
    target: subject.target
  }
}
