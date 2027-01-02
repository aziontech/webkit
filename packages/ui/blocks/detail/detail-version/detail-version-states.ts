import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type {
  VersionDetailAction,
  VersionDetailState,
  VersionDetailTab,
  VersionDetailTabItem,
  VersionDetailVersion
} from './detail-version.vue'
import type { VersionCopy } from './version-copy'

/** How a version state reads as a tag. */
export interface VersionDetailStateTag {
  /** Tag label. */
  label: string
  /** Tag severity. */
  severity?: TagSeverity
  /** Tag variant. */
  variant?: TagVariant
  /** Tag glyph, or an empty string. */
  icon: string
  /** The state is still in progress. */
  loading?: boolean
}

const STATE_TAGS: Record<VersionDetailState, Omit<VersionDetailStateTag, 'label'>> = {
  draft: { severity: 'warning', icon: 'az az-file-pen' },
  building: { severity: 'info', icon: '', loading: true },
  failed: { severity: 'danger', icon: '' },
  ready: { severity: 'success', icon: '' },
  deploying: { severity: 'info', icon: '', loading: true },
  deployed: { variant: 'primary', icon: '' },
  archived: { severity: 'neutral', icon: 'az az-archive' },
  unknown: { severity: 'neutral', icon: '' }
}

const STATE_LABELS = {
  draft: 'stateDraft',
  building: 'stateBuilding',
  failed: 'stateFailed',
  ready: 'stateReady',
  deploying: 'stateDeploying',
  deployed: 'stateDeployed',
  archived: 'stateArchived',
  unknown: 'stateUnknown'
} as const satisfies Record<VersionDetailState, keyof VersionCopy>

export const creatingTag = (copy: VersionCopy): VersionDetailStateTag => ({
  label: copy.stateCreating,
  severity: 'neutral',
  icon: ''
})

export const tagFor = (entry: VersionDetailVersion, copy: VersionCopy): VersionDetailStateTag => ({
  ...STATE_TAGS[entry.state],
  label: copy[STATE_LABELS[entry.state]]
})

export const versionTabs = (copy: VersionCopy): VersionDetailTabItem[] => [
  { value: 'main-settings', label: copy.tabMainSettings },
  { value: 'source', label: copy.tabSource },
  { value: 'device-groups', label: copy.tabDeviceGroups },
  { value: 'cache-settings', label: copy.tabCacheSettings },
  { value: 'functions-instances', label: copy.tabFunctionsInstances },
  { value: 'rules-engine', label: copy.tabRulesEngine }
]

const BUILT_IN_TABS: VersionDetailTab[] = [
  'source',
  'device-groups',
  'cache-settings',
  'functions-instances'
]

export const saveActions = (deploysOnBuild: boolean, copy: VersionCopy): VersionDetailAction[] => [
  deploysOnBuild
    ? { label: copy.buildAndDeploy, value: 'deploy' }
    : { label: copy.saveAndBuild, value: 'build' },
  { label: copy.save, value: 'save' }
]

export const unknownVersion = (id: string): VersionDetailVersion => ({
  name: id,
  id,
  state: 'ready',
  comment: '',
  author: '',
  createdAt: ''
})

export const ADD_VERSION = '__create-version__'
export const ADD_ENVIRONMENT = '__create-environment__'

const READONLY_NOTICES = {
  draft: 'readonlyDraft',
  building: 'readonlyBuilding',
  failed: 'readonlyFailed',
  ready: 'readonlyReady',
  deploying: 'readonlyDeploying',
  deployed: 'readonlyDeployed',
  archived: 'readonlyArchived',
  unknown: 'readonlyUnknown'
} as const satisfies Record<VersionDetailState, keyof VersionCopy>

export const isLiveUnknown = (
  viewed: VersionDetailVersion,
  version: VersionDetailVersion,
  reason: string
): boolean => viewed.state === 'ready' && (reason !== '' || version.id === viewed.id)

export const isNewBuild = (
  viewed: VersionDetailVersion,
  versions: VersionDetailVersion[]
): boolean =>
  viewed.state === 'ready' &&
  versions.findIndex((entry) => entry.id === viewed.id) <
    versions.findIndex((entry) => entry.state === 'deployed')

export const readonlyNotice = (
  state: VersionDetailState,
  reason: string,
  copy: VersionCopy,
  toDeploy = false
): string => reason || (toDeploy ? copy.readonlyBuilt : copy[READONLY_NOTICES[state]])

export const hasPanel = (tab: VersionDetailTab, slotted: boolean) =>
  slotted || BUILT_IN_TABS.includes(tab)

export const defaultTrail = (resource: { name: string; href: string }, copy: VersionCopy) => [
  { label: copy.resourcesCrumb, href: '/resources' },
  ...(resource.name ? [{ label: resource.name, href: resource.href }] : [])
]
