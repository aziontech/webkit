import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type {
  VersionDetailAction,
  VersionDetailState,
  VersionDetailTab,
  VersionDetailTabItem,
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
  /** The state is still in progress. */
  loading?: boolean
}

const STATE_TAGS: Record<VersionDetailState, VersionDetailStateTag> = {
  draft: { label: 'Draft', severity: 'warning', icon: 'az az-file-pen' },
  building: { label: 'Building', severity: 'info', icon: '', loading: true },
  failed: { label: 'Build failed', severity: 'danger', icon: '' },
  ready: { label: 'Ready', severity: 'success', icon: '' },
  deploying: { label: 'Deploying', severity: 'info', icon: '', loading: true },
  deployed: { label: 'Deployed', variant: 'primary', icon: '' },
  archived: { label: 'Archived', severity: 'neutral', icon: 'az az-archive' }
}

export const CREATING_TAG: VersionDetailStateTag = {
  label: 'Creating',
  severity: 'neutral',
  icon: ''
}

export const tagFor = (entry: VersionDetailVersion): VersionDetailStateTag =>
  STATE_TAGS[entry.state]

export const VERSION_TABS: VersionDetailTabItem[] = [
  { value: 'main-settings', label: 'Settings' },
  { value: 'source', label: 'Source' },
  { value: 'device-groups', label: 'Device Groups' },
  { value: 'cache-settings', label: 'Cache Settings' },
  { value: 'functions-instances', label: 'Functions Instances' },
  { value: 'rules-engine', label: 'Rules Engine' }
]

const BUILT_IN_TABS: VersionDetailTab[] = [
  'source',
  'device-groups',
  'cache-settings',
  'functions-instances'
]

export const saveActions = (deploysOnBuild: boolean): VersionDetailAction[] => [
  deploysOnBuild
    ? { label: 'Build and deploy', value: 'deploy' }
    : { label: 'Save and build', value: 'build' },
  { label: 'Save', value: 'save' }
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

export const hasPanel = (tab: VersionDetailTab, slotted: boolean) =>
  slotted || BUILT_IN_TABS.includes(tab)

export const defaultTrail = (resource: { name: string; href: string }) => [
  { label: 'Resources', href: '/resources' },
  { label: resource.name, href: resource.href }
]
