import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type {
  VersionDetailState,
  VersionDetailTab,
  VersionDetailVersion
} from './detail-version.vue'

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

const STATE_TAGS: Record<VersionDetailState, VersionDetailStateTag> = {
  draft: { label: 'Draft', severity: 'warning', icon: 'az az-file-pen' },
  deployed: { label: 'Deployed', variant: 'primary', icon: '' },
  ready: { label: 'Ready', severity: 'success', icon: '' },
  unknown: { label: 'Unknown state', severity: 'neutral', icon: '' }
}

export const CREATING_TAG: VersionDetailStateTag = {
  label: 'Creating',
  severity: 'neutral',
  icon: ''
}

export const tagFor = (entry: VersionDetailVersion): VersionDetailStateTag =>
  STATE_TAGS[entry.state]

export const VERSION_TABS: { value: VersionDetailTab; label: string }[] = [
  { value: 'main-settings', label: 'Settings' },
  { value: 'source', label: 'Source' },
  { value: 'device-groups', label: 'Device Groups' },
  { value: 'cache-settings', label: 'Cache Settings' },
  { value: 'functions-instances', label: 'Functions Instances' },
  { value: 'rules-engine', label: 'Rules Engine' }
]

export const ADD_VERSION = '__create-version__'
export const ADD_ENVIRONMENT = '__create-environment__'

const READONLY_NOTICES: Record<VersionDetailState, string> = {
  draft: '',
  deployed:
    'This version is deployed, so its settings are read-only. Add a version to change them, then deploy it.',
  ready:
    'This is an earlier version, so its settings are read-only. Add a version to change them, or revert to this one.',
  unknown:
    'The state of this version is not known, so its settings are read-only. Add a version to change them.'
}

export const readonlyNotice = (state: VersionDetailState, reason: string): string =>
  reason || READONLY_NOTICES[state]
