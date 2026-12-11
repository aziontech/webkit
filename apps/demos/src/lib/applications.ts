import { ref } from 'vue'

import { sampleSourceChanges, sampleSourceFiles } from '../blocks/detail-source.sample'
import type { DetailSourceChange, DetailSourceFile } from '../blocks/detail-source.vue'
import type { CacheSetting } from '../blocks/detail-version.detail-version-cache'
import type {
  DeviceGroup,
  FunctionInstance,
  VersionDetailItem
} from '../blocks/detail-version.detail-version-lists'
import {
  sampleCacheSettings,
  sampleDeviceGroups,
  sampleFunctionInstances,
  sampleNow,
  sampleSettings,
  sampleVersions
} from '../blocks/detail-version.sample'
import type {
  VersionDetailSettings,
  VersionDetailState,
  VersionDetailVersion
} from '../blocks/detail-version.vue'
import type { ApplicationBuildSettings } from '../blocks/resource-detail-application-build-form.vue'
import { sampleApplications } from '../blocks/view-card.sample'
import type { CardViewApplication } from '../blocks/view-card.vue'
import { account } from './navigation'
import {
  type Workload,
  type WorkloadDeployment,
  type WorkloadEnvironment,
  workloads
} from './workloads'

export type Application = CardViewApplication

export interface ApplicationVersionContent {
  settings: VersionDetailSettings
  deviceGroups: DeviceGroup[]
  cacheSettings: CacheSetting[]
  functionInstances: FunctionInstance[]
  files: DetailSourceFile[]
}

const HOUR = 3_600_000
const REFERENCE = Date.now()
const DURATIONS = ['58s', '1m 12s', '41s', '99s', '1m 04s', '72s']

export type ApplicationSource = 'git' | 'cli' | 'drop' | 'platform'

export interface ApplicationOrigin {
  source: ApplicationSource
  repository: string
  branch: string
}

interface ApplicationProfile extends Partial<Omit<Application, 'id' | 'name'>> {
  source: ApplicationSource
  branch?: string
}

const PROFILES: Record<string, ApplicationProfile> = {
  storefront: { source: 'git' },
  checkout: { source: 'git' },
  blog: { source: 'drop', status: 'Active', requests: 64000 },
  docs: { source: 'cli' },
  'status-page': { source: 'drop', framework: 'html' },
  'image-resizer': { source: 'cli', framework: 'javascript' },
  'auth-gateway': { source: 'git', framework: 'typescript' },
  landing: { source: 'drop' },
  api: { source: 'cli', framework: 'typescript' },
  search: { source: 'git' },
  webhooks: { source: 'platform', framework: 'javascript', status: 'Inactive', requests: 0 },
  reports: { source: 'cli' },
  media: { source: 'git', branch: 'develop' },
  admin: { source: 'platform' }
}

function profileOf(item: Application): Application {
  const {
    source: _source,
    branch: _branch,
    ...overrides
  } = PROFILES[item.name] ?? {
    source: 'platform'
  }
  return { ...item, ...overrides }
}

export const applications = ref<Application[]>(sampleApplications.map(profileOf))

const originByApplication = ref<Record<string, ApplicationOrigin>>(
  Object.fromEntries(
    applications.value.map((item) => {
      const profile = PROFILES[item.name] ?? { source: 'platform' as const }
      const git = profile.source === 'git'
      return [
        item.name,
        {
          source: profile.source,
          repository: git ? `acme/${item.name}` : '',
          branch: git ? (profile.branch ?? 'main') : ''
        }
      ]
    })
  )
)

export function applicationOrigin(name: string): ApplicationOrigin {
  return originByApplication.value[name] ?? { source: 'platform', repository: '', branch: '' }
}

export const applicationRepository = (name: string) => applicationOrigin(name).repository

export function connectApplicationRepository(name: string) {
  const branch = applicationBuild(name).productionBranch
  originByApplication.value = {
    ...originByApplication.value,
    [name]: { source: 'git', repository: `acme/${name}`, branch }
  }
}

export function findApplication(name: unknown): Application | undefined {
  return applications.value.find((item) => item.name === String(name))
}

export function removeApplications(removed: Application[]) {
  const ids = new Set(removed.map((item) => item.id))
  applications.value = applications.value.filter((item) => !ids.has(item.id))
}

const workloadByApplication = ref<Record<string, string>>(
  Object.fromEntries(
    applications.value.map((item, index) => [
      item.name,
      (
        workloads.value.find((workload) => workload.name === item.name) ??
        workloads.value[index % workloads.value.length]
      ).name
    ])
  )
)

export function applicationWorkload(name: string): Workload | undefined {
  const workload = workloadByApplication.value[name]
  return workloads.value.find((item) => item.name === workload) ?? workloads.value[0]
}

