import { createAsyncSubmitRun } from '../blocks/state-async-submit.async-submit-run'
import { router } from '../router'
import { updateResource } from './store'

export const deployRun = createAsyncSubmitRun({
  outcome: () => new Promise((resolve) => setTimeout(() => resolve('success'), 6000)),
  onEdit: (service) => router.push(`/console/resources/${service.id}/settings`),
  onLive: (service) => updateResource(service.id, { status: 'Live', deployed: true })
})
