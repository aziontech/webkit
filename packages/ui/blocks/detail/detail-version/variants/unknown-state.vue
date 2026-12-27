<script setup lang="ts">
  import DetailVersion, { type VersionDetailVersion } from '../detail-version.vue'
  import { sampleVersionPage, sampleVersions } from '../sample'

  const versions: VersionDetailVersion[] = sampleVersions.map((entry) =>
    entry.id === 'AEO25I38' ? { ...entry, state: 'unknown' } : entry
  )
</script>

<template>
  <DetailVersion
    v-bind="sampleVersionPage"
    version-id="AEO25I38"
    :versions="versions"
    readonly-reason="The API did not say whether AEO25I38 is deployed, so its settings are read-only. Add a version to change them."
  />
</template>