export const applicationPath = (name: string) => `/app/applications/${encodeURIComponent(name)}`

export const applicationVersionPath = (name: string, versionId: string) =>
  `${applicationPath(name)}/versions/${encodeURIComponent(versionId)}`

export const applicationDeploymentPath = (name: string, id: string) =>
  `${applicationPath(name)}/deployments/${encodeURIComponent(id)}`

const VERSION_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'

function versionIdOf(seed: string): string {
  let hash = 2166136261
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0
  let id = 'A'
  for (let step = 0; step < 7; step += 1) {
    hash = Math.imul(hash ^ (hash >>> 13), 2654435761) >>> 0
    id += VERSION_ALPHABET[hash % VERSION_ALPHABET.length]
  }
  return id
}

function seedVersions(application: Application, index: number): VersionDetailVersion[] {
  const versions = sampleVersions.map((entry, slot) => {
    const id = index === 0 ? entry.id : versionIdOf(`${application.name}:${slot}`)
    return { ...entry, id, name: id }
  })
  const unpromoted = versions.map((entry) =>
    entry.state === 'deployed' ? { ...entry, state: 'ready' as const } : entry
  )
  if (application.status === 'Inactive') return unpromoted.slice(0, 3)
  const promoted = index === 0 ? 1 : 2 + (index % 3)
  return unpromoted.map((entry, slot) =>
    slot === promoted ? { ...entry, state: 'deployed' as const } : entry
  )
}

const versionsByApplication = ref<Record<string, VersionDetailVersion[]>>(
  Object.fromEntries(
    applications.value.map((item, index) => [item.name, seedVersions(item, index)])
  )
)

export function applicationVersions(name: string): VersionDetailVersion[] {
  return versionsByApplication.value[name] ?? []
}

export function findApplicationVersion(
  name: string,
  versionId: unknown
): VersionDetailVersion | undefined {
  return applicationVersions(name).find((entry) => entry.id === String(versionId))
}

export function workingVersion(name: string): VersionDetailVersion | undefined {
  const versions = applicationVersions(name)
  return (
    versions.find((entry) => entry.state === 'draft' || entry.state === 'failed') ?? versions[0]
  )
}

export function deployedVersion(name: string): VersionDetailVersion | undefined {
  return applicationVersions(name).find((entry) => entry.state === 'deployed')
}

function setVersions(name: string, versions: VersionDetailVersion[]) {
  versionsByApplication.value = { ...versionsByApplication.value, [name]: versions }
}

const contentKey = (name: string, versionId: string) => `${name}/${versionId}`

const copySettings = (settings: VersionDetailSettings): VersionDetailSettings => ({
  ...settings,
  modules: { ...settings.modules }
})

function seedContent(name: string, oldest: boolean): ApplicationVersionContent {
  return {
    settings: copySettings({ ...sampleSettings, name }),
    deviceGroups: sampleDeviceGroups.map((entry) => ({ ...entry })),
    cacheSettings: sampleCacheSettings.map((entry) => ({ ...entry })),
    functionInstances: sampleFunctionInstances.map((entry) => ({ ...entry })),
    files: (oldest ? sampleSourceFiles : sampleSourceChanges).map((file) => ({ ...file }))
  }
}

const contentByVersion = ref<Record<string, ApplicationVersionContent>>(
  Object.fromEntries(
    Object.entries(versionsByApplication.value).flatMap(([name, versions]) =>
      versions.map((entry, slot) => [
        contentKey(name, entry.id),
        seedContent(name, slot === versions.length - 1)
      ])
    )
  )
)

const EMPTY_CONTENT: ApplicationVersionContent = {
  settings: copySettings(sampleSettings),
  deviceGroups: [],
  cacheSettings: [],
  functionInstances: [],
  files: []
}

export function versionContent(name: string, versionId: string): ApplicationVersionContent {
  return contentByVersion.value[contentKey(name, versionId)] ?? EMPTY_CONTENT
}

function patchContent(name: string, versionId: string, patch: Partial<ApplicationVersionContent>) {
  const key = contentKey(name, versionId)
  contentByVersion.value = {
    ...contentByVersion.value,
    [key]: { ...versionContent(name, versionId), ...patch }
  }
}

const LIST_KEYS = {
  'device-groups': 'deviceGroups',
  'cache-settings': 'cacheSettings',
  'functions-instances': 'functionInstances'
} as const

let nextRecordId = 9100

type ListRecord = VersionDetailItem['record']

export function submitVersionItem(name: string, versionId: string, item: VersionDetailItem) {
  const key = LIST_KEYS[item.list]
  const records = versionContent(name, versionId)[key] as ListRecord[]
  const stamped = {
    ...item.record,
    id: item.record.id || String((nextRecordId += 1)),
    author: account.name,
    authorAvatar: account.src,
    modifiedAt: new Date(sampleNow).toISOString()
  }
  const known = records.some((entry) => entry.id === stamped.id)
  patchContent(name, versionId, {
    [key]: known
      ? records.map((entry) => (entry.id === stamped.id ? stamped : entry))
      : [stamped, ...records]
  })
}

