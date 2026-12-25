import type { VersionActionId, VersionSaveAction, VersionState } from './lib/version-actions'

export type {
  VersionDetailItem,
  VersionDetailList,
  VersionDetailLists
} from './detail-version-lists'

/** Where a version is in its life: draft and failed are editable; building, ready, deploying, deployed, archived and unknown are read-only. */
export type VersionDetailState = VersionState

/** A tab of the version workspace. */
export type VersionDetailTab =
  | 'main-settings'
  | 'source'
  | 'device-groups'
  | 'cache-settings'
  | 'functions-instances'
  | 'rules-engine'

/** A tab of the version tab bar. */
export interface VersionDetailTabItem {
  /** The tab, also the name of the slot that holds its panel. */
  value: VersionDetailTab
  /** The tab label. */
  label: string
}

/** A crumb of the trail before the version switcher. */
export interface VersionDetailCrumb {
  /** Crumb label. */
  label: string
  /** Link of the crumb; left out, it is plain text. */
  href?: string
}

/** What a save from the version bar asks for. */
export type VersionDetailSaveAction = VersionSaveAction

/** An action of the version bar that has no event of its own. */
export type VersionDetailActionId = Extract<
  VersionActionId,
  'deploy' | 'archive' | 'delete-version'
>

/** The payload of the action event. */
export interface VersionDetailActionRequest {
  /** The action picked. */
  action: VersionDetailActionId
  /** The version it acts on. */
  versionId: string
}

/** A save action of the version bar's split button. */
export interface VersionDetailAction {
  /** The action the save event carries. */
  value: VersionDetailSaveAction
  /** The button or menu label: Save, Save and build, Build and deploy. */
  label: string
}

/** The resource the version belongs to. */
export interface VersionDetailResource {
  /** Resource name, shown in the trail and in the page links. */
  name: string
  /** Link to the resource page. */
  href: string
}

/** One version of the resource. */
export interface VersionDetailVersion {
  /** Version id, used in the route. */
  id: string
  /** Version name shown in the trail and the history. */
  name: string
  /** Lifecycle state; it decides whether the page is editable. */
  state: VersionDetailState
  /** The version description. */
  comment: string
  /** Who created the version. */
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  /** When it was created, as an ISO 8601 string. */
  createdAt: string
  /** Creation date shown in the tab row of a built version. */
  createdOn?: string
}

/** The values of the Settings tab. */
export interface VersionDetailSettings {
  /** Resource name. */
  name: string
  /** Whether the resource serves traffic. */
  active: boolean
  /** Module switches, keyed by module key. */
  modules: Record<string, boolean>
}

/** One setting a revert changes. */
export interface VersionDetailChange {
  /** Setting name. */
  setting: string
  /** Value on the deployed version. */
  from: string
  /** Value after the revert. */
  to: string
}

/** What reverting to the viewed version changes against the deployed one. */
export interface VersionDetailRevertDiff {
  /** The settings that change. */
  settings: VersionDetailChange[]
  /** Rules the revert adds. */
  rulesAdded: number
  /** Rules the revert removes. */
  rulesRemoved: number
  /** One sentence on the rules that change. */
  rulesNote: string
}

/** An environment the resource deploys to. */
export interface VersionDetailEnvironment {
  /** Environment name. */
  name: string
  /** Deployment policy shown as its tag. */
  policy: string
  /** Id of the version live there, or an empty string. */
  serves: string
}

/** The payload of a save from the version bar. */
export interface VersionDetailSave {
  /** The save action picked in the split button. */
  action: VersionDetailSaveAction
  /** The settings as edited. */
  settings: VersionDetailSettings
}
