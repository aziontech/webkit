import type { ResourceDetailFact, ResourceDetailResource } from './detail-resource.vue'

/** An application as API v6 returns it: the fields the summary card can show. */
export interface AzionApplication {
  /** Application id; the page builds its routes from it. */
  id: string | number
  /** Application name. */
  name: string
  /** Who changed the application last. */
  last_editor: string
  /** When the application changed last, as an ISO time. */
  last_modified: string
}

export const AZION_APPLICATION_UNAVAILABLE: readonly ResourceDetailFact[] = [
  'deployment',
  'domains',
  'status',
  'created',
  'framework'
]

export const toResourceDetailResource = (
  application: AzionApplication
): ResourceDetailResource => ({
  name: application.name,
  domain: '',
  deploymentId: '',
  environment: '',
  status: '',
  statusSeverity: 'neutral',
  createdAt: new Date(application.last_modified),
  createdBy: application.last_editor,
  framework: '',
  frameworkIcon: '',
  unavailable: [...AZION_APPLICATION_UNAVAILABLE],
  modifiedAt: application.last_modified,
  modifiedBy: application.last_editor
})