export function removeVersionItem(name: string, versionId: string, item: VersionDetailItem) {
  const key = LIST_KEYS[item.list]
  const records = versionContent(name, versionId)[key] as ListRecord[]
  patchContent(name, versionId, {
    [key]: records.filter((entry) => entry.id !== item.record.id)
  })
}

export function saveVersionSettings(
  name: string,
  versionId: string,
  settings: VersionDetailSettings
) {
  patchContent(name, versionId, { settings: copySettings(settings) })
}

export function saveVersionSource(name: string, versionId: string, changes: DetailSourceChange[]) {
  const edited = new Map(changes.map((change) => [change.path, change.code]))
  patchContent(name, versionId, {
    files: versionContent(name, versionId).files.map((file) => {
      const code = edited.get(file.path)
      if (code === undefined) return file
      return { ...file, code, original: file.original ?? file.code }
    })
  })
}

export function setVersionComment(name: string, versionId: string, comment: string) {
  setVersions(
    name,
    applicationVersions(name).map((entry) =>
      entry.id === versionId ? { ...entry, comment } : entry
    )
  )
}

export function setVersionState(name: string, versionId: string, state: VersionDetailState) {
  setVersions(
    name,
    applicationVersions(name).map((entry) => {
      if (entry.id === versionId) return { ...entry, state }
      if (state === 'deployed' && entry.state === 'deployed') return { ...entry, state: 'ready' }
      return entry
    })
  )
}

export function addVersion(name: string, sourceId: string): VersionDetailVersion {
  const source = findApplicationVersion(name, sourceId)
  const id = `A${Date.now().toString(36).toUpperCase().slice(-7)}`
  const version: VersionDetailVersion = {
    id,
    name: id,
    state: 'draft',
    comment: source ? `Copy of ${source.name}` : 'New version',
    author: account.name,
    authorAvatar: account.src,
    createdAt: new Date(sampleNow).toISOString()
  }
  const copied = versionContent(name, sourceId)
  contentByVersion.value = {
    ...contentByVersion.value,
    [contentKey(name, id)]: {
      settings: copySettings(copied.settings),
      deviceGroups: copied.deviceGroups.map((entry) => ({ ...entry })),
      cacheSettings: copied.cacheSettings.map((entry) => ({ ...entry })),
      functionInstances: copied.functionInstances.map((entry) => ({ ...entry })),
      files: copied.files.map((file) => ({ path: file.path, code: file.code }))
    }
  }
  setVersions(name, [version, ...applicationVersions(name)])
  return version
}

export function deleteVersion(name: string, versionId: string) {
  setVersions(
    name,
    applicationVersions(name).filter((entry) => entry.id !== versionId)
  )
}

const STATE_STATUS: Partial<Record<VersionDetailState, WorkloadDeployment['status']>> = {
  deployed: 'Ready',
  ready: 'Ready',
  archived: 'Ready',
  failed: 'Error',
  building: 'Building',
  deploying: 'Building'
}

function seedDeployments(application: Application, index: number): WorkloadDeployment[] {
  if (application.status === 'Inactive') return []
  return applicationVersions(application.name)
    .filter((entry) => entry.state !== 'draft')
    .slice(0, 5)
    .map((entry, slot): WorkloadDeployment => {
      const failed = slot === 1 && index % 3 === 1 && entry.state !== 'deployed'
      const status = failed ? 'Error' : (STATE_STATUS[entry.state] ?? 'Ready')
      return {
        id: `dep-${application.id}-${slot + 1}`,
        version: entry.name,
        current: entry.state === 'deployed',
        status,
        duration: status === 'Ready' ? DURATIONS[(index + slot) % DURATIONS.length] : '',
        type: 'Application',
        environment:
          entry.state === 'deployed' || (slot > 0 && slot % 2 === 0) ? 'Production' : 'Preview',
        author: slot === 0 ? application.owner : entry.author,
        deployedAt: new Date(REFERENCE - (index + 1) * HOUR - slot * 19 * HOUR)
      }
    })
}

const deploymentsByApplication = ref<Record<string, WorkloadDeployment[]>>(
  Object.fromEntries(
    applications.value.map((item, index) => [item.name, seedDeployments(item, index)])
  )
)

export function applicationDeployments(name: string): WorkloadDeployment[] {
  return deploymentsByApplication.value[name] ?? []
}

export function findApplicationDeployment(
  name: unknown,
  id: unknown
): WorkloadDeployment | undefined {
  return applicationDeployments(String(name)).find((row) => row.id === String(id))
}

