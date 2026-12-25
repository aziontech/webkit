import { computed, type ComputedRef } from 'vue'

import type { VersionDetailVersion } from '../detail-version.vue'
import { isLiveUnknown, isNewBuild, unknownVersion } from '../detail-version-states'

export interface UseViewedVersionOptions {
  /** Every version, newest first. */
  versions: () => VersionDetailVersion[]
  /** The `version-id` model. */
  versionId: () => string
  /** Why the page cannot tell which version serves; empty when it can. */
  liveUnknownReason: () => string
}

export interface UseViewedVersionReturn {
  /** The version the page is on: the one of the id, else the newest. */
  viewed: ComputedRef<VersionDetailVersion>
  /** The version the history starts on: the deployed one while an earlier version is viewed. */
  version: ComputedRef<VersionDetailVersion>
  /** The versions older than the one the history starts on. */
  earlier: ComputedRef<VersionDetailVersion[]>
  /** The viewed version is built and newer than the deployed one. */
  newBuild: ComputedRef<boolean>
  /** A built version to deploy, never to revert to: it is new, or the live one is not known. */
  toDeploy: ComputedRef<boolean>
}

export function useViewedVersion(options: UseViewedVersionOptions): UseViewedVersionReturn {
  const viewed = computed(
    () =>
      options.versions().find((entry) => entry.id === options.versionId()) ??
      options.versions()[0] ??
      unknownVersion(options.versionId())
  )
  const newBuild = computed(
    () => !options.liveUnknownReason() && isNewBuild(viewed.value, options.versions())
  )
  const version = computed(() => {
    if (viewed.value.state !== 'ready' || newBuild.value) return viewed.value
    return options.versions().find((entry) => entry.state === 'deployed') ?? viewed.value
  })
  const earlier = computed(() =>
    options
      .versions()
      .slice(options.versions().findIndex((entry) => entry.id === version.value.id) + 1)
  )
  const toDeploy = computed(
    () => newBuild.value || isLiveUnknown(viewed.value, version.value, options.liveUnknownReason())
  )

  return { viewed, version, earlier, newBuild, toDeploy }
}
