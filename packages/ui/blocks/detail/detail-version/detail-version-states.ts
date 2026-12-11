import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type {
  VersionDetailState,
  VersionDetailTab,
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
}

const STATE_TAGS: Record<VersionDetailState, Omit<VersionDetailStateTag, 'label'>> = {
  draft: { severity: 'warning', icon: 'az az-file-pen' },
  deployed: { variant: 'primary', icon: '' },
  ready: { severity: 'success', icon: '' },
  unknown: { severity: 'neutral', icon: '' }
}

const STATE_LABELS = {
  draft: 'stateDraft',
  deployed: 'stateDeployed',
  ready: 'stateReady',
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

export const versionTabs = (copy: VersionCopy): { value: VersionDetailTab; label: string }[] => [
  { value: 'main-settings', label: copy.tabMainSettings },
  { value: 'source', label: copy.tabSource },
  { value: 'device-groups', label: copy.tabDeviceGroups },
  { value: 'cache-settings', label: copy.tabCacheSettings },
  { value: 'functions-instances', label: copy.tabFunctionsInstances },
  { value: 'rules-engine', label: copy.tabRulesEngine }
]

export const ADD_VERSION = '__create-version__'
export const ADD_ENVIRONMENT = '__create-environment__'

const READONLY_NOTICES = {
  draft: 'readonlyDraft',
  deployed: 'readonlyDeployed',
  ready: 'readonlyReady',
  unknown: 'readonlyUnknown'
} as const satisfies Record<VersionDetailState, keyof VersionCopy>

export const isLiveUnknown = (
  viewed: VersionDetailVersion,
  version: VersionDetailVersion,
  reason: string
): boolean => viewed.state === 'ready' && (reason !== '' || version.id === viewed.id)

export const readonlyNotice = (
  state: VersionDetailState,
  reason: string,
  copy: VersionCopy,
  liveUnknown = false
): string => reason || (liveUnknown ? copy.readonlyBuilt : copy[READONLY_NOTICES[state]])
