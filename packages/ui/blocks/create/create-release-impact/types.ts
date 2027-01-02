/** The kind of resource a card or a dependency row deploys. */
export type ReleaseImpactResourceType =
  | 'service'
  | 'policy'
  | 'storage'
  | 'errorPage'
  | 'module'
  | 'integration'

/** One version a resource can deploy at. */
export interface ReleaseImpactVersion {
  /** Version identifier. */
  id: string
  /** The latest Ready version. */
  current?: boolean
  /** When it was built, as an ISO 8601 string. */
  builtAt: string
}

/** A dependency row inside a resource card. */
export interface ReleaseImpactDependency {
  /** Resource name. */
  name: string
  /** The version it deploys at, or latest to track the latest Ready one. */
  versionId: string
  /** The versions it can deploy at. */
  versions: ReleaseImpactVersion[]
  /** Other services that use the same resource. */
  sharedWith?: string[]
}

/** The dependencies of one type under a resource card. */
export interface ReleaseImpactDependencyGroup {
  /** The dependency type, which names the group. */
  type: ReleaseImpactResourceType
  /** The dependencies. */
  rows: ReleaseImpactDependency[]
}

/** One resource the release deploys. */
export interface ReleaseImpactResource {
  /** The resource type, unique per release. */
  type: ReleaseImpactResourceType
  /** Resource name. */
  name: string
  /** The release cannot leave it out. */
  required?: boolean
  /** A switch can leave it out of the release. */
  canToggle?: boolean
  /** It deploys as it is, with no version to pick. */
  readonly?: boolean
  /** It is part of the release. */
  enabled: boolean
  /** A line shown while it is left out. */
  note?: string
  /** The version it deploys at, or latest to track the latest Ready one; empty when it has none. */
  versionId: string
  /** The versions it can deploy at; empty when it has no Ready version. */
  versions: ReleaseImpactVersion[]
  /** Where to build a version of it, shown as a link while it has no Ready version; empty hides the link. */
  buildHref?: string
  /** Its dependencies, grouped by type. */
  groups: ReleaseImpactDependencyGroup[]
}

/** A project a Deployment Setting deploys. */
export interface ReleaseImpactProject {
  /** Project identifier. */
  id: string
  /** Project name. */
  name: string
  /** Domains the project serves. */
  domainsCount: number
}

/** An environment under a Deployment Setting. */
export interface ReleaseImpactEnvironment {
  /** Environment identifier. */
  id: string
  /** Environment name, e.g. Production. */
  name: string
  /** The projects that deploy in it. */
  projects: ReleaseImpactProject[]
}

/** A Deployment Setting the release reaches. */
export interface ReleaseImpactSettings {
  /** Setting identifier. */
  id: string
  /** Setting name. */
  name: string
  /** Domains reached through it. */
  domainsCount: number
  /** The environments it deploys to. */
  environments: ReleaseImpactEnvironment[]
}

/** A resource the release can start from, offered in the resource picker. */
export interface ReleaseImpactResourceOption {
  /** The resource key. */
  value: string
  /** The resource name. */
  label: string
  /** One line under the name, such as its kind or the version it serves. */
  description?: string
}

/** A Deployment Setting the ChooseSettings step offers. */
export interface ReleaseImpactDeploymentSetting {
  /** Setting identifier, sent by `continue`. */
  id: string
  /** Setting name. */
  name: string
  /** One line with its binding and version policy. */
  policy: string
  /** The environments it deploys to. */
  environments: string[]
  /** The workloads it affects; null while the count loads. */
  workloads: number | null
  /** More than one service deploys with it. */
  shared?: boolean
  /** The platform keeps it. */
  managed?: boolean
}

/** A group of Deployment Settings under one heading. */
export interface ReleaseImpactSettingsGroup {
  /** Group key. */
  key: string
  /** Group heading. */
  label: string
  /** Its settings can be picked; false draws each as a note with `notice` and `action`. */
  selectable: boolean
  /** Why its settings cannot be picked. */
  notice?: string
  /** Label of the link that makes them available. */
  action?: string
  /** Where that link goes. */
  href?: string
  /** The settings of the group. */
  items: ReleaseImpactDeploymentSetting[]
}
