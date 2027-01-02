import { computed, ref } from 'vue'

import type { HomeDashboardResource } from '../blocks/dashboard-home.vue'
import { applications, domains } from './products'
import { findResource, type Resource, workloads } from './store'

type OpenedKind = 'Workload' | 'Resource' | 'Domain'

interface Opened {
  kind: OpenedKind
  id: string
}

const PANEL_ROWS = 5

const ICONS = {
  Workload: 'az az-workloads',
  Application: 'az az-applications',
  Domain: 'az az-domains',
  Resource: 'az az-applications'
}

const opened = ref<Opened[]>([
  { kind: 'Resource', id: '1020655' },
  { kind: 'Domain', id: 'shop' },
  ...workloads.value.slice(0, 3).map(({ id }): Opened => ({ kind: 'Workload', id }))
])

export function rememberOpened(id: string) {
  const kind: OpenedKind = findResource(id)?.workload ? 'Workload' : 'Resource'
  opened.value = [{ kind, id }, ...opened.value.filter((item) => item.id !== id)]
}

const workloadRow = ({ id, name }: Resource): HomeDashboardResource => ({
  id,
  name,
  href: `/console/projects/${id}`,
  typeLabel: 'Workload',
  icon: ICONS.Workload
})

const domainRows = computed<HomeDashboardResource[]>(() =>
  domains.value.map((domain) => ({
    id: domain.id,
    name: domain.domain,
    href: `/console/domains/${domain.id}`,
    typeLabel: 'Domain',
    icon: ICONS.Domain
  }))
)

function openedRow({ kind, id }: Opened): HomeDashboardResource[] {
  if (kind === 'Domain') return domainRows.value.filter((row) => row.id === id)
  const record = findResource(id)
  if (!record) return []
  if (kind === 'Workload') return [workloadRow(record)]
  return [
    {
      id,
      name: record.name,
      href: `/console/resources/${id}`,
      typeLabel: 'Resource',
      icon: ICONS.Resource
    }
  ]
}

export const homeWorkloads = computed(() => workloads.value.slice(0, PANEL_ROWS).map(workloadRow))

export const homeApplications = computed<HomeDashboardResource[]>(() =>
  applications.value.slice(0, PANEL_ROWS).map((application) => ({
    id: application.id,
    name: application.name,
    href: `/console/applications/${application.id}`,
    typeLabel: 'Application',
    icon: ICONS.Application
  }))
)

export const homeDomains = computed(() => [...domainRows.value].reverse().slice(0, PANEL_ROWS))

export const homeRecents = computed(() => opened.value.flatMap(openedRow).slice(0, PANEL_ROWS))
