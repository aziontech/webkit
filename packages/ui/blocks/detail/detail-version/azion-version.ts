import type { VersionDetailState, VersionDetailVersion } from './detail-version.vue'

/** The fields of an API v6 version the state mapping reads. */
export interface AzionVersionState {
  /** Version id. */
  id: string
  /** One of the API v6 version states; none of them is named deployed. */
  state: string
}

/** How the app sorts the API v6 version states it knows into the block's states. */
export interface AzionVersionStates {
  /** States of a version that is still open for editing; they read as draft. */
  editable: readonly string[]
  /** States of a version that is built; they read as deployed when it serves traffic, ready otherwise. */
  built: readonly string[]
}

/** What the mapping needs besides the version itself. */
export interface AzionVersionMapping {
  /** The state groups of the lifecycle model the resource follows. */
  states: AzionVersionStates
  /** The version the open environment serves; empty when the app cannot tell. */
  liveVersionId?: string
}

export const toVersionDetailState = (
  version: AzionVersionState,
  { states, liveVersionId = '' }: AzionVersionMapping
): VersionDetailState => {
  if (states.editable.includes(version.state)) return 'draft'
  if (!states.built.includes(version.state)) return 'unknown'
  return liveVersionId !== '' && version.id === liveVersionId ? 'deployed' : 'ready'
}

export const toVersionDetailVersions = <T extends AzionVersionState>(
  versions: readonly T[],
  details: (version: T) => Omit<VersionDetailVersion, 'state'>,
  mapping: AzionVersionMapping
): VersionDetailVersion[] =>
  versions.map((version) => ({
    ...details(version),
    state: toVersionDetailState(version, mapping)
  }))