export function currentDeployment(name: string): WorkloadDeployment | undefined {
  return applicationDeployments(name).find((row) => row.current)
}

export function recordApplicationDeployment(
  name: string,
  versionName: string,
  environment: WorkloadEnvironment = 'Production'
): WorkloadDeployment {
  const application = findApplication(name)
  const previous = applicationDeployments(name)
  const production = environment === 'Production'
  const row: WorkloadDeployment = {
    id: `dep-${application?.id ?? name}-${previous.length + 1}`,
    version: versionName,
    current: production,
    status: 'Ready',
    duration: DURATIONS[previous.length % DURATIONS.length],
    type: 'Application',
    environment,
    author: account.name,
    deployedAt: new Date()
  }
  deploymentsByApplication.value = {
    ...deploymentsByApplication.value,
    [name]: [row, ...previous.map((item) => (production ? { ...item, current: false } : item))]
  }
  if (production)
    applications.value = applications.value.map((item) =>
      item.name === name && item.status === 'Inactive' ? { ...item, status: 'Active' } : item
    )
  return row
}

export function applicationModifiedAt(name: string): Date {
  const deployment = applicationDeployments(name)[0]
  if (deployment) return deployment.deployedAt
  const version = applicationVersions(name)[0]
  return version ? new Date(version.createdAt) : new Date(REFERENCE)
}

export function cloneApplication(name: string): Application | undefined {
  const source = findApplication(name)
  if (!source) return undefined
  const taken = new Set(applications.value.map((item) => item.name))
  let copyName = `${source.name}-copy`
  for (let n = 2; taken.has(copyName); n += 1) copyName = `${source.name}-copy-${n}`
  const copy: Application = {
    ...source,
    id: `app-${Date.now().toString(36)}`,
    name: copyName,
    status: 'Inactive',
    requests: 0
  }
  const [latest] = applicationVersions(name)
  if (latest) {
    const version: VersionDetailVersion = {
      ...latest,
      state: 'draft',
      comment: `Copy of ${source.name}`,
      author: account.name,
      authorAvatar: account.src,
      createdAt: new Date(sampleNow).toISOString()
    }
    const content = versionContent(name, latest.id)
    contentByVersion.value = {
      ...contentByVersion.value,
      [contentKey(copyName, version.id)]: {
        settings: copySettings({ ...content.settings, name: copyName }),
        deviceGroups: content.deviceGroups.map((entry) => ({ ...entry })),
        cacheSettings: content.cacheSettings.map((entry) => ({ ...entry })),
        functionInstances: content.functionInstances.map((entry) => ({ ...entry })),
        files: content.files.map((file) => ({ path: file.path, code: file.code }))
      }
    }
    setVersions(copyName, [version])
  }
  workloadByApplication.value = {
    ...workloadByApplication.value,
    [copyName]: workloadByApplication.value[name] ?? ''
  }
  originByApplication.value = {
    ...originByApplication.value,
    [copyName]: { ...applicationOrigin(name) }
  }
  const index = applications.value.findIndex((item) => item.name === name)
  applications.value = [
    ...applications.value.slice(0, index + 1),
    copy,
    ...applications.value.slice(index + 1)
  ]
  return copy
}

export function deployVersion(name: string, versionId: string): WorkloadDeployment | undefined {
  const version = findApplicationVersion(name, versionId)
  if (!version) return undefined
  setVersionState(name, versionId, 'deployed')
  return recordApplicationDeployment(name, version.name)
}

const BUILD_DEFAULTS: ApplicationBuildSettings = {
  productionBranch: 'main',
  productionBranchMatch: 'is',
  previewBranch: 'develop',
  previewBranchMatch: 'is',
  buildCommand: '',
  buildCommandOverride: false,
  deployCommand: '',
  deployCommandOverride: false
}

const buildByApplication = ref<Record<string, ApplicationBuildSettings>>({})

export function applicationBuild(name: string): ApplicationBuildSettings {
  const saved = buildByApplication.value[name]
  if (saved) return { ...saved }
  const branch = originByApplication.value[name]?.branch || BUILD_DEFAULTS.productionBranch
  return {
    ...BUILD_DEFAULTS,
    productionBranch: branch,
    previewBranch:
      branch === BUILD_DEFAULTS.previewBranch ? 'staging' : BUILD_DEFAULTS.previewBranch
  }
}

export function saveApplicationBuild(name: string, settings: ApplicationBuildSettings) {
  buildByApplication.value = { ...buildByApplication.value, [name]: { ...settings } }
  const origin = applicationOrigin(name)
  if (origin.source === 'git')
    originByApplication.value = {
      ...originByApplication.value,
      [name]: { ...origin, branch: settings.productionBranch }
    }
}
