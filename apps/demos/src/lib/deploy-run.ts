import { createAsyncSubmitRun } from '../blocks/async-submit.async-submit-run'
import { router } from '../router'
import { updateResource } from './store'

export const deployRun = createAsyncSubmitRun({
  outcome: () => 'success',
  onEdit: (service) => router.push(`/app/resources/${service.id}/edit`),
  onLive: (service) => updateResource(service.id, { status: 'Live', deployed: true })
})
