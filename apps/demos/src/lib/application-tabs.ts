import { ref } from 'vue'

import { sampleProject } from '../blocks/edit-resource.sample'
import type { EditResourceProject } from '../blocks/edit-resource.vue'
import type { CardViewApplication } from '../blocks/view-card.vue'
import { updateApplication } from './products'
import { servingDeployment, versionsOf } from './resource-tabs'
import type { Resource } from './store'

const bindings = ref<Record<string, Record<string, string>>>({})

const modules = ref<Record<string, Record<string, boolean>>>({})

export function applicationProject(application: CardViewApplication): Resource {
  const created = new Date(Date.UTC(2026, 9, 12, 14, 30))
  return {
    id: application.id,
    name: application.name,
    domain: application.domain,
    domains: [application.domain],
    status: 'Live',
    owner: application.owner ?? '',
    modifiedAt: created,
    createdAt: created,
    dnssec: false,
    deployed: true,
    workload: false
  }
}

export function activeVersionOf(application: CardViewApplication): string {
  const project = applicationProject(application)
  const active = versionsOf(project).find((row) => row.state === 'active')
  return active?.name ?? servingDeployment(project)?.version ?? ''
}

export const bindingsOf = (id: string): Record<string, string> =>
  bindings.value[id] ?? { firewall: 'edge-guard', function: '' }

export function applyBindings(id: string, changes: Record<string, string>) {
  bindings.value = { ...bindings.value, [id]: { ...bindingsOf(id), ...changes } }
}

export const settingsOf = (application: CardViewApplication): EditResourceProject => ({
  name: application.name,
  active: application.status !== 'Inactive',
  modules: { ...(modules.value[application.id] ?? sampleProject.modules) }
})

export function saveSettings(application: CardViewApplication, values: EditResourceProject) {
  modules.value = { ...modules.value, [application.id]: { ...values.modules } }
  const running = application.status === 'Inactive' ? 'Active' : application.status
  updateApplication(application.id, {
    name: values.name.trim(),
    status: values.active ? running : 'Inactive'
  })
}
