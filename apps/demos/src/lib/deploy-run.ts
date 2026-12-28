import { type AsyncRun, useAsyncRun } from '@aziontech/ui/use-async-run'

import {
  asyncSubmitRunMessages,
  type AsyncSubmitService
} from '../blocks/state-async-submit.async-submit-messages'
import router from '../router'
import { deployLatest } from './resource-tabs'
import { findResource, updateResource } from './store'

export interface DeployRunService extends AsyncSubmitService {
  id: string
  domain: string
}

export interface DeployRun {
  runOf: (id: string) => AsyncRun | undefined
  deploy: (service: DeployRunService) => void
}

const requestDeploy = () => new Promise<void>((resolve) => setTimeout(resolve, 6000))

const runId = (id: string) => `deploy-${id}`

const markLive = (id: string) => {
  const resource = findResource(id)
  if (resource) deployLatest(resource)
  updateResource(id, { status: 'Live', deployed: true })
}

export function useDeployRun(): DeployRun {
  const { startRun, getRun } = useAsyncRun()

  return {
    runOf: (id) => getRun(runId(id)),
    deploy: (service) => {
      startRun(
        {
          id: runId(service.id),
          kind: 'deploy',
          label: service.name,
          ...asyncSubmitRunMessages(service, { domain: service.domain }),
          onEdit: () => router.push(`/console/resources/${service.id}/settings`)
        },
        async () => {
          await requestDeploy()
          markLive(service.id)
        }
      )
    }
  }
}
