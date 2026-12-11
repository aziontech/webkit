import type { DeploymentPageProps } from '../blocks/detail-deployment-logs-deployment-page.vue'
import {
  type Application,
  applicationDeployments,
  applicationPath,
  applications,
  applicationWorkload
} from './applications'
import { deploymentPageOf, deploymentSettingsBand } from './workload-deployment'
import {
  type WorkloadDeployment,
  workloadDeployments,
  workloadDeploymentSetting,
  workloads
} from './workloads'

export function applicationDeploymentPage(
  application: Application,
  deployment: WorkloadDeployment
): DeploymentPageProps {
  const workload = applicationWorkload(application.name) ?? workloads.value[0]
  const band = deploymentSettingsBand(
    workloadDeploymentSetting(workload.name, deployment.environment),
    workload.name
  )
  return deploymentPageOf(
    {
      name: application.name,
      domain: application.domain,
      target: {
        domain: application.domain,
        service: { label: workload.name, to: `/app/workloads/${workload.name}` },
        resource: { label: application.name, to: applicationPath(application.name) },
        preset: application.framework || 'javascript',
        bucket: {
          label: `${application.name}-assets`,
          to: `/app/storage/${application.name}-assets`
        },
        settings: {
          label: band.name,
          to: band.to,
          fields: band.fields,
          sharedWith: band.sharedWith
        }
      }
    },
    deployment,
    applicationDeployments(application.name).indexOf(deployment)
  )
}

export interface DeploymentListRow extends WorkloadDeployment {
  workload: string
  path: string
}

export function allDeployments(): DeploymentListRow[] {
  const fromWorkloads = workloads.value.flatMap((workload) =>
    workloadDeployments(workload.name).map((row): DeploymentListRow => ({
      ...row,
      workload: workload.name,
      path: `/app/workloads/${workload.name}/deployments/${row.id}`
    }))
  )
  const fromApplications = applications.value.flatMap((application) =>
    applicationDeployments(application.name).map((row): DeploymentListRow => ({
      ...row,
      workload: applicationWorkload(application.name)?.name ?? '',
      path: `${applicationPath(application.name)}/deployments/${row.id}`
    }))
  )
  return [...fromWorkloads, ...fromApplications].sort(
    (a, b) => b.deployedAt.getTime() - a.deployedAt.getTime()
  )
}

export function findDeploymentPath(id: unknown): string | undefined {
  return allDeployments().find((row) => row.id === String(id))?.path
}
